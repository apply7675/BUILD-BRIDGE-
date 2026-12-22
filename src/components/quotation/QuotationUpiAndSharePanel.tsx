import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MessageCircle,
  QrCode,
  Save,
  Share2,
  ShieldCheck,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import type { QuotationDocument } from '../../types/quotation';
import type { GeneratedPdfResult } from '../../utils/quotationPdfGenerator';
import { formatINR } from '../../utils/toolExportHelpers';
import {
  clearSavedUpiDefaults,
  computeAdvanceSummary,
  formatWhatsAppQuotationMessage,
  loadSavedUpiDefaults,
  saveUpiDefaults,
  validateIndianMobile,
  validateUploadedImageFile,
  validateUpiId,
} from '../../utils/upiPaymentHelpers';

interface QuotationUpiAndSharePanelProps {
  doc: QuotationDocument;
  grandTotal: number;
  isHi: boolean;
  upiUri: string | null;
  upiQrDataUrl: string | null;
  previewPdf: GeneratedPdfResult | null;
  onUpdate: (updater: (prev: QuotationDocument) => QuotationDocument) => void;
  onNotify: (msg: string) => void;
  onGeneratePdfIfNeeded: () => Promise<GeneratedPdfResult | null>;
}

const PROMO_VIDEOS = [
  {
    id: 'vid-painting-intro',
    titleHi: 'पेंटिंग कार्य परिचय वीडियो',
    titleEn: 'Wall Painting Showcase Video',
    src: '/assets/aistudio/WhatsApp_Video_2026-12-20_at_10.33.11_AM_bf9a9aee.mp4',
  },
  {
    id: 'vid-polish-pu',
    titleHi: 'ड्यूको, PU व वुड पॉलिश सैंपल वीडियो',
    titleEn: 'Duco, PU & Wood Polish Sample Video',
    src: '/assets/aistudio/WhatsApp_Video_2026-12-20_at_10.33.46_AM_1ce6f2e7.mp4',
  },
];

export const QuotationUpiAndSharePanel: React.FC<QuotationUpiAndSharePanelProps> = ({
  doc,
  grandTotal,
  isHi,
  upiUri,
  upiQrDataUrl,
  previewPdf,
  onUpdate,
  onNotify,
  onGeneratePdfIfNeeded,
}) => {
  const qrUploadRef = useRef<HTMLInputElement | null>(null);
  const [hasSavedUpi, setHasSavedUpi] = useState(() => Boolean(loadSavedUpiDefaults()));
  const [qrUploadErr, setQrUploadErr] = useState('');
  const [promoConsent, setPromoConsent] = useState(false);

  const advanceSummary = computeAdvanceSummary(grandTotal, doc);
  const upiValidation = validateUpiId(doc.upiId);
  const mobileValidation = validateIndianMobile(doc.clientPhone);

  const usingUploadedQr = Boolean(doc.useCustomUploadedQr && doc.upiQrUploadDataUrl);
  const activeQrSrc = usingUploadedQr
    ? doc.upiQrUploadDataUrl || null
    : upiValidation.isValid && advanceSummary.advancePayable > 0
      ? upiQrDataUrl
      : null;

  const siteUrl =
    doc.companyWebsite?.trim() ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://buildbridge.in');

  const waMessage = formatWhatsAppQuotationMessage({
    doc,
    grandTotal,
    advancePayable: advanceSummary.advancePayable,
    remainingBalance:
      advanceSummary.amountReceived > 0
        ? advanceSummary.remainingAfterReceived
        : advanceSummary.remainingAfterAdvance,
    upiUri,
    siteUrl,
    includePdfNote: true,
    formatAmount: formatINR,
  });

  const waHref = mobileValidation.isValid
    ? `https://wa.me/${mobileValidation.waNumber}?text=${encodeURIComponent(waMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

  const emailSubject = encodeURIComponent(
    `${doc.docType} ${doc.quoteNumber || ''} — ${doc.companyName || 'BuildBridge'}`,
  );
  const emailBody = encodeURIComponent(waMessage);
  const mailtoHref = `mailto:${encodeURIComponent(doc.clientEmail || '')}?subject=${emailSubject}&body=${emailBody}`;

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} ${isHi ? 'कॉपी हो गया।' : 'copied.'}`);
    } catch {
      onNotify(isHi ? 'कॉपी नहीं हो पाया — कृपया मैनुअल कॉपी करें।' : 'Copy failed — please copy manually.');
    }
  };

  const handleSaveUpiDefaults = () => {
    if (!upiValidation.isValid) {
      onNotify(upiValidation.error || 'Enter a valid UPI ID first.');
      return;
    }
    saveUpiDefaults({
      upiId: upiValidation.normalized,
      upiPayeeName: doc.upiPayeeName || doc.companyName || '',
      upiNote: doc.upiNote || '',
      upiInstructions: doc.upiInstructions || '',
      upiQrUploadDataUrl: doc.upiQrUploadDataUrl || '',
    });
    setHasSavedUpi(true);
    onNotify(isHi ? 'UPI विवरण भविष्य के कोटेशन के लिए सहेजे गए।' : 'UPI details saved for future quotations.');
  };

  const handleLoadUpiDefaults = () => {
    const saved = loadSavedUpiDefaults();
    if (!saved) return;
    onUpdate((p) => ({
      ...p,
      upiId: saved.upiId,
      upiPayeeName: saved.upiPayeeName,
      upiNote: saved.upiNote,
      upiInstructions: saved.upiInstructions,
      upiQrUploadDataUrl: saved.upiQrUploadDataUrl || p.upiQrUploadDataUrl,
    }));
    onNotify(isHi ? 'सहेजे गए UPI विवरण लोड हुए।' : 'Loaded saved UPI details.');
  };

  const handleClearUpiDefaults = () => {
    clearSavedUpiDefaults();
    setHasSavedUpi(false);
    onNotify(isHi ? 'सहेजे गए UPI विवरण हटाए गए।' : 'Cleared saved UPI defaults.');
  };

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQrUploadErr('');
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const check = validateUploadedImageFile(file);
    if (!check.valid) {
      setQrUploadErr(check.error || 'Unsupported file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdate((p) => ({
          ...p,
          upiQrUploadDataUrl: reader.result as string,
          useCustomUploadedQr: true,
        }));
        onNotify(isHi ? 'कस्टम QR इमेज जोड़ी गई।' : 'Custom QR image uploaded.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadQrPng = () => {
    if (!activeQrSrc) return;
    const a = document.createElement('a');
    a.href = activeQrSrc;
    a.download = `upi-qr-${(doc.quoteNumber || 'quotation').replace(/[^a-zA-Z0-9_-]/g, '-')}.png`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => a.remove(), 400);
    onNotify(isHi ? 'UPI QR PNG डाउनलोड हो रहा है।' : 'UPI QR PNG downloaded.');
  };

  const handleNativeSharePdf = async () => {
    const result = previewPdf || (await onGeneratePdfIfNeeded());
    if (!result) return;
    const pdfFile = new File([result.blob], result.filename, { type: 'application/pdf' });
    if (
      typeof navigator !== 'undefined' &&
      'canShare' in navigator &&
      navigator.canShare({ files: [pdfFile] })
    ) {
      try {
        await navigator.share({
          files: [pdfFile],
          title: result.filename,
          text: waMessage,
        });
        onNotify(isHi ? 'PDF शेयर विंडो खोली गई।' : 'Share sheet opened with PDF attached.');
        return;
      } catch {
        // User cancelled or share failed — fall through to manual notice
      }
    }
    // Honest manual fallback
    const a = document.createElement('a');
    a.href = result.blobUrl;
    a.download = result.filename;
    a.click();
    onNotify(
      isHi
        ? 'इस ब्राउज़र में सीधी PDF शेयरिंग उपलब्ध नहीं है। PDF डाउनलोड कर दिया गया है—अब इसे WhatsApp पर मैनुअल अटैच करें।'
        : 'Direct PDF file sharing is not supported in this browser. The PDF has been downloaded so you can attach it manually in WhatsApp.',
    );
  };

  const handleNativeShareQr = async () => {
    if (!activeQrSrc) return;
    try {
      const resp = await fetch(activeQrSrc);
      const blob = await resp.blob();
      const qrFile = new File([blob], `upi-qr-${doc.quoteNumber || 'quote'}.png`, {
        type: blob.type || 'image/png',
      });
      if (
        typeof navigator !== 'undefined' &&
        'canShare' in navigator &&
        navigator.canShare({ files: [qrFile] })
      ) {
        await navigator.share({
          files: [qrFile],
          title: 'UPI Payment QR',
          text: `UPI ID: ${upiValidation.normalized}\nAmount: ${formatINR(advanceSummary.advancePayable)}\nQuote: ${doc.quoteNumber || ''}`,
        });
        return;
      }
    } catch {
      // Fallback to download
    }
    handleDownloadQrPng();
    onNotify(
      isHi
        ? 'QR इमेज डाउनलोड हो गई — इसे WhatsApp में मैनुअल अटैच करें।'
        : 'QR image downloaded — attach it manually in WhatsApp.',
    );
  };

  return (
    <div className="space-y-4">
      {/* CUSTOM UPI ID & DYNAMIC QR SETTINGS */}
      <div className="rounded-2xl border border-[#E4E0D8] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <QrCode className="h-4 w-4 text-[#0B3D2E]" />
            <h2 className="font-display text-sm font-bold text-[#0B3D2E]">
              {isHi ? 'कस्टम UPI ID और डायनेमिक QR कोड' : 'Custom UPI ID & Dynamic QR Code'}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10.5px]">
            {hasSavedUpi && (
              <>
                <button
                  type="button"
                  onClick={handleLoadUpiDefaults}
                  className="font-semibold text-[#0B3D2E] hover:underline"
                >
                  {isHi ? 'सेव UPI लोड' : 'Load Saved'}
                </button>
                <button
                  type="button"
                  onClick={handleClearUpiDefaults}
                  className="text-red-700 hover:underline"
                >
                  {isHi ? 'हटाएँ' : 'Clear Saved'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleSaveUpiDefaults}
              className="inline-flex items-center gap-1 rounded-md border border-[#0B3D2E]/40 bg-[#FAF9F6] px-2 py-0.5 font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
            >
              <Save className="h-3 w-3" />
              {isHi ? 'UPI सेव करें' : 'Save UPI'}
            </button>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <label className="text-[11px] font-medium text-[#5F5D57]">
            {isHi ? 'UPI ID / VPA' : 'UPI ID / VPA'}
            <input
              type="text"
              value={doc.upiId || ''}
              onChange={(e) => onUpdate((p) => ({ ...p, upiId: e.target.value }))}
              placeholder="yourbusiness@upi"
              className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 font-mono-num text-xs text-[#202522]"
            />
          </label>
          <label className="text-[11px] font-medium text-[#5F5D57]">
            {isHi ? 'खाताधारक / व्यवसाय नाम' : 'Account Holder / Business Name'}
            <input
              type="text"
              value={doc.upiPayeeName || ''}
              onChange={(e) => onUpdate((p) => ({ ...p, upiPayeeName: e.target.value }))}
              placeholder={doc.companyName || (isHi ? 'प्राप्तकर्ता का नाम' : 'Beneficiary display name')}
              className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs text-[#202522]"
            />
          </label>
          <label className="text-[11px] font-medium text-[#5F5D57]">
            {isHi ? 'पेमेंट नोट (वैकल्पिक)' : 'Payment Note (optional)'}
            <input
              type="text"
              value={doc.upiNote || ''}
              onChange={(e) => onUpdate((p) => ({ ...p, upiNote: e.target.value }))}
              placeholder={`Advance for ${doc.quoteNumber || 'Quotation'}`}
              className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs text-[#202522]"
            />
          </label>
          <label className="text-[11px] font-medium text-[#5F5D57]">
            {isHi ? 'भुगतान निर्देश (वैकल्पिक)' : 'Payment Instructions (optional)'}
            <input
              type="text"
              value={doc.upiInstructions || ''}
              onChange={(e) => onUpdate((p) => ({ ...p, upiInstructions: e.target.value }))}
              placeholder={isHi ? 'भुगतान स्क्रीनशॉट WhatsApp पर भेजें' : 'Share payment screenshot after transfer'}
              className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs text-[#202522]"
            />
          </label>
        </div>

        {/* Live Validation State */}
        {doc.upiId?.trim() ? (
          upiValidation.isValid ? (
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
              <Check className="h-3.5 w-3.5" />
              {isHi
                ? `मान्य UPI ID: ${upiValidation.normalized}`
                : `Valid UPI ID: ${upiValidation.normalized}`}
            </p>
          ) : (
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {upiValidation.error}
            </p>
          )
        ) : (
          <p className="text-[10.5px] text-[#707873]">
            {isHi
              ? 'QR कोड तभी बनेगा जब आप सही UPI ID और ₹0 से अधिक अग्रिम राशि दर्ज करेंगे।'
              : 'Dynamic QR code appears only when a valid UPI ID and advance amount above ₹0 are entered.'}
          </p>
        )}

        {/* Optional Static QR Image Upload */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEAE2] bg-[#FAF9F6] p-2.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => qrUploadRef.current?.click()}
              className="inline-flex items-center gap-1 rounded border border-[#D8D3C8] bg-white px-2.5 py-1 font-semibold text-[#202522] hover:border-[#0B3D2E]"
            >
              <Upload className="h-3 w-3" />
              {doc.upiQrUploadDataUrl
                ? isHi ? 'QR बदलें' : 'Replace Uploaded QR'
                : isHi ? 'अपना QR इमेज अपलोड' : 'Upload QR Image (Optional)'}
            </button>
            {doc.upiQrUploadDataUrl && (
              <>
                <label className="inline-flex items-center gap-1.5 font-medium text-[#5F5D57]">
                  <input
                    type="checkbox"
                    checked={Boolean(doc.useCustomUploadedQr)}
                    onChange={(e) =>
                      onUpdate((p) => ({ ...p, useCustomUploadedQr: e.target.checked }))
                    }
                  />
                  {isHi ? 'अपलोडेड QR दिखाएँ' : 'Use uploaded QR'}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((p) => ({
                      ...p,
                      upiQrUploadDataUrl: '',
                      useCustomUploadedQr: false,
                    }))
                  }
                  className="text-red-700 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
          <input
            ref={qrUploadRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleQrUpload}
            className="hidden"
          />
          {qrUploadErr && <span className="font-semibold text-red-700">{qrUploadErr}</span>}
        </div>

        {/* Live Scannable QR Preview + Actions */}
        {activeQrSrc && (
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#0B3D2E]/25 bg-[#F4F8F6] p-3">
            <img
              src={activeQrSrc}
              alt="Scannable UPI QR Code"
              className="h-24 w-24 shrink-0 rounded-lg border border-[#D8D3C8] bg-white p-1 object-contain"
            />
            <div className="min-w-0 flex-1 space-y-2 text-[11px]">
              <p className="font-bold text-[#0B3D2E]">
                {usingUploadedQr
                  ? isHi ? 'कस्टम अपलोडेड UPI QR सक्रिय' : 'Custom uploaded QR active'
                  : isHi
                    ? `अग्रिम राशि QR तैयार: ${formatINR(advanceSummary.advancePayable)}`
                    : `Dynamic Advance QR Ready: ${formatINR(advanceSummary.advancePayable)}`}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={handleDownloadQrPng}
                  className="inline-flex items-center gap-1 rounded bg-[#0B3D2E] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#072B20]"
                >
                  <Download className="h-3 w-3" />
                  {isHi ? 'QR डाउनलोड' : 'Download QR'}
                </button>
                {upiValidation.isValid && (
                  <button
                    type="button"
                    onClick={() => handleCopy(upiValidation.normalized, 'UPI ID')}
                    className="inline-flex items-center gap-1 rounded border border-[#0B3D2E] bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#0B3D2E]"
                  >
                    <Copy className="h-3 w-3" />
                    {isHi ? 'UPI कॉपी' : 'Copy UPI ID'}
                  </button>
                )}
                {upiUri && (
                  <button
                    type="button"
                    onClick={() => handleCopy(upiUri, isHi ? 'UPI लिंक' : 'UPI Link')}
                    className="inline-flex items-center gap-1 rounded border border-[#D8D3C8] bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#202522]"
                  >
                    <Copy className="h-3 w-3" />
                    {isHi ? 'UPI लिंक कॉपी' : 'Copy UPI Link'}
                  </button>
                )}
              </div>
              <p className="flex items-start gap-1 text-[10px] text-[#5F5D57]">
                <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-[#0B3D2E]" />
                <span>
                  {isHi
                    ? 'सुरक्षा सूचना: कोई UPI PIN/OTP नहीं सहेजा जाता। QR स्कैन होने से भुगतान की स्वतः पुष्टि नहीं होती।'
                    : 'Security: No UPI PINs, OTPs, or passwords are stored. Scanning a QR does not confirm payment.'}
                </span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* WHATSAPP, EMAIL & PROMO MEDIA SHARING HUB */}
      <div className="rounded-2xl border border-[#E4E0D8] bg-white p-4 space-y-3">
        <div className="flex items-center gap-1.5">
          <MessageCircle className="h-4 w-4 text-[#0B3D2E]" />
          <h2 className="font-display text-sm font-bold text-[#0B3D2E]">
            {isHi ? 'WhatsApp व भुगतान शेयरिंग' : 'WhatsApp, Email & Payment Sharing'}
          </h2>
        </div>

        <div className="text-[11px]">
          {doc.clientPhone?.trim() ? (
            mobileValidation.isValid ? (
              <p className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                <Check className="h-3.5 w-3.5" />
                {isHi
                  ? `मान्य ग्राहक नंबर: +91 ${mobileValidation.digits}`
                  : `Validated customer mobile: +91 ${mobileValidation.digits}`}
              </p>
            ) : (
              <p className="inline-flex items-center gap-1 font-semibold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" />
                {mobileValidation.error}
              </p>
            )
          ) : (
            <p className="text-[#707873]">
              {isHi
                ? 'सीधे ग्राहक चैट खोलने के लिए ऊपर "ग्राहक मोबाइल" भरें (अभी बिना नंबर का WhatsApp शेयर उपलब्ध है)।'
                : 'Enter Customer Phone above to open their exact WhatsApp chat (currently opens general WhatsApp picker).'}
            </p>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleNativeSharePdf}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#0B3D2E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#072B20]"
          >
            <Share2 className="h-3.5 w-3.5 text-[#C99A35]" />
            {isHi ? 'PDF शेयर करें' : 'Share Quotation PDF'}
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#1A6B4A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#14553B]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {isHi ? 'WhatsApp पर भेजें' : 'Share on WhatsApp'}
          </a>

          {activeQrSrc && (
            <button
              type="button"
              onClick={handleNativeShareQr}
              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[#0B3D2E] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
            >
              <QrCode className="h-3.5 w-3.5" />
              {isHi ? 'UPI QR इमेज शेयर' : 'Share UPI QR Image'}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleCopy(waMessage, isHi ? 'संदेश' : 'WhatsApp & Payment Message')}
            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <Copy className="h-3.5 w-3.5" />
            {isHi ? 'पूरा संदेश कॉपी' : 'Copy Full Message'}
          </button>

          <button
            type="button"
            onClick={() =>
              handleCopy(
                typeof window !== 'undefined' ? window.location.href : siteUrl,
                isHi ? 'कोटेशन लिंक' : 'Quotation Link',
              )
            }
            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {isHi ? 'लिंक कॉपी' : 'Copy Quotation Link'}
          </button>

          <a
            href={mailtoHref}
            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <Mail className="h-3.5 w-3.5" />
            {isHi ? 'ईमेल से भेजें' : 'Email Quotation'}
          </a>
        </div>

        <p className="text-[10px] leading-relaxed text-[#707873]">
          {isHi
            ? 'नोट: कोई भी संदेश स्वतः नहीं भेजा जाता। WhatsApp क्लिक-टू-चैट केवल संदेश भरकर खोलता है—PDF फ़ाइल को यदि डायरेक्ट शेयर उपलब्ध न हो तो डाउनलोड कर मैनुअल अटैच करें।'
            : 'Note: Messages are never sent automatically. WhatsApp click-to-chat opens with prepared text; it does not claim a PDF is attached—attach the downloaded PDF manually if your browser lacks direct file sharing.'}
        </p>

        {/* Consent-Gated Promotional Media Sharing */}
        <div className="space-y-2 border-t border-[#E4E0D8] pt-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0B3D2E]">
            <Video className="h-3.5 w-3.5" />
            <span>
              {isHi
                ? 'प्रचार वीडियो व कंपनी मीडिया (सहमति आधारित)'
                : 'Promotional Videos & Media (Consent Required)'}
            </span>
          </div>
          <label className="flex items-start gap-2 rounded-lg border border-[#EDEAE2] bg-[#FAF9F6] p-2 text-[10.5px] text-[#5F5D57]">
            <input
              type="checkbox"
              checked={promoConsent}
              onChange={(e) => setPromoConsent(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              {isHi
                ? 'मैं पुष्टि करता/करती हूँ कि ग्राहक ने प्रचार वीडियो व प्रोजेक्ट जानकारी प्राप्त करने की सहमति दी है।'
                : 'I confirm the customer has consented to receive promotional videos and company details.'}
            </span>
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            {PROMO_VIDEOS.map((vid) => (
              <div
                key={vid.id}
                className="flex flex-col justify-between gap-2 rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] p-2 text-[10.5px]"
              >
                <p className="font-semibold text-[#202522]">
                  {isHi ? vid.titleHi : vid.titleEn}
                </p>
                <div className="flex gap-1.5">
                  <a
                    href={promoConsent ? vid.src : undefined}
                    download={promoConsent ? `${vid.id}.mp4` : undefined}
                    aria-disabled={!promoConsent}
                    onClick={(e) => {
                      if (!promoConsent) {
                        e.preventDefault();
                        onNotify(
                          isHi
                            ? 'पहले ग्राहक सहमति बॉक्स चेक करें।'
                            : 'Check customer consent above before sharing promotional media.',
                        );
                      }
                    }}
                    className={`inline-flex flex-1 items-center justify-center gap-1 rounded px-2 py-1 font-semibold ${
                      promoConsent
                        ? 'bg-[#0B3D2E] text-white hover:bg-[#072B20]'
                        : 'cursor-not-allowed bg-[#D8D3C8] text-[#5F5D57]'
                    }`}
                  >
                    <Download className="h-3 w-3" />
                    {isHi ? 'डाउनलोड MP4' : 'Download'}
                  </a>
                  <button
                    type="button"
                    disabled={!promoConsent}
                    onClick={() =>
                      handleCopy(
                        `${window.location.origin}${vid.src}`,
                        isHi ? 'वीडियो लिंक' : 'Video Link',
                      )
                    }
                    className="rounded border border-[#D8D3C8] bg-white px-2 py-1 font-semibold text-[#202522] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
