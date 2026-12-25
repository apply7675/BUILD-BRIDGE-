import React from 'react';
import { createRoot } from 'react-dom/client';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { QuotationPreviewSheet } from '../components/quotation/QuotationPreviewSheet';
import { getTemplateById } from '../data/quotationTemplates';
import type { QuotationDocument } from '../types/quotation';
import {
  computeSafeCanvasScale,
  ensurePdfFontsLoaded,
  getMaxSingleCaptureHeight,
  isCanvasBlank,
  mountOffscreenPdfHost,
  prepareImagesForPdf,
  renderTextStripDataUrl,
  triggerSafePdfDownload,
  verifyPdfBlob,
} from './pdfUtils';

export {
  isIOSDevice,
  isMobileSafari,
  sharePdfFile,
  canUseNativePdfShare,
  scheduleBlobUrlRevoke,
} from './pdfUtils';

export interface GeneratedPdfResult {
  blob: Blob;
  blobUrl: string;
  filename: string;
  pageCount: number;
  byteSize: number;
}

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const MARGIN_X_MM = 8;
const MARGIN_TOP_MM = 11;
const MARGIN_BOTTOM_MM = 13;
const CONTENT_WIDTH_MM = A4_WIDTH_MM - MARGIN_X_MM * 2;
const CONTENT_HEIGHT_MM = A4_HEIGHT_MM - MARGIN_TOP_MM - MARGIN_BOTTOM_MM;
const RENDER_WIDTH_PX = 794; // Standard A4 width at 96 DPI

function buildSafeFilename(doc: QuotationDocument): string {
  const base = (doc.quoteNumber || doc.title || 'mn-construction-quotation')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'mn-construction-quotation'}.pdf`;
}

/**
 * Computes safe vertical slice ranges (in CSS pixels) inside a page article
 * so table rows, payment terms, T&C clauses, and signatures are never cut mid-line.
 */
function computeSafeSlices(articleEl: HTMLElement, maxPageHeightPx: number): Array<{ start: number; end: number }> {
  const articleRect = articleEl.getBoundingClientRect();
  const totalHeight = Math.ceil(articleEl.scrollHeight || articleRect.height);

  if (totalHeight <= maxPageHeightPx + 4) {
    return [{ start: 0, end: totalHeight }];
  }

  const blockEls = Array.from(articleEl.querySelectorAll<HTMLElement>('[data-pdf-block="true"]'));
  const blockBounds = blockEls
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        top: Math.max(0, Math.floor(r.top - articleRect.top)),
        bottom: Math.min(totalHeight, Math.ceil(r.bottom - articleRect.top)),
      };
    })
    .filter((b) => b.bottom > b.top)
    .sort((a, b) => a.top - b.top);

  const slices: Array<{ start: number; end: number }> = [];
  let cursor = 0;

  while (cursor < totalHeight - 2) {
    const hardLimit = cursor + maxPageHeightPx;
    if (hardLimit >= totalHeight) {
      slices.push({ start: cursor, end: totalHeight });
      break;
    }

    let safeBreak = -1;
    for (const b of blockBounds) {
      if (b.bottom <= hardLimit && b.bottom > cursor + 40) {
        const straddles = blockBounds.some(
          (other) =>
            other.top < b.bottom - 2 &&
            other.bottom > b.bottom + 2 &&
            other.bottom - other.top < maxPageHeightPx,
        );
        if (!straddles) {
          safeBreak = b.bottom;
        }
      }
    }

    if (safeBreak === -1) {
      const crossing = blockBounds.find(
        (b) => b.top > cursor + 40 && b.top < hardLimit && b.bottom > hardLimit,
      );
      if (crossing) {
        safeBreak = crossing.top;
      }
    }

    const nextEnd = safeBreak > cursor + 20 ? safeBreak : hardLimit;
    slices.push({ start: cursor, end: nextEnd });
    cursor = nextEnd;
  }

  return slices.filter((s) => s.end - s.start > 4);
}

interface TableHeaderMeta {
  tableTop: number;
  tableBottom: number;
  theadTop: number;
  theadBottom: number;
}

function collectTableHeaderBounds(articleEl: HTMLElement): TableHeaderMeta[] {
  const articleRect = articleEl.getBoundingClientRect();
  const tables = Array.from(articleEl.querySelectorAll<HTMLElement>('[data-pdf-table="true"]'));
  const metas: TableHeaderMeta[] = [];
  for (const tbl of tables) {
    const thead = tbl.querySelector<HTMLElement>('[data-pdf-thead="true"]');
    if (!thead) continue;
    const tRect = tbl.getBoundingClientRect();
    const hRect = thead.getBoundingClientRect();
    const meta: TableHeaderMeta = {
      tableTop: Math.max(0, Math.floor(tRect.top - articleRect.top)),
      tableBottom: Math.ceil(tRect.bottom - articleRect.top),
      theadTop: Math.max(0, Math.floor(hRect.top - articleRect.top)),
      theadBottom: Math.ceil(hRect.bottom - articleRect.top),
    };
    if (meta.theadBottom > meta.theadTop && meta.tableBottom > meta.theadBottom) {
      metas.push(meta);
    }
  }
  return metas;
}

function unclipClonedViewport(clonedDoc: Document): void {
  const vp = clonedDoc.querySelector<HTMLElement>('[data-pdf-viewport="true"]');
  if (vp) {
    vp.style.position = 'static';
    vp.style.height = 'auto';
    vp.style.overflow = 'visible';
    vp.style.opacity = '1';
    vp.style.zIndex = '0';
  }
  const host = clonedDoc.querySelector<HTMLElement>('[data-pdf-host="true"]');
  if (host) {
    host.style.overflow = 'visible';
    host.style.opacity = '1';
  }
  // Hide everything outside the PDF viewport in the cloned document to save memory on iOS Safari
  Array.from(clonedDoc.body.children).forEach((child) => {
    const el = child as HTMLElement;
    if (!el.hasAttribute('data-pdf-viewport')) {
      el.style.display = 'none';
    }
  });
}

async function captureRegionWithHtml2CanvasPro(
  articleEl: HTMLElement,
  opts: {
    backgroundColor: string;
    cssWidth: number;
    cssHeight: number;
    cropY?: number;
    cropHeight?: number;
    desiredScale?: number;
  },
): Promise<HTMLCanvasElement> {
  const targetH = Math.max(1, Math.ceil(opts.cropHeight ?? opts.cssHeight));
  const safeScale = computeSafeCanvasScale(opts.cssWidth, targetH, opts.desiredScale ?? 2);
  const attempts = safeScale > 1.05 ? [safeScale, 1] : [safeScale];

  let lastErr: unknown = null;

  for (const scale of attempts) {
    try {
      const canvas = await html2canvas(articleEl, {
        scale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: opts.backgroundColor,
        logging: false,
        width: opts.cssWidth,
        height: targetH,
        y: opts.cropY ?? 0,
        x: 0,
        scrollX: 0,
        scrollY: 0,
        windowWidth: opts.cssWidth,
        windowHeight: Math.max(targetH, opts.cssHeight),
        foreignObjectRendering: false,
        onclone: (clonedDoc) => {
          unclipClonedViewport(clonedDoc);
        },
      });
      if (canvas.width > 0 && canvas.height > 0 && !isCanvasBlank(canvas, opts.backgroundColor)) {
        return canvas;
      }
      lastErr = new Error('Captured canvas was blank.');
    } catch (err) {
      lastErr = err;
      console.warn(`[M N PDF] html2canvas-pro attempt at scale ${scale.toFixed(2)} failed:`, err);
    }
  }

  throw lastErr instanceof Error
    ? lastErr
    : new Error('Unable to render quotation page to image canvas.');
}

function createSliceDataUrlFromFullCanvas(
  fullCanvas: HTMLCanvasElement,
  cssWidth: number,
  sliceStart: number,
  sliceEnd: number,
  pageBgHex: string,
  repeatHeader: TableHeaderMeta | null,
): { dataUrl: string; totalCssHeight: number } {
  const scaleFactor = fullCanvas.width / cssWidth;
  const srcY = Math.floor(sliceStart * scaleFactor);
  const srcH = Math.max(1, Math.ceil((sliceEnd - sliceStart) * scaleFactor));
  const clampedSrcH = Math.max(1, Math.min(srcH, fullCanvas.height - srcY));

  const repeatHeadPx = repeatHeader
    ? Math.max(0, repeatHeader.theadBottom - repeatHeader.theadTop)
    : 0;
  const repeatHeadCanvasH = Math.round(repeatHeadPx * scaleFactor);
  const repeatHeadCanvasY = repeatHeader ? Math.floor(repeatHeader.theadTop * scaleFactor) : 0;

  const sliceCanvas = document.createElement('canvas');
  sliceCanvas.width = fullCanvas.width;
  sliceCanvas.height = clampedSrcH + repeatHeadCanvasH;
  const sCtx = sliceCanvas.getContext('2d');
  if (!sCtx) throw new Error('Unable to create canvas slice context.');

  sCtx.fillStyle = pageBgHex;
  sCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);

  if (repeatHeader && repeatHeadCanvasH > 0) {
    sCtx.drawImage(
      fullCanvas,
      0,
      repeatHeadCanvasY,
      fullCanvas.width,
      repeatHeadCanvasH,
      0,
      0,
      fullCanvas.width,
      repeatHeadCanvasH,
    );
  }

  sCtx.drawImage(
    fullCanvas,
    0,
    srcY,
    fullCanvas.width,
    clampedSrcH,
    0,
    repeatHeadCanvasH,
    fullCanvas.width,
    clampedSrcH,
  );

  const dataUrl = sliceCanvas.toDataURL('image/jpeg', 0.92);
  // Release temporary canvas memory promptly on iPhone Safari
  sliceCanvas.width = 0;
  sliceCanvas.height = 0;
  return { dataUrl, totalCssHeight: sliceEnd - sliceStart + repeatHeadPx };
}

export interface GenerateQuotationPdfOptions {
  upiQrDataUrl?: string | null;
}

/**
 * Generates a real, multi-page A4 PDF entirely client-side using html2canvas-pro + jsPDF.
 * Optimized for iPhone Safari (WebKit canvas memory limits, font shaping, SVG rasterization,
 * safe Blob validation) and desktop browsers, preserving Hindi Devanagari text, ₹ INR,
 * dynamic UPI QR, custom logo, repeating table headers, T&C clauses, and dual signatures.
 */
export async function generateQuotationPdf(
  doc: QuotationDocument,
  options?: GenerateQuotationPdfOptions,
): Promise<GeneratedPdfResult> {
  const tpl = getTemplateById(doc.templateId);
  const isDark = tpl.visualStyle === 'premium-gold';
  const pageBgHex = isDark ? '#17191A' : '#FFFFFF';
  const stripTextColor = isDark ? '#D4AF5F' : '#4E5450';
  const stripBorderColor = isDark ? '#4A4331' : '#D8D3C8';

  const { host, cleanup } = mountOffscreenPdfHost(RENDER_WIDTH_PX, pageBgHex);
  const root = createRoot(host);

  try {
    // 1. Preload Hindi Devanagari & Latin web fonts before mounting
    await ensurePdfFontsLoaded(4500);

    // 2. Render full A4 desktop-width sheet offscreen
    root.render(
      React.createElement(QuotationPreviewSheet, {
        doc,
        compact: false,
        forPdfExport: true,
        upiQrDataUrl: options?.upiQrDataUrl ?? null,
      }),
    );

    // Allow React 19 concurrent render flush
    await new Promise<void>((resolve) => window.setTimeout(resolve, 140));

    // 3. Rasterize local SVG logos & wait for all images + fonts to settle
    await prepareImagesForPdf(host);
    await ensurePdfFontsLoaded(1500);
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );

    const articles = Array.from(host.querySelectorAll<HTMLElement>('[data-pdf-page="true"]'));
    if (articles.length === 0) {
      throw new Error('Could not locate printable quotation sheet content.');
    }

    const pxPerMm = RENDER_WIDTH_PX / CONTENT_WIDTH_MM;
    const maxSliceHeightPx = Math.floor(CONTENT_HEIGHT_MM * pxPerMm);
    const maxSingleCaptureH = getMaxSingleCaptureHeight(RENDER_WIDTH_PX, 1.35);

    const renderedPages: Array<{
      imgData: string;
      totalCssHeight: number;
    }> = [];

    for (const article of articles) {
      article.style.borderRadius = '0px';
      article.style.boxShadow = 'none';
      article.style.border = 'none';
      article.style.padding = '16px 20px';
      article.style.backgroundColor = pageBgHex;
      article.style.width = `${RENDER_WIDTH_PX}px`;
      article.style.boxSizing = 'border-box';

      const cssWidth = Math.ceil(article.getBoundingClientRect().width || RENDER_WIDTH_PX);
      const cssHeight = Math.ceil(article.scrollHeight || article.getBoundingClientRect().height);
      const tableMetas = collectTableHeaderBounds(article);
      const slices = computeSafeSlices(article, maxSliceHeightPx);

      if (cssHeight <= maxSingleCaptureH) {
        // Fast path: capture full article once, slice cleanly in memory
        const fullCanvas = await captureRegionWithHtml2CanvasPro(article, {
          backgroundColor: pageBgHex,
          cssWidth,
          cssHeight,
          desiredScale: 2,
        });

        slices.forEach((s, sliceIdx) => {
          const splitTable =
            sliceIdx > 0
              ? tableMetas.find(
                  (t) => s.start > t.theadBottom + 4 && s.start < t.tableBottom - 8,
                ) || null
              : null;
          const sliced = createSliceDataUrlFromFullCanvas(
            fullCanvas,
            cssWidth,
            s.start,
            s.end,
            pageBgHex,
            splitTable,
          );
          renderedPages.push({
            imgData: sliced.dataUrl,
            totalCssHeight: sliced.totalCssHeight,
          });
        });

        // Free backing store immediately for mobile memory safety
        fullCanvas.width = 0;
        fullCanvas.height = 0;
      } else {
        // Safe tall-document path (especially for iPhone Safari 16.7M px canvas cap):
        // capture each A4 slice independently so text stays razor sharp.
        for (let sliceIdx = 0; sliceIdx < slices.length; sliceIdx++) {
          const s = slices[sliceIdx];
          const splitTable =
            sliceIdx > 0
              ? tableMetas.find(
                  (t) => s.start > t.theadBottom + 4 && s.start < t.tableBottom - 8,
                ) || null
              : null;

          const bodyCanvas = await captureRegionWithHtml2CanvasPro(article, {
            backgroundColor: pageBgHex,
            cssWidth,
            cssHeight,
            cropY: s.start,
            cropHeight: s.end - s.start,
            desiredScale: 1.75,
          });

          let headCanvas: HTMLCanvasElement | null = null;
          let repeatHeadPx = 0;
          if (splitTable) {
            repeatHeadPx = Math.max(0, splitTable.theadBottom - splitTable.theadTop);
            if (repeatHeadPx > 0) {
              headCanvas = await captureRegionWithHtml2CanvasPro(article, {
                backgroundColor: pageBgHex,
                cssWidth,
                cssHeight,
                cropY: splitTable.theadTop,
                cropHeight: repeatHeadPx,
                desiredScale: 1.75,
              });
            }
          }

          const headH = headCanvas ? headCanvas.height : 0;
          const combined = document.createElement('canvas');
          combined.width = bodyCanvas.width;
          combined.height = bodyCanvas.height + headH;
          const ctx = combined.getContext('2d');
          if (!ctx) throw new Error('Unable to create canvas slice context.');
          ctx.fillStyle = pageBgHex;
          ctx.fillRect(0, 0, combined.width, combined.height);
          if (headCanvas && headH > 0) {
            ctx.drawImage(headCanvas, 0, 0, combined.width, headH);
            headCanvas.width = 0;
            headCanvas.height = 0;
          }
          ctx.drawImage(bodyCanvas, 0, headH, combined.width, bodyCanvas.height);
          bodyCanvas.width = 0;
          bodyCanvas.height = 0;

          renderedPages.push({
            imgData: combined.toDataURL('image/jpeg', 0.92),
            totalCssHeight: s.end - s.start + repeatHeadPx,
          });
          combined.width = 0;
          combined.height = 0;
        }
      }
    }

    if (renderedPages.length === 0) {
      throw new Error('Generated quotation produced zero pages.');
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const totalPdfPages = renderedPages.length;
    const companyHeader = (doc.companyName || 'M N CONSTRUCTION AND PAINT WORKS').slice(0, 64);
    const quoteMeta = [doc.quoteNumber, doc.issueDate].filter(Boolean).join('  |  ');
    const footerLeft =
      [doc.companyName, doc.proprietorName, doc.companyPhone].filter(Boolean).join('  |  ') ||
      'M N CONSTRUCTION AND PAINT WORKS';

    const headerStripUrl = renderTextStripDataUrl({
      leftText: companyHeader,
      rightText: quoteMeta || undefined,
      widthMm: CONTENT_WIDTH_MM,
      heightMm: 5.5,
      bgColor: pageBgHex,
      textColor: stripTextColor,
      borderColor: stripBorderColor,
      borderPosition: 'bottom',
      fontSizePx: 22,
      fontWeight: 600,
    });

    renderedPages.forEach((page, idx) => {
      if (idx > 0) pdf.addPage('a4', 'portrait');

      if (isDark) {
        pdf.setFillColor(23, 25, 26);
        pdf.rect(0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, 'F');
      }

      const drawHeightMm = Math.min(CONTENT_HEIGHT_MM, page.totalCssHeight / pxPerMm);

      // Running Unicode-safe header on continuation pages (supports Hindi + English)
      if (idx > 0 && headerStripUrl) {
        pdf.addImage(
          headerStripUrl,
          'PNG',
          MARGIN_X_MM,
          3.5,
          CONTENT_WIDTH_MM,
          5.5,
          undefined,
          'FAST',
        );
      }

      pdf.addImage(
        page.imgData,
        'JPEG',
        MARGIN_X_MM,
        MARGIN_TOP_MM,
        CONTENT_WIDTH_MM,
        drawHeightMm,
        undefined,
        'FAST',
      );

      // Running Unicode-safe footer preserving Hindi names & Page X of Y
      const pageLabel =
        doc.includePageNumbers !== false ? `Page ${idx + 1} of ${totalPdfPages}` : undefined;
      const footerStripUrl = renderTextStripDataUrl({
        leftText: footerLeft,
        rightText: pageLabel,
        widthMm: CONTENT_WIDTH_MM,
        heightMm: 6,
        bgColor: pageBgHex,
        textColor: stripTextColor,
        borderColor: stripBorderColor,
        borderPosition: 'top',
        fontSizePx: 21,
        fontWeight: 500,
      });

      if (footerStripUrl) {
        pdf.addImage(
          footerStripUrl,
          'PNG',
          MARGIN_X_MM,
          A4_HEIGHT_MM - 9.5,
          CONTENT_WIDTH_MM,
          6,
          undefined,
          'FAST',
        );
      }
    });

    const blob = pdf.output('blob');
    await verifyPdfBlob(blob);

    const blobUrl = URL.createObjectURL(blob);
    const filename = buildSafeFilename(doc);

    return {
      blob,
      blobUrl,
      filename,
      pageCount: totalPdfPages,
      byteSize: blob.size,
    };
  } finally {
    root.unmount();
    cleanup();
  }
}

export function triggerPdfDownload(blobUrl: string, filename: string): void {
  triggerSafePdfDownload(blobUrl, filename);
}
