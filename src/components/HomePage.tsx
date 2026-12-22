import React from 'react';
import {
  ArrowRight,
  Calculator,
  CalendarDays,
  Compass,
  FileText,
  FolderKanban,
  MessageCircle,
  Palette,
  Ruler,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ALL_SERVICES, SITE_CONTACT } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { PORTFOLIO_ITEMS, PROFESSIONAL_LISTINGS } from '../data/siteData';
import { getServiceVisual } from '../data/serviceVisuals';
import { InstallAndSharePanel } from './InstallAndSharePanel';
import { PWAInstallButton } from './PWAInstallButton';
import { ReviewsSection } from './ReviewsSection';
import { ServiceDetailModal, type ServiceItemShape } from './ServiceDetailModal';

export const HomePage: React.FC = () => {
  const { lang, t, navigate, siteSettings } = useApp();
  const [selectedService, setSelectedService] = React.useState<ServiceItemShape | null>(null);

  const servicesSource =
    siteSettings?.services_overrides && siteSettings.services_overrides.length > 0
      ? siteSettings.services_overrides
      : ALL_SERVICES;
  const previewServices = servicesSource.slice(0, 12);
  const featuredGallery = PORTFOLIO_ITEMS.slice(0, 4);
  const waHref = SITE_CONTACT.getWhatsAppSimpleHref(lang, siteSettings?.whatsapp_digits);

  const noticeText =
    lang === 'hi'
      ? siteSettings?.public_notice_hi?.trim()
      : siteSettings?.public_notice_en?.trim();

  const highlights = [
    {
      label: lang === 'hi' ? 'बजट दायरा' : 'Project Budgets',
      value: lang === 'hi' ? '₹1 लाख से ₹5 करोड़+' : 'Flexible Tiers',
    },
    {
      label: lang === 'hi' ? 'सेवा श्रेणियाँ' : 'Service Categories',
      value: lang === 'hi' ? '24+ विशेषज्ञताएँ' : '24+ Trades',
    },
    {
      label: lang === 'hi' ? 'संपर्क माध्यम' : 'Enquiry Model',
      value: lang === 'hi' ? 'सीधा WhatsApp लिंक' : 'Link-Based WhatsApp',
    },
    {
      label: lang === 'hi' ? 'निःशुल्क टूल्स' : 'Free Work Tools',
      value: lang === 'hi' ? '7 टूल्स + रंग मिक्सर' : '7 Tools + PWA',
    },
  ];

  return (
    <div className="pb-16">
      {siteSettings?.show_public_notice && noticeText && (
        <div
          role="region"
          aria-label={lang === 'hi' ? 'सार्वजनिक सूचना' : 'Public Notice'}
          className="border-b border-[#C99A35]/40 bg-[#0B3D2E] px-4 py-2.5 text-center text-xs font-medium text-[#F8F7F2]"
        >
          {noticeText}
        </div>
      )}

      {/* Hero Section */}
      <section className="border-b border-[#E4E0D8] bg-[#F8F7F2]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            {/* Left Copy & Primary CTA */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
                {lang === 'hi'
                  ? 'निर्माण, आर्किटेक्चर और इंटीरियर मार्केटप्लेस'
                  : 'Construction, Architecture & Interiors Marketplace'}
              </p>
              <h1
                className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-[#202522] sm:text-4xl lg:text-[2.75rem]"
                style={{ textWrap: 'balance' }}
              >
                {t.home.heroTitle}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#707873]">
                {t.home.heroDesc}
              </p>

              <div className="mt-5 rounded-xl border border-[#D8D3C8] bg-[#EDEAE2]/80 p-4 text-xs leading-relaxed text-[#202522]">
                <strong className="font-semibold text-[#0B3D2E]">
                  {lang === 'hi' ? 'पारदर्शी दायरा और बजट:' : 'Transparent scope & budget:'}
                </strong>{' '}
                <span className="text-[#707873]">
                  {lang === 'hi'
                    ? 'छोटे मरम्मत/पेंटिंग प्रोजेक्ट से लेकर पूरे घर निर्माण, कमर्शियल इंटीरियर और बहु-करोड़ कार्य तक — अंतिम लागत व समय-सीमा हमेशा चर्चा और साइट समीक्षा के बाद तय होती है।'
                    : 'Enquiries welcome across flexible budgets — from focused interior upgrades to full turnkey residential and commercial builds. Final scope and pricing are confirmed only after site review.'}
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('appointment')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0B3D2E] px-5 py-2.5 text-sm font-semibold text-[#F8F7F2] transition-colors hover:bg-[#072B20] whitespace-nowrap"
                >
                  {lang === 'hi' ? 'प्रोजेक्ट पूछताछ शुरू करें' : 'Start Project Enquiry'}
                  <ArrowRight className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#0B3D2E]/30 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B3D2E] transition-colors hover:bg-[#EDEAE2] whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#0B3D2E]" aria-hidden="true" />
                  {lang === 'hi' ? 'WhatsApp पर चर्चा करें' : 'Discuss on WhatsApp'}
                </a>
                <PWAInstallButton />
              </div>
            </div>

            {/* Right Curated Showcase Preview Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5 sm:p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between text-xs text-[#707873]">
                  <span className="font-semibold text-[#0B3D2E]">
                    {lang === 'hi' ? 'चयनित कार्य झलकियाँ' : 'Curated Work Preview'}
                  </span>
                  <span className="font-mono-num">{PORTFOLIO_ITEMS.length} {lang === 'hi' ? 'फ़ोटो' : 'Photos'}</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {featuredGallery.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate('portfolio')}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] text-left"
                    >
                      <img
                        src={item.photos[0].url}
                        alt={item.photos[0].alt[lang]}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B3D2E]/85 to-transparent p-2 text-[10px] font-medium text-[#F8F7F2] line-clamp-1">
                        {item.serviceLabel[lang]}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E0D8] pt-4">
                <button
                  type="button"
                  onClick={() => navigate('portfolio')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#0B3D2E] hover:underline"
                >
                  {lang === 'hi' ? 'पूरा पोर्टफोलियो देखें' : 'View Full Portfolio'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('color-mixer')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
                >
                  <Palette className="h-3.5 w-3.5 text-[#C99A35]" aria-hidden="true" />
                  {t.home.colorMixerCta}
                </button>
              </div>
            </div>
          </div>

          {/* 4-column Highlights Row */}
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#E4E0D8] bg-white px-5 py-4"
              >
                <p className="text-xs text-[#707873]">{item.label}</p>
                <p className="mt-1 font-display text-lg font-bold text-[#0B3D2E] tabular-nums">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#1C1B18] sm:text-3xl">
              {t.home.servicesTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#5F5D57]">
              {t.home.servicesDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('services')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#1F4D3A] hover:underline whitespace-nowrap"
          >
            {t.home.viewAllServices}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {previewServices.map((srv, idx) => {
            const visual = getServiceVisual(srv.id);
            const waServiceMsg =
              lang === 'hi'
                ? `नमस्ते BuildBridge, मुझे "${srv.hi} (${srv.en})" सेवा के बारे में जानकारी चाहिए।`
                : `Hi BuildBridge, I would like to ask about "${srv.en} (${srv.hi})".`;
            const waServiceHref = SITE_CONTACT.getWhatsAppCustomHref(
              waServiceMsg,
              siteSettings?.whatsapp_digits,
            );
            return (
              <div
                key={srv.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E0D8] bg-white transition-colors hover:border-[#0B3D2E]"
              >
                <button
                  type="button"
                  onClick={() => setSelectedService(srv)}
                  className="flex flex-1 flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D2E]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDEAE2]">
                    <img
                      src={visual.imageUrl}
                      alt={lang === 'hi' ? visual.imageAltHi : visual.imageAltEn}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-lg bg-[#0B3D2E]/90 px-2.5 py-1 font-mono-num text-[11px] font-bold text-[#F0D58B]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3.5 pb-2.5 pt-8">
                      <span className="block text-xs font-semibold text-[#F8F7F2]">
                        {visual.shortTagHi}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-display text-base font-bold text-[#1C1B18] group-hover:text-[#0B3D2E]">
                      {srv[lang]}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-medium text-[#8A5A36]">
                      {lang === 'hi' ? srv.en : srv.hi}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5F5D57]">
                      {lang === 'hi' ? srv.descHi : srv.descEn}
                    </p>
                  </div>
                </button>

                <div className="flex items-center justify-between gap-2 border-t border-[#E4E0D8] bg-[#FAF9F6] px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedService(srv)}
                    className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#0B3D2E] hover:underline"
                  >
                    {lang === 'hi' ? 'विवरण देखें' : 'View Details'}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <a
                    href={waServiceHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${srv[lang]} WhatsApp`}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#0B3D2E] px-2.5 py-1 text-[11px] font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#C99A35]" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] px-5 py-4">
          <p className="text-sm font-medium text-[#1C1B18]">{t.home.customConsultLabel}</p>
          <button
            type="button"
            onClick={() => navigate('appointment', { serviceId: 'other' })}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1C1B18] px-4 py-2 text-xs font-semibold text-[#F7F5F0] hover:bg-[#32302B] whitespace-nowrap"
          >
            {t.servicesPage.customBoxBtn}
          </button>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-[#E4E0D8] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#1C1B18]">
            {t.home.howItWorksTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#5F5D57]">
            {t.home.howItWorksDesc}
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {t.home.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-6"
              >
                <span className="font-mono-num text-sm font-semibold text-[#1F4D3A]">
                  {step.num}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-[#1C1B18]">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5F5D57]">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio & Professionals Two-Column Bridge */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-6">
            <div>
              <FolderKanban className="h-6 w-6 text-[#1F4D3A]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-bold text-[#1C1B18]">
                {t.home.portfolioPreviewTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5F5D57]">
                {t.home.portfolioPreviewDesc}
              </p>
              <p className="mt-3 font-mono-num text-xs text-[#5F5D57]">
                {PORTFOLIO_ITEMS.length}{' '}
                {lang === 'hi' ? 'कार्य श्रेणियाँ तैयार' : 'portfolio categories structured'}
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => navigate('portfolio')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-4 py-2 text-sm font-semibold text-[#1C1B18] hover:bg-[#EDEAE2]"
              >
                {t.home.viewPortfolioBtn}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-6">
            <div>
              <Users className="h-6 w-6 text-[#1F4D3A]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-bold text-[#1C1B18]">
                {t.home.proPreviewTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5F5D57]">
                {t.home.proPreviewDesc}
              </p>
              <p className="mt-3 font-mono-num text-xs text-[#5F5D57]">
                {PROFESSIONAL_LISTINGS.length}{' '}
                {lang === 'hi' ? 'विशेषज्ञ भूमिका स्लॉट' : 'specialist trade slots'}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('professionals')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-4 py-2 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
              >
                {t.home.viewProsBtn}
              </button>
              <button
                type="button"
                onClick={() => navigate('join-professional')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-4 py-2 text-sm font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
              >
                <Compass className="h-4 w-4 text-[#1F4D3A]" aria-hidden="true" />
                {t.home.joinProBtn}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Free Work Tools & Studio Shortcuts */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
              {lang === 'hi'
                ? 'निःशुल्क कार्य टूल्स · बिना API · ₹ INR'
                : 'Free Professional Tools · Zero API · ₹ INR'}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#202522]">
              {lang === 'hi'
                ? 'कोटेशन मेकर, रंग मिक्सर, कैलकुलेटर और 4D प्लानर'
                : 'Quotation Maker, Color Lab, Calculators & 4D Planner'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('tools')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#0B3D2E] hover:underline"
          >
            {lang === 'hi' ? 'सभी 7 फ्री टूल्स देखें' : 'View All Free Tools'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              icon: FileText,
              title: lang === 'hi' ? 'कोटेशन मेकर' : 'Quotation Maker',
              desc: lang === 'hi' ? '20 टेम्पलेट, 6 सैंपल, वॉइस व A4 PDF' : '20 templates, 6 samples & A4 PDF',
              onClick: () => navigate('quotation-maker'),
            },
            {
              icon: Palette,
              title: lang === 'hi' ? 'कलर मिक्सर लैब' : 'Color Mixer Lab',
              desc: lang === 'hi' ? 'रूम प्रिव्यू, L*a*b* मिक्स व बैच लागत' : 'Room preview, L*a*b* mix & batch cost',
              onClick: () => navigate('color-mixer'),
            },
            {
              icon: Ruler,
              title: lang === 'hi' ? 'कंस्ट्रक्शन कैलकुलेटर' : 'Calculators',
              desc: lang === 'hi' ? 'पेंट, टाइल, कंक्रीट, ईंट व प्लास्टर' : 'Paint, tiles, concrete, bricks & plaster',
              onClick: () => {
                window.location.hash = '#/tools?tool=calculators';
              },
            },
            {
              icon: Calculator,
              title: lang === 'hi' ? 'मटेरियल एस्टीमेटर' : 'Cost Estimator',
              desc: lang === 'hi' ? 'अपनी INR दरों के साथ प्रोजेक्ट बजट' : 'Itemized INR project budget builder',
              onClick: () => {
                window.location.hash = '#/tools?tool=estimator';
              },
            },
            {
              icon: CalendarDays,
              title: lang === 'hi' ? '4D प्रोजेक्ट प्लानर' : '4D Project Planner',
              desc: lang === 'hi' ? 'Gantt टाइमलाइन, डायरी व चेकलिस्ट' : 'Gantt timeline, diary & checklists',
              onClick: () => navigate('construction-planner'),
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="group flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5 text-left transition-colors hover:border-[#0B3D2E]"
              >
                <div>
                  <Icon className="h-6 w-6 text-[#0B3D2E]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-sm font-bold text-[#202522] group-hover:text-[#0B3D2E]">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#707873]">{card.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0B3D2E]">
                  {lang === 'hi' ? 'खोलें' : 'Open'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Why Choose BuildBridge Strip */}
        <div className="rounded-2xl border border-[#0B3D2E]/15 bg-[#0B3D2E] p-6 text-[#F8F7F2] sm:p-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C99A35]" />
              <div>
                <h3 className="font-display text-sm font-bold">
                  {lang === 'hi' ? 'ईमानदार व पारदर्शी प्लेटफ़ॉर्म' : 'Honest & Transparent'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#CBD6D0]">
                  {lang === 'hi'
                    ? 'कोई छिपा वॉटरमार्क या फ़र्जी बाज़ार भाव नहीं — हर अनुमान, नमूना समीक्षा व सैंपल स्पष्ट रूप से चिह्नित।'
                    : 'No hidden watermarks or fabricated market prices — every sample rate, demo quote, and showcase review is clearly labeled.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C99A35]" />
              <div>
                <h3 className="font-display text-sm font-bold">
                  {lang === 'hi' ? 'सीधा WhatsApp समन्वय' : 'Direct WhatsApp Coordination'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#CBD6D0]">
                  {lang === 'hi'
                    ? 'बिना किसी मध्यस्थ शुल्क या ऑटो-स्पैम के सीधे साइट विज़िट और चर्चा शुरू करें।'
                    : 'Start site visits and requirement reviews directly with zero auto-spam or paid messaging APIs.'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#C99A35]" />
              <div>
                <h3 className="font-display text-sm font-bold">
                  {lang === 'hi' ? 'ऑफ़लाइन-फ्रेंडली वर्क टूल्स' : 'Browser-Based & Free'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#CBD6D0]">
                  {lang === 'hi'
                    ? 'कोटेशन, कलर मिक्सर और प्लानर आपके ब्राउज़र में बिना सब्सक्रिप्शन सुरक्षित सहेजे जाते हैं।'
                    : 'Save quotations, color recipes, and Gantt schedules locally in your browser with zero subscription.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bilingual Indian Community Reviews */}
      <ReviewsSection />

      {/* Install & QR Sharing Panel */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <InstallAndSharePanel />
      </section>

      <ServiceDetailModal
        service={selectedService}
        lang={lang}
        whatsappDigits={siteSettings?.whatsapp_digits}
        onClose={() => setSelectedService(null)}
        onBookAppointment={(serviceId) => navigate('appointment', { serviceId })}
        onOpenQuotationMaker={() => navigate('quotation-maker')}
      />
    </div>
  );
};
