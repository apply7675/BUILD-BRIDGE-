import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Mail, MessageCircle } from 'lucide-react';
import { SITE_CONTACT, WHATSAPP_BUSINESS_GUIDE } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { InstallAndSharePanel } from './InstallAndSharePanel';

export const HelpPage: React.FC = () => {
  const { lang, t, navigate, siteSettings } = useApp();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopyTemplate = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const faqList =
    siteSettings?.faqs_overrides && siteSettings.faqs_overrides.length > 0
      ? siteSettings.faqs_overrides.map((f) => ({
          q: lang === 'hi' ? f.qHi : f.qEn,
          a: lang === 'hi' ? f.aHi : f.aEn,
        }))
      : t.helpPage.faqs;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E0D8] pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#202522]">
          {t.helpPage.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#707873]">
          {t.helpPage.subtitle}
        </p>
      </div>

      {/* PWA Install & QR Sharing Panel */}
      <div className="mt-8">
        <InstallAndSharePanel />
      </div>

      {/* Free WhatsApp Business App Setup Guide */}
      <section className="mt-8 rounded-2xl border border-[#D8D3C8] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#0B3D2E]">
              {lang === 'hi' ? 'निःशुल्क मालिक गाइड' : 'Free Business Setup Guide'}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#202522]">
              {lang === 'hi'
                ? 'मुफ़्त WhatsApp Business App त्वरित उत्तर (Quick Replies)'
                : 'Free WhatsApp Business App Quick Replies & Messages'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#707873]">
              {lang === 'hi'
                ? `बिना किसी पेड WhatsApp API के, ${SITE_CONTACT.whatsappDisplay} पर WhatsApp Business App की सेटिंग में नीचे दिए तैयार संदेश जोड़ें।`
                : `Use these copy-ready templates inside the free WhatsApp Business App (${SITE_CONTACT.whatsappDisplay}) — zero paid APIs or bots required.`}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[
            {
              key: 'greeting',
              label: lang === 'hi' ? 'स्वागत संदेश (Greeting Message)' : 'Greeting Message',
              text: WHATSAPP_BUSINESS_GUIDE.greeting[lang],
            },
            {
              key: 'away',
              label: lang === 'hi' ? 'कार्य-समय से बाहर (Away Message)' : 'Away Message',
              text: WHATSAPP_BUSINESS_GUIDE.away[lang],
            },
          ].map((tpl) => (
            <div key={tpl.key} className="rounded-xl border border-[#E4E0D8] bg-[#F8F7F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#0B3D2E]">{tpl.label}</h3>
                <button
                  type="button"
                  onClick={() => void handleCopyTemplate(tpl.key, tpl.text)}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#D8D3C8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#202522] hover:bg-[#EDEAE2]"
                >
                  {copiedKey === tpl.key ? (
                    <Check className="h-3 w-3 text-[#0B3D2E]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedKey === tpl.key
                    ? lang === 'hi'
                      ? 'कॉपी हुआ'
                      : 'Copied'
                    : lang === 'hi'
                      ? 'कॉपी करें'
                      : 'Copy'}
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#202522]">{tpl.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {WHATSAPP_BUSINESS_GUIDE.quickReplies.map((qr) => {
            const val = qr[lang];
            return (
              <div
                key={qr.shortcut}
                className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-xs font-bold text-[#0B3D2E]">
                    {qr.shortcut} — {lang === 'hi' ? qr.titleHi : qr.titleEn}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyTemplate(qr.shortcut, val)}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-[#D8D3C8] bg-white px-2 py-0.5 text-[11px] font-medium text-[#202522] hover:bg-[#EDEAE2]"
                  >
                    {copiedKey === qr.shortcut ? (
                      <Check className="h-3 w-3 text-[#0B3D2E]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedKey === qr.shortcut ? '✓' : lang === 'hi' ? 'कॉपी' : 'Copy'}
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#707873]">{val}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQs */}
      <section className="mt-8">
        <h2 className="font-display text-2xl font-bold text-[#202522]">
          {t.helpPage.faqsTitle}
        </h2>
        <div className="mt-4 space-y-4">
          {faqList.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-[#E4E0D8] bg-white p-5 sm:p-6"
            >
              <h3 className="font-display text-base font-semibold text-[#202522]">
                {faq.q}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#707873]">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Support Box */}
      <section className="mt-8 rounded-2xl border border-[#D8D3C8] bg-[#EDEAE2] p-6">
        <h2 className="font-display text-lg font-bold text-[#202522]">
          {t.helpPage.supportBoxTitle}
        </h2>
        <p className="mt-1.5 text-sm text-[#5F5D57]">{t.helpPage.supportBoxDesc}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={SITE_CONTACT.getWhatsAppSimpleHref(lang, siteSettings?.whatsapp_digits)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-4 py-2 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {t.contactPage.whatsappBtn}
          </a>
          <a
            href={SITE_CONTACT.getMailtoSimpleHref(lang, siteSettings?.owner_email)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2 text-sm font-semibold text-[#1C1B18] hover:bg-[#FAF9F6]"
          >
            <Mail className="h-4 w-4 text-[#1F4D3A]" aria-hidden="true" />
            {t.contactPage.emailBtn}
          </a>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2 text-sm font-medium text-[#1C1B18] hover:bg-[#FAF9F6]"
          >
            {t.nav.contact}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
