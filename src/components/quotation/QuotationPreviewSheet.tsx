import React from 'react';
import { Globe, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import {
  computeQuotationTotals,
  type LogoMode,
  type LogoPosition,
  type QuotationDocument,
  type QuotationSection,
  type SignatureBlock,
} from '../../types/quotation';
import { getTemplateById } from '../../data/quotationTemplates';
import { formatINR } from '../../utils/toolExportHelpers';
import {
  computeMilestoneAmounts,
  getStandardPaymentMilestones,
  validatePaymentScheduleTotal,
} from '../../utils/quotationDefaults';
import { computeAdvanceSummary, validateUpiId } from '../../utils/upiPaymentHelpers';

interface QuotationPreviewSheetProps {
  doc: QuotationDocument;
  compact?: boolean;
  forPdfExport?: boolean;
  upiQrDataUrl?: string | null;
}

const hasRealSignature = (block: SignatureBlock): boolean => {
  if (block.mode === 'drawn' && block.imageDataUrl) return true;
  if (block.mode === 'uploaded' && block.imageDataUrl) return true;
  if (block.mode === 'typed' && Boolean(block.typedName?.trim())) return true;
  return false;
};

export const QuotationPreviewSheet: React.FC<QuotationPreviewSheetProps> = ({
  doc,
  compact = false,
  forPdfExport = false,
  upiQrDataUrl = null,
}) => {
  const tpl = getTemplateById(doc.templateId);
  const totals = computeQuotationTotals(doc);
  const primary = doc.customPrimaryColor || tpl.primaryColor;
  const accent = doc.customAccentColor || tpl.accentColor;
  const isDark = tpl.visualStyle === 'premium-gold';
  const style = tpl.visualStyle;
  const isHi = doc.docLang === 'hi';

  const effectiveSchedule =
    doc.paymentSchedule && doc.paymentSchedule.length > 0
      ? doc.paymentSchedule
      : getStandardPaymentMilestones(doc.docLang);

  const scheduleValidation = validatePaymentScheduleTotal(effectiveSchedule);
  const milestoneCalc = computeMilestoneAmounts(totals.grandTotal, effectiveSchedule);
  const advanceSummary = computeAdvanceSummary(totals.grandTotal, doc);

  const upiValidation = validateUpiId(doc.upiId);
  const usingUploadedQr = Boolean(doc.useCustomUploadedQr && doc.upiQrUploadDataUrl);
  const activeQrSrc = usingUploadedQr
    ? doc.upiQrUploadDataUrl || null
    : upiValidation.isValid && advanceSummary.advancePayable > 0
      ? upiQrDataUrl
      : null;

  const effectiveLogoMode: LogoMode = doc.logoMode
    ? doc.logoMode
    : doc.logoDataUrl
      ? 'custom'
      : 'buildbridge';
  const effectiveLogoPos: LogoPosition = doc.logoPosition || 'left';
  const logoSizePx = Math.min(96, Math.max(36, Number(doc.logoSizePx) || 52));
  const defaultBrandLogoSrc = isDark ? '/brand/logo-dark.svg' : '/brand/logo.svg';

  const fontClass =
    doc.fontFamily === 'serif'
      ? 'font-serif'
      : doc.fontFamily === 'mono'
        ? 'font-mono'
        : 'font-sans';

  const explicitFontFamily =
    doc.fontFamily === 'serif'
      ? 'Georgia, "Noto Sans Devanagari", serif'
      : doc.fontFamily === 'mono'
        ? '"JetBrains Mono", "Noto Sans Devanagari", ui-monospace, monospace'
        : '"DM Sans", "Noto Sans Devanagari", -apple-system, BlinkMacSystemFont, sans-serif';

  const scaleClass =
    doc.fontScale === 'compact'
      ? 'text-[11px]'
      : doc.fontScale === 'large'
        ? 'text-[13px]'
        : 'text-[12px]';

  const hasMultiPageSummary = doc.showSummaryPage && doc.sections.length > 0;
  const totalPages =
    doc.sections.length > 1
      ? doc.sections.filter((s, idx) => idx === 0 || s.pageBreakBefore).length +
        (hasMultiPageSummary ? 1 : 0)
      : hasMultiPageSummary
        ? 2
        : 1;

  // Group sections into printable pages respecting pageBreakBefore
  const sectionPages: QuotationSection[][] = [];
  doc.sections.forEach((sec, idx) => {
    if (idx === 0 || sec.pageBreakBefore) {
      sectionPages.push([sec]);
    } else {
      sectionPages[sectionPages.length - 1].push(sec);
    }
  });
  if (sectionPages.length === 0) {
    sectionPages.push([]);
  }

  const pageCardBase = isDark
    ? 'bg-[#17191A] text-[#F4EFE4] border border-[#3E392C]'
    : 'bg-white text-[#1C1B18] border border-[#DDD8CE]';

  const mutedText = isDark ? 'text-[#C2B9A5]' : 'text-[#555B58]';
  const tableBorder = isDark ? 'border-[#4A4331]' : 'border-[#D1D5D2]';
  const sigLineColor = isDark ? '#7A6F55' : '#333333';

  const renderLogoImages = () => {
    if (effectiveLogoMode === 'none') return null;

    if (effectiveLogoMode === 'custom' && doc.logoDataUrl) {
      return (
        <div
          className={`flex items-center gap-2 ${
            effectiveLogoPos === 'center' ? 'justify-center' : effectiveLogoPos === 'right' ? 'justify-end' : 'justify-start'
          }`}
        >
          <img
            src={doc.logoDataUrl}
            alt={doc.companyName || 'Company Logo'}
            style={{
              height: `${logoSizePx}px`,
              maxWidth: `${Math.round(logoSizePx * 2.8)}px`,
            }}
            className="w-auto shrink-0 object-contain"
          />
          {doc.showBothLogos && (
            <img
              src={defaultBrandLogoSrc}
              alt="M N CONSTRUCTION AND PAINT WORKS"
              style={{
                height: `${Math.max(28, Math.round(logoSizePx * 0.62))}px`,
                maxWidth: '150px',
              }}
              className="w-auto shrink-0 object-contain opacity-90"
            />
          )}
        </div>
      );
    }

    // Default M N CONSTRUCTION AND PAINT WORKS vector logo
    return (
      <img
        src={defaultBrandLogoSrc}
        alt="M N CONSTRUCTION AND PAINT WORKS"
        style={{
          height: `${Math.min(60, Math.max(32, Math.round(logoSizePx * 0.78)))}px`,
          maxWidth: '210px',
        }}
        className="w-auto shrink-0 object-contain"
      />
    );
  };

  const renderPageHeader = (pageIdx: number) => {
    const contactStack = (
      <div
        className={`space-y-1 text-[10.5px] leading-snug ${
          isDark
            ? 'text-[#E3DAC6]'
            : style === 'modern-corporate'
              ? 'text-white'
              : 'text-[#2D3330]'
        }`}
      >
        {doc.companyPhone && (
          <div className="flex items-center justify-end gap-1.5">
            <Phone className="h-3 w-3 shrink-0" />
            <span className="font-mono-num">{doc.companyPhone}</span>
          </div>
        )}
        {doc.companyEmail && (
          <div className="flex items-center justify-end gap-1.5">
            <Mail className="h-3 w-3 shrink-0" />
            <span className="break-all">{doc.companyEmail}</span>
          </div>
        )}
        {doc.companyWebsite && (
          <div className="flex items-center justify-end gap-1.5">
            <Globe className="h-3 w-3 shrink-0" />
            <span className="break-all">{doc.companyWebsite}</span>
          </div>
        )}
      </div>
    );

    const renderedLogos = renderLogoImages();

    const companyIdentity = (
      <div
        className={`min-w-0 break-words ${
          effectiveLogoPos === 'center' ? 'text-center' : 'text-left'
        }`}
      >
        <p
          className="font-display text-base font-extrabold leading-snug tracking-tight sm:text-lg"
          style={{ color: isDark ? accent : primary }}
        >
          {doc.companyName || (isHi ? 'आपकी कंपनी का नाम' : 'M N CONSTRUCTION AND PAINT WORKS')}
        </p>
        {doc.proprietorName && (
          <p className={`text-[10.5px] font-medium leading-snug ${mutedText}`}>
            {isHi ? 'प्रो. / प्रतिनिधि:' : 'Prop.:'} {doc.proprietorName}
          </p>
        )}
      </div>
    );

    const headerTopContent =
      effectiveLogoPos === 'center' ? (
        <div className="space-y-2.5 pb-3">
          {renderedLogos && <div className="flex justify-center">{renderedLogos}</div>}
          <div className="grid grid-cols-12 items-start gap-3">
            <div className="col-span-7 text-left">
              <p
                className="font-display text-base font-extrabold leading-snug tracking-tight sm:text-lg"
                style={{ color: isDark ? accent : primary }}
              >
                {doc.companyName || (isHi ? 'आपकी कंपनी का नाम' : 'M N CONSTRUCTION AND PAINT WORKS')}
              </p>
              {doc.proprietorName && (
                <p className={`text-[10.5px] font-medium leading-snug ${mutedText}`}>
                  {isHi ? 'प्रो. / प्रतिनिधि:' : 'Prop.:'} {doc.proprietorName}
                </p>
              )}
            </div>
            <div className="col-span-5 text-right">{contactStack}</div>
          </div>
        </div>
      ) : effectiveLogoPos === 'right' ? (
        <div className="grid grid-cols-12 items-start gap-4 pb-3">
          <div className="col-span-7 min-w-0 space-y-1.5">
            {companyIdentity}
            <div
              className={`space-y-0.5 text-[10.5px] leading-snug ${
                isDark ? 'text-[#E3DAC6]' : 'text-[#2D3330]'
              }`}
            >
              {doc.companyPhone && (
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3 w-3 shrink-0" />
                  <span className="font-mono-num">{doc.companyPhone}</span>
                </div>
              )}
              {doc.companyEmail && (
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3 w-3 shrink-0" />
                  <span className="break-all">{doc.companyEmail}</span>
                </div>
              )}
              {doc.companyWebsite && (
                <div className="flex items-center gap-1.5">
                  <Globe className="h-3 w-3 shrink-0" />
                  <span className="break-all">{doc.companyWebsite}</span>
                </div>
              )}
            </div>
          </div>
          <div className="col-span-5 flex justify-end">{renderedLogos}</div>
        </div>
      ) : (
        <div className="grid grid-cols-12 items-start gap-4 pb-3">
          <div className="col-span-7 flex min-w-0 flex-wrap items-center gap-3">
            {renderedLogos}
            {companyIdentity}
          </div>
          <div
            className={`col-span-5 ${
              style === 'modern-corporate' ? 'rounded-bl-2xl px-4 py-2.5 text-right' : 'text-right'
            }`}
            style={style === 'modern-corporate' ? { backgroundColor: primary } : undefined}
          >
            {contactStack}
          </div>
        </div>
      );

    return (
      <div data-pdf-block="true" className="mb-4">
        {doc.status === 'SAMPLE' && pageIdx === 0 && (
          <div
            className="mb-3 flex items-center justify-center rounded-lg border px-3 py-1.5 text-center text-[10px] font-bold uppercase tracking-[0.12em]"
            style={{
              borderColor: isDark ? accent : '#C99A35',
              backgroundColor: isDark ? 'rgba(212,165,59,0.14)' : '#FFFBEB',
              color: isDark ? accent : '#92400E',
            }}
          >
            {isHi
              ? 'डेमो सैंपल — केवल उदाहरण के लिए (कॉपी एडिट करें)'
              : 'DEMO SAMPLE — ILLUSTRATIVE EXAMPLE ONLY (EDIT A COPY TO CUSTOMIZE)'}
          </div>
        )}

        {/* Style-specific top banner */}
        {style === 'modern-corporate' ? (
          <div className="border-b pb-3" style={{ borderColor: primary }}>
            {headerTopContent}
            <div className="mt-2 flex items-center gap-3">
              <div className="h-[1.5px] flex-1" style={{ backgroundColor: primary }} />
              <h2
                className="font-display text-base font-extrabold tracking-[0.12em] sm:text-lg"
                style={{ color: primary }}
              >
                {doc.docType}
              </h2>
              <div className="h-[1.5px] flex-1" style={{ backgroundColor: primary }} />
            </div>
            {doc.companyAddress && (
              <p className={`mt-1.5 text-center text-[10.5px] leading-snug ${mutedText}`}>
                {doc.companyAddress}
                {doc.companyGstin ? ` · GSTIN: ${doc.companyGstin}` : ''}
              </p>
            )}
          </div>
        ) : style === 'classic-contractor' ? (
          <div>
            {headerTopContent}
            <div
              className="flex flex-wrap items-center justify-center gap-2 rounded-sm px-3 py-1.5 text-center text-[10.5px] font-medium leading-snug text-white"
              style={{ backgroundColor: primary }}
            >
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="break-words">
                {doc.companyAddress || (isHi ? 'व्यवसाय का पता' : 'Business Address')}
              </span>
              {doc.companyGstin && (
                <span className="font-mono-num opacity-95">· GSTIN: {doc.companyGstin}</span>
              )}
            </div>
            <div className="mt-3 text-center">
              <h2
                className="font-display text-base font-extrabold tracking-[0.14em] sm:text-lg"
                style={{ color: primary }}
              >
                {doc.docType}
              </h2>
            </div>
          </div>
        ) : style === 'premium-gold' ? (
          <div className="pb-2">
            {headerTopContent}
            <div className="flex items-center gap-3">
              <div className="h-[1px] flex-1" style={{ backgroundColor: accent }} />
              <h2
                className="font-display text-base font-extrabold tracking-[0.14em] sm:text-lg"
                style={{ color: accent }}
              >
                {doc.docType}
              </h2>
              <div className="h-[1px] flex-1" style={{ backgroundColor: accent }} />
            </div>
            {doc.companyAddress && (
              <p className="mt-1.5 text-center text-[10.5px] leading-snug text-[#C2B9A5]">
                {doc.companyAddress}
                {doc.companyGstin ? ` · GSTIN: ${doc.companyGstin}` : ''}
              </p>
            )}
          </div>
        ) : style === 'elegant-blue' ? (
          <div>
            {headerTopContent}
            <div className="flex items-center gap-2">
              <div className="h-[1px] flex-1" style={{ backgroundColor: tpl.borderColor }} />
              <span
                className="rounded-md px-5 py-1.5 font-display text-xs font-extrabold tracking-[0.14em] text-white"
                style={{ backgroundColor: primary }}
              >
                {doc.docType}
              </span>
              <div className="h-[1px] flex-1" style={{ backgroundColor: tpl.borderColor }} />
            </div>
            {doc.companyAddress && (
              <p className="mt-1.5 text-center text-[10.5px] leading-snug text-[#5F6B7A]">
                {doc.companyAddress}
                {doc.companyGstin ? ` · GSTIN: ${doc.companyGstin}` : ''}
              </p>
            )}
          </div>
        ) : style === 'professional-green' ? (
          <div>
            {headerTopContent}
            <div
              className="rounded-sm px-4 py-1.5 text-center font-display text-base font-extrabold tracking-[0.14em] text-white"
              style={{ backgroundColor: primary }}
            >
              {doc.docType}
            </div>
            {doc.companyAddress && (
              <p className="mt-1.5 text-center text-[10.5px] leading-snug text-[#555B58]">
                {doc.companyAddress}
                {doc.companyGstin ? ` · GSTIN: ${doc.companyGstin}` : ''}
              </p>
            )}
          </div>
        ) : (
          <div className="border-b-2 border-[#1F2937] pb-2.5">
            {headerTopContent}
            <h2 className="mt-1 text-center font-display text-base font-extrabold tracking-[0.14em] text-[#111827] sm:text-lg">
              {doc.docType}
            </h2>
            {doc.companyAddress && (
              <p className="mt-0.5 text-center text-[10.5px] leading-snug text-[#555B58]">
                {doc.companyAddress}
                {doc.companyGstin ? ` · GSTIN: ${doc.companyGstin}` : ''}
              </p>
            )}
          </div>
        )}

        {/* Client & Doc Meta */}
        <div
          className={`mt-3 grid grid-cols-12 gap-4 rounded-xl border p-3.5 ${
            isDark ? 'border-[#3E392C] bg-[#1F2122]' : 'border-[#E5E2DB] bg-[#FAF9F6]'
          }`}
        >
          <div className="col-span-7 min-w-0 space-y-1 break-words">
            <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
              {isHi ? 'प्रति (ग्राहक विवरण)' : 'To (Customer Details)'}
            </p>
            <p className="text-[12.5px] font-bold leading-snug">
              {doc.clientName || (isHi ? 'ग्राहक का नाम' : 'Client Name')}
            </p>
            {doc.clientCompany && doc.clientCompany !== doc.clientName && (
              <p className={`text-[11px] font-medium leading-snug ${mutedText}`}>
                {doc.clientCompany}
              </p>
            )}
            {doc.billingAddress && (
              <p className={`text-[10.5px] leading-snug ${mutedText}`}>{doc.billingAddress}</p>
            )}
            {doc.siteAddress && doc.siteAddress !== doc.billingAddress && (
              <p className={`text-[10.5px] leading-snug ${mutedText}`}>
                <strong>{isHi ? 'प्रोजेक्ट साइट:' : 'Project Site:'}</strong> {doc.siteAddress}
              </p>
            )}
            {(doc.clientPhone || doc.clientEmail || doc.clientGstin) && (
              <p className={`font-mono-num text-[10px] leading-snug ${mutedText}`}>
                {[
                  doc.clientPhone,
                  doc.clientEmail,
                  doc.clientGstin ? `GSTIN: ${doc.clientGstin}` : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>

          <div className="col-span-5 min-w-0 space-y-1 break-words text-right text-[11px] leading-snug">
            <p>
              <span className={mutedText}>{isHi ? 'कोटेशन क्र.:' : 'Quote No.:'} </span>
              <span className="font-mono-num font-bold">{doc.quoteNumber || '—'}</span>
            </p>
            {doc.referenceNumber && (
              <p>
                <span className={mutedText}>{isHi ? 'संदर्भ:' : 'Ref.:'} </span>
                <span className="font-mono-num">{doc.referenceNumber}</span>
              </p>
            )}
            <p>
              <span className={mutedText}>{isHi ? 'दिनांक:' : 'Date:'} </span>
              <span className="font-mono-num font-semibold">{doc.issueDate || '—'}</span>
            </p>
            {doc.validUntil && (
              <p>
                <span className={mutedText}>{isHi ? 'वैध तिथि:' : 'Valid Until:'} </span>
                <span className="font-mono-num">{doc.validUntil}</span>
              </p>
            )}
            {doc.projectName && (
              <p
                className="pt-0.5 text-[10.5px] font-bold"
                style={{ color: isDark ? accent : primary }}
              >
                {doc.projectName}
              </p>
            )}
            {doc.projectDuration && (
              <p className={`text-[10px] ${mutedText}`}>
                {isHi ? 'अनुमानित अवधि:' : 'Duration:'} {doc.projectDuration}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderSectionTable = (sec: QuotationSection, showSectionTotal = true) => {
    const secTotalObj = totals.sections.find((s) => s.sectionId === sec.id);
    const secSubtotal = secTotalObj?.sectionTotal ?? 0;

    return (
      <div key={sec.id} className="mb-5" data-pdf-table-wrap="true">
        {sec.title && (
          <div
            data-pdf-block="true"
            className="mb-2 flex flex-wrap items-baseline justify-between gap-2 border-l-4 pl-2.5"
            style={{ borderColor: isDark ? accent : primary }}
          >
            <h3
              className="font-display text-sm font-bold leading-snug tracking-tight"
              style={{ color: isDark ? accent : primary }}
            >
              {sec.title}
            </h3>
            {sec.locationNote && (
              <span className={`text-[10.5px] ${mutedText}`}>{sec.locationNote}</span>
            )}
          </div>
        )}

        <div className={forPdfExport ? '' : 'overflow-x-auto'}>
          <table
            data-pdf-table="true"
            className={`w-full border-collapse border ${tableBorder}`}
          >
            <thead data-pdf-block="true" data-pdf-thead="true">
              <tr
                style={{
                  backgroundColor: tpl.tableHeaderBg,
                  color: tpl.tableHeaderText,
                }}
              >
                <th
                  className={`border ${tableBorder} w-10 px-2 py-2.5 text-center text-[10.5px] font-bold leading-snug`}
                >
                  {isHi ? 'क्र.' : 'Sr.'}
                </th>
                <th
                  className={`border ${tableBorder} px-2.5 py-2.5 text-left text-[10.5px] font-bold leading-snug`}
                >
                  {isHi ? 'कार्य विवरण' : 'Description'}
                </th>
                {doc.showSpecColumn && (
                  <th
                    className={`border ${tableBorder} px-2 py-2.5 text-left text-[10.5px] font-bold leading-snug`}
                  >
                    {isHi ? 'विनिर्देश' : 'Spec.'}
                  </th>
                )}
                <th
                  className={`border ${tableBorder} w-16 px-2 py-2.5 text-center text-[10.5px] font-bold leading-snug`}
                >
                  {isHi ? 'इकाई' : 'Unit'}
                </th>
                <th
                  className={`border ${tableBorder} w-20 px-2 py-2.5 text-right text-[10.5px] font-bold leading-snug`}
                >
                  {isHi ? 'मात्रा' : 'Qty.'}
                </th>
                <th
                  className={`border ${tableBorder} w-20 px-2 py-2.5 text-right text-[10.5px] font-bold leading-snug`}
                >
                  {isHi ? 'दर (₹)' : 'Rate (₹)'}
                </th>
                {doc.showDiscountColumn && (
                  <th
                    className={`border ${tableBorder} w-14 px-2 py-2.5 text-right text-[10.5px] font-bold leading-snug`}
                  >
                    {isHi ? 'छूट%' : 'Disc%'}
                  </th>
                )}
                {doc.showGstColumn && doc.taxMode !== 'none' && (
                  <th
                    className={`border ${tableBorder} w-14 px-2 py-2.5 text-right text-[10.5px] font-bold leading-snug`}
                  >
                    GST%
                  </th>
                )}
                <th
                  className={`border ${tableBorder} w-28 px-2.5 py-2.5 text-right text-[10.5px] font-bold leading-snug`}
                >
                  {isHi ? 'राशि (₹)' : 'Amount (₹)'}
                </th>
              </tr>
            </thead>
            <tbody>
              {sec.items.map((item, idx) => {
                const qty = Math.max(0, Number(item.quantity) || 0);
                const rate = Math.max(0, Number(item.rate) || 0);
                const disc = Math.min(100, Math.max(0, Number(item.discountPct) || 0));
                const lineAmt = qty * rate * (1 - disc / 100);
                return (
                  <tr
                    key={item.id}
                    data-pdf-block="true"
                    className={
                      idx % 2 === 1
                        ? isDark
                          ? 'bg-[#202325]'
                          : 'bg-[#FAF9F6]'
                        : isDark
                          ? 'bg-[#17191A]'
                          : 'bg-white'
                    }
                  >
                    <td
                      className={`border ${tableBorder} px-2 py-2 text-center align-top font-mono-num leading-snug`}
                    >
                      {idx + 1}.
                    </td>
                    <td
                      className={`border ${tableBorder} px-2.5 py-2 align-top font-medium leading-relaxed break-words`}
                    >
                      {item.description || '—'}
                    </td>
                    {doc.showSpecColumn && (
                      <td
                        className={`border ${tableBorder} px-2 py-2 align-top text-[10.5px] leading-relaxed break-words ${mutedText}`}
                      >
                        {item.specification || '—'}
                      </td>
                    )}
                    <td
                      className={`border ${tableBorder} px-2 py-2 text-center align-top leading-snug ${mutedText}`}
                    >
                      {item.unit}
                    </td>
                    <td
                      className={`border ${tableBorder} px-2 py-2 text-right align-top font-mono-num leading-snug`}
                    >
                      {qty.toLocaleString('en-IN')}
                    </td>
                    <td
                      className={`border ${tableBorder} px-2 py-2 text-right align-top font-mono-num leading-snug`}
                    >
                      {rate.toLocaleString('en-IN')}
                    </td>
                    {doc.showDiscountColumn && (
                      <td
                        className={`border ${tableBorder} px-2 py-2 text-right align-top font-mono-num leading-snug`}
                      >
                        {disc > 0 ? `${disc}%` : '—'}
                      </td>
                    )}
                    {doc.showGstColumn && doc.taxMode !== 'none' && (
                      <td
                        className={`border ${tableBorder} px-2 py-2 text-right align-top font-mono-num leading-snug`}
                      >
                        {item.gstPct}%
                      </td>
                    )}
                    <td
                      className={`border ${tableBorder} px-2.5 py-2 text-right align-top font-mono-num font-semibold leading-snug`}
                    >
                      {formatINR(lineAmt)}
                    </td>
                  </tr>
                );
              })}
              {showSectionTotal && (
                <tr
                  data-pdf-block="true"
                  style={{
                    backgroundColor: isDark ? '#2A2720' : tpl.surfaceBg,
                  }}
                >
                  <td
                    colSpan={
                      5 +
                      (doc.showSpecColumn ? 1 : 0) +
                      (doc.showDiscountColumn ? 1 : 0) +
                      (doc.showGstColumn && doc.taxMode !== 'none' ? 1 : 0)
                    }
                    className={`border ${tableBorder} px-2.5 py-2 text-right font-bold leading-snug`}
                  >
                    {doc.sections.length > 1
                      ? isHi
                        ? 'अनुभाग कुल'
                        : 'Section Total'
                      : isHi
                        ? 'कुल'
                        : 'Total'}
                  </td>
                  <td
                    className={`border ${tableBorder} px-2.5 py-2 text-right font-mono-num font-extrabold leading-snug`}
                    style={{ color: isDark ? accent : primary }}
                  >
                    {formatINR(secSubtotal)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTotalsBreakdown = () => (
    <div
      data-pdf-block="true"
      className="print-break-inside-avoid flex flex-col items-end"
    >
      <div
        className={`w-full max-w-sm space-y-2 rounded-xl border p-4 ${
          isDark
            ? 'border-[#4A4331] bg-[#212324]'
            : 'border-[#D8D3C8] bg-[#FAF9F6]'
        }`}
      >
        <div className="flex justify-between gap-3 text-[11px] leading-snug">
          <span className={mutedText}>{isHi ? 'उप-योग (Subtotal)' : 'Subtotal'}</span>
          <span className="font-mono-num font-semibold">{formatINR(totals.rawSubtotal)}</span>
        </div>
        {(totals.lineDiscountTotal > 0 || totals.globalDiscountAmount > 0) && (
          <div className="flex justify-between gap-3 text-[11px] leading-snug">
            <span className={mutedText}>{isHi ? 'छूट (Discount)' : 'Discount'}</span>
            <span className="font-mono-num font-semibold" style={{ color: '#059669' }}>
              −{formatINR(totals.lineDiscountTotal + totals.globalDiscountAmount)}
            </span>
          </div>
        )}
        {doc.taxMode !== 'none' && (
          <>
            <div className="flex justify-between gap-3 text-[11px] leading-snug">
              <span className={mutedText}>
                {isHi ? 'कर योग्य राशि' : 'Taxable Value'}
                {doc.taxMode === 'inclusive' ? (isHi ? ' (समावेशित)' : ' (incl.)') : ''}
              </span>
              <span className="font-mono-num">{formatINR(totals.taxableValue)}</span>
            </div>
            {doc.taxSplit === 'cgst_sgst' ? (
              <>
                <div className="flex justify-between gap-3 text-[11px] leading-snug">
                  <span className={mutedText}>CGST</span>
                  <span className="font-mono-num">{formatINR(totals.cgstAmount)}</span>
                </div>
                <div className="flex justify-between gap-3 text-[11px] leading-snug">
                  <span className={mutedText}>SGST</span>
                  <span className="font-mono-num">{formatINR(totals.sgstAmount)}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between gap-3 text-[11px] leading-snug">
                <span className={mutedText}>IGST</span>
                <span className="font-mono-num">{formatINR(totals.igstAmount)}</span>
              </div>
            )}
          </>
        )}
        {totals.additionalCharges > 0 && (
          <div className="flex justify-between gap-3 text-[11px] leading-snug">
            <span className={mutedText}>
              {doc.additionalChargesLabel || (isHi ? 'अतिरिक्त शुल्क' : 'Additional Charges')}
            </span>
            <span className="font-mono-num">{formatINR(totals.additionalCharges)}</span>
          </div>
        )}
        <div
          className="flex justify-between gap-3 border-t-2 pt-2.5 text-sm font-extrabold leading-snug"
          style={{ borderColor: isDark ? accent : primary, color: isDark ? accent : primary }}
        >
          <span>{isHi ? 'कुल योग (GRAND TOTAL)' : 'GRAND TOTAL'}</span>
          <span className="font-mono-num">{formatINR(totals.grandTotal)}</span>
        </div>
        {doc.taxMode === 'none' && (
          <p className={`text-right text-[10px] ${mutedText}`}>
            {isHi ? 'GST रहित / लागू नहीं' : 'Without GST / Not applicable'}
          </p>
        )}
      </div>
    </div>
  );

  const renderPaymentDetailsAndQrBox = () => (
    <div
      data-pdf-block="true"
      className="print-break-inside-avoid rounded-xl border-2 p-4"
      style={{
        borderColor: isDark ? accent : primary,
        backgroundColor: isDark ? '#1F2122' : '#FAF9F6',
      }}
    >
      <div
        className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b pb-2"
        style={{ borderColor: isDark ? '#4A4331' : '#D8D3C8' }}
      >
        <h4
          className="font-display text-xs font-extrabold uppercase tracking-[0.12em]"
          style={{ color: isDark ? accent : primary }}
        >
          {isHi ? 'भुगतान विवरण (PAYMENT DETAILS)' : 'PAYMENT DETAILS'}
        </h4>
        <span
          className="font-mono-num text-[10.5px] font-bold"
          style={{
            color: scheduleValidation.isValid ? (isDark ? accent : primary) : '#B45309',
          }}
        >
          {isHi ? 'कुल:' : 'Schedule Total:'} {scheduleValidation.totalPct}%
          {scheduleValidation.isValid
            ? ` · ${formatINR(totals.grandTotal)}`
            : scheduleValidation.exceedsMax
              ? isHi
                ? ' (100% से अधिक नहीं हो सकता)'
                : ' (exceeds 100%!)'
              : isHi
                ? ' (100% होना चाहिए)'
                : ' (must equal 100%)'}
        </span>
      </div>

      {/* Summary KPI Grid + Optional Live UPI QR Side-by-Side */}
      <div className="mb-3 grid grid-cols-12 items-start gap-4">
        <div
          className={`${
            activeQrSrc ? 'col-span-8' : 'col-span-12'
          } min-w-0 space-y-2 text-[11px] leading-relaxed`}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <div
              className={`rounded-lg border p-2.5 ${
                isDark ? 'border-[#4A4331] bg-[#17191A]' : 'border-[#E4E0D8] bg-white'
              }`}
            >
              <p className={`text-[9.5px] font-bold uppercase tracking-wider ${mutedText}`}>
                {isHi ? 'कुल कोटेशन राशि' : 'Total Quotation Amount'}
              </p>
              <p className="font-mono-num mt-0.5 text-sm font-extrabold">
                {formatINR(advanceSummary.grandTotal)}
              </p>
            </div>
            <div
              className="rounded-lg border p-2.5"
              style={{
                borderColor: isDark ? accent : primary,
                backgroundColor: isDark ? 'rgba(201,154,53,0.1)' : '#F0F6F3',
              }}
            >
              <p
                className="text-[9.5px] font-bold uppercase tracking-wider"
                style={{ color: isDark ? accent : primary }}
              >
                {isHi ? 'देय अग्रिम भुगतान' : 'Advance Payable'} ({advanceSummary.advanceEffectivePct}%)
              </p>
              <p
                className="font-mono-num mt-0.5 text-sm font-extrabold"
                style={{ color: isDark ? accent : primary }}
              >
                {formatINR(advanceSummary.advancePayable)}
              </p>
            </div>
          </div>

          <div
            className={`grid gap-2 rounded-lg border p-2.5 ${
              advanceSummary.amountReceived > 0 ? 'grid-cols-2' : 'grid-cols-1'
            } ${isDark ? 'border-[#4A4331] bg-[#17191A]' : 'border-[#E4E0D8] bg-white'}`}
          >
            {advanceSummary.amountReceived > 0 && (
              <div>
                <p className={`text-[9.5px] font-bold uppercase tracking-wider ${mutedText}`}>
                  {isHi ? 'प्राप्त राशि (मैनुअल रिकॉर्ड)' : 'Amount Received (Manual)'}
                </p>
                <p className="font-mono-num font-bold" style={{ color: '#059669' }}>
                  {formatINR(advanceSummary.amountReceived)}
                </p>
              </div>
            )}
            <div>
              <p className={`text-[9.5px] font-bold uppercase tracking-wider ${mutedText}`}>
                {advanceSummary.amountReceived > 0
                  ? isHi
                    ? 'शेष देय राशि'
                    : 'Remaining Balance (After Received)'
                  : isHi
                    ? 'शेष राशि (अग्रिम के बाद)'
                    : 'Remaining Balance'}
              </p>
              <p className="font-mono-num font-bold">
                {formatINR(
                  advanceSummary.amountReceived > 0
                    ? advanceSummary.remainingAfterReceived
                    : advanceSummary.remainingAfterAdvance,
                )}
              </p>
            </div>
          </div>

          {/* UPI Metadata */}
          {(upiValidation.isValid || doc.upiNote || doc.upiInstructions) && (
            <div
              className={`space-y-1 rounded-lg border p-2.5 text-[10.5px] leading-relaxed ${
                isDark ? 'border-[#4A4331] bg-[#17191A]' : 'border-[#E4E0D8] bg-white'
              }`}
            >
              {upiValidation.isValid && (
                <p className="break-all">
                  <strong>{isHi ? 'UPI ID:' : 'UPI ID:'}</strong>{' '}
                  <span className="font-mono-num font-bold" style={{ color: isDark ? accent : primary }}>
                    {upiValidation.normalized}
                  </span>
                  {doc.upiPayeeName?.trim() && (
                    <span className={mutedText}> · {doc.upiPayeeName.trim()}</span>
                  )}
                </p>
              )}
              <p className="break-words">
                <strong>{isHi ? 'भुगतान संदर्भ / नोट:' : 'Payment Note:'}</strong>{' '}
                {doc.upiNote?.trim()
                  ? `${doc.upiNote.trim()} (${doc.quoteNumber || 'Quotation'})`
                  : `Quotation No. ${doc.quoteNumber || '—'}`}
              </p>
              {doc.upiInstructions?.trim() && (
                <p className={`break-words ${mutedText}`}>{doc.upiInstructions.trim()}</p>
              )}
            </div>
          )}
        </div>

        {/* Dynamic Scannable UPI QR Code (Never fake; shown only when valid!) */}
        {activeQrSrc && (
          <div className="col-span-4 flex flex-col items-center justify-start">
            <div className="rounded-xl border border-[#D8D3C8] bg-white p-2 text-center shadow-xs">
              <img
                src={activeQrSrc}
                alt="UPI Payment QR Code"
                className="mx-auto h-28 w-28 object-contain"
              />
              <p className="mt-1 text-[9.5px] font-bold uppercase tracking-wide text-[#0B3D2E]">
                {usingUploadedQr
                  ? isHi
                    ? 'व्यवसाय UPI QR'
                    : 'Business UPI QR'
                  : isHi
                    ? 'अग्रिम भुगतान के लिए स्कैन करें'
                    : 'Scan to Pay Advance'}
              </p>
              {!usingUploadedQr && (
                <p className="font-mono-num text-[10px] font-extrabold text-[#1C1B18]">
                  {formatINR(advanceSummary.advancePayable)}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Payment Milestones Table */}
      <table className={`w-full border-collapse border text-[11px] ${tableBorder}`}>
        <thead>
          <tr
            style={{
              backgroundColor: isDark ? '#2A2720' : tpl.surfaceBg,
              color: isDark ? accent : primary,
            }}
          >
            <th className={`border ${tableBorder} w-8 px-2 py-2 text-center font-bold`}>#</th>
            <th className={`border ${tableBorder} px-2.5 py-2 text-left font-bold`}>
              {isHi ? 'भुगतान चरण' : 'Payment Milestone'}
            </th>
            <th className={`border ${tableBorder} w-16 px-2 py-2 text-center font-bold`}>%</th>
            <th className={`border ${tableBorder} w-28 px-2.5 py-2 text-right font-bold`}>
              {isHi ? 'राशि (₹)' : 'Amount (₹)'}
            </th>
          </tr>
        </thead>
        <tbody>
          {milestoneCalc.items.map((pm, idx) => (
            <tr key={pm.id} className={isDark ? 'bg-[#1A1C1D]' : 'bg-white'}>
              <td className={`border ${tableBorder} px-2 py-2 text-center align-top font-mono-num font-bold`}>
                {idx + 1}.
              </td>
              <td className={`border ${tableBorder} px-2.5 py-2 align-top break-words leading-snug`}>
                <p className="font-bold">
                  {pm.percent}% {pm.label}
                </p>
                {pm.dueNote && (
                  <p className={`mt-0.5 text-[10px] leading-relaxed ${mutedText}`}>{pm.dueNote}</p>
                )}
              </td>
              <td className={`border ${tableBorder} px-2 py-2 text-center align-top font-mono-num font-bold`}>
                {pm.percent}%
              </td>
              <td
                className={`border ${tableBorder} px-2.5 py-2 text-right align-top font-mono-num font-extrabold`}
                style={{ color: isDark ? accent : primary }}
              >
                {formatINR(pm.amount)}
              </td>
            </tr>
          ))}
          <tr
            style={{
              backgroundColor: isDark ? '#2A2720' : tpl.surfaceBg,
            }}
          >
            <td colSpan={2} className={`border ${tableBorder} px-2.5 py-2 text-right font-bold`}>
              {isHi ? 'कुल भुगतान अनुसूची योग' : 'Total Milestones'}
            </td>
            <td className={`border ${tableBorder} px-2 py-2 text-center font-mono-num font-extrabold`}>
              {scheduleValidation.totalPct}%
            </td>
            <td
              className={`border ${tableBorder} px-2.5 py-2 text-right font-mono-num font-extrabold`}
              style={{ color: isDark ? accent : primary }}
            >
              {formatINR(milestoneCalc.sumAmount)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Safety Verification Instruction */}
      <div
        className={`mt-2.5 flex items-start gap-2 rounded-lg border px-3 py-2 text-[10px] leading-snug ${
          isDark
            ? 'border-[#4A4331] bg-[#17191A] text-[#E3DAC6]'
            : 'border-[#0B3D2E]/20 bg-white text-[#2D3330]'
        }`}
      >
        <ShieldCheck
          className="mt-0.5 h-3.5 w-3.5 shrink-0"
          style={{ color: isDark ? accent : primary }}
        />
        <p>
          <strong>
            {isHi
              ? 'कृपया भुगतान करने से पहले प्राप्तकर्ता (beneficiary) का नाम सत्यापित करें।'
              : 'Please verify the beneficiary name before making payment.'}
          </strong>{' '}
          {isHi
            ? 'QR स्कैन करने से भुगतान की पुष्टि नहीं होती; वास्तविक भुगतान रसीद सत्यापन के बाद जारी की जाएगी।'
            : 'Scanning a QR does not confirm payment; official payment confirmation is issued separately after verification.'}
        </p>
      </div>

      {!scheduleValidation.isValid && (
        <p className="mt-1.5 text-[10px] font-semibold" style={{ color: '#B45309' }}>
          {scheduleValidation.exceedsMax
            ? isHi
              ? `चेतावनी: भुगतान चरणों का योग ${scheduleValidation.totalPct}% है, जो कोटेशन कुल योग से अधिक है।`
              : `Warning: Payment milestones total ${scheduleValidation.totalPct}%, which exceeds the quotation grand total.`
            : isHi
              ? `चेतावनी: भुगतान प्रतिशत का योग ${scheduleValidation.totalPct}% है (शेष: ${scheduleValidation.remainingPct}%)। कृपया 100% करें।`
              : `Warning: Payment percentages sum to ${scheduleValidation.totalPct}% (remaining: ${scheduleValidation.remainingPct}%). Total must equal 100%.`}
        </p>
      )}
    </div>
  );

  const renderTermsAndConditionsBox = () => {
    if (!doc.terms || doc.terms.length === 0) return null;
    return (
      <div
        data-pdf-block="true"
        className="print-break-inside-avoid rounded-xl border p-4"
        style={{
          borderColor: isDark ? '#4A4331' : '#D8D3C8',
          backgroundColor: isDark ? '#1F2122' : '#FFFFFF',
        }}
      >
        <h4
          className="mb-2 font-display text-xs font-extrabold uppercase tracking-[0.12em]"
          style={{ color: isDark ? accent : primary }}
        >
          {isHi ? 'अन्य नियम एवं शर्तें (OTHER TERMS & CONDITIONS)' : 'OTHER TERMS & CONDITIONS'}
        </h4>
        <ol className="space-y-1.5 text-[10.5px] leading-relaxed">
          {doc.terms.map((term, i) => (
            <li key={i} className="break-words">
              <span className="font-bold">{i + 1}. </span>
              <span>{term}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  };

  const renderBankAndNotes = () => {
    if (!doc.bankDetails && !doc.notes) return null;
    return (
      <div data-pdf-block="true" className="print-break-inside-avoid space-y-2">
        {doc.bankDetails && (
          <div
            className={`rounded-lg border px-3 py-2 text-[10.5px] leading-relaxed break-words ${
              isDark ? 'border-[#4A4331] bg-[#202325]' : 'border-[#E4E0D8] bg-[#FAF9F6]'
            }`}
          >
            <span className="font-bold">{isHi ? 'बैंक विवरण:' : 'Bank Details:'} </span>
            <span className={mutedText}>{doc.bankDetails}</span>
          </div>
        )}
        {doc.notes && (
          <p className={`text-[10.5px] leading-relaxed break-words ${mutedText}`}>
            <strong className={isDark ? 'text-[#F4EFE4]' : 'text-[#1C1B18]'}>
              {isHi ? 'नोट:' : 'Notes:'}
            </strong>{' '}
            {doc.notes}
          </p>
        )}
      </div>
    );
  };

  const renderSignatureVisual = (block: SignatureBlock) => {
    if (!hasRealSignature(block)) return null;
    if ((block.mode === 'drawn' || block.mode === 'uploaded') && block.imageDataUrl) {
      return (
        <img
          src={block.imageDataUrl}
          alt={block.designation || 'Signature'}
          className={`max-h-12 max-w-[160px] object-contain ${
            block.mode === 'drawn' && isDark ? 'invert brightness-200' : ''
          }`}
        />
      );
    }
    if (block.mode === 'typed' && block.typedName) {
      return (
        <span
          className="font-serif text-lg italic leading-none"
          style={{ color: isDark ? accent : '#0B3D2E' }}
        >
          {block.typedName}
        </span>
      );
    }
    return null;
  };

  const renderSignaturesAndFooter = (pageNum: number) => (
    <div data-pdf-block="true" className="print-break-inside-avoid mt-7">
      <div
        className={`grid grid-cols-12 items-end gap-4 rounded-xl border p-4 ${
          isDark ? 'border-[#3E392C] bg-[#1C1E1F]' : 'border-[#E4E0D8] bg-[#FAF9F6]'
        }`}
      >
        {/* Authorized Signatory Block (For [Company Name]) */}
        <div className="col-span-6 min-w-0 space-y-1.5 text-[11px] leading-snug">
          <p
            className="break-words font-display text-xs font-extrabold"
            style={{ color: isDark ? accent : primary }}
          >
            {isHi ? 'वास्ते' : 'For'} {doc.companyName || (isHi ? '[कंपनी का नाम]' : '[Company Name]')}
          </p>
          <div className="flex min-h-[44px] items-end">
            {renderSignatureVisual(doc.authorisedSignature)}
          </div>
          <div className="space-y-1.5">
            <p className="flex items-baseline gap-1.5">
              <span className="shrink-0 font-semibold">
                {isHi ? 'अधिकृत हस्ताक्षर:' : 'Authorized Signature:'}
              </span>
              <span
                className="flex-1 border-b border-dotted"
                style={{ borderColor: sigLineColor, minWidth: '60px' }}
              />
            </p>
            <p className="flex items-baseline gap-1.5">
              <span className="shrink-0 font-semibold">{isHi ? 'नाम:' : 'Name:'}</span>
              <span
                className="min-w-0 flex-1 break-words border-b border-dotted px-1 font-medium"
                style={{ borderColor: sigLineColor }}
              >
                {doc.authorisedSignature.typedName || doc.proprietorName || ''}
              </span>
            </p>
            <p className="flex items-baseline gap-1.5">
              <span className="shrink-0 font-semibold">{isHi ? 'पद:' : 'Designation:'}</span>
              <span
                className="min-w-0 flex-1 break-words border-b border-dotted px-1"
                style={{ borderColor: sigLineColor }}
              >
                {doc.authorisedSignature.designation || ''}
              </span>
            </p>
            <p className="flex items-baseline gap-1.5">
              <span className="shrink-0 font-semibold">{isHi ? 'दिनांक:' : 'Date:'}</span>
              <span
                className="flex-1 border-b border-dotted px-1 font-mono-num"
                style={{ borderColor: sigLineColor }}
              >
                {doc.authorisedSignature.date || ''}
              </span>
            </p>
          </div>
        </div>

        {/* Optional Stamp + Customer Acceptance */}
        <div className="col-span-6 flex min-w-0 items-end justify-between gap-3 text-[11px] leading-snug">
          {doc.stampDataUrl && (
            <img
              src={doc.stampDataUrl}
              alt="Company stamp"
              className="h-16 w-16 shrink-0 object-contain opacity-90"
            />
          )}
          <div className="min-w-0 flex-1 space-y-1.5">
            <p
              className="font-display text-xs font-extrabold"
              style={{ color: isDark ? accent : primary }}
            >
              {isHi ? 'ग्राहक स्वीकृति:' : 'Customer Acceptance:'}
            </p>
            <div className="flex min-h-[44px] items-end">
              {renderSignatureVisual(doc.clientSignature)}
            </div>
            <div className="space-y-1.5">
              <p className="flex items-baseline gap-1.5">
                <span className="shrink-0 font-semibold">
                  {isHi ? 'ग्राहक हस्ताक्षर:' : 'Customer Signature:'}
                </span>
                <span
                  className="flex-1 border-b border-dotted"
                  style={{ borderColor: sigLineColor, minWidth: '50px' }}
                />
              </p>
              <p className="flex items-baseline gap-1.5">
                <span className="shrink-0 font-semibold">{isHi ? 'नाम:' : 'Name:'}</span>
                <span
                  className="min-w-0 flex-1 break-words border-b border-dotted px-1"
                  style={{ borderColor: sigLineColor }}
                >
                  {doc.clientSignature.typedName || ''}
                </span>
              </p>
              <p className="flex items-baseline gap-1.5">
                <span className="shrink-0 font-semibold">{isHi ? 'दिनांक:' : 'Date:'}</span>
                <span
                  className="flex-1 border-b border-dotted px-1 font-mono-num"
                  style={{ borderColor: sigLineColor }}
                >
                  {doc.clientSignature.date || ''}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom footer bar (hidden during PDF slicing because jsPDF draws crisp running footers per physical page) */}
      {!forPdfExport && (
        <div
          className={`mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[10px] ${
            isDark ? 'border-[#3E392C] text-[#A89F8B]' : 'border-[#E5E2DB] text-[#6B7280]'
          }`}
        >
          <span>
            {[doc.companyName, doc.proprietorName, doc.companyPhone]
              .filter(Boolean)
              .join(' | ')}
          </span>
          {doc.includePageNumbers && (
            <span className="font-mono-num">
              Page {pageNum} of {totalPages}
            </span>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`space-y-6 ${fontClass} ${scaleClass}`}
      style={{ fontFamily: explicitFontFamily }}
      data-pdf-export-mode={forPdfExport ? 'true' : undefined}
    >
      {/* Section Pages */}
      {sectionPages.map((pageSections, pageIdx) => {
        const isLastContentPage = pageIdx === sectionPages.length - 1;
        return (
          <article
            key={`page-${pageIdx}`}
            data-pdf-page="true"
            className={`print-sheet rounded-2xl shadow-sm ${pageCardBase} ${
              pageIdx > 0 ? 'print-page-break' : ''
            } ${compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'}`}
          >
            {renderPageHeader(pageIdx)}
            {doc.subject && pageIdx === 0 && (
              <p
                data-pdf-block="true"
                className={`mb-3 break-words text-[11px] font-medium leading-relaxed ${mutedText}`}
              >
                <strong className={isDark ? 'text-[#F4EFE4]' : 'text-[#1C1B18]'}>
                  {isHi ? 'विषय:' : 'Subject:'}
                </strong>{' '}
                {doc.subject}
              </p>
            )}
            {pageSections.map((sec) => renderSectionTable(sec, true))}
            {isLastContentPage && !hasMultiPageSummary && (
              <div className="space-y-4">
                {renderTotalsBreakdown()}
                {renderPaymentDetailsAndQrBox()}
                {renderTermsAndConditionsBox()}
                {renderBankAndNotes()}
              </div>
            )}
            {renderSignaturesAndFooter(pageIdx + 1)}
          </article>
        );
      })}

      {/* Dedicated Class/Section Summary Page */}
      {hasMultiPageSummary && (
        <article
          data-pdf-page="true"
          className={`print-sheet print-page-break rounded-2xl shadow-sm ${pageCardBase} ${
            compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
          }`}
        >
          {renderPageHeader(sectionPages.length)}
          <h3
            data-pdf-block="true"
            className="mb-3 text-center font-display text-sm font-extrabold uppercase tracking-[0.1em]"
            style={{ color: isDark ? accent : primary }}
          >
            {isHi ? 'अनुभाग-वार कोटेशन सारांश' : 'SECTION-WISE QUOTATION SUMMARY'}
          </h3>
          <div className="mb-5" data-pdf-table-wrap="true">
            <table data-pdf-table="true" className={`w-full border-collapse border ${tableBorder}`}>
              <thead data-pdf-block="true" data-pdf-thead="true">
                <tr
                  style={{
                    backgroundColor: tpl.tableHeaderBg,
                    color: tpl.tableHeaderText,
                  }}
                >
                  <th className={`border ${tableBorder} w-14 px-3 py-2.5 text-center`}>
                    {isHi ? 'क्र.' : 'Sr.'}
                  </th>
                  <th className={`border ${tableBorder} px-3 py-2.5 text-left`}>
                    {isHi ? 'विवरण / अनुभाग' : 'Description / Section'}
                  </th>
                  <th className={`border ${tableBorder} w-40 px-3 py-2.5 text-right`}>
                    {isHi ? 'राशि (INR)' : 'Amount (INR)'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {doc.sections.map((sec, idx) => {
                  const secTotal =
                    totals.sections.find((s) => s.sectionId === sec.id)?.sectionTotal ?? 0;
                  return (
                    <tr key={sec.id} data-pdf-block="true">
                      <td className={`border ${tableBorder} px-3 py-2.5 text-center font-mono-num`}>
                        {idx + 1}
                      </td>
                      <td className={`border ${tableBorder} break-words px-3 py-2.5 font-medium`}>
                        {sec.title}
                      </td>
                      <td className={`border ${tableBorder} px-3 py-2.5 text-right font-mono-num font-semibold`}>
                        {formatINR(secTotal)}
                      </td>
                    </tr>
                  );
                })}
                <tr data-pdf-block="true" style={{ backgroundColor: isDark ? '#2A2720' : tpl.surfaceBg }}>
                  <td className={`border ${tableBorder} px-3 py-2.5`} />
                  <td className={`border ${tableBorder} px-3 py-2.5 font-extrabold uppercase`}>
                    {isHi ? 'कुल योग (GRAND TOTAL)' : 'GRAND TOTAL'}
                  </td>
                  <td
                    className={`border ${tableBorder} px-3 py-2.5 text-right font-mono-num text-sm font-extrabold`}
                    style={{ color: isDark ? accent : primary }}
                  >
                    {formatINR(totals.grandTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="space-y-4">
            {renderTotalsBreakdown()}
            {renderPaymentDetailsAndQrBox()}
            {renderTermsAndConditionsBox()}
            {renderBankAndNotes()}
          </div>
          {renderSignaturesAndFooter(totalPages)}
        </article>
      )}
    </div>
  );
};
