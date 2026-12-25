import React from 'react';
import { FileText, Printer, ShieldAlert } from 'lucide-react';
import { BUSINESS_ADDRESS, BUSINESS_NAME, LEGAL_DOCUMENT_IDENTITY } from '../../config/siteConfig';

interface CertificateTemplateCardProps {
  lang: 'hi' | 'en';
}

/**
 * Blank, printable Experience / Work Completion Certificate template.
 * Intentionally contains ZERO pre-filled client names, project values,
 * dates, signatures, or stamps. Must only be completed and signed by
 * an actual client organisation using genuine project records.
 */
export const CertificateTemplateCard: React.FC<CertificateTemplateCardProps> = ({ lang }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="rounded-2xl border border-[#D8D3C8] bg-white p-5 sm:p-6">
      <div className="print-hide flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E0D8] pb-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#0B3D2E]">
            <FileText className="h-5 w-5 text-[#C99A35]" aria-hidden="true" />
            {lang === 'hi'
              ? 'खाली कार्य-पूर्णता / अनुभव प्रमाण-पत्र टेम्पलेट'
              : 'Blank Experience / Completion Certificate Template'}
          </h2>
          <p className="mt-1 text-xs text-[#5F5D57]">
            {lang === 'hi'
              ? 'प्रिंट करें और केवल असली ग्राहक संस्था द्वारा अपने रिकॉर्ड से भरवाकर हस्ताक्षर व मुहर लगवाएँ।'
              : 'Print this blank form to be completed, signed, and stamped strictly by the actual client organisation using verified records.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
        >
          <Printer className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
          {lang === 'hi' ? 'खाली टेम्पलेट प्रिंट करें' : 'Print Blank Template'}
        </button>
      </div>

      <div className="print-hide mt-4 flex items-start gap-2 rounded-xl border border-[#C99A35]/50 bg-[#FDF8EC] p-3 text-xs leading-relaxed text-[#5C4410]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#9F7820]" aria-hidden="true" />
        <p>
          <strong>{lang === 'hi' ? 'ईमानदारी नियम:' : 'Verification Notice:'}</strong>{' '}
          {lang === 'hi'
            ? 'यह जानबूझकर पूरी तरह खाली टेम्पलेट है। इसमें किसी संस्था का नाम, कार्य राशि, तिथि, हस्ताक्षर या मुहर पहले से नहीं भरी गई है।'
            : 'BLANK TEMPLATE — To be filled, signed, and stamped only by the actual client organisation on genuine records. No fabricated client names, amounts, dates, signatures, or stamps are included.'}
        </p>
      </div>

      {/* Printable Blank Sheet */}
      <div className="print-sheet mt-5 rounded-xl border-2 border-[#0B3D2E]/30 bg-[#FFFFFF] p-6 sm:p-10 text-[#202522]">
        <div className="border-b-2 border-[#C99A35] pb-4 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A671F]">
            [Client / Issuing Organisation Letterhead]
          </p>
          <h3 className="mt-2 font-display text-xl font-extrabold tracking-wide text-[#0B3D2E] sm:text-2xl">
            EXPERIENCE / WORK COMPLETION CERTIFICATE
          </h3>
          <p className="mt-1 text-xs font-semibold text-[#102A43]">
            (BLANK TEMPLATE — FOR GENUINE CLIENT USE ONLY)
          </p>
        </div>

        <div className="mt-5 flex flex-wrap justify-between gap-2 text-xs font-medium">
          <span>Ref. No.: ________________________</span>
          <span>Date: _____ / _____ / ________</span>
        </div>

        <div className="mt-6 space-y-4 text-sm leading-8">
          <p className="text-center font-bold uppercase tracking-wider text-[#102A43]">
            To Whomsoever It May Concern
          </p>
          <p>
            This is to certify that{' '}
            <span className="font-semibold underline decoration-dotted">
              {LEGAL_DOCUMENT_IDENTITY.firmName}
            </span>{' '}
            (Proprietor: <span className="font-semibold">{LEGAL_DOCUMENT_IDENTITY.proprietor}</span> /
            Brand Display: <span className="font-semibold">{BUSINESS_NAME}</span>), having address at{' '}
            <span>{BUSINESS_ADDRESS}</span>, carried out the following work for{' '}
            <span className="font-mono text-xs">[Client / Organisation Name &amp; Full Address]</span>:
          </p>

          <div className="grid gap-3 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
              <span className="font-semibold text-[#102A43]">Project / Site Location:</span>
              <span className="sm:col-span-2 border-b border-dashed border-[#A8B0AC]">
                [Location / Site Address]
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
              <span className="font-semibold text-[#102A43]">Nature / Scope of Work:</span>
              <span className="sm:col-span-2 border-b border-dashed border-[#A8B0AC]">
                [Interior / Exterior Painting, Furniture, Repair, Maintenance, etc.]
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
              <span className="font-semibold text-[#102A43]">Work Order / Bill No.:</span>
              <span className="sm:col-span-2 border-b border-dashed border-[#A8B0AC]">
                [Verified Reference / Invoice No.]
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
              <span className="font-semibold text-[#102A43]">Work Period:</span>
              <span className="sm:col-span-2 border-b border-dashed border-[#A8B0AC]">
                [Verified Start Date] to [Verified Completion Date]
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
              <span className="font-semibold text-[#102A43]">Total Certified Value:</span>
              <span className="sm:col-span-2 border-b border-dashed border-[#A8B0AC]">
                ₹ [Verified Amount] (In words: ________________________________)
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
              <span className="font-semibold text-[#102A43]">Client Remarks:</span>
              <span className="sm:col-span-2 border-b border-dashed border-[#A8B0AC]">
                [To be written by client — Quality / Timeliness / Satisfaction]
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2">
          <div className="border-t border-[#202522]/40 pt-2 text-xs text-[#5F5D57]">
            <p className="font-semibold text-[#202522]">Authorised Signatory (Client)</p>
            <p className="mt-1">Name &amp; Designation: ________________________</p>
            <p className="mt-1">Contact / Email: _____________________________</p>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#A8B0AC] p-5 text-center text-[11px] text-[#707873]">
            [Official Organisation Seal / Stamp Space]
          </div>
        </div>
      </div>
    </section>
  );
};
