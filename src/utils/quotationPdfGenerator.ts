import React from 'react';
import { createRoot } from 'react-dom/client';
import { jsPDF } from 'jspdf';
import { toCanvas } from 'html-to-image';
import html2canvas from 'html2canvas-pro';
import { QuotationPreviewSheet } from '../components/quotation/QuotationPreviewSheet';
import { getTemplateById } from '../data/quotationTemplates';
import type { QuotationDocument } from '../types/quotation';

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
const RENDER_WIDTH_PX = 794; // standard A4 width at 96 DPI

function buildSafeFilename(doc: QuotationDocument): string {
  const base = (doc.quoteNumber || doc.title || 'mn-construction-quotation')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'mn-construction-quotation'}.pdf`;
}

async function waitForImagesAndFonts(rootEl: HTMLElement): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]);
    } catch {
      // proceed with system fonts
    }
  }

  const imgs = Array.from(rootEl.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 3000);
        img.addEventListener(
          'load',
          () => {
            window.clearTimeout(timer);
            resolve();
          },
          { once: true },
        );
        img.addEventListener(
          'error',
          () => {
            window.clearTimeout(timer);
            resolve();
          },
          { once: true },
        );
      });
    }),
  );

  // Give browser one paint frame for layout stabilization
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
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

    // Find the deepest block bottom <= hardLimit that still advances past cursor
    let safeBreak = -1;
    for (const b of blockBounds) {
      if (b.bottom <= hardLimit && b.bottom > cursor + 40) {
        // Ensure we do not cut right inside a block whose top < hardLimit < bottom
        const straddles = blockBounds.some(
          (other) => other.top < b.bottom - 2 && other.bottom > b.bottom + 2 && other.bottom - other.top < maxPageHeightPx,
        );
        if (!straddles) {
          safeBreak = b.bottom;
        }
      }
    }

    // Alternatively, break just before the first block that crosses hardLimit
    if (safeBreak === -1) {
      const crossing = blockBounds.find(
        (b) => b.top > cursor + 40 && b.top < hardLimit && b.bottom > hardLimit,
      );
      if (crossing) {
        safeBreak = crossing.top;
      }
    }

    // Fallback: slice at hardLimit if a single block itself is taller than a whole page
    const nextEnd = safeBreak > cursor + 20 ? safeBreak : hardLimit;
    slices.push({ start: cursor, end: nextEnd });
    cursor = nextEnd;
  }

  return slices.filter((s) => s.end - s.start > 4);
}

async function captureArticleCanvas(
  articleEl: HTMLElement,
  backgroundColor: string,
): Promise<{ canvas: HTMLCanvasElement; cssWidth: number; cssHeight: number }> {
  const cssWidth = Math.ceil(articleEl.getBoundingClientRect().width || RENDER_WIDTH_PX);
  const cssHeight = Math.ceil(articleEl.scrollHeight || articleEl.getBoundingClientRect().height);

  try {
    const canvas = await toCanvas(articleEl, {
      pixelRatio: 2,
      backgroundColor,
      cacheBust: false,
      skipAutoScale: true,
      skipFonts: true,
      fontEmbedCSS: '',
      width: cssWidth,
      height: cssHeight,
    });
    if (canvas.width > 0 && canvas.height > 0) {
      return { canvas, cssWidth, cssHeight };
    }
  } catch (primaryErr) {
    console.warn('[M N PDF] html-to-image fallback triggered:', primaryErr);
  }

  // Fallback to html2canvas-pro (supports oklab/oklch colors) if SVG foreignObject is blocked on the current browser
  const canvas = await html2canvas(articleEl, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor,
    logging: false,
    width: cssWidth,
    height: cssHeight,
  });

  return { canvas, cssWidth, cssHeight };
}

export interface GenerateQuotationPdfOptions {
  upiQrDataUrl?: string | null;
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

/**
 * Generates a real, multi-page A4 PDF entirely client-side (zero paid APIs)
 * preserving Hindi Devanagari glyphs, Indian Rupee formatting, selected template design,
 * optional custom/default logo, dynamic UPI QR, payment terms, T&C clauses,
 * repeating table headers on continuation pages, and dual signatures.
 */
export async function generateQuotationPdf(
  doc: QuotationDocument,
  options?: GenerateQuotationPdfOptions,
): Promise<GeneratedPdfResult> {
  const tpl = getTemplateById(doc.templateId);
  const isDark = tpl.visualStyle === 'premium-gold';
  const pageBgHex = isDark ? '#17191A' : '#FFFFFF';
  const headerTextColor: [number, number, number] = isDark ? [212, 175, 95] : [90, 96, 92];
  const ruleColor: [number, number, number] = isDark ? [74, 67, 49] : [216, 211, 200];

  // Mount an offscreen desktop-width A4 render container so mobile phones export crisp full-width A4
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = `${RENDER_WIDTH_PX}px`;
  host.style.background = pageBgHex;
  host.style.zIndex = '-1';
  host.style.pointerEvents = 'none';
  document.body.appendChild(host);

  const root = createRoot(host);

  try {
    root.render(
      React.createElement(QuotationPreviewSheet, {
        doc,
        compact: false,
        forPdfExport: true,
        upiQrDataUrl: options?.upiQrDataUrl ?? null,
      }),
    );

    await waitForImagesAndFonts(host);
    // Allow React 19 concurrent render flush
    await new Promise<void>((resolve) => window.setTimeout(resolve, 120));

    const articles = Array.from(host.querySelectorAll<HTMLElement>('[data-pdf-page="true"]'));
    if (articles.length === 0) {
      throw new Error('Could not locate printable quotation sheet content.');
    }

    // Collect slices for every article first so we know exact total PDF page count
    const pxPerMm = RENDER_WIDTH_PX / CONTENT_WIDTH_MM;
    const maxSliceHeightPx = Math.floor(CONTENT_HEIGHT_MM * pxPerMm);

    const renderedPages: Array<{
      canvas: HTMLCanvasElement;
      cssWidth: number;
      sliceStart: number;
      sliceEnd: number;
      repeatHeader: TableHeaderMeta | null;
    }> = [];

    for (const article of articles) {
      // Remove card rounding/border shadow for crisp seamless PDF edges
      article.style.borderRadius = '0px';
      article.style.boxShadow = 'none';
      article.style.border = 'none';
      article.style.padding = '16px 20px';
      article.style.backgroundColor = pageBgHex;

      const tableMetas = collectTableHeaderBounds(article);
      const slices = computeSafeSlices(article, maxSliceHeightPx);
      const captured = await captureArticleCanvas(article, pageBgHex);

      slices.forEach((s, sliceIdx) => {
        // Detect if a continuation slice begins strictly inside a split table body
        const splitTable =
          sliceIdx > 0
            ? tableMetas.find(
                (t) => s.start > t.theadBottom + 4 && s.start < t.tableBottom - 8,
              ) || null
            : null;
        renderedPages.push({
          canvas: captured.canvas,
          cssWidth: captured.cssWidth,
          sliceStart: s.start,
          sliceEnd: s.end,
          repeatHeader: splitTable,
        });
      });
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
    const safeCompanyHeader = (doc.companyName || 'M N CONSTRUCTION AND PAINT WORKS Quotation').slice(0, 60);
    const safeQuoteMeta = [doc.quoteNumber, doc.issueDate].filter(Boolean).join('  |  ');
    const safeFooterLeft = [doc.companyName, doc.proprietorName, doc.companyPhone]
      .filter(Boolean)
      .join('  |  ') || 'M N CONSTRUCTION AND PAINT WORKS Quotation Maker';

    renderedPages.forEach((slice, idx) => {
      if (idx > 0) pdf.addPage('a4', 'portrait');

      // Fill background (seamless dark gold or crisp white)
      if (isDark) {
        pdf.setFillColor(23, 25, 26);
        pdf.rect(0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, 'F');
      }

      const scaleFactor = slice.canvas.width / slice.cssWidth;
      const srcY = Math.floor(slice.sliceStart * scaleFactor);
      const srcH = Math.max(1, Math.ceil((slice.sliceEnd - slice.sliceStart) * scaleFactor));

      const repeatHeadPx = slice.repeatHeader
        ? Math.max(0, slice.repeatHeader.theadBottom - slice.repeatHeader.theadTop)
        : 0;
      const repeatHeadCanvasH = Math.round(repeatHeadPx * scaleFactor);
      const repeatHeadCanvasY = slice.repeatHeader
        ? Math.floor(slice.repeatHeader.theadTop * scaleFactor)
        : 0;

      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = slice.canvas.width;
      sliceCanvas.height = srcH + repeatHeadCanvasH;
      const sCtx = sliceCanvas.getContext('2d');
      if (!sCtx) throw new Error('Unable to create canvas slice context.');

      sCtx.fillStyle = pageBgHex;
      sCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);

      if (slice.repeatHeader && repeatHeadCanvasH > 0) {
        sCtx.drawImage(
          slice.canvas,
          0,
          repeatHeadCanvasY,
          slice.canvas.width,
          repeatHeadCanvasH,
          0,
          0,
          slice.canvas.width,
          repeatHeadCanvasH,
        );
      }

      sCtx.drawImage(
        slice.canvas,
        0,
        srcY,
        slice.canvas.width,
        srcH,
        0,
        repeatHeadCanvasH,
        slice.canvas.width,
        srcH,
      );

      const imgData = sliceCanvas.toDataURL('image/jpeg', 0.94);
      const totalCssHeight = slice.sliceEnd - slice.sliceStart + repeatHeadPx;
      const drawHeightMm = Math.min(CONTENT_HEIGHT_MM, totalCssHeight / pxPerMm);

      // Running thin header on continuation pages (page 2+)
      if (idx > 0) {
        const asciiHeader = safeCompanyHeader.replace(/[^\x20-\x7E]/g, '').trim() || 'M N CONSTRUCTION AND PAINT WORKS Quotation';
        const asciiMeta = safeQuoteMeta.replace(/[^\x20-\x7E]/g, '').trim();
        pdf.setFontSize(7.5);
        pdf.setTextColor(...headerTextColor);
        pdf.text(asciiHeader, MARGIN_X_MM, 7);
        if (asciiMeta) {
          pdf.text(asciiMeta, A4_WIDTH_MM - MARGIN_X_MM, 7, {
            align: 'right',
          });
        }
        pdf.setDrawColor(...ruleColor);
        pdf.setLineWidth(0.25);
        pdf.line(MARGIN_X_MM, 8.5, A4_WIDTH_MM - MARGIN_X_MM, 8.5);
      }

      pdf.addImage(
        imgData,
        'JPEG',
        MARGIN_X_MM,
        MARGIN_TOP_MM,
        CONTENT_WIDTH_MM,
        drawHeightMm,
        undefined,
        'FAST',
      );

      // Running footer with Page X of Y
      pdf.setDrawColor(...ruleColor);
      pdf.setLineWidth(0.25);
      pdf.line(MARGIN_X_MM, A4_HEIGHT_MM - 9.5, A4_WIDTH_MM - MARGIN_X_MM, A4_HEIGHT_MM - 9.5);
      pdf.setFontSize(7.5);
      pdf.setTextColor(...headerTextColor);
      pdf.text(
        safeFooterLeft.replace(/[^\x20-\x7E]/g, '').trim() || 'M N CONSTRUCTION AND PAINT WORKS Quotation Maker',
        MARGIN_X_MM,
        A4_HEIGHT_MM - 5.5,
      );
      if (doc.includePageNumbers !== false) {
        pdf.text(
          `Page ${idx + 1} of ${totalPdfPages}`,
          A4_WIDTH_MM - MARGIN_X_MM,
          A4_HEIGHT_MM - 5.5,
          { align: 'right' },
        );
      }
    });

    const blob = pdf.output('blob');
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
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}

export function triggerPdfDownload(blobUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    if (link.parentNode) link.parentNode.removeChild(link);
  }, 500);
}
