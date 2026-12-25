import React from 'react';
import { createRoot } from 'react-dom/client';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { CostEstimatePdfSheet } from '../components/tools/CostEstimatePdfSheet';
import type { EstimateTotals, ProjectEstimate } from './costEstimatorEngine';

export interface GeneratedEstimatePdf {
  blob: Blob;
  blobUrl: string;
  filename: string;
  pageCount: number;
}

/**
 * Generates a real A4 PDF entirely client-side (zero paid APIs)
 * with skipFonts: true to prevent cross-origin CSS SecurityErrors.
 */
export async function generateCostEstimatePdf(
  estimate: ProjectEstimate,
  totals: EstimateTotals,
  lang: 'hi' | 'en',
): Promise<GeneratedEstimatePdf> {
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = '794px';
  host.style.background = '#FFFFFF';
  host.style.zIndex = '-1';
  document.body.appendChild(host);

  const root = createRoot(host);
  try {
    root.render(
      React.createElement(CostEstimatePdfSheet, { estimate, totals, lang }),
    );
    await new Promise((r) => window.setTimeout(r, 250));

    const dataUrl = await toPng(host, {
      pixelRatio: 2,
      backgroundColor: '#FFFFFF',
      skipFonts: true,
      fontEmbedCSS: '',
      cacheBust: false,
    });

    const img = new Image();
    img.src = dataUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not decode estimate snapshot image.'));
    });

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidthMm = pdf.internal.pageSize.getWidth();
    const pageHeightMm = pdf.internal.pageSize.getHeight();
    const marginMm = 6;
    const printableWidthMm = pageWidthMm - marginMm * 2;
    const printableHeightMm = pageHeightMm - marginMm * 2 - 6;

    const totalImgHeightMm = (img.height * printableWidthMm) / img.width;
    const pageCount = Math.max(1, Math.ceil(totalImgHeightMm / printableHeightMm));

    for (let p = 0; p < pageCount; p++) {
      if (p > 0) pdf.addPage();
      const yOffsetMm = marginMm - p * printableHeightMm;
      pdf.addImage(dataUrl, 'PNG', marginMm, yOffsetMm, printableWidthMm, totalImgHeightMm);

      // Mask footer strip cleanly so page number never overlaps text
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, pageHeightMm - 8, pageWidthMm, 8, 'F');
      pdf.setFontSize(8);
      pdf.setTextColor(100, 106, 102);
      pdf.text(
        `M N CONSTRUCTION AND PAINT WORKS Preliminary Estimate  |  Page ${p + 1} of ${pageCount}`,
        pageWidthMm / 2,
        pageHeightMm - 3,
        { align: 'center' },
      );
    }

    const blob = pdf.output('blob');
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
    };
  } finally {
    root.unmount();
    host.remove();
  }
}
