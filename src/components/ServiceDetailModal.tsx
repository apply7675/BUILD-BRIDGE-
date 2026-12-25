import React, { useEffect } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  MessageCircle,
  X,
} from 'lucide-react';
import { SITE_CONTACT } from '../config/siteConfig';
import { getServiceVisual } from '../data/serviceVisuals';
import type { Language, ServiceId } from '../types';

export interface ServiceItemShape {
  id: ServiceId;
  hi: string;
  en: string;
  descHi: string;
  descEn: string;
}

interface ServiceDetailModalProps {
  service: ServiceItemShape | null;
  lang: Language;
  whatsappDigits?: string;
  onClose: () => void;
  onBookAppointment: (serviceId: ServiceId) => void;
  onOpenQuotationMaker: () => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  lang,
  whatsappDigits,
  onClose,
  onBookAppointment,
  onOpenQuotationMaker,
}) => {
  useEffect(() => {
    if (!service) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [service, onClose]);

  if (!service) return null;

  const visual = getServiceVisual(service.id);
  const waMessage =
    lang === 'hi'
      ? `नमस्ते M N CONSTRUCTION AND PAINT WORKS, मुझे "${service.hi} (${service.en})" सेवा के बारे में जानकारी और साइट विज़िट की बात करनी है।`
      : `Hi M N CONSTRUCTION AND PAINT WORKS, I would like to enquire about "${service.en} (${service.hi})" service and discuss a site visit.`;
  const waHref = SITE_CONTACT.getWhatsAppCustomHref(waMessage, whatsappDigits);
  const includesList = lang === 'hi' ? visual.includesHi : visual.includesEn;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D8D3C8] bg-[#FAF9F6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
          className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#1C1B18] shadow-md hover:bg-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Clear service photo */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDEAE2]">
          <img
            src={visual.imageUrl}
            alt={lang === 'hi' ? visual.imageAltHi : visual.imageAltEn}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B3D2E]/90 via-[#0B3D2E]/40 to-transparent px-5 pb-4 pt-12 text-[#F8F7F2]">
            <p className="text-xs font-semibold text-[#F0D58B]">
              {lang === 'hi' ? visual.shortTagHi : visual.shortTagEn}
            </p>
            <h2
              id="service-detail-title"
              className="mt-0.5 font-display text-xl font-bold sm:text-2xl"
            >
              {service[lang]}
            </h2>
            <p className="mt-0.5 text-xs text-[#E3ECE7]">
              {lang === 'hi' ? service.en : `${service.hi} · ${visual.shortTagHi}`}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-5 p-5 sm:p-6">
          <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
            <p className="text-sm font-medium leading-relaxed text-[#202522]">
              {lang === 'hi' ? service.descHi : service.descEn}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#707873]">
              {lang === 'hi' ? service.descEn : service.descHi}
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-[#0B3D2E]">
              {lang === 'hi'
                ? 'इस सेवा में क्या-क्या काम शामिल है:'
                : 'What work is included in this service:'}
            </h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {includesList.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2 rounded-xl border border-[#E4E0D8] bg-white px-3 py-2.5 text-xs leading-relaxed text-[#202522]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3D2E]"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#D8D3C8] bg-[#EDEAE2]/75 px-4 py-3 text-[11px] leading-relaxed text-[#5F5D57]">
            {lang === 'hi'
              ? 'नोट: ऊपर दी गई फ़ोटो कार्य समझने के लिए एक संदर्भ झलक है। अंतिम कीमत, मटेरियल और समय-सीमा साइट देखने व कोटेशन के बाद तय होगी।'
              : 'Note: The photo above is a visual reference to help understand this trade. Final pricing, materials, and schedule are confirmed only after site inspection and quotation.'}
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B3D2E] px-4 py-2.5 text-sm font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
            >
              <MessageCircle className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
              {lang === 'hi' ? 'WhatsApp पर बात करें' : 'Chat on WhatsApp'}
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                onBookAppointment(service.id);
              }}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#0B3D2E] bg-white px-4 py-2.5 text-sm font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
            >
              {lang === 'hi' ? 'अपॉइंटमेंट बुक करें' : 'Request Appointment'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenQuotationMaker();
            }}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#D8D3C8] bg-white px-4 py-2 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <Calculator className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
            {lang === 'hi'
              ? 'फ्री कोटेशन / अनुमान बनाएँ'
              : 'Open Free Quotation Maker'}
          </button>
        </div>
      </div>
    </div>
  );
};
