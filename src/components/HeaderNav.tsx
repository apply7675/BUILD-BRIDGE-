import React, { useState } from 'react';
import { Globe, Instagram, Menu, MessageCircle, Phone, ShieldCheck, User, X } from 'lucide-react';
import { BUSINESS_NAME, SITE_CONTACT } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { TOOLS_TRANSLATIONS } from '../i18n/toolsTranslations';
import type { AppRoute } from '../types';
import { BrandLogo } from './BrandLogo';
import { CallActionLink } from './CallActionLink';
import { PWAInstallButton } from './PWAInstallButton';

export const HeaderNav: React.FC = () => {
  const {
    lang,
    setLang,
    toggleLang,
    t,
    ta,
    route,
    navigate,
    authUser,
    isApprovedAdmin,
    siteSettings,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const waHref = SITE_CONTACT.getWhatsAppSimpleHref(lang, siteSettings?.whatsapp_digits);
  const instagramHref = siteSettings?.instagram_url?.trim() || SITE_CONTACT.instagramUrl;
  const facebookHref = siteSettings?.facebook_url?.trim() || SITE_CONTACT.facebookUrl;

  const navItems: Array<{ id: AppRoute; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: lang === 'hi' ? 'परिचय' : 'About' },
    { id: 'services', label: t.nav.services },
    { id: 'portfolio', label: lang === 'hi' ? 'प्रोजेक्ट्स' : 'Projects' },
    { id: 'tools', label: TOOLS_TRANSLATIONS[lang].navLabel },
    { id: 'quotation-maker', label: lang === 'hi' ? 'कोटेशन' : 'Quotation' },
    { id: 'contact', label: t.nav.contact },
  ];

  const mobileNavItems: Array<{ id: AppRoute; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: lang === 'hi' ? 'हमारे बारे में' : 'About Us' },
    { id: 'services', label: t.nav.services },
    { id: 'portfolio', label: lang === 'hi' ? 'प्रोजेक्ट्स / पोर्टफोलियो' : 'Projects & Portfolio' },
    { id: 'tools', label: TOOLS_TRANSLATIONS[lang].navLabel },
    { id: 'quotation-maker', label: lang === 'hi' ? 'कोटेशन मेकर स्टूडियो' : 'Quotation Maker' },
    { id: 'color-mixer', label: t.nav.colorMixer },
    { id: 'construction-planner', label: lang === 'hi' ? '4D कंस्ट्रक्शन प्लानर' : '4D Project Planner' },
    { id: 'professionals', label: t.nav.professionals },
    { id: 'help', label: t.nav.help },
    { id: 'contact', label: t.nav.contact },
  ];

  const handleGo = (target: AppRoute) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  return (
    <header
      className="print-hide sticky top-0 z-30 w-full border-b border-[#E4E0D8] bg-[#F8F7F2]/95 backdrop-blur-md"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Mark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleGo('home');
          }}
          aria-label={`${BUSINESS_NAME} Home`}
          className="inline-flex min-w-0 max-w-[68%] items-center shrink sm:max-w-none"
        >
          <BrandLogo size="md" compactOnMobile />
        </a>

        {/* Zone 2: Single-line Desktop Navigation */}
        <nav
          aria-label={lang === 'hi' ? 'मुख्य नेविगेशन' : 'Primary Navigation'}
          className="hidden lg:flex items-center gap-3.5 xl:gap-4 text-xs font-medium text-[#5F5D57]"
        >
          {navItems.map((item) => {
            const active =
              route === item.id ||
              (item.id === 'professionals' && route === 'join-professional');
            return (
              <a
                key={item.id}
                href={`#/${item.id === 'home' ? '' : item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleGo(item.id);
                }}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                  active
                    ? 'border-[#C99A35] font-semibold text-[#0B3D2E]'
                    : 'border-transparent hover:border-[#D8D3C8] hover:text-[#102A43]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Social/Language/Account/CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Desktop Social Links */}
          <div className="hidden xl:flex items-center gap-1 border-r border-[#E4E0D8] pr-2">
            {instagramHref && (
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#102A43] hover:bg-[#EDEAE2]"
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
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#102A43] hover:bg-[#EDEAE2]"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.2-1.5 1.5-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.3v3H10v8h3.5z" />
                </svg>
              </a>
            )}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0B3D2E] hover:bg-[#EDEAE2]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <button
            type="button"
            onClick={toggleLang}
            aria-label={
              lang === 'hi' ? 'Switch language to English' : 'भाषा हिंदी में बदलें'
            }
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#202522] transition-colors hover:bg-[#EDEAE2] sm:px-2.5 sm:text-xs whitespace-nowrap shrink-0"
          >
            <Globe className="h-3.5 w-3.5 text-[#0B3D2E]" aria-hidden="true" />
            <span>{lang === 'hi' ? 'EN' : 'हिंदी'}</span>
          </button>

          {isApprovedAdmin && (
            <button
              type="button"
              onClick={() => handleGo('admin')}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#0B3D2E] bg-[#0B3D2E] px-2.5 py-1.5 text-xs font-semibold text-[#F8F7F2] hover:bg-[#072B20] whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#C99A35]" aria-hidden="true" />
              <span>{ta.nav.adminPanel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleGo(authUser ? 'dashboard' : 'auth')}
            className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2] whitespace-nowrap shrink-0"
          >
            <User className="h-3.5 w-3.5 text-[#0B3D2E]" aria-hidden="true" />
            <span>{authUser ? ta.nav.myAccount : ta.nav.signIn}</span>
          </button>

          <button
            type="button"
            onClick={() => handleGo('appointment')}
            className="hidden md:inline-flex min-h-[38px] items-center rounded-lg bg-[#0B3D2E] px-3.5 py-2 text-xs font-semibold text-[#F8F7F2] transition-colors hover:bg-[#072B20] whitespace-nowrap shrink-0"
          >
            {lang === 'hi' ? 'कोटेशन माँगें' : 'Request Quote'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D8D3C8] bg-white text-[#202522] hover:bg-[#EDEAE2] lg:hidden shrink-0"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#E4E0D8] bg-[#F8F7F2] px-4 py-4 lg:hidden"
          style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))' }}
        >
          {/* Quick Call & WhatsApp Bar */}
          <div className="mb-3 grid grid-cols-2 gap-2">
            <CallActionLink
              phone={siteSettings?.business_phone}
              fallbackPhone={siteSettings?.whatsapp_digits}
              label={lang === 'hi' ? 'कॉल करें' : 'Call Now'}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#102A43]/25 bg-white px-3 py-2 text-xs font-semibold text-[#102A43]"
            >
              <Phone className="h-4 w-4 text-[#0B3D2E]" aria-hidden="true" />
              <span>{lang === 'hi' ? 'कॉल करें' : 'Call Now'}</span>
            </CallActionLink>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#0B3D2E] px-3 py-2 text-xs font-semibold text-[#F8F7F2]"
            >
              <MessageCircle className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>

          <div className="mb-3 flex items-center justify-between rounded-xl border border-[#E4E0D8] bg-white px-3 py-2">
            <span className="text-xs font-medium text-[#5F5D57]">{t.langLabel}</span>
            <div className="inline-flex rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-md px-3 py-1.5 transition-colors whitespace-nowrap ${
                  lang === 'hi'
                    ? 'bg-[#0B3D2E] text-[#F8F7F2]'
                    : 'text-[#5F5D57] hover:text-[#1C1B18]'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-3 py-1.5 transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-[#0B3D2E] text-[#F8F7F2]'
                    : 'text-[#5F5D57] hover:text-[#1C1B18]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <nav className="grid gap-0.5">
            {mobileNavItems.map((item) => {
              const active = route === item.id;
              return (
                <a
                  key={item.id}
                  href={`#/${item.id === 'home' ? '' : item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleGo(item.id);
                  }}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#0B3D2E]/10 font-semibold text-[#0B3D2E]'
                      : 'text-[#202522] hover:bg-[#EDEAE2]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Social Links inside Mobile Drawer */}
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E4E0D8] pt-3">
            {instagramHref && (
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#102A43]"
              >
                <Instagram className="h-3.5 w-3.5 text-[#0B3D2E]" aria-hidden="true" />
                Instagram
              </a>
            )}
            {facebookHref && (
              <a
                href={facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#102A43]"
              >
                Facebook
              </a>
            )}
          </div>

          <div className="mt-3 grid gap-2 border-t border-[#E4E0D8] pt-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleGo(authUser ? 'dashboard' : 'auth')}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2 text-xs font-semibold text-[#202522]"
              >
                <User className="h-4 w-4 text-[#0B3D2E]" />
                {authUser ? ta.nav.myAccount : ta.nav.signIn}
              </button>
              {isApprovedAdmin && (
                <button
                  type="button"
                  onClick={() => handleGo('admin')}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-[#F8F7F2]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#C99A35]" />
                  {ta.nav.adminPanel}
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleGo('appointment')}
                className="min-h-[44px] flex-1 rounded-lg bg-[#0B3D2E] px-4 py-2.5 text-sm font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
              >
                {lang === 'hi' ? 'कोटेशन का अनुरोध करें' : 'Request a Quote'}
              </button>
              <PWAInstallButton />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
