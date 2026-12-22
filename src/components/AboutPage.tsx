import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  MessageCircle,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { SITE_CONTACT } from '../config/siteConfig';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { lang, navigate, siteSettings } = useApp();
  const waHref = SITE_CONTACT.getWhatsAppSimpleHref(lang, siteSettings?.whatsapp_digits);

  const pillars = [
    {
      icon: Compass,
      titleHi: 'स्पष्ट कार्य-दायरा व पारदर्शिता',
      titleEn: 'Clear Scope & Transparency',
      bodyHi:
        'हम बिना झूठे वादों, छुपी शर्तों या नकली मार्केट रेट्स के सीधे और स्पष्ट संवाद को प्राथमिकता देते हैं। अंतिम बजट और समय-सीमा हमेशा साइट समीक्षा व लिखित कोटेशन के बाद तय होती है।',
      bodyEn:
        'We prioritize straightforward communication without hidden charges, fake rates, or automatic claims. Final pricing and timelines are confirmed only after site review and written scope discussion.',
    },
    {
      icon: ShieldCheck,
      titleHi: 'ईमानदार पोर्टफोलियो और प्रोफ़ाइल नीति',
      titleEn: 'Honest Portfolio & Profile Policy',
      bodyHi:
        'BuildBridge किसी भी स्टॉक चित्र, नकली रिव्यू या तृतीय-पक्ष ब्रांडिंग को अपना काम नहीं बताता। प्रत्येक फ़ोटो के साथ उसका वास्तविक विवरण और संदर्भ स्पष्ट रहता है।',
      bodyEn:
        'BuildBridge does not present fabricated reviews, fake verification badges, or third-party branded images as our own work. Every curated visual reflects honest craftsmanship and reference context.',
    },
    {
      icon: Wrench,
      titleHi: 'मुफ़्त और लिंक-आधारित टूल्स',
      titleEn: 'Free Planning Tools & Link-Based Contact',
      bodyHi:
        'ग्राहकों और प्रोफेशनल्स के लिए कॉस्ट एस्टीमेटर, कोटेशन बिल्डर, 2D/3D प्लान, मात्रा कैलकुलेटर और रंग मिक्सर बिना किसी पेड API के सीधे ब्राउज़र में उपलब्ध हैं।',
      bodyEn:
        'Our cost estimator, quotation builder, 2D/3D planning views, quantity calculators, and color mixer run directly in the browser with zero mandatory paid APIs.',
    },
    {
      icon: Building2,
      titleHi: 'हर आकार के प्रोजेक्ट के लिए उपयुक्त',
      titleEn: 'Flexible Project Budgets',
      bodyHi:
        'छोटे रिपेंटिंग व वुडवर्क काम से लेकर संपूर्ण घर निर्माण, कमर्शियल इंटीरियर और बहु-करोड़ प्रोजेक्ट्स तक — अब बजट विकल्प पूरी तरह लचीले और कॉन्फ़िगर करने योग्य हैं।',
      bodyEn:
        'From focused painting and custom woodwork upgrades to full residential villas and commercial turnkey interiors — budget categories now cover every tier honestly.',
    },
  ];

  const standardsHi = [
    'कोई स्वचालित WhatsApp बॉट या स्पैम ईमेल नहीं — हर संपर्क आपकी सहमति से।',
    'हिंदी (डिफ़ॉल्ट) और अंग्रेज़ी में संपूर्ण स्पष्ट जानकारी।',
    'साइट विज़िट हमेशा टीम द्वारा जांच के बाद ही कन्फ़र्म होती है।',
    'संरक्षित निजी फ़ाइल स्टोरेज (Supabase कॉन्फ़िगर होने पर) और सुरक्षित RLS नियम।',
  ];

  const standardsEn = [
    'Zero automated WhatsApp bots or spam emails — every message is sent manually by you.',
    'Full bilingual clarity in both Hindi (default) and English.',
    'Site visits are scheduled strictly after manual confirmation — never auto-booked.',
    'Strict privacy safeguards with RLS database policies and private storage when connected.',
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-20 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="rounded-3xl border border-[#E4E0D8] bg-[#0B3D2E] p-8 text-[#F8F7F2] sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C99A35]">
          {lang === 'hi' ? 'BuildBridge के बारे में' : 'About BuildBridge'}
        </p>
        <h1
          className="mt-3 max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          {lang === 'hi'
            ? 'विचार, कारीगरी और भरोसेमंद निर्माण के बीच एक पारदर्शी सेतु'
            : 'Bridging Architectural Vision, Skilled Craftsmanship, and Honest Execution'}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#DDE3DF] sm:text-base">
          {lang === 'hi'
            ? 'BuildBridge एक आधुनिक, हिंदी/अंग्रेज़ी निर्माण व इंटीरियर मार्केटप्लेस PWA है जो मकान मालिकों, वास्तुकारों, इंजीनियरों, कॉन्ट्रैक्टर्स और कुशल कारीगरों को बिना पेड API या बिचौलियों की जटिलता के जोड़ता है।'
            : 'BuildBridge is a bilingual Hindi/English construction, architecture, and interiors marketplace PWA connecting homeowners, architects, engineers, contractors, and skilled craftspeople through transparent workflows and free planning tools.'}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('appointment')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#C99A35] px-5 py-2.5 text-sm font-semibold text-[#0B3D2E] transition-colors hover:bg-[#D9AF4E]"
          >
            {lang === 'hi' ? 'प्रोजेक्ट पूछताछ शुरू करें' : 'Start Project Enquiry'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#F8F7F2]/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-[#F8F7F2] transition-colors hover:bg-white/20"
          >
            <MessageCircle className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
            {lang === 'hi' ? 'WhatsApp पर चर्चा करें' : 'Discuss on WhatsApp'}
          </a>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold text-[#0B3D2E]">
            {lang === 'hi' ? 'हमारा मिशन (Mission)' : 'Our Mission'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#707873]">
            {lang === 'hi'
              ? 'भारत में निर्माण और इंटीरियर प्रोजेक्ट की योजना, बजट समझना और सही विशेषज्ञ चुनना सरल, सम्मानजनक और पारदर्शी बनाना — जहाँ हर ग्राहक और कारीगर को स्पष्ट विवरण और उपयोगी डिजिटल टूल्स निःशुल्क मिलें।'
              : 'To make planning construction and interior projects in India clear, accessible, and transparent — giving homeowners and craftspeople practical bilingual tools and direct, respectful communication channels.'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold text-[#0B3D2E]">
            {lang === 'hi' ? 'हमारी दृष्टि (Vision)' : 'Our Vision'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#707873]">
            {lang === 'hi'
              ? 'ऐसा विश्वसनीय डिजिटल मंच बनना जहाँ डिज़ाइन प्लानिंग, सामग्री अनुमान, वास्तविक कार्य गैलरी और सुरक्षित पूछताछ प्रणाली एक ही जगह सहजता से काम करें — मोबाइल, टैबलेट और डेस्कटॉप सभी पर।'
              : 'To build a trusted digital workspace where architectural planning, material estimating, honest work galleries, and organized site-visit workflows come together seamlessly across mobile, tablet, and desktop.'}
          </p>
        </div>
      </section>

      {/* Four Pillars */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-[#202522]">
          {lang === 'hi' ? 'हमारे कार्य सिद्धांत' : 'How We Work'}
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.titleEn}
                className="rounded-2xl border border-[#E4E0D8] bg-white p-6"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B3D2E]/8 text-[#0B3D2E]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#202522]">
                  {lang === 'hi' ? item.titleHi : item.titleEn}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#707873]">
                  {lang === 'hi' ? item.bodyHi : item.bodyEn}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Transparency Commitments */}
      <section className="mt-10 rounded-2xl border border-[#D8D3C8] bg-[#EDEAE2]/60 p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[#202522]">
          {lang === 'hi' ? 'गुणवत्ता एवं पारदर्शिता मानक' : 'Transparency Commitments'}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {(lang === 'hi' ? standardsHi : standardsEn).map((line) => (
            <li key={line} className="flex items-start gap-2.5 text-sm text-[#202522]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3D2E]" aria-hidden="true" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
