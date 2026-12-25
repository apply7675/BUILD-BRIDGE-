import React from 'react';
import { createRoot } from 'react-dom/client';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { CostEstimatePdfSheet } from '../components/tools/CostEstimatePdfSheet';
import type { EstimateTotals, ProjectEstimate } from './costEstimatorEngine';
import {
  computeSafeCanvasScale,
  ensurePdfFontsLoaded,
  isCanvasBlank,
  mountOffscreenPdfHost,
  prepareImagesForPdf,
  renderTextStripDataUrl,
  verifyPdfBlob,
} from './pdfUtils';

export interface GeneratedEstimatePdf {
  blob: Blob;
  blobUrl: string;
  filename: string;
  pageCount: number;
  byteSize: number;
}

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const MARGIN_X_MM = 8;
const MARGIN_TOP_MM = 8;
const MARGIN_BOTTOM_MM = 12;
const CONTENT_WIDTH_MM = A4_WIDTH_MM - MARGIN_X_MM * 2;
const CONTENT_HEIGHT_MM = A4_HEIGHT_MM - MARGIN_TOP_MM - MARGIN_BOTTOM_MM;
const RENDER_WIDTH_PX = 794;

/**
 * Generates a real A4 PDF entirely client-side using html2canvas-pro + jsPDF
 * with loaded Hindi Devanagari & Latin fonts, SVG logo rasterization,
 * iPhone Safari canvas memory protection, and Unicode-safe footer strips.
 */
export async function generateCostEstimatePdf(
  estimate: ProjectEstimate,
  totals: EstimateTotals,
  lang: 'hi' | 'en',
): Promise<GeneratedEstimatePdf> {
  const { host, cleanup } = mountOffscreenPdfHost(RENDER_WIDTH_PX, '#FFFFFF');
  const root = createRoot(host);

  try {
    await ensurePdfFontsLoaded(4500);

    root.render(
      React.createElement(CostEstimatePdfSheet, { estimate, totals, lang }),
    );

    await new Promise<void>((resolve) => window.setTimeout(resolve, 160));
    await prepareImagesForPdf(host);
    await ensurePdfFontsLoaded(1500);
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );

    const targetEl = (host.firstElementChild as HTMLElement | null) ?? host;
    const cssWidth = Math.ceil(targetEl.getBoundingClientRect().width || RENDER_WIDTH_PX);
    const cssHeight = Math.ceil(targetEl.scrollHeight || targetEl.getBoundingClientRect().height);

    const safeScale = computeSafeCanvasScale(cssWidth, cssHeight, 2);
    const attempts = safeScale > 1.05 ? [safeScale, 1] : [safeScale];

    let capturedCanvas: HTMLCanvasElement | null = null;
    let lastErr: unknown = null;

    for (const scale of attempts) {
      try {
        const canvas = await html2canvas(targetEl, {
          scale,
          useCORS: true,
          allowTaint: false,
          backgroundColor: '#FFFFFF',
          logging: false,
          width: cssWidth,
          height: cssHeight,
          scrollX: 0,
          scrollY: 0,
          windowWidth: cssWidth,
          windowHeight: cssHeight,
          foreignObjectRendering: false,
          onclone: (clonedDoc) => {
            const vp = clonedDoc.querySelector<HTMLElement>('[data-pdf-viewport="true"]');
            if (vp) {
              vp.style.position = 'static';
              vp.style.height = 'auto';
              vp.style.overflow = 'visible';
              vp.style.opacity = '1';
              vp.style.zIndex = '0';
            }
            Array.from(clonedDoc.body.children).forEach((child) => {
              const el = child as HTMLElement;
              if (!el.hasAttribute('data-pdf-viewport')) {
                el.style.display = 'none';
              }
            });
          },
        });
        if (canvas.width > 0 && canvas.height > 0 && !isCanvasBlank(canvas, '#FFFFFF')) {
          capturedCanvas = canvas;
          break;
        }
        lastErr = new Error('Captured estimate canvas was blank.');
      } catch (err) {
        lastErr = err;
        console.warn(`[M N Estimate PDF] html2canvas-pro failed at scale ${scale.toFixed(2)}:`, err);
      }
    }

    if (!capturedCanvas) {
      throw lastErr instanceof Error
        ? lastErr
        : new Error('Unable to render estimate snapshot to PDF.');
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pxPerMm = capturedCanvas.width / CONTENT_WIDTH_MM;
    const sliceHeightPx = Math.max(1, Math.floor(CONTENT_HEIGHT_MM * pxPerMm));
    const pageCount = Math.max(1, Math.ceil(capturedCanvas.height / sliceHeightPx));
    const isHi = lang === 'hi';

    for (let p = 0; p < pageCount; p++) {
      if (p > 0) pdf.addPage('a4', 'portrait');

      const srcY = p * sliceHeightPx;
      const srcH = Math.max(1, Math.min(sliceHeightPx, capturedCanvas.height - srcY));

      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = capturedCanvas.width;
      sliceCanvas.height = srcH;
      const sCtx = sliceCanvas.getContext('2d');
      if (!sCtx) throw new Error('Unable to create estimate PDF slice context.');
      sCtx.fillStyle = '#FFFFFF';
      sCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      sCtx.drawImage(
        capturedCanvas,
        0,
        srcY,
        capturedCanvas.width,
        srcH,
        0,
        0,
        sliceCanvas.width,
        srcH,
      );

      const drawHeightMm = Math.min(CONTENT_HEIGHT_MM, srcH / pxPerMm);
      const imgData = sliceCanvas.toDataURL('image/jpeg', 0.93);
      sliceCanvas.width = 0;
      sliceCanvas.height = 0;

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

      const footerStrip = renderTextStripDataUrl({
        leftText: isHi
          ? 'M N CONSTRUCTION AND PAINT WORKS — प्रारंभिक अनुमान'
          : 'M N CONSTRUCTION AND PAINT WORKS — Preliminary Estimate',
        rightText: `Page ${p + 1} of ${pageCount}`,
        widthMm: CONTENT_WIDTH_MM,
        heightMm: 6,
        bgColor: '#FFFFFF',
        textColor: '#5F6561',
        borderColor: '#D8D3C8',
        borderPosition: 'top',
        fontSizePx: 21,
        fontWeight: 500,
      });

      if (footerStrip) {
        pdf.addImage(
          footerStrip,
          'PNG',
          MARGIN_X_MM,
          A4_HEIGHT_MM - 9,
          CONTENT_WIDTH_MM,
          6,
          undefined,
          'FAST',
        );
      }
    }

    capturedCanvas.width = 0;
    capturedCanvas.height = 0;

    const blob = pdf.output('blob');
    await verifyPdfBlob(blob);

    const blobUrl = URL.createObjectURL(blob);
    const safeName = (estimate.title || 'mn-construction-estimate')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);

    return {
      blob,
      blobUrl,
      filename: `${safeName || 'mn-construction-estimate'}.pdf`,
      pageCount,
      byteSize: blob.size,
    };
  } finally {
    root.unmount();
    cleanup();
  }
}
