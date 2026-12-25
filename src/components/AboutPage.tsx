import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  MessageCircle,
  Paintbrush,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  BUSINESS_NAME,
  BUSINESS_TAGLINE,
  LEGAL_DOCUMENT_IDENTITY,
  NON_OFFERED_TECHNICAL_NOTICE,
  SITE_CONTACT,
  VERIFIED_PUBLIC_SERVICES,
} from '../config/siteConfig';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { lang, navigate, siteSettings } = useApp();
  const waHref = SITE_CONTACT.getWhatsAppSimpleHref(lang, siteSettings?.whatsapp_digits);
  const legalFirm = siteSettings?.legal_document_firm?.trim() || LEGAL_DOCUMENT_IDENTITY.firmName;
  const legalProprietor =
    siteSettings?.legal_document_proprietor?.trim() || LEGAL_DOCUMENT_IDENTITY.proprietor;

  const pillars = [
    {
      icon: Paintbrush,
      titleHi: 'केवल सत्यापित व उपलब्ध कार्य',
      titleEn: 'Only Verified, Available Work',
      bodyHi:
        'हम केवल वही सेवाएँ स्वीकार करते हैं जो वास्तव में उपलब्ध हैं: पेंटिंग व फिनिशिंग, ड्यूको/PU वुड पॉलिश, फर्नीचर व कारपेंटरी, इंटीरियर फर्निशिंग और सामान्य मरम्मत कार्य।',
      bodyEn:
        'We advertise only services we actually provide: painting & finishing, Duco/PU wood polishing, furniture & carpentry, interior furnishing, and practical repair/maintenance work.',
    },
    {
      icon: ClipboardCheck,
      titleHi: 'काम से पहले लिखित कोटेशन',
      titleEn: 'Written Quotation Before Work',
      bodyHi:
        'बिना साइट देखे या बिना लिखित खर्च बताए हम किसी को झूठा भरोसा नहीं देते। काम का विवरण, सामग्री व भुगतान चरण हमेशा पहले स्पष्ट किए जाते हैं।',
      bodyEn:
        'Pricing and timelines are confirmed strictly after site measurement and written scope discussion — never through hidden charges or unverified promises.',
    },
    {
      icon: ShieldCheck,
      titleHi: 'ईमानदार गैलरी व समीक्षा नीति',
      titleEn: 'Honest Gallery & Reviews Policy',
      bodyHi:
        'कोई नकली रिव्यू, बनावटी अनुभव वर्ष, काल्पनिक लाइसेंस या सरकारी मान्यता का दावा नहीं किया जाता। उदाहरण फ़ोटो को हमेशा "Reference Only" लिखा जाता है।',
      bodyEn:
        'We publish zero fake reviews, invented experience counts, or fictional certifications. Illustrative reference photos are always clearly separated from owner-verified completed work.',
    },
    {
      icon: Wrench,
      titleHi: 'निःशुल्क योजना टूल्स व सीधी बात',
      titleEn: 'Free Planning Tools & Direct Contact',
      bodyHi:
        'सरल कोटेशन मेकर, कॉस्ट एस्टीमेटर और रंग मिक्सर ग्राहकों के लिए निःशुल्क उपलब्ध हैं। किसी भी काम के लिए आप सीधे फ़ोन या WhatsApp पर बात कर सकते हैं।',
      bodyEn:
        'Our quotation maker, cost estimator, and color mixer run free in your browser, paired with direct phone and WhatsApp communication.',
    },
  ];

  const standardsHi = [
    'कोई नकली कंपनी रजिस्ट्रेशन, ISO, GST या सरकारी प्रमाण-पत्र का दावा नहीं।',
    'ग्राहक के फ़ोन नंबर निजी रखे जाते हैं — वेबसाइट पर कभी सार्वजनिक नहीं दिखते।',
    'साइट विज़िट हमेशा मालिक द्वारा जांच और बातचीत के बाद ही तय होती है।',
    'सरल हिंदी और अंग्रेज़ी दोनों में पूरी जानकारी और स्पष्ट लिखित हिसाब।',
  ];

  const standardsEn = [
    'No invented company registrations, licenses, awards, or government approvals.',
    'Customer phone numbers are stored privately and never displayed publicly.',
    'Site visits are confirmed personally by the owner — never auto-booked.',
    'Clear bilingual Hindi/English communication and written quotation records.',
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-20 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="rounded-3xl border border-[#E4E0D8] bg-[#0B3D2E] p-7 text-[#F8F7F2] sm:p-11">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C99A35]">
          {BUSINESS_NAME} · {lang === 'hi' ? 'मुरादाबाद, उ.प्र.' : 'Moradabad, UP'}
        </p>
        <h1
          className="mt-3 max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          {lang === 'hi'
            ? 'गुणवत्तापूर्ण कार्य, विश्वसनीय कारीगरी और पारदर्शी कोटेशन'
            : BUSINESS_TAGLINE}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#DDE3DF] sm:text-base">
          {lang === 'hi'
            ? `${BUSINESS_NAME} (आज़ाद नगर, पाकबड़ा, मुरादाबाद) घर, स्कूल, ऑफिस और कमर्शियल परिसरों के लिए पेंटिंग, वॉल टेक्सचर, वाटरप्रूफिंग, ड्यूको/PU वुड पॉलिश, फर्नीचर, कारपेंटरी, नॉन-स्ट्रक्चरल रेनोवेशन और बिल्डिंग मेंटेनेंस सेवाएँ प्रदान करता है।`
            : `${BUSINESS_NAME} (Azad Nagar, Pakbara, Moradabad) provides interior & exterior painting, wall texture, waterproofing, furniture & carpentry (including Duco, PU & wood polish), non-structural renovation, and building maintenance with honest communication.`}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('appointment')}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#C99A35] px-5 py-2.5 text-sm font-semibold text-[#0B3D2E] transition-colors hover:bg-[#D9AF4E]"
          >
            {lang === 'hi' ? 'कोटेशन का अनुरोध करें' : 'Request a Quotation'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#F8F7F2]/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-[#F8F7F2] transition-colors hover:bg-white/20"
          >
            <MessageCircle className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
            {lang === 'hi' ? 'WhatsApp पर बात करें' : 'WhatsApp Enquiry'}
          </a>
        </div>
      </section>

      {/* Work Experience & Scope Honesty */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold text-[#0B3D2E]">
            {lang === 'hi' ? 'कार्य अनुभव व दस्तावेज़ पहचान' : 'Experience & Document Identity'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5F5D57]">
            {lang === 'hi'
              ? 'व्यावहारिक अनुभव: 20+ वर्षों का कार्य अनुभव (मालिक-घोषित / सत्यापन के अधीन)। हम किसी नकली ISO, GSTIN, सरकारी मान्यता या बनावटी प्रमाण-पत्र का दावा नहीं करते।'
              : 'Practical experience: 20+ years of contracting work as stated by the owner (subject to owner verification). We do not claim unverified certifications, GST registrations, or government approvals.'}
          </p>
          <div className="mt-4 rounded-xl border border-[#D8D3C8] bg-[#F8F7F2] p-3.5 text-xs leading-relaxed text-[#202522]">
            <p className="font-semibold text-[#102A43]">
              {lang === 'hi' ? 'आधिकारिक बिलिंग / दस्तावेज़ पहचान (अलग):' : 'Separate Official Document Identity:'}
            </p>
            <p className="mt-1">
              {legalFirm} — {lang === 'hi' ? 'प्रोप्राइटर' : 'Proprietor'}: {legalProprietor}
            </p>
            <p className="mt-1 text-[#5F5D57]">
              {lang === 'hi' ? LEGAL_DOCUMENT_IDENTITY.noteHi : LEGAL_DOCUMENT_IDENTITY.noteEn}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold text-[#0B3D2E]">
            {lang === 'hi' ? 'हमारी 10 मुख्य सेवाएँ' : 'Our 10 Core Services'}
          </h2>
          <ul className="mt-3 grid gap-1.5 text-sm text-[#202522] sm:grid-cols-1">
            {VERIFIED_PUBLIC_SERVICES.map((s) => (
              <li key={s.id} className="flex items-start gap-2">
                <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-[#0B3D2E]" aria-hidden="true" />
                <span>{s[lang]}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Non-offered technical disclaimer */}
      <section className="mt-6 rounded-2xl border border-[#C99A35]/40 bg-[#F8F7F2] p-5 text-xs leading-relaxed text-[#202522]">
        <strong className="font-semibold text-[#0B3D2E]">
          {lang === 'hi' ? 'तकनीकी सेवा दायरा सूचना:' : 'Technical Service Scope Notice:'}
        </strong>{' '}
        {NON_OFFERED_TECHNICAL_NOTICE[lang]}
      </section>

      {/* Four Pillars */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-[#202522]">
          {lang === 'hi' ? 'हमारे काम करने का तरीका' : 'How We Work'}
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
          {lang === 'hi' ? 'पारदर्शिता व गोपनीयता प्रतिबद्धता' : 'Transparency & Privacy Commitments'}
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
