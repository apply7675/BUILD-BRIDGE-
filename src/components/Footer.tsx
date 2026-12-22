import React from 'react';
import { ExternalLink, Mail, MessageCircle, RotateCcw } from 'lucide-react';
import { SITE_CONTACT } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { TOOLS_TRANSLATIONS } from '../i18n/toolsTranslations';
import type { AppRoute } from '../types';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { lang, t, ta, navigate, replayWelcome, siteSettings, isApprovedAdmin } = useApp();

  const whatsappHref = SITE_CONTACT.getWhatsAppSimpleHref(
    lang,
    siteSettings?.whatsapp_digits,
  );
  const emailHref = SITE_CONTACT.getMailtoSimpleHref(
    lang,
    siteSettings?.owner_email,
  );
  const instagramHref =
    siteSettings?.instagram_url?.trim() || SITE_CONTACT.instagramUrl;

  const footerNav: Array<{ id: AppRoute; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: lang === 'hi' ? 'हमारे बारे में' : 'About Us' },
    { id: 'services', label: t.nav.services },
    { id: 'professionals', label: t.nav.professionals },
    { id: 'portfolio', label: t.nav.portfolio },
    { id: 'tools', label: TOOLS_TRANSLATIONS[lang].navLabel },
    { id: 'quotation-maker', label: lang === 'hi' ? 'कोटेशन मेकर' : 'Quotation Maker' },
    { id: 'construction-planner', label: lang === 'hi' ? '4D कंस्ट्रक्शन प्लानर' : '4D Project Planner' },
    { id: 'color-mixer', label: t.nav.colorMixer },
    { id: 'help', label: t.nav.help },
    { id: 'contact', label: t.nav.contact },
    { id: 'auth', label: ta.nav.signIn },
    ...(isApprovedAdmin ? [{ id: 'admin' as AppRoute, label: ta.nav.adminPanel }] : []),
    { id: 'privacy', label: lang === 'hi' ? 'गोपनीयता' : 'Privacy' },
    { id: 'terms', label: lang === 'hi' ? 'शर्तें' : 'Terms' },
  ];

  return (
    <footer className="print-hide border-t border-[#072B20] bg-[#0B3D2E] text-[#EDF1EE] pb-safe">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand & Summary */}
          <div className="md:col-span-5">
            <BrandLogo theme="dark" size="md" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#CBD6D0]">
              {t.footer.tagline}
            </p>
            <button
              type="button"
              onClick={replayWelcome}
              className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#2C6250] px-3.5 py-2 text-xs font-medium text-[#F8F7F2] transition-colors hover:border-[#C99A35] hover:bg-[#072B20]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#C99A35]" aria-hidden="true" />
              {t.footer.replayWelcome}
            </button>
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
                className="flex min-h-[42px] items-center gap-2.5 rounded-lg border border-[#C99A35]/40 bg-[#072B20] px-3.5 py-2 text-[#F8F7F2] transition-colors hover:border-[#C99A35]"
              >
                <MessageCircle className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
                <span>
                  {lang === 'hi'
                    ? `WhatsApp पर चर्चा करें (${SITE_CONTACT.whatsappDisplay})`
                    : `WhatsApp Us (${SITE_CONTACT.whatsappDisplay})`}
                </span>
              </a>

              <a
                href={emailHref}
                className="flex min-h-[40px] items-center gap-2.5 rounded-lg border border-[#2C6250] px-3.5 py-2 text-[#F8F7F2] transition-colors hover:bg-[#072B20]"
              >
                <Mail className="h-4 w-4 text-[#D9CBB8]" aria-hidden="true" />
                <span>
                  {siteSettings?.owner_email?.trim()
                    ? `${lang === 'hi' ? 'ईमेल' : 'Email'}: ${siteSettings.owner_email.trim()}`
                    : t.footer.emailLabel}
                </span>
              </a>

              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[40px] items-center gap-2.5 rounded-lg border border-[#2C6250] px-3.5 py-2 text-[#F8F7F2] transition-colors hover:bg-[#072B20]"
              >
                <ExternalLink className="h-4 w-4 text-[#D9CBB8]" aria-hidden="true" />
                <span>{t.footer.instagramLabel}</span>
              </a>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#A8B9B0]">
              {t.footer.manualNote}
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-[#1D5441] pt-6 text-xs text-[#A8B9B0]">
          {t.footer.copyright}
        </div>
      </div>
    </footer>
  );
};
