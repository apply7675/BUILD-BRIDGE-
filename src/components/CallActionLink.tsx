import React, { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle, Phone, X } from 'lucide-react';
import {
  BUSINESS_NAME,
  BUSINESS_PHONE_NUMBER,
  SITE_CONTACT,
  formatPhoneDisplay,
  normalizePhoneE164,
} from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { copyPlainText } from '../utils/toolExportHelpers';

interface CallDialogPayload {
  e164: string;
  display: string;
  label?: string;
}

const CALL_DIALOG_EVENT = 'mn-open-call-dialog';

function isInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isMobilePhoneDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent || '',
  );
}

export function openCallDialog(payload: CallDialogPayload): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CallDialogPayload>(CALL_DIALOG_EVENT, { detail: payload }));
}

interface CallActionLinkProps {
  phone?: string;
  fallbackPhone?: string;
  label?: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

/**
 * Reliable Call button across mobile phones, desktop browsers, and preview iframes.
 * - On top-level mobile browsers: native <a href="tel:..."> launches the dialer immediately.
 * - On desktop or inside iframes (where tel: links can fail silently): attempts tel: via _top
 *   AND opens a clean call sheet with the formatted number, Copy button, direct Dial link,
 *   and WhatsApp option.
 */
export const CallActionLink: React.FC<CallActionLinkProps> = ({
  phone,
  fallbackPhone,
  label,
  className,
  ariaLabel,
  children,
}) => {
  const e164 = normalizePhoneE164(phone, fallbackPhone || BUSINESS_PHONE_NUMBER);
  const display = formatPhoneDisplay(e164);
  const telHref = `tel:${e164}`;
  const inIframe = isInIframe();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const mobileTopLevel = isMobilePhoneDevice() && !inIframe;
    if (mobileTopLevel) {
      // Let native mobile browser immediately open the Phone dialer
      return;
    }

    // Inside iframe or on desktop: prevent blocked iframe errors and always give the user
    // a working Call card with direct dial link, copy number, and WhatsApp call/chat.
    if (inIframe) {
      e.preventDefault();
    }
    openCallDialog({ e164, display, label });
  };

  return (
    <a
      href={telHref}
      target={inIframe ? '_top' : undefined}
      rel={inIframe ? 'noopener noreferrer' : undefined}
      onClick={handleClick}
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </a>
  );
};

export const CallDialogModal: React.FC = () => {
  const { lang } = useApp();
  const [payload, setPayload] = useState<CallDialogPayload | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onOpen = (evt: Event) => {
      const custom = evt as CustomEvent<CallDialogPayload>;
      if (!custom.detail?.e164) return;
      setCopied(false);
      setPayload(custom.detail);
    };
    window.addEventListener(CALL_DIALOG_EVENT, onOpen);
    return () => window.removeEventListener(CALL_DIALOG_EVENT, onOpen);
  }, []);

  if (!payload) return null;

  const isHi = lang === 'hi';
  const telHref = `tel:${payload.e164}`;
  const waDigits = payload.e164.replace(/[^\d]/g, '');
  const waHref = SITE_CONTACT.getWhatsAppSimpleHref(lang, waDigits);

  const handleCopy = async () => {
    const ok = await copyPlainText(payload.display);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      className="print-hide fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isHi ? 'कॉल विकल्प' : 'Call options'}
      onClick={() => setPayload(null)}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-[#E4E0D8] bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102A43] text-[#E3BE62]">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-[#102A43]">
                {payload.label || (isHi ? 'कॉल करें' : 'Call Now')}
              </h2>
              <p className="text-[11px] text-[#707873]">{BUSINESS_NAME}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPayload(null)}
            aria-label={isHi ? 'बंद करें' : 'Close'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D3C8] text-[#202522] hover:bg-[#EDEAE2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4 text-center">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#707873]">
            {isHi ? 'मोबाइल नंबर' : 'Phone Number'}
          </p>
          <p className="font-mono-num mt-1 select-all text-xl font-extrabold tracking-wide text-[#0B3D2E]">
            {payload.display}
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-2.5">
          <a
            href={telHref}
            target="_top"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#102A43] px-4 py-2.5 text-sm font-bold text-[#F8F7F2] hover:bg-[#0B2034]"
          >
            <Phone className="h-4 w-4 text-[#E3BE62]" aria-hidden="true" />
            {isHi ? 'फ़ोन ऐप से कॉल करें' : 'Call via Phone App'}
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#0B3D2E] bg-white px-4 py-2.5 text-sm font-bold text-[#0B3D2E] hover:bg-[#ECF4F1]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                {isHi ? 'नंबर कॉपी हो गया!' : 'Number Copied!'}
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                {isHi ? 'नंबर कॉपी करें' : 'Copy Number'}
              </>
            )}
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0B3D2E] px-4 py-2.5 text-sm font-bold text-[#F8F7F2] hover:bg-[#072B20]"
          >
            <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
            {isHi ? 'WhatsApp कॉल / संदेश' : 'WhatsApp Call / Chat'}
          </a>
        </div>

        <p className="mt-3 text-center text-[11px] leading-snug text-[#707873]">
          {isHi
            ? 'कंप्यूटर या प्रिव्यू स्क्रीन से कॉल न खुले तो ऊपर से नंबर कॉपी करें या WhatsApp चुनें।'
            : 'If your desktop or preview browser cannot launch a dialer, copy the number or use WhatsApp above.'}
        </p>
      </div>
    </div>
  );
};
