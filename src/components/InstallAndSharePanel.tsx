import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  QrCode,
  Share2,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { copyPlainText, downloadBlob } from '../utils/toolExportHelpers';

function isPreviewOrUnpublishedOrigin(rawOrigin: string): boolean {
  if (!rawOrigin || rawOrigin === 'null') return true;
  try {
    const parsed = new URL(rawOrigin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return true;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.run.app') ||
      host.endsWith('.stackblitz.io') ||
      host.endsWith('.webcontainer.io') ||
      host.endsWith('.codesandbox.io') ||
      host.endsWith('.gitpod.io') ||
      host.endsWith('.replit.dev') ||
      host.endsWith('.googleusercontent.com')
    ) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

/**
 * Draws the crisp M N CONSTRUCTION AND PAINT WORKS architectural arch mark centered inside a white
 * padded badge on top of a high-ECC ('H') QR canvas so the code stays scannable.
 */
function drawCenteredBrandMarkOnCanvas(
  ctx: CanvasRenderingContext2D,
  canvasSize: number,
) {
  const boxSize = Math.round(canvasSize * 0.17);
  const pad = Math.round(canvasSize * 0.022);
  const outer = boxSize + pad * 2;
  const ox = (canvasSize - outer) / 2;
  const oy = (canvasSize - outer) / 2;
  const radius = Math.round(outer * 0.18);

  // Solid white safe cutout plate
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(ox, oy, outer, outer, radius);
  ctx.fill();

  ctx.strokeStyle = '#E4E0D8';
  ctx.lineWidth = Math.max(2, Math.round(canvasSize * 0.004));
  ctx.stroke();

  // Inner dark charcoal rounded tile (#1C1B18) matching public/icon.svg
  const ix = (canvasSize - boxSize) / 2;
  const iy = (canvasSize - boxSize) / 2;
  const s = boxSize / 64;

  ctx.fillStyle = '#1C1B18';
  ctx.beginPath();
  ctx.roundRect(ix, iy, boxSize, boxSize, Math.round(14 * s));
  ctx.fill();

  ctx.save();
  ctx.translate(ix, iy);
  ctx.scale(s, s);
  ctx.lineCap = 'round';

  // Outer arch (#F7F5F0)
  ctx.strokeStyle = '#F7F5F0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(15, 49);
  ctx.lineTo(15, 26);
  ctx.arcTo(15, 12, 29, 12, 14);
  ctx.lineTo(35, 12);
  ctx.arcTo(49, 12, 49, 26, 14);
  ctx.lineTo(49, 49);
  ctx.stroke();

  // Inner arch (#D9CBB8)
  ctx.strokeStyle = '#D9CBB8';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(23.5, 49);
  ctx.lineTo(23.5, 29);
  ctx.arc(32, 29, 8.5, Math.PI, 0, false);
  ctx.lineTo(40.5, 49);
  ctx.stroke();

  // Ground line (#1F4D3A)
  ctx.strokeStyle = '#1F4D3A';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(12, 49);
  ctx.lineTo(52, 49);
  ctx.stroke();

  ctx.restore();
}

function buildBrandMarkSvgFragment(qrViewBoxSize: number): string {
  const outer = qrViewBoxSize * 0.21;
  const inner = qrViewBoxSize * 0.166;
  const ox = (qrViewBoxSize - outer) / 2;
  const oy = (qrViewBoxSize - outer) / 2;
  const ix = (qrViewBoxSize - inner) / 2;
  const iy = (qrViewBoxSize - inner) / 2;
  const scale = inner / 64;
  const radius = outer * 0.18;

  return `<rect x="${ox.toFixed(2)}" y="${oy.toFixed(2)}" width="${outer.toFixed(2)}" height="${outer.toFixed(2)}" rx="${radius.toFixed(2)}" fill="#FFFFFF" stroke="#E4E0D8" stroke-width="${(qrViewBoxSize * 0.005).toFixed(2)}" />` +
    `<g transform="translate(${ix.toFixed(2)}, ${iy.toFixed(2)}) scale(${scale.toFixed(4)})">` +
    `<rect width="64" height="64" rx="14" fill="#1C1B18" />` +
    `<path d="M15 49V26C15 18.268 21.268 12 29 12H35C42.732 12 49 18.268 49 26V49" stroke="#F7F5F0" stroke-width="4" stroke-linecap="round" fill="none" />` +
    `<path d="M23.5 49V29C23.5 24.306 27.306 20.5 32 20.5C36.694 20.5 40.5 24.306 40.5 29V49" stroke="#D9CBB8" stroke-width="3.2" stroke-linecap="round" fill="none" />` +
    `<line x1="12" y1="49" x2="52" y2="49" stroke="#1F4D3A" stroke-width="4.6" stroke-linecap="round" />` +
    `</g>`;
}

export const InstallAndSharePanel: React.FC = () => {
  const { lang, t, siteSettings } = useApp();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const brandName = siteSettings?.brand_name?.trim() || 'M N CONSTRUCTION AND PAINT WORKS';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [includeLogoInQr, setIncludeLogoInQr] = useState(true);
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string>('');
  const [qrError, setQrError] = useState<boolean>(false);

  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const isUnpublishedPreview = useMemo(
    () => isPreviewOrUnpublishedOrigin(currentOrigin),
    [currentOrigin],
  );
  const deployedUrl = isUnpublishedPreview ? '' : currentOrigin;

  useEffect(() => {
    if (isUnpublishedPreview || !deployedUrl) {
      setSvgMarkup('');
      return;
    }

    let cancelled = false;
    setQrError(false);

    const renderQr = async () => {
      try {
        if (canvasRef.current) {
          await QRCode.toCanvas(canvasRef.current, deployedUrl, {
            width: 512,
            margin: 4,
            errorCorrectionLevel: 'H',
            color: {
              dark: '#1C1B18',
              light: '#FFFFFF',
            },
          });
          if (!cancelled && includeLogoInQr) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
              drawCenteredBrandMarkOnCanvas(ctx, canvasRef.current.width);
            }
          }
        }

        const rawSvg = await QRCode.toString(deployedUrl, {
          type: 'svg',
          margin: 4,
          errorCorrectionLevel: 'H',
          color: {
            dark: '#1C1B18',
            light: '#FFFFFF',
          },
        });

        if (cancelled) return;

        let finalSvg = rawSvg;
        if (includeLogoInQr) {
          const vbMatch = rawSvg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
          const vbSize = vbMatch ? Number(vbMatch[1]) : 41;
          const overlay = buildBrandMarkSvgFragment(vbSize);
          finalSvg = rawSvg.replace('</svg>', `${overlay}</svg>`);
        }
        setSvgMarkup(finalSvg);
      } catch {
        if (!cancelled) setQrError(true);
      }
    };

    void renderQr();

    return () => {
      cancelled = true;
    };
  }, [deployedUrl, isUnpublishedPreview, includeLogoInQr]);

  const handleCopyLink = async () => {
    if (!deployedUrl) return;
    const ok = await copyPlainText(deployedUrl);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleShareApp = async () => {
    if (!deployedUrl) return;
    const shareData = {
      title: brandName,
      text:
        lang === 'hi'
          ? `${brandName} — निर्माण, आर्किटेक्चर, इंटीरियर और फ्री वर्क टूल्स:`
          : `${brandName} — Construction, architecture, interiors & free work tools:`,
      url: deployedUrl,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        setShareFeedback(
          lang === 'hi' ? 'शेयर शीट खुल गई।' : 'Share sheet opened.',
        );
        window.setTimeout(() => setShareFeedback(''), 2500);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    const ok = await copyPlainText(`${shareData.text} ${deployedUrl}`);
    setShareFeedback(
      ok
        ? lang === 'hi'
          ? 'इस ब्राउज़र में सीधा शेयर उपलब्ध नहीं है—लिंक कॉपी कर दिया गया है।'
          : 'Native share is unavailable in this browser—the link has been copied.'
        : lang === 'hi'
          ? 'लिंक कॉपी करने में समस्या आई—कृपया ऊपर से लिंक कॉपी करें।'
          : 'Could not copy automatically—please copy the link shown beside the QR.',
    );
    window.setTimeout(() => setShareFeedback(''), 4000);
  };

  const handleDownloadPng = async () => {
    if (!deployedUrl) return;
    try {
      const exportCanvas = document.createElement('canvas');
      const qrSize = 840;
      const pad = 92;
      const headerH = 90;
      const footerH = 100;
      exportCanvas.width = qrSize + pad * 2;
      exportCanvas.height = headerH + qrSize + footerH;
      const ctx = exportCanvas.getContext('2d');
      if (!ctx) return;

      // Crisp warm paper frame around pure white QR quiet zone
      ctx.fillStyle = '#F7F5F0';
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

      ctx.fillStyle = '#1C1B18';
      ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(brandName, exportCanvas.width / 2, 58);

      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, deployedUrl, {
        width: qrSize,
        margin: 4,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#1C1B18',
          light: '#FFFFFF',
        },
      });
      if (includeLogoInQr) {
        const qCtx = qrCanvas.getContext('2d');
        if (qCtx) drawCenteredBrandMarkOnCanvas(qCtx, qrSize);
      }

      ctx.drawImage(qrCanvas, pad, headerH);

      ctx.fillStyle = '#1F4D3A';
      ctx.font = '600 22px sans-serif';
      ctx.fillText(
        lang === 'hi' ? 'स्कैन करें और M N CONSTRUCTION AND PAINT WORKS खोलें' : 'Scan to open M N CONSTRUCTION AND PAINT WORKS',
        exportCanvas.width / 2,
        headerH + qrSize + 44,
      );

      ctx.fillStyle = '#5F5D57';
      ctx.font = '18px monospace';
      ctx.fillText(deployedUrl, exportCanvas.width / 2, headerH + qrSize + 76);

      exportCanvas.toBlob((blob) => {
        if (blob) downloadBlob(blob, 'mn-construction-qr-code.png');
      }, 'image/png');
    } catch {
      setQrError(true);
    }
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, 'mn-construction-qr-code.svg');
  };

  return (
    <section
      id="install-and-share"
      className="rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-8"
    >
      {/* Header + Native Install Action */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E0D8] pb-5">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#1F4D3A]">
            {lang === 'hi'
              ? 'आसान इंस्टॉल और QR शेयरिंग · बिना QR API'
              : 'Easy Install & QR Sharing · Zero External QR APIs'}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#1C1B18]">
            {lang === 'hi'
              ? 'M N CONSTRUCTION AND PAINT WORKS इंस्टॉल करें और साझा करें'
              : 'Install & Share M N CONSTRUCTION AND PAINT WORKS'}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5F5D57]">
            {lang === 'hi'
              ? 'मोबाइल, टैबलेट या लैपटॉप पर इसे सीधे ब्राउज़र से वेब ऐप (PWA) की तरह जोड़ें। कोई भी फ़र्ज़ी APK नहीं है।'
              : 'Add M N CONSTRUCTION AND PAINT WORKS straight from your browser as a web app (PWA) on Android, iPhone/iPad, or desktop.'}
          </p>
        </div>

        {/* Show "Install App" button ONLY when the browser supports native installation */}
        {isInstalled ? (
          <span className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#1F4D3A]/30 bg-[#1F4D3A]/10 px-3.5 py-2 text-xs font-semibold text-[#1F4D3A]">
            <Check className="h-4 w-4" aria-hidden="true" />
            {lang === 'hi' ? 'यह डिवाइस पर इंस्टॉल है' : 'Already Installed'}
          </span>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={install}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-[#F7F5F0] transition-colors hover:bg-[#16382A] whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t.pwa.installBtn}
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#5F5D57]">
            <Smartphone className="h-4 w-4 shrink-0 text-[#1F4D3A]" aria-hidden="true" />
            <span>
              {isIOS
                ? lang === 'hi'
                  ? 'Safari → Share → Add to Home Screen'
                  : 'Safari → Share → Add to Home Screen'
                : lang === 'hi'
                  ? 'नीचे दिए चरणों से होम स्क्रीन पर जोड़ें'
                  : 'Use the steps below to add to home screen'}
            </span>
          </div>
        )}
      </div>

      {/* QR Code & Link Area */}
      <div className="mt-6">
        {isUnpublishedPreview ? (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
            <div className="flex items-start gap-3">
              <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  {lang === 'hi'
                    ? 'M N CONSTRUCTION AND PAINT WORKS को पब्लिश करें ताकि इसका इंस्टॉल लिंक और QR कोड बन सके'
                    : 'Publish M N CONSTRUCTION AND PAINT WORKS to create its install link and QR code'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-900">
                  {lang === 'hi'
                    ? 'अस्थायी प्रिव्यू लिंक के लिए QR कोड नहीं बनाया जाता। जब आप वेबसाइट को अपने लाइव डोमेन (जैसे Firebase Hosting या पब्लिश्ड URL) पर खोलेंगे, तो यहाँ असली स्कैन करने योग्य QR कोड, कॉपी लिंक और डाउनलोड बटन अपने आप तैयार हो जाएँगे।'
                    : 'We never generate a QR code for a temporary preview or localhost URL. Once M N CONSTRUCTION AND PAINT WORKS is published and opened at its live URL, this panel automatically generates the scannable QR code, copy link, and PNG/SVG downloads.'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid items-center gap-6 rounded-2xl border border-[#E4E0D8] bg-[#FAF9F6] p-5 md:grid-cols-12">
            {/* QR Visual */}
            <div className="flex flex-col items-center md:col-span-5">
              <div className="rounded-2xl border border-[#D8D3C8] bg-white p-3 shadow-sm">
                <canvas
                  ref={canvasRef}
                  aria-label={
                    lang === 'hi'
                      ? 'M N CONSTRUCTION AND PAINT WORKS इंस्टॉल QR कोड'
                      : 'M N CONSTRUCTION AND PAINT WORKS Install QR Code'
                  }
                  className="block h-52 w-52 sm:h-56 sm:w-56"
                />
              </div>

              <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-[#5F5D57]">
                <input
                  type="checkbox"
                  checked={includeLogoInQr}
                  onChange={(e) => setIncludeLogoInQr(e.target.checked)}
                  className="h-4 w-4 accent-[#1F4D3A]"
                />
                {lang === 'hi'
                  ? 'QR के बीच में M N CONSTRUCTION AND PAINT WORKS लोगो रखें (ECC-H)'
                  : 'Include M N CONSTRUCTION AND PAINT WORKS logo in QR center (High ECC)'}
              </label>

              {qrError && (
                <p className="mt-2 text-xs text-red-700">
                  {lang === 'hi'
                    ? 'QR कोड बनाने में समस्या आई।'
                    : 'Unable to render QR code in this browser.'}
                </p>
              )}
            </div>

            {/* URL + Share / Copy / Download Controls */}
            <div className="space-y-4 md:col-span-7">
              <div>
                <p className="text-xs font-semibold text-[#5F5D57]">
                  {lang === 'hi' ? 'लाइव ऐप लिंक' : 'Live App Link'}
                </p>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#D8D3C8] bg-white px-3.5 py-2.5">
                  <span className="font-mono-num min-w-0 flex-1 truncate text-xs font-semibold text-[#1C1B18] sm:text-sm">
                    {deployedUrl}
                  </span>
                  <a
                    href={deployedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={lang === 'hi' ? 'लिंक खोलें' : 'Open link'}
                    className="shrink-0 text-[#1F4D3A] hover:opacity-80"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
                <p className="mt-1.5 text-xs text-[#5F5D57]">
                  {lang === 'hi'
                    ? 'अपने फ़ोन के कैमरे से यह QR स्कैन करके सीधे यह पब्लिश्ड M N CONSTRUCTION AND PAINT WORKS साइट खोलें।'
                    : 'Scan with any phone camera to open this exact published M N CONSTRUCTION AND PAINT WORKS address.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2 text-xs font-semibold text-[#1C1B18] transition-colors hover:bg-[#EDEAE2]"
                >
                  {copiedLink ? (
                    <Check className="h-4 w-4 text-[#1F4D3A]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 text-[#1F4D3A]" aria-hidden="true" />
                  )}
                  {copiedLink
                    ? lang === 'hi'
                      ? 'लिंक कॉपी हो गया'
                      : 'Link Copied'
                    : lang === 'hi'
                      ? 'ऐप लिंक कॉपी करें'
                      : 'Copy App Link'}
                </button>

                <button
                  type="button"
                  onClick={handleShareApp}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2 text-xs font-semibold text-[#1C1B18] transition-colors hover:bg-[#EDEAE2]"
                >
                  <Share2 className="h-4 w-4 text-[#1F4D3A]" aria-hidden="true" />
                  {lang === 'hi' ? 'ऐप शेयर करें' : 'Share App'}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-4 py-2 text-xs font-semibold text-[#F7F5F0] transition-colors hover:bg-[#16382A]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {lang === 'hi' ? 'QR कोड डाउनलोड (PNG)' : 'Download QR Code (PNG)'}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  disabled={!svgMarkup}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#1C1B18] bg-white px-4 py-2 text-xs font-semibold text-[#1C1B18] transition-colors hover:bg-[#EDEAE2] disabled:opacity-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {lang === 'hi' ? 'SVG डाउनलोड' : 'Download SVG'}
                </button>
              </div>

              {shareFeedback && (
                <p className="text-xs font-medium text-[#1F4D3A]">{shareFeedback}</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bilingual Device Installation Instructions */}
      <h3 className="mt-7 text-xs font-semibold text-[#5F5D57]">
        {t.helpPage.deviceStepsTitle}
      </h3>
      <div className="mt-3 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4">
          <h4 className="font-display text-sm font-semibold text-[#1C1B18]">
            {t.pwa.androidTitle}
          </h4>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#5F5D57]">
            {t.pwa.androidSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4">
          <h4 className="font-display text-sm font-semibold text-[#1C1B18]">
            {t.pwa.iosTitle}
          </h4>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#5F5D57]">
            {t.pwa.iosSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4">
          <h4 className="font-display text-sm font-semibold text-[#1C1B18]">
            {t.pwa.desktopTitle}
          </h4>
          <p className="mt-2 text-xs leading-relaxed text-[#5F5D57]">
            {t.pwa.desktopDesc}
          </p>
        </div>
      </div>

      {/* Transparent PWA vs Native Store App / No-APK Disclosure */}
      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E4E0D8] bg-[#EDEAE2] p-3.5 text-xs leading-relaxed text-[#5F5D57]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4D3A]" aria-hidden="true" />
        <p>
          {lang === 'hi'
            ? '“ऐप इंस्टॉल करें” बटन आपके डिवाइस पर केवल इस वेबसाइट (PWA) को जोड़ता है — यह कोई APK फ़ाइल डाउनलोड नहीं करता। Google Play Store या Apple App Store पर अलग से मोबाइल ऐप पब्लिश करने की प्रक्रिया अलग होती है।'
            : '“Install App” adds the M N CONSTRUCTION AND PAINT WORKS website (PWA) to your device where supported—there is no APK download. Publishing a separate Android Google Play or iOS App Store app is a different process.'}
        </p>
      </div>
    </section>
  );
};
