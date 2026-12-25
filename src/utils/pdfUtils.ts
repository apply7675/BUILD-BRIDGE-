export interface PdfCaptureResult {
  canvas: HTMLCanvasElement;
  cssWidth: number;
  cssHeight: number;
  scale: number;
}

const IOS_MAX_CANVAS_AREA = 12_000_000;
const IOS_MAX_CANVAS_DIM = 4096;
const DESKTOP_MAX_CANVAS_AREA = 20_000_000;
const DESKTOP_MAX_CANVAS_DIM = 8192;

const PDF_FONT_SPECS = [
  '400 14px "Noto Sans Devanagari"',
  '600 14px "Noto Sans Devanagari"',
  '700 14px "Noto Sans Devanagari"',
  '400 14px "DM Sans"',
  '600 14px "DM Sans"',
  '700 14px "Plus Jakarta Sans"',
  '800 14px "Plus Jakarta Sans"',
];

export function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iP(ad|hone|od)/i.test(ua)) return true;
  // iPadOS 13+ reports Macintosh in UA with multi-touch points
  if (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1) {
    return true;
  }
  return false;
}

export function isMobileSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  if (!isIOSDevice()) return false;
  const ua = navigator.userAgent || '';
  return /Safari/i.test(ua) && !/CriOS|FxiOS|OPiOS|EdgiOS/i.test(ua);
}

export function computeSafeCanvasScale(
  cssWidth: number,
  cssHeight: number,
  desiredScale = 2,
): number {
  const safeW = Math.max(1, cssWidth);
  const safeH = Math.max(1, cssHeight);
  const isIos = isIOSDevice();
  const maxArea = isIos ? IOS_MAX_CANVAS_AREA : DESKTOP_MAX_CANVAS_AREA;
  const maxDim = isIos ? IOS_MAX_CANVAS_DIM : DESKTOP_MAX_CANVAS_DIM;

  const areaScale = Math.sqrt(maxArea / (safeW * safeH));
  const widthScale = maxDim / safeW;
  const heightScale = maxDim / safeH;

  return Math.max(0.75, Math.min(desiredScale, areaScale, widthScale, heightScale));
}

export function getMaxSingleCaptureHeight(cssWidth: number, minScale = 1.25): number {
  const isIos = isIOSDevice();
  const maxArea = isIos ? IOS_MAX_CANVAS_AREA : DESKTOP_MAX_CANVAS_AREA;
  const maxDim = isIos ? IOS_MAX_CANVAS_DIM : DESKTOP_MAX_CANVAS_DIM;
  const maxHeightByArea = Math.floor(maxArea / (Math.max(1, cssWidth) * minScale * minScale));
  const maxHeightByDim = Math.floor(maxDim / minScale);
  return Math.max(1100, Math.min(maxHeightByArea, maxHeightByDim));
}

export async function ensurePdfFontsLoaded(timeoutMs = 4000): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;

  try {
    const loadPromise = Promise.allSettled([
      ...PDF_FONT_SPECS.map((spec) => document.fonts.load(spec)),
      document.fonts.ready,
    ]);
    await Promise.race([
      loadPromise,
      new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
    ]);
  } catch {
    // Continue with available system fonts if font API rejects
  }
}

function isSameOriginOrInline(src: string): boolean {
  if (!src) return true;
  if (src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('/')) {
    return true;
  }
  try {
    const parsed = new URL(src, window.location.href);
    return parsed.origin === window.location.origin;
  } catch {
    return true;
  }
}

function isSvgSource(src: string): boolean {
  const lower = src.toLowerCase().split('?')[0].split('#')[0];
  return lower.endsWith('.svg') || src.startsWith('data:image/svg+xml');
}

async function rasterizeSvgImgToPngDataUrl(img: HTMLImageElement): Promise<string | null> {
  try {
    const src = img.currentSrc || img.getAttribute('src') || '';
    if (!src) return null;

    // Fetch same-origin SVG text and ensure explicit viewBox/width/height so Safari always rasterizes it
    let svgDataUrl = src;
    let targetW = 360;
    let targetH = 64;

    if (!src.startsWith('data:')) {
      const resp = await fetch(src, { credentials: 'same-origin' });
      if (!resp.ok) return null;
      const svgText = await resp.text();
      const vbMatch = svgText.match(/viewBox=["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
      if (vbMatch) {
        targetW = Math.max(32, Math.round(Number(vbMatch[1]) || 360));
        targetH = Math.max(32, Math.round(Number(vbMatch[2]) || 64));
      }
      const patchedSvg =
        /\bwidth=/i.test(svgText.slice(0, 220)) && /\bheight=/i.test(svgText.slice(0, 220))
          ? svgText
          : svgText.replace(
              /<svg\b/i,
              `<svg width="${targetW}" height="${targetH}"`,
            );
      svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(patchedSvg)}`;
    }

    const tempImg = new Image();
    tempImg.src = svgDataUrl;
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error('SVG load timeout')), 2500);
      tempImg.onload = () => {
        window.clearTimeout(timer);
        resolve();
      };
      tempImg.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('SVG decode failed'));
      };
    });

    const scale = 3;
    const natW = tempImg.naturalWidth > 0 ? tempImg.naturalWidth : targetW;
    const natH = tempImg.naturalHeight > 0 ? tempImg.naturalHeight : targetH;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(natW * scale));
    canvas.height = Math.max(1, Math.round(natH * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(tempImg, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export async function prepareImagesForPdf(rootEl: HTMLElement): Promise<void> {
  const imgs = Array.from(rootEl.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      const rawSrc = img.getAttribute('src') || '';
      if (!rawSrc) return;

      // Remove crossOrigin on same-origin, data:, and blob: images so WebKit never blocks local assets
      if (isSameOriginOrInline(rawSrc)) {
        img.removeAttribute('crossorigin');
      }

      // Rasterize local SVG logos into crisp PNG data URLs for 100% WebKit/html2canvas-pro fidelity
      if (isSameOriginOrInline(rawSrc) && isSvgSource(rawSrc)) {
        const pngUrl = await rasterizeSvgImgToPngDataUrl(img);
        if (pngUrl) {
          img.src = pngUrl;
        }
      }

      if (img.complete && img.naturalWidth > 0) return;

      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 3500);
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

      // Ensure decoded before canvas paint
      if (typeof img.decode === 'function') {
        try {
          await Promise.race([
            img.decode(),
            new Promise<void>((resolve) => window.setTimeout(resolve, 1000)),
          ]);
        } catch {
          // Ignore decode rejection for already-handled/broken images
        }
      }
    }),
  );
}

/**
 * Checks whether a captured canvas actually contains painted content
 * (guards against iOS Safari returning a silent blank/transparent canvas).
 */
export function isCanvasBlank(canvas: HTMLCanvasElement, bgHex?: string): boolean {
  if (!canvas || canvas.width === 0 || canvas.height === 0) return true;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return true;

  let bgR = 255;
  let bgG = 255;
  let bgB = 255;
  if (bgHex && /^#[0-9a-f]{6}$/i.test(bgHex)) {
    bgR = parseInt(bgHex.slice(1, 3), 16);
    bgG = parseInt(bgHex.slice(3, 5), 16);
    bgB = parseInt(bgHex.slice(5, 7), 16);
  }

  const cols = 12;
  const rows = 16;
  const stepX = Math.max(1, Math.floor(canvas.width / (cols + 1)));
  const stepY = Math.max(1, Math.floor(canvas.height / (rows + 1)));

  let nonBgPixels = 0;
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const px = ctx.getImageData(
        Math.min(canvas.width - 1, c * stepX),
        Math.min(canvas.height - 1, r * stepY),
        1,
        1,
      ).data;
      if (px[3] === 0) continue;
      const diff = Math.abs(px[0] - bgR) + Math.abs(px[1] - bgG) + Math.abs(px[2] - bgB);
      if (diff > 18) {
        nonBgPixels++;
        if (nonBgPixels >= 2) return false;
      }
    }
  }
  return true;
}

/**
 * Draws a crisp Unicode-safe (Hindi Devanagari + English + ₹) running header/footer
 * bar onto a canvas so jsPDF never strips non-ASCII Hindi characters.
 */
export function renderTextStripDataUrl(options: {
  leftText: string;
  rightText?: string;
  widthMm: number;
  heightMm: number;
  bgColor: string;
  textColor: string;
  borderColor?: string;
  borderPosition?: 'top' | 'bottom' | 'none';
  fontSizePx?: number;
  fontWeight?: number;
  alignCenter?: boolean;
}): string {
  const pxPerMm = 10; // ~254 DPI crisp vector-like text strip
  const width = Math.max(10, Math.round(options.widthMm * pxPerMm));
  const height = Math.max(10, Math.round(options.heightMm * pxPerMm));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = options.bgColor;
  ctx.fillRect(0, 0, width, height);

  if (options.borderColor && options.borderPosition && options.borderPosition !== 'none') {
    ctx.strokeStyle = options.borderColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const y = options.borderPosition === 'top' ? 2 : height - 2;
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const fontSize = options.fontSizePx ?? 24;
  const fontWeight = options.fontWeight ?? 600;
  ctx.font = `${fontWeight} ${fontSize}px "Noto Sans Devanagari", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillStyle = options.textColor;
  ctx.textBaseline = 'middle';

  const centerY =
    options.borderPosition === 'top'
      ? Math.round(height * 0.56)
      : options.borderPosition === 'bottom'
        ? Math.round(height * 0.44)
        : Math.round(height * 0.5);

  if (options.alignCenter && !options.rightText) {
    ctx.textAlign = 'center';
    ctx.fillText(options.leftText, Math.round(width / 2), centerY, width - 20);
  } else {
    const rightMeasure = options.rightText ? ctx.measureText(options.rightText).width + 40 : 0;
    const maxLeftW = Math.max(80, width - rightMeasure - 12);

    ctx.textAlign = 'left';
    ctx.fillText(options.leftText, 4, centerY, maxLeftW);

    if (options.rightText) {
      ctx.textAlign = 'right';
      ctx.fillText(options.rightText, width - 4, centerY);
    }
  }

  return canvas.toDataURL('image/png');
}

export async function verifyPdfBlob(blob: Blob): Promise<void> {
  if (!blob || blob.size < 500) {
    throw new Error('Generated PDF file was empty or incomplete. Please try again or use Print PDF.');
  }
  const header = await blob.slice(0, 5).text();
  if (!header.startsWith('%PDF-')) {
    throw new Error('Browser produced an invalid PDF stream. Please retry or use Print PDF.');
  }
}

export function scheduleBlobUrlRevoke(blobUrl: string, delayMs = 60_000): void {
  if (typeof window === 'undefined' || !blobUrl) return;
  window.setTimeout(() => {
    try {
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Ignore already revoked URLs
    }
  }, delayMs);
}

/**
 * Triggers a browser download without prematurely revoking the Blob URL
 * (early revocation cancels downloads mid-stream on iPhone Safari).
 */
export function triggerSafePdfDownload(blobUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    if (link.parentNode) link.parentNode.removeChild(link);
  }, 1500);
}

export async function sharePdfFile(
  blob: Blob,
  filename: string,
  meta?: { title?: string; text?: string },
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (typeof navigator === 'undefined' || typeof File === 'undefined') {
    return 'unsupported';
  }
  try {
    const file = new File([blob], filename, { type: 'application/pdf' });
    if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: meta?.title || filename,
        ...(meta?.text ? { text: meta.text } : {}),
      });
      return 'shared';
    }
    return 'unsupported';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

export function canUseNativePdfShare(): boolean {
  if (typeof navigator === 'undefined' || typeof File === 'undefined') return false;
  if (typeof navigator.canShare !== 'function' || typeof navigator.share !== 'function') {
    return false;
  }
  try {
    const probe = new File(['%PDF-1.4'], 'probe.pdf', { type: 'application/pdf' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export function mountOffscreenPdfHost(widthPx: number, background: string): {
  viewport: HTMLDivElement;
  host: HTMLDivElement;
  cleanup: () => void;
} {
  // Position at (0, 0) behind the opaque page background at full opacity
  // (never left: -10000px or opacity: 0) so iPhone Safari / WebKit shapes
  // Devanagari Hindi glyphs and html2canvas-pro captures crisp opaque pixels.
  const viewport = document.createElement('div');
  viewport.setAttribute('aria-hidden', 'true');
  viewport.setAttribute('data-pdf-viewport', 'true');
  viewport.style.position = 'fixed';
  viewport.style.left = '0';
  viewport.style.top = '0';
  viewport.style.width = `${widthPx}px`;
  viewport.style.height = '1px';
  viewport.style.overflow = 'hidden';
  viewport.style.opacity = '1';
  viewport.style.pointerEvents = 'none';
  viewport.style.zIndex = '-9999';
  viewport.style.background = background;

  const host = document.createElement('div');
  host.setAttribute('data-pdf-host', 'true');
  host.style.width = `${widthPx}px`;
  host.style.background = background;
  host.style.boxSizing = 'border-box';
  host.style.fontFamily = '"DM Sans", "Noto Sans Devanagari", -apple-system, BlinkMacSystemFont, sans-serif';
  viewport.appendChild(host);
  document.body.appendChild(viewport);

  return {
    viewport,
    host,
    cleanup: () => {
      if (viewport.parentNode) {
        viewport.parentNode.removeChild(viewport);
      }
    },
  };
}
