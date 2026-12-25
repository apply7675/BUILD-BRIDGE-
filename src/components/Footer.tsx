import React from 'react';
import {
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
} from 'lucide-react';
import {
  BUSINESS_NAME,
  BUSINESS_TAGLINE,
  BUSINESS_TAGLINE_HI,
  LEGAL_DOCUMENT_IDENTITY,
  SITE_CONTACT,
  formatPhoneDisplay,
} from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { TOOLS_TRANSLATIONS } from '../i18n/toolsTranslations';
import type { AppRoute } from '../types';
import { BrandLogo } from './BrandLogo';
import { CallActionLink } from './CallActionLink';

export const Footer: React.FC = () => {
  const { lang, t, ta, navigate, replayWelcome, siteSettings, isApprovedAdmin } = useApp();

  const whatsappHref = SITE_CONTACT.getWhatsAppSimpleHref(
    lang,
    siteSettings?.whatsapp_digits,
  );
  const phoneDisplay = formatPhoneDisplay(
    siteSettings?.business_phone,
    siteSettings?.whatsapp_digits,
  );
  const emailHref = SITE_CONTACT.getMailtoSimpleHref(
    lang,
    siteSettings?.owner_email,
  );
  const instagramHref =
    siteSettings?.instagram_url?.trim() || SITE_CONTACT.instagramUrl;
  const facebookHref =
    siteSettings?.facebook_url?.trim() || SITE_CONTACT.facebookUrl;
  const addressDisplay =
    siteSettings?.business_address?.trim() ||
    (lang === 'hi' ? SITE_CONTACT.addressHi : SITE_CONTACT.addressEn);
  const serviceAreaDisplay =
    siteSettings?.service_areas?.trim() ||
    (lang === 'hi' ? SITE_CONTACT.serviceAreaHi : SITE_CONTACT.serviceAreaEn);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    siteSettings?.business_address?.trim() || SITE_CONTACT.addressEn,
  )}`;
  const legalFirm =
    siteSettings?.legal_document_firm?.trim() || LEGAL_DOCUMENT_IDENTITY.firmName;
  const legalProprietor =
    siteSettings?.legal_document_proprietor?.trim() || LEGAL_DOCUMENT_IDENTITY.proprietor;

  const footerNav: Array<{ id: AppRoute; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: lang === 'hi' ? 'हमारे बारे में' : 'About Us' },
    { id: 'services', label: t.nav.services },
    { id: 'portfolio', label: t.nav.portfolio },
    { id: 'tools', label: TOOLS_TRANSLATIONS[lang].navLabel },
    { id: 'quotation-maker', label: lang === 'hi' ? 'कोटेशन मेकर' : 'Quotation Maker' },
    { id: 'construction-planner', label: lang === 'hi' ? '4D कंस्ट्रक्शन प्लानर' : '4D Project Planner' },
    { id: 'color-mixer', label: t.nav.colorMixer },
    { id: 'appointment', label: lang === 'hi' ? 'कोटेशन अनुरोध' : 'Request a Quote' },
    { id: 'help', label: t.nav.help },
    { id: 'contact', label: t.nav.contact },
    { id: 'auth', label: ta.nav.signIn },
    ...(isApprovedAdmin ? [{ id: 'admin' as AppRoute, label: ta.nav.adminPanel }] : []),
    { id: 'privacy', label: lang === 'hi' ? 'गोपनीयता' : 'Privacy' },
    { id: 'terms', label: lang === 'hi' ? 'शर्तें' : 'Terms' },
  ];

  return (
    <footer
      className="print-hide border-t border-[#072B20] bg-[#0B3D2E] text-[#EDF1EE]"
      style={{ paddingBottom: 'max(5.5rem, env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand & Summary */}
          <div className="md:col-span-5">
            <BrandLogo theme="dark" size="md" />
            <p className="mt-3 text-xs font-semibold tracking-wide text-[#E3BE62]">
              {lang === 'hi' ? BUSINESS_TAGLINE_HI : BUSINESS_TAGLINE}
            </p>
            <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[#CBD6D0]">
              {lang === 'hi'
                ? 'मुरादाबाद एवं आसपास के क्षेत्रों में इंटीरियर व एक्सटीरियर पेंटिंग, वॉल टेक्सचर, वाटरप्रूफिंग, फर्नीचर, कारपेंटरी, नॉन-स्ट्रक्चरल रेनोवेशन और बिल्डिंग मेंटेनेंस सेवाएँ।'
                : 'Trusted local contracting in Moradabad for interior & exterior painting, wall texture, waterproofing, furniture & carpentry, non-structural renovation, and building maintenance.'}
            </p>

            {/* Location & Service Area */}
            <div className="mt-4 space-y-1.5 text-xs text-[#CBD6D0]">
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 hover:text-[#E3BE62]"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C99A35]" aria-hidden="true" />
                <span>{addressDisplay}</span>
              </a>
              <p className="pl-6 text-[11px] text-[#A8B9B0]">
                {lang === 'hi' ? 'सेवा क्षेत्र: ' : 'Service Area: '}
                {serviceAreaDisplay}
              </p>
            </div>

            {/* Social Icons */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {instagramHref && (
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2C6250] text-[#F8F7F2] transition-colors hover:border-[#C99A35] hover:bg-[#072B20]"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {facebookHref && (
                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2C6250] text-[#F8F7F2] transition-colors hover:border-[#C99A35] hover:bg-[#072B20]"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.2-1.5 1.5-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.3v3H10v8h3.5z" />
                  </svg>
                </a>
              )}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Business"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2C6250] text-[#25D366] transition-colors hover:border-[#C99A35] hover:bg-[#072B20]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={replayWelcome}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#2C6250] px-3 py-2 text-xs font-medium text-[#F8F7F2] transition-colors hover:border-[#C99A35] hover:bg-[#072B20]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#C99A35]" aria-hidden="true" />
                {t.footer.replayWelcome}
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h2 className="font-display text-sm font-semibold text-[#F8F7F2]">
              {t.footer.linksTitle}
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#CBD6D0] sm:grid-cols-1">
              {footerNav.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#/${item.id === 'home' ? '' : item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.id);
                    }}
                    className="inline-block py-0.5 transition-colors hover:text-[#C99A35] hover:underline"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact Links */}
          <div className="md:col-span-4">
            <h2 className="font-display text-sm font-semibold text-[#F8F7F2]">
              {t.footer.connectTitle}
            </h2>
            <div className="mt-3 space-y-2.5 text-xs">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[42px] items-center gap-2.5 rounded-lg border border-[#C99A35]/45 bg-[#072B20] px-3.5 py-2 text-[#F8F7F2] transition-colors hover:border-[#C99A35]"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
                <span className="truncate">
                  {lang === 'hi'
                    ? `WhatsApp पर बात करें (${siteSettings?.business_phone?.trim() || SITE_CONTACT.whatsappDisplay})`
                    : `WhatsApp Enquiry (${siteSettings?.business_phone?.trim() || SITE_CONTACT.whatsappDisplay})`}
                </span>
              </a>

              <CallActionLink
                phone={siteSettings?.business_phone}
                fallbackPhone={siteSettings?.whatsapp_digits}
                label={lang === 'hi' ? 'कॉल करें' : 'Call Now'}
                className="flex min-h-[40px] items-center gap-2.5 rounded-lg border border-[#2C6250] px-3.5 py-2 text-[#F8F7F2] transition-colors hover:bg-[#072B20]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#C99A35]" aria-hidden="true" />
                <span className="truncate">
                  {lang === 'hi' ? 'कॉल करें: ' : 'Call Now: '}
                  {phoneDisplay}
                </span>
              </CallActionLink>

              <a
                href={emailHref}
                className="flex min-h-[40px] items-center gap-2.5 rounded-lg border border-[#2C6250] px-3.5 py-2 text-[#F8F7F2] transition-colors hover:bg-[#072B20]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#D9CBB8]" aria-hidden="true" />
                <span className="truncate">
                  {siteSettings?.owner_email?.trim() || SITE_CONTACT.ownerEmail}
                </span>
              </a>
            </div>

            <p className="mt-4 rounded-lg border border-[#1D5441] bg-[#072B20]/70 p-3 text-[11px] leading-relaxed text-[#B6C5BE]">
              <strong className="text-[#F8F7F2]">
                {lang === 'hi' ? 'दस्तावेज़ पहचान:' : 'Document Identity:'}
              </strong>{' '}
              {legalFirm} ({lang === 'hi' ? 'प्रोप्राइटर' : 'Proprietor'}: {legalProprietor}).{' '}
              {lang === 'hi'
                ? 'ग्राहक-संपर्क ब्रांड नाम के रूप में M N CONSTRUCTION AND PAINT WORKS का उपयोग किया जाता है।'
                : 'Brand display name is kept separate from legal billing identity.'}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#1D5441] pt-6 text-xs text-[#A8B9B0]">
          <span>© {new Date().getFullYear()} {BUSINESS_NAME}.</span>
          <span>{lang === 'hi' ? 'मुरादाबाद, उत्तर प्रदेश 244102, भारत' : 'Moradabad, Uttar Pradesh 244102, India'}</span>
        </div>
      </div>
    </footer>
  );
};
