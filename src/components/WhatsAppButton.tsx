import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { BUSINESS_NAME, SITE_CONTACT } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { CallActionLink, CallDialogModal } from './CallActionLink';

export const WhatsAppButton: React.FC = () => {
  const { lang, siteSettings } = useApp();

  const directWaHref = SITE_CONTACT.getWhatsAppSimpleHref(
    lang,
    siteSettings?.whatsapp_digits,
  );

  return (
    <>
      <div
        className="print-hide fixed z-40 flex flex-col items-end gap-2"
        style={{
          bottom: 'max(1rem, env(safe-area-inset-bottom, 0px))',
          right: 'max(1rem, env(safe-area-inset-right, 0px))',
        }}
      >
        <CallActionLink
          phone={siteSettings?.business_phone}
          fallbackPhone={siteSettings?.whatsapp_digits}
          label={lang === 'hi' ? 'कॉल करें' : 'Call Now'}
          ariaLabel={
            lang === 'hi'
              ? `${BUSINESS_NAME} को कॉल करें`
              : `Call ${BUSINESS_NAME}`
          }
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C99A35]/60 bg-[#102A43] text-[#F8F7F2] shadow-lg transition-transform hover:scale-105 hover:bg-[#0B2034]"
        >
          <Phone className="h-4 w-4 text-[#E3BE62]" aria-hidden="true" />
        </CallActionLink>

        <a
          href={directWaHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={
            lang === 'hi'
              ? `WhatsApp पर ${BUSINESS_NAME} से संपर्क करें`
              : `Enquire on WhatsApp with ${BUSINESS_NAME}`
          }
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C99A35]/70 bg-[#0B3D2E] px-4 py-2.5 text-xs font-semibold text-[#F8F7F2] shadow-xl transition-all hover:scale-[1.03] hover:bg-[#072B20] whitespace-nowrap"
        >
          <MessageCircle className="h-5 w-5 shrink-0 text-[#25D366]" aria-hidden="true" />
          <span className="hidden sm:inline">
            {lang === 'hi' ? 'WhatsApp पूछताछ' : 'WhatsApp Enquiry'}
          </span>
        </a>
      </div>

      <CallDialogModal />
    </>
  );
};
