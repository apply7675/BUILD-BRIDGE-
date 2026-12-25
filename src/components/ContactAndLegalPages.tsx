import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { BUSINESS_NAME, SITE_CONTACT, formatPhoneDisplay } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import {
  buildContactMailtoUrl,
  buildContactWhatsAppUrl,
} from '../lib/contactLinks';
import { CallActionLink } from './CallActionLink';

export const ContactPage: React.FC = () => {
  const { lang, t, siteSettings } = useApp();
  const activeEmail = siteSettings?.owner_email?.trim() || SITE_CONTACT.ownerEmail;
  const activeWhatsappDigits =
    siteSettings?.whatsapp_digits?.trim() || SITE_CONTACT.whatsappDigits;
  const activePhoneDisplay = formatPhoneDisplay(
    siteSettings?.business_phone,
    siteSettings?.whatsapp_digits,
  );
  const activeInstagram =
    siteSettings?.instagram_url?.trim() || SITE_CONTACT.instagramUrl;
  const activeFacebook =
    siteSettings?.facebook_url?.trim() || SITE_CONTACT.facebookUrl;
  const activeAddress =
    siteSettings?.business_address?.trim() ||
    (lang === 'hi' ? SITE_CONTACT.addressHi : SITE_CONTACT.addressEn);
  const activeServiceArea =
    siteSettings?.service_areas?.trim() ||
    (lang === 'hi' ? SITE_CONTACT.serviceAreaHi : SITE_CONTACT.serviceAreaEn);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    siteSettings?.business_address?.trim() || SITE_CONTACT.addressEn,
  )}`;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [readyPayload, setReadyPayload] = useState<{
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(activeEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handlePrepare = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError(t.contactPage.errors.name);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.contactPage.errors.email);
      return;
    }
    if (subject.trim().length < 3) {
      setError(t.contactPage.errors.subject);
      return;
    }
    if (message.trim().length < 12) {
      setError(t.contactPage.errors.message);
      return;
    }
    if (!consent) {
      setError(t.contactPage.errors.consent);
      return;
    }

    setReadyPayload({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E0D8] pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C1B18]">
          {t.contactPage.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5F5D57]">
          {t.contactPage.subtitle}
        </p>
      </div>

      {/* Direct Contact Cards */}
      <h2 className="mt-8 font-display text-lg font-bold text-[#102A43]">
        {t.contactPage.directCardsTitle}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5">
          <div>
            <MessageCircle className="h-6 w-6 text-[#0B3D2E]" aria-hidden="true" />
            <h3 className="mt-3 font-display text-base font-semibold text-[#1C1B18]">
              {t.contactPage.whatsappTitle}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5F5D57]">
              {lang === 'hi'
                ? `${BUSINESS_NAME} से सीधे WhatsApp पर पूछताछ करें।`
                : `Send an instant WhatsApp enquiry to ${BUSINESS_NAME}.`}
            </p>
          </div>
          <a
            href={SITE_CONTACT.getWhatsAppSimpleHref(lang, activeWhatsappDigits)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
          >
            <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
            {t.contactPage.whatsappBtn}
          </a>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5">
          <div>
            <Phone className="h-6 w-6 text-[#102A43]" aria-hidden="true" />
            <h3 className="mt-3 font-display text-base font-semibold text-[#1C1B18]">
              {lang === 'hi' ? 'सीधी कॉल करें' : 'Call Now'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5F5D57]">
              {lang === 'hi'
                ? 'साइट विज़िट और दरों के लिए सीधे बात करें।'
                : 'Speak directly for site visits, schedules, and estimates.'}
            </p>
            <p className="mt-2 font-mono-num text-xs font-semibold text-[#102A43]">
              {activePhoneDisplay}
            </p>
          </div>
          <CallActionLink
            phone={siteSettings?.business_phone}
            fallbackPhone={siteSettings?.whatsapp_digits}
            label={lang === 'hi' ? 'सीधी कॉल करें' : 'Call Now'}
            className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-[#F8F7F2] hover:bg-[#0B2034]"
          >
            <Phone className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
            {lang === 'hi' ? 'कॉल करें' : 'Call Now'}
          </CallActionLink>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5">
          <div>
            <Mail className="h-6 w-6 text-[#0B3D2E]" aria-hidden="true" />
            <h3 className="mt-3 font-display text-base font-semibold text-[#1C1B18]">
              {t.contactPage.emailTitle}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5F5D57]">
              {t.contactPage.emailDesc}
            </p>
            <p className="mt-2 break-all font-mono-num text-xs font-medium text-[#1C1B18]">
              {activeEmail}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={SITE_CONTACT.getMailtoSimpleHref(lang, activeEmail)}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#1C1B18] hover:bg-[#EDEAE2]"
            >
              {t.contactPage.emailBtn}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={t.common.copy}
              className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 py-2 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-[#0B3D2E]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedEmail ? t.common.copied : t.common.copy}
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5">
          <div>
            <ExternalLink className="h-6 w-6 text-[#0B3D2E]" aria-hidden="true" />
            <h3 className="mt-3 font-display text-base font-semibold text-[#1C1B18]">
              {lang === 'hi' ? 'सोशल मीडिया' : 'Social Profiles'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5F5D57]">
              {lang === 'hi'
                ? 'कार्य अपडेट और फ़ोटो के लिए जुड़ें।'
                : 'Follow verified updates and photos on social channels.'}
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            {activeInstagram && (
              <a
                href={activeInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#1C1B18] hover:bg-[#EDEAE2]"
              >
                Instagram
              </a>
            )}
            {activeFacebook && (
              <a
                href={activeFacebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#1C1B18] hover:bg-[#EDEAE2]"
              >
                Facebook
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Location & Service Area Strip */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D8D3C8] bg-[#F8F7F2] p-5">
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3D2E]" aria-hidden="true" />
          <div className="text-xs leading-relaxed">
            <p className="font-display text-sm font-bold text-[#102A43]">
              {lang === 'hi' ? 'पता व सेवा क्षेत्र' : 'Location & Service Area'}
            </p>
            <p className="mt-0.5 font-medium text-[#202522]">{activeAddress}</p>
            <p className="mt-0.5 text-[#5F5D57]">
              {lang === 'hi' ? 'सेवा क्षेत्र: ' : 'Service Area: '}
              {activeServiceArea}
            </p>
          </div>
        </div>
        <a
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#0B3D2E]/30 bg-white px-4 py-2 text-xs font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2] whitespace-nowrap"
        >
          <MapPin className="h-3.5 w-3.5 text-[#C99A35]" aria-hidden="true" />
          {lang === 'hi' ? 'Google Maps पर देखें' : 'Open in Google Maps'}
        </a>
      </div>

      {/* Link-Only Message Composer */}
      <section className="mt-10 rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[#1C1B18]">
          {t.contactPage.composerTitle}
        </h2>
        <p className="mt-1.5 text-sm text-[#5F5D57]">
          {t.contactPage.composerDesc}
        </p>

        {readyPayload && (
          <div className="mt-5 rounded-xl border border-[#1F4D3A] bg-[#FAF9F6] p-5">
            <p className="text-sm font-medium text-[#1C1B18]">
              {t.contactPage.readyNotice}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={buildContactWhatsAppUrl({
                  name: readyPayload.name,
                  subject: readyPayload.subject,
                  message: readyPayload.message,
                  lang,
                  customDigits: activeWhatsappDigits,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-4 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {t.appointmentPage.confirmation.whatsappBtn}
              </a>

              <a
                href={buildContactMailtoUrl({
                  ...readyPayload,
                  lang,
                  customEmail: activeEmail,
                })}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1B18] hover:bg-[#EDEAE2]"
              >
                <Mail className="h-4 w-4 text-[#1F4D3A]" aria-hidden="true" />
                {t.appointmentPage.confirmation.emailBtn}
              </a>
            </div>
          </div>
        )}

        <form onSubmit={handlePrepare} noValidate className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
            >
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#1C1B18]">
                {t.contactPage.fields.name}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1B18]">
                {t.contactPage.fields.email}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#1C1B18]">
                {t.contactPage.fields.phone}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1C1B18]">
                {t.contactPage.fields.subject}
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1C1B18]">
              {t.contactPage.fields.message}
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm text-[#1C1B18]"
            />
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#1C1B18]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
            />
            <span>{t.contactPage.fields.consent}</span>
          </label>

          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
          >
            {t.contactPage.prepareBtn}
          </button>
        </form>
      </section>
    </div>
  );
};

export const PrivacyPage: React.FC = () => {
  const { t } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E0D8] pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C1B18]">
          {t.legal.privacyTitle}
        </h1>
        <p className="mt-2 text-xs text-[#5F5D57]">{t.legal.privacyUpdated}</p>
      </div>

      <div className="mt-6 space-y-5">
        {t.legal.privacySections.map((sec) => (
          <section
            key={sec.title}
            className="rounded-2xl border border-[#E4E0D8] bg-white p-6"
          >
            <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
              {sec.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5F5D57]">
              {sec.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { t } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E0D8] pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C1B18]">
          {t.legal.termsTitle}
        </h1>
        <p className="mt-2 text-xs text-[#5F5D57]">{t.legal.termsUpdated}</p>
      </div>

      <div className="mt-6 space-y-5">
        {t.legal.termsSections.map((sec) => (
          <section
            key={sec.title}
            className="rounded-2xl border border-[#E4E0D8] bg-white p-6"
          >
            <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
              {sec.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5F5D57]">
              {sec.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const { t, navigate } = useApp();

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-bold text-[#1C1B18]">
        {t.legal.notFoundTitle}
      </h1>
      <p className="mt-2 text-sm text-[#5F5D57]">{t.legal.notFoundDesc}</p>
      <button
        type="button"
        onClick={() => navigate('home')}
        className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.legal.backHomeBtn}
      </button>
    </div>
  );
};
