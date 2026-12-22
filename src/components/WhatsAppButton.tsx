import React, { useEffect, useRef, useState } from 'react';
import { ClipboardList, ExternalLink, MessageCircle, X } from 'lucide-react';
import { SITE_CONTACT } from '../config/siteConfig';
import { useApp } from '../context/AppContext';

export const WhatsAppButton: React.FC = () => {
  const { lang, navigate, siteSettings } = useApp();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const directWaHref = SITE_CONTACT.getWhatsAppSimpleHref(
    lang,
    siteSettings?.whatsapp_digits,
  );

  return (
    <div
      ref={wrapRef}
      className="print-hide fixed bottom-4 right-4 z-40 pb-safe sm:bottom-5 sm:right-5"
    >
      {open && (
        <div
          role="menu"
          aria-label={lang === 'hi' ? 'प्रोजेक्ट संपर्क विकल्प' : 'Project contact options'}
          className="mb-3 w-72 overflow-hidden rounded-2xl border border-[#D8D3C8] bg-white shadow-xl"
        >
          <div className="bg-[#0B3D2E] px-4 py-3 text-[#F8F7F2]">
            <p className="font-display text-sm font-bold">
              {lang === 'hi' ? 'BuildBridge से चर्चा करें' : 'Discuss Your Project'}
            </p>
            <p className="mt-0.5 text-[11px] text-[#CBD6D0]">
              {lang === 'hi'
                ? 'सीधा WhatsApp लिंक या विस्तृत पूछताछ फ़ॉर्म चुनें'
                : 'Manual WhatsApp link or full enquiry form'}
            </p>
          </div>
          <div className="space-y-2 p-3">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                navigate('appointment');
              }}
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl bg-[#0B3D2E] px-3.5 py-2.5 text-left text-xs font-semibold text-[#F8F7F2] transition-colors hover:bg-[#072B20]"
            >
              <ClipboardList className="h-4 w-4 shrink-0 text-[#C99A35]" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'पूछताछ और साइट विज़िट फ़ॉर्म भरें'
                  : 'Open Project Enquiry & Site Visit Form'}
              </span>
            </button>
            <a
              role="menuitem"
              href={directWaHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[#0B3D2E]/25 bg-[#F8F7F2] px-3.5 py-2.5 text-xs font-semibold text-[#0B3D2E] transition-colors hover:bg-[#EDEAE2]"
            >
              <span className="inline-flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'hi' ? 'सीधा WhatsApp खोलें' : 'Direct WhatsApp Chat'}
                </span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
            </a>
            <p className="px-1 pt-0.5 text-[10px] leading-relaxed text-[#707873]">
              {lang === 'hi'
                ? 'कोई स्वचालित बॉट नहीं — संदेश स्वयं देखकर Send दबाएँ।'
                : 'No auto-send bots — you review and tap Send in WhatsApp.'}
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={lang === 'hi' ? 'WhatsApp प्रोजेक्ट चर्चा खोलें' : 'Discuss Your Project on WhatsApp'}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C99A35]/60 bg-[#0B3D2E] px-3.5 py-2.5 text-xs font-semibold text-[#F8F7F2] shadow-lg transition-all hover:bg-[#072B20] sm:px-4 whitespace-nowrap"
        >
          {open ? (
            <X className="h-5 w-5 shrink-0 text-[#C99A35]" aria-hidden="true" />
          ) : (
            <MessageCircle className="h-5 w-5 shrink-0 text-[#C99A35]" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {lang === 'hi' ? 'प्रोजेक्ट चर्चा' : 'Discuss Your Project'}
          </span>
        </button>
      </div>
    </div>
  );
};
