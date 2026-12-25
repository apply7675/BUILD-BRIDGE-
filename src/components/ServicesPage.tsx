import React, { useMemo, useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import {
  BUSINESS_NAME,
  NON_OFFERED_TECHNICAL_NOTICE,
  SITE_CONTACT,
  VERIFIED_PUBLIC_SERVICES,
  VERIFIED_SERVICE_ID_SET,
} from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import {
  getServiceVisual,
  SERVICE_GROUPS,
  type ServiceGroupId,
} from '../data/serviceVisuals';
import { ServiceDetailModal, type ServiceItemShape } from './ServiceDetailModal';

export const ServicesPage: React.FC = () => {
  const { lang, t, navigate, siteSettings } = useApp();
  const [activeGroup, setActiveGroup] = useState<ServiceGroupId>('all');
  const [selectedService, setSelectedService] = useState<ServiceItemShape | null>(null);

  const servicesList = useMemo(() => {
    const overrides = siteSettings?.services_overrides;
    if (overrides && overrides.length > 0) {
      const filtered = overrides.filter((s) => VERIFIED_SERVICE_ID_SET.has(s.id));
      if (filtered.length > 0) return filtered;
    }
    return VERIFIED_PUBLIC_SERVICES;
  }, [siteSettings?.services_overrides]);
  const waHref = SITE_CONTACT.getWhatsAppSimpleHref(lang, siteSettings?.whatsapp_digits);

  const filteredServices = useMemo(() => {
    if (activeGroup === 'all') return servicesList;
    return servicesList.filter(
      (srv) => getServiceVisual(srv.id).groupId === activeGroup,
    );
  }, [activeGroup, servicesList]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E0D8] pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#202522]">
              {lang === 'hi' ? 'हमारी 10 सत्यापित सेवाएँ' : 'Our 10 Verified Services'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#707873]">
              {lang === 'hi'
                ? 'मुरादाबाद में हाउस पेंटिंग, कमर्शियल व स्कूल पेंटिंग, वॉल टेक्सचर, वाटरप्रूफिंग, फर्नीचर (ड्यूको/PU/पॉलिश), कारपेंटरी, नॉन-स्ट्रक्चरल रेनोवेशन और बिल्डिंग मेंटेनेंस।'
                : 'Painting contractor in Moradabad — house painting, commercial & school painting, wall texture, waterproofing, furniture & carpentry (with Duco/PU/wood polish), renovation, and building maintenance.'}
            </p>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-[#F8F7F2] hover:bg-[#072B20] whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
            {lang === 'hi' ? 'WhatsApp पर पूछें' : 'Ask on WhatsApp'}
          </a>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {SERVICE_GROUPS.map((group) => {
          const isActive = activeGroup === group.id;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => setActiveGroup(group.id)}
              className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#0B3D2E] text-[#F8F7F2]'
                  : 'border border-[#D8D3C8] bg-white text-[#202522] hover:bg-[#EDEAE2]'
              }`}
            >
              {group[lang]}
            </button>
          );
        })}
      </div>

      {/* Scope Transparency Notice */}
      <div className="mt-5 rounded-2xl border border-[#D8D3C8] bg-[#EDEAE2]/80 p-5">
        <h2 className="font-display text-base font-bold text-[#0B3D2E]">
          {lang === 'hi'
            ? 'स्पष्ट कार्य-दायरा व ईमानदार जानकारी'
            : 'Clear Service Scope & Honesty Policy'}
        </h2>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#202522]">
          {NON_OFFERED_TECHNICAL_NOTICE[lang]}
        </p>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-[#707873]">
          {lang === 'hi'
            ? 'हर काम का अंतिम बजट, समय-सीमा और मटेरियल हमेशा साइट समीक्षा और लिखित कोटेशन के बाद तय होता है।'
            : 'Final budget, materials, and timeline are confirmed only after site inspection and a written quotation.'}
        </p>
      </div>

      {/* All Services Visual Grid */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredServices.map((service, index) => {
          const visual = getServiceVisual(service.id);
          const waServiceMsg =
            lang === 'hi'
              ? `नमस्ते ${BUSINESS_NAME}, मुझे "${service.hi} (${service.en})" सेवा के बारे में जानकारी चाहिए।`
              : `Hello, I would like to enquire about "${service.en}" from ${BUSINESS_NAME}.`;
          const waServiceHref = SITE_CONTACT.getWhatsAppCustomHref(
            waServiceMsg,
            siteSettings?.whatsapp_digits,
          );
          return (
            <div
              key={service.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E0D8] bg-white transition-colors hover:border-[#0B3D2E]"
            >
              <button
                type="button"
                onClick={() => setSelectedService(service)}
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
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3.5 pb-2.5 pt-8">
                    <span className="block text-xs font-semibold text-[#F8F7F2]">
                      {visual.shortTagHi}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-lg font-bold text-[#1C1B18] group-hover:text-[#0B3D2E]">
                    {service[lang]}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#8A5A36]">
                    {lang === 'hi' ? service.en : service.hi}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#5F5D57]">
                    {lang === 'hi' ? service.descHi : service.descEn}
                  </p>
                </div>
              </button>

              <div className="flex items-center justify-between gap-2 border-t border-[#E4E0D8] bg-[#FAF9F6] px-5 py-3">
                <button
                  type="button"
                  onClick={() => setSelectedService(service)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#0B3D2E] hover:underline"
                >
                  {lang === 'hi' ? 'विवरण देखें' : 'View Details'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <a
                  href={waServiceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-3 py-1.5 text-xs font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#C99A35]" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom Consultation Card */}
      <div className="mt-10 rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-display text-lg font-bold text-[#1C1B18]">
            {t.servicesPage.customBoxTitle}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#5F5D57]">
            {t.servicesPage.customBoxBody}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('appointment', { serviceId: 'other' })}
          className="mt-4 inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg bg-[#0B3D2E] px-5 py-2.5 text-sm font-semibold text-[#F8F7F2] hover:bg-[#072B20] sm:mt-0 whitespace-nowrap"
        >
          {t.servicesPage.customBoxBtn}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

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
