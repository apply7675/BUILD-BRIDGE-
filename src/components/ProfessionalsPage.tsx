import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Flag,
  Mail,
  MessageCircle,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ALL_SERVICES,
  AVAILABILITY_OPTIONS,
  PROFESSIONAL_ROLE_LIST,
  SITE_CONTACT,
  SPOKEN_LANGUAGES_LIST,
} from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { PROFESSIONAL_LISTINGS } from '../data/siteData';
import { SupabaseSetupNotice } from './SupabaseSetupNotice';
import {
  buildJoinProfessionalMailtoUrl,
  buildJoinProfessionalWhatsAppUrl,
  generateReferenceId,
} from '../lib/contactLinks';
import { supabase } from '../lib/supabaseClient';
import type {
  ProfessionalJoinRequestData,
  ProfessionalListing,
  ProfileRecord,
  PublicProjectBrief,
  ServiceId,
  UserType,
} from '../types';

export const ProfessionalsPage: React.FC<{ initialTab?: 'directory' | 'join' }> = ({
  initialTab = 'directory',
}) => {
  const {
    lang,
    t,
    ta,
    navigate,
    supabaseConfigured,
    supabaseConfigStatus,
    authUser,
    siteSettings,
    selectedProIds,
    toggleSelectPro,
    clearSelectedPros,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'directory' | 'join' | 'briefs'>(
    initialTab,
  );

  // Live Supabase profiles + opt-in public briefs
  const [liveProfiles, setLiveProfiles] = useState<ProfessionalListing[]>([]);
  const [publicBriefs, setPublicBriefs] = useState<PublicProjectBrief[]>([]);
  const [loadingLive, setLoadingLive] = useState(false);

  // Directory filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | Exclude<UserType, 'customer'>>('all');
  const [specializationFilter, setSpecializationFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState<'all' | ServiceId>('all');
  const [cityFilter, setCityFilter] = useState('');
  const [minExpFilter, setMinExpFilter] = useState<number>(0);
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');

  // Report Profile Modal
  const [reportTarget, setReportTarget] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reportStatusMsg, setReportStatusMsg] = useState<string | null>(null);

  // Link-based Join as Professional form (fallback / quick application)
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [role, setRole] = useState<Exclude<UserType, 'customer'>>('architect');
  const [city, setCity] = useState('');
  const [serviceAreas, setServiceAreas] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolioSummary, setPortfolioSummary] = useState('');
  const [publishContactConsent, setPublishContactConsent] = useState(false);
  const [submitConsent, setSubmitConsent] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [preparedJoin, setPreparedJoin] = useState<ProfessionalJoinRequestData | null>(
    null,
  );
  const [copiedJoin, setCopiedJoin] = useState(false);

  useEffect(() => {
    const sb = supabase;
    if (!supabaseConfigured || !sb) return;
    let active = true;
    const loadDirectory = async () => {
      setLoadingLive(true);
      try {
        const [{ data: rows }, { data: briefs }] = await Promise.all([
          sb
            .from('profiles')
            .select('*')
            .eq('is_published', true)
            .eq('is_archived', false)
            .neq('user_type', 'customer')
            .order('is_featured', { ascending: false })
            .order('created_at', { ascending: false }),
          sb.rpc('get_public_project_briefs'),
        ]);

        if (!active) return;

        if (rows) {
          const mapped: ProfessionalListing[] = (rows as ProfileRecord[]).map(
            (r) => ({
              id: r.id,
              name: {
                hi: r.business_name?.trim() || r.full_name,
                en: r.business_name?.trim() || r.full_name,
              },
              role:
                r.user_type === 'customer'
                  ? 'other_specialist'
                  : r.user_type,
              city: { hi: r.city, en: r.city },
              state: { hi: r.state, en: r.state },
              serviceAreas: (r.service_areas || []).map((a) => ({
                hi: a,
                en: a,
              })),
              yearsExperience: r.experience_years || 0,
              bio: { hi: r.bio || '', en: r.bio || '' },
              specialties: (r.specializations || []).map((sp) => ({
                hi: sp,
                en: sp,
              })),
              servicesOffered: r.services_offered || [],
              languages: r.languages || [],
              availability: r.availability || '',
              verificationStatus: r.verification_status,
              isFeatured: r.is_featured,
              showContactLinks: Boolean(r.show_phone_public || r.show_email_public),
              publicWhatsapp: r.show_phone_public ? r.public_phone || undefined : undefined,
              publicEmail: r.show_email_public ? r.public_email || undefined : undefined,
              isTemplateListing: false,
            }),
          );
          setLiveProfiles(mapped);
        }

        if (briefs) {
          setPublicBriefs(briefs as PublicProjectBrief[]);
        }
      } finally {
        if (active) setLoadingLive(false);
      }
    };

    loadDirectory();
    return () => {
      active = false;
    };
  }, [supabaseConfigured]);

  const directorySource = useMemo(() => {
    if (supabaseConfigured) {
      return liveProfiles;
    }
    return PROFESSIONAL_LISTINGS;
  }, [supabaseConfigured, liveProfiles]);

  const filteredPros = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const specQ = specializationFilter.trim().toLowerCase();
    const cityQ = cityFilter.trim().toLowerCase();

    return directorySource.filter((pro) => {
      if (roleFilter !== 'all' && pro.role !== roleFilter) return false;
      if (minExpFilter > 0 && pro.yearsExperience < minExpFilter) return false;
      if (
        serviceFilter !== 'all' &&
        !pro.servicesOffered.includes(serviceFilter)
      ) {
        return false;
      }
      if (
        languageFilter !== 'all' &&
        !pro.languages.some(
          (l) => l.toLowerCase() === languageFilter.toLowerCase(),
        )
      ) {
        return false;
      }
      if (
        availabilityFilter !== 'all' &&
        pro.availability !== availabilityFilter
      ) {
        return false;
      }
      if (specQ) {
        const specsStr = pro.specialties
          .map((s) => `${s.hi} ${s.en}`)
          .join(' ')
          .toLowerCase();
        if (!specsStr.includes(specQ) && !pro.bio[lang].toLowerCase().includes(specQ)) {
          return false;
        }
      }
      if (cityQ) {
        const areaStr = [
          pro.city.hi,
          pro.city.en,
          pro.state.hi,
          pro.state.en,
          ...pro.serviceAreas.map((a) => `${a.hi} ${a.en}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!areaStr.includes(cityQ)) return false;
      }
      if (q) {
        const hay = [
          pro.name.hi,
          pro.name.en,
          pro.bio.hi,
          pro.bio.en,
          pro.city.hi,
          pro.city.en,
          ...pro.specialties.map((s) => `${s.hi} ${s.en}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    directorySource,
    roleFilter,
    minExpFilter,
    serviceFilter,
    languageFilter,
    availabilityFilter,
    specializationFilter,
    cityFilter,
    searchQuery,
    lang,
  ]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget || !reportReason.trim()) return;
    if (!supabase) {
      setReportStatusMsg(ta.setupBanner.body);
      return;
    }

    const { error } = await supabase.from('reports').insert({
      reporter_id: authUser?.id || null,
      target_type: 'profile',
      target_id: reportTarget.id,
      target_label: reportTarget.label,
      reason: reportReason.trim(),
      details: reportDetails.trim(),
      status: 'open',
    });

    if (!error) {
      setReportStatusMsg(ta.directoryExtras.reportSuccess);
      setReportReason('');
      setReportDetails('');
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);

    if (fullName.trim().length < 2) {
      setJoinError(t.professionalsPage.joinErrors.fullName);
      return;
    }
    if (!city.trim()) {
      setJoinError(t.professionalsPage.joinErrors.city);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setJoinError(t.professionalsPage.joinErrors.email);
      return;
    }
    if (portfolioSummary.trim().length < 15) {
      setJoinError(t.professionalsPage.joinErrors.summary);
      return;
    }
    if (!submitConsent) {
      setJoinError(t.professionalsPage.joinErrors.consent);
      return;
    }

    setPreparedJoin({
      referenceNumber: generateReferenceId('BB-PRO'),
      fullName: fullName.trim(),
      businessName: businessName.trim(),
      role,
      city: city.trim(),
      serviceAreas: serviceAreas.trim(),
      yearsExperience: yearsExperience.trim(),
      email: email.trim(),
      phone: phone.trim(),
      portfolioSummary: portfolioSummary.trim(),
      publishContactConsent,
      consentGiven: true,
    });
  };

  const handleCopyJoin = async () => {
    if (!preparedJoin) return;
    const roleObj = PROFESSIONAL_ROLE_LIST.find((r) => r.id === preparedJoin.role);
    const text = [
      `${preparedJoin.referenceNumber}`,
      `${preparedJoin.fullName}${preparedJoin.businessName ? ` (${preparedJoin.businessName})` : ''}`,
      `${roleObj ? roleObj[lang] : preparedJoin.role}`,
      `${preparedJoin.city}${preparedJoin.serviceAreas ? ` | ${preparedJoin.serviceAreas}` : ''}`,
      `${preparedJoin.email}${preparedJoin.phone ? ` | ${preparedJoin.phone}` : ''}`,
      preparedJoin.portfolioSummary,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedJoin(true);
      setTimeout(() => setCopiedJoin(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E0D8] pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C1B18]">
              {t.professionalsPage.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5F5D57]">
              {t.professionalsPage.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('auth')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-4 py-2 text-xs font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            {ta.nav.signIn}
          </button>
        </div>

        <div className="mt-6 inline-flex flex-wrap rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('directory');
              navigate('professionals');
            }}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'directory'
                ? 'bg-white text-[#1C1B18] shadow-sm'
                : 'text-[#5F5D57] hover:text-[#1C1B18]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {t.professionalsPage.tabDirectory}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('briefs')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'briefs'
                ? 'bg-white text-[#1C1B18] shadow-sm'
                : 'text-[#5F5D57] hover:text-[#1C1B18]'
            }`}
          >
            {ta.directoryExtras.tabBriefs}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('join');
              navigate('join-professional');
            }}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'join'
                ? 'bg-white text-[#1C1B18] shadow-sm'
                : 'text-[#5F5D57] hover:text-[#1C1B18]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            {t.professionalsPage.tabJoin}
          </button>
        </div>
      </div>

      {activeTab === 'directory' && (
        <div className="mt-6">
          {supabaseConfigStatus === 'invalid' ? (
            <SupabaseSetupNotice compact />
          ) : !supabaseConfigured ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <strong className="font-semibold">{ta.setupBanner.title}:</strong>{' '}
              {ta.directoryExtras.demoFallbackNotice}
            </div>
          ) : (
            <div className="rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-4 text-xs leading-relaxed text-[#5F5D57]">
              <strong className="font-semibold text-[#1C1B18]">
                {ta.directoryExtras.liveProfilesBadge}:
              </strong>{' '}
              {t.professionalsPage.sampleNoticeBody}
            </div>
          )}

          {/* Selected Professionals Bar */}
          {selectedProIds.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1F4D3A] bg-[#1F4D3A]/10 px-4 py-3">
              <p className="text-xs font-semibold text-[#1C1B18]">
                {t.professionalsPage.selectedBarText}{' '}
                <span className="font-mono-num">{selectedProIds.length}</span>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={clearSelectedPros}
                  className="min-h-[38px] rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
                >
                  {t.professionalsPage.clearSelectedBtn}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate('appointment', { professionalIds: selectedProIds })
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1F4D3A] px-4 py-1.5 text-xs font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
                >
                  {t.professionalsPage.requestSelectedBtn}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* Search & Advanced Filters */}
          <div className="mt-6 grid gap-3 rounded-2xl border border-[#E4E0D8] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5F5D57]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ta.directoryExtras.searchPlaceholder}
                className="h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] pl-9 pr-3 text-xs text-[#1C1B18]"
              />
            </div>

            <input
              type="text"
              value={specializationFilter}
              onChange={(e) => setSpecializationFilter(e.target.value)}
              placeholder={ta.directoryExtras.filterSpecializationPlaceholder}
              className="h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs text-[#1C1B18]"
            />

            <input
              type="text"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              placeholder={ta.directoryExtras.filterCityPlaceholder}
              className="h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs text-[#1C1B18]"
            />

            <select
              value={serviceFilter}
              onChange={(e) =>
                setServiceFilter(e.target.value as 'all' | ServiceId)
              }
              aria-label={ta.directoryExtras.filterServiceLabel}
              className="h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs text-[#1C1B18]"
            >
              <option value="all">
                {ta.directoryExtras.filterServiceLabel}: {ta.directoryExtras.allOption}
              </option>
              {ALL_SERVICES.filter((s) => s.id !== 'other').map((s) => (
                <option key={s.id} value={s.id}>
                  {s[lang]}
                </option>
              ))}
            </select>

            <select
              value={String(minExpFilter)}
              onChange={(e) => setMinExpFilter(Number(e.target.value))}
              aria-label={ta.directoryExtras.filterExperienceLabel}
              className="h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs text-[#1C1B18]"
            >
              <option value="0">{ta.directoryExtras.expAny}</option>
              <option value="3">{ta.directoryExtras.exp3}</option>
              <option value="5">{ta.directoryExtras.exp5}</option>
              <option value="10">{ta.directoryExtras.exp10}</option>
            </select>

            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              aria-label={ta.directoryExtras.filterLanguageLabel}
              className="h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs text-[#1C1B18]"
            >
              <option value="all">
                {ta.directoryExtras.filterLanguageLabel}: {ta.directoryExtras.allOption}
              </option>
              {SPOKEN_LANGUAGES_LIST.map((l) => (
                <option key={l.id} value={l.id}>
                  {l[lang]}
                </option>
              ))}
            </select>

            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              aria-label={ta.directoryExtras.filterAvailabilityLabel}
              className="h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs text-[#1C1B18]"
            >
              <option value="all">
                {ta.directoryExtras.filterAvailabilityLabel}: {ta.directoryExtras.allOption}
              </option>
              {AVAILABILITY_OPTIONS.filter((a) => a.id).map((a) => (
                <option key={a.id} value={a.id}>
                  {a[lang]}
                </option>
              ))}
            </select>

            <select
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(
                  e.target.value as 'all' | Exclude<UserType, 'customer'>,
                )
              }
              className="h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs text-[#1C1B18]"
            >
              <option value="all">{t.professionalsPage.filterAllRoles}</option>
              {PROFESSIONAL_ROLE_LIST.map((r) => (
                <option key={r.id} value={r.id}>
                  {r[lang]}
                </option>
              ))}
            </select>
          </div>

          {loadingLive ? (
            <div className="mt-8 rounded-xl border border-[#E4E0D8] bg-white p-8 text-center text-sm text-[#5F5D57]">
              ...
            </div>
          ) : filteredPros.length === 0 ? (
            <div className="mt-8 rounded-xl border border-[#E4E0D8] bg-white p-8 text-center text-sm text-[#5F5D57]">
              {t.professionalsPage.noResults}
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredPros.map((pro) => {
                const roleLabel =
                  PROFESSIONAL_ROLE_LIST.find((r) => r.id === pro.role)?.[lang] ||
                  pro.role;
                const isSelected = selectedProIds.includes(pro.id);

                return (
                  <article
                    key={pro.id}
                    className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition-colors ${
                      isSelected ? 'border-[#1F4D3A]' : 'border-[#E4E0D8]'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F5D57]">
                        <span className="font-semibold text-[#1F4D3A]">
                          {roleLabel}
                        </span>
                        <span className="font-mono-num">
                          {pro.yearsExperience} {t.professionalsPage.experienceSuffix}
                        </span>
                      </div>

                      <p className="mt-1 text-[11px] font-medium text-[#5F5D57]">
                        {ta.directoryExtras.badges[pro.verificationStatus]}
                        {pro.isFeatured ? ` · ${ta.directoryExtras.badges.featured}` : ''}
                      </p>

                      <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-[#1C1B18]">
                        {pro.name[lang]}
                      </h2>

                      <p className="mt-1 text-xs text-[#5F5D57]">
                        {pro.city[lang]}
                        {pro.state[lang] ? `, ${pro.state[lang]}` : ''}
                      </p>

                      {pro.bio[lang] && (
                        <p className="mt-3 text-xs leading-relaxed text-[#5F5D57]">
                          {pro.bio[lang]}
                        </p>
                      )}

                      <div className="mt-4 space-y-1 border-t border-[#E4E0D8] pt-3 text-xs text-[#5F5D57]">
                        {pro.serviceAreas.length > 0 && (
                          <p>
                            <span className="font-medium text-[#1C1B18]">
                              {t.professionalsPage.areasLabel}
                            </span>{' '}
                            {pro.serviceAreas.map((a) => a[lang]).join(', ')}
                          </p>
                        )}
                        {pro.languages.length > 0 && (
                          <p>
                            <span className="font-medium text-[#1C1B18]">
                              {ta.directoryExtras.languagesLabel}
                            </span>{' '}
                            {pro.languages.join(', ')}
                          </p>
                        )}
                        {pro.availability && (
                          <p>
                            <span className="font-medium text-[#1C1B18]">
                              {ta.directoryExtras.availabilityLabel}
                            </span>{' '}
                            {AVAILABILITY_OPTIONS.find((a) => a.id === pro.availability)?.[
                              lang
                            ] || pro.availability}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3 text-xs">
                        {pro.showContactLinks ? (
                          <div>
                            <p className="font-medium text-[#1C1B18]">
                              {t.professionalsPage.contactDirectLabel}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {pro.publicWhatsapp && (
                                <a
                                  href={`https://wa.me/${pro.publicWhatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                                    lang === 'hi'
                                      ? SITE_CONTACT.whatsappPrefillDefaultHi
                                      : SITE_CONTACT.whatsappPrefillDefaultEn,
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
                                >
                                  <MessageCircle
                                    className="h-3.5 w-3.5 text-[#1F4D3A]"
                                    aria-hidden="true"
                                  />
                                  {t.professionalsPage.whatsappDirect}
                                </a>
                              )}
                              {pro.publicEmail && (
                                <a
                                  href={`mailto:${pro.publicEmail}`}
                                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
                                >
                                  <Mail
                                    className="h-3.5 w-3.5 text-[#1F4D3A]"
                                    aria-hidden="true"
                                  />
                                  {t.professionalsPage.emailDirect}
                                </a>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-[#5F5D57]">
                            {t.professionalsPage.contactNotPublished}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => toggleSelectPro(pro.id)}
                        className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#F7F5F0]'
                            : 'border-[#D8D3C8] bg-white text-[#1C1B18] hover:bg-[#EDEAE2]'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.professionalsPage.selectedProBtn}
                          </>
                        ) : (
                          t.professionalsPage.selectProBtn
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setReportTarget({ id: pro.id, label: pro.name[lang] });
                          setReportStatusMsg(null);
                        }}
                        title={ta.directoryExtras.reportBtn}
                        aria-label={ta.directoryExtras.reportBtn}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D8D3C8] bg-white text-[#5F5D57] hover:bg-[#EDEAE2] hover:text-red-700"
                      >
                        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'briefs' && (
        <div className="mt-6">
          <div className="rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-4 text-xs leading-relaxed text-[#5F5D57]">
            <strong className="font-semibold text-[#1C1B18]">
              {ta.directoryExtras.briefsTitle}:
            </strong>{' '}
            {ta.directoryExtras.briefsSubtitle}
          </div>

          {!supabaseConfigured ? (
            <SupabaseSetupNotice compact className="mt-6" />
          ) : publicBriefs.length === 0 ? (
            <div className="mt-6 rounded-xl border border-[#E4E0D8] bg-white p-8 text-center text-sm text-[#5F5D57]">
              {ta.directoryExtras.briefsEmpty}
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {publicBriefs.map((brief) => (
                <div
                  key={brief.id}
                  className="rounded-2xl border border-[#E4E0D8] bg-white p-5"
                >
                  <div className="flex items-center justify-between text-xs text-[#5F5D57]">
                    <span className="font-mono-num font-semibold text-[#1F4D3A]">
                      {brief.reference_number}
                    </span>
                    <span className="font-mono-num">
                      {brief.area_sqft.toLocaleString('en-IN')} sq ft
                    </span>
                  </div>
                  <p className="mt-2 font-display text-base font-semibold text-[#1C1B18]">
                    {brief.city}, {brief.state}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#1F4D3A]">
                    {brief.budget_range}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#5F5D57]">
                    {brief.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'join' && (
        <div className="mt-6 max-w-3xl">
          <div className="mb-5 rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-4 text-xs text-[#1C1B18]">
            {lang === 'hi'
              ? 'यदि आप तुरंत अपना प्रोफ़ाइल डैशबोर्ड बनाना चाहते हैं, तो आप "साइन इन / जुड़ें" पेज पर नया खाता भी बना सकते हैं।'
              : 'Want to manage your profile, visibility toggles, and portfolio directly? Register via the Sign In / Join page.'}
          </div>

          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              {t.professionalsPage.joinTitle}
            </h2>
            <p className="mt-2 text-sm text-[#5F5D57]">
              {t.professionalsPage.joinSubtitle}
            </p>

            {preparedJoin ? (
              <div className="mt-6 space-y-5 rounded-xl border border-[#1F4D3A] bg-[#FAF9F6] p-6">
                <div>
                  <p className="text-xs font-semibold text-[#1F4D3A]">
                    {t.professionalsPage.joinStatus} ·{' '}
                    <span className="font-mono-num">{preparedJoin.referenceNumber}</span>
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#1C1B18]">
                    {t.professionalsPage.joinReadyTitle}
                  </h3>
                  <p className="mt-2 text-sm text-[#5F5D57]">
                    {t.professionalsPage.joinReadyDesc}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildJoinProfessionalWhatsAppUrl(
                      preparedJoin,
                      lang,
                      siteSettings?.whatsapp_digits,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-4 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    {t.appointmentPage.confirmation.whatsappBtn}
                  </a>
                  <a
                    href={buildJoinProfessionalMailtoUrl(
                      preparedJoin,
                      lang,
                      siteSettings?.owner_email,
                    )}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1B18] hover:bg-[#EDEAE2]"
                  >
                    <Mail className="h-4 w-4 text-[#1F4D3A]" aria-hidden="true" />
                    {t.appointmentPage.confirmation.emailBtn}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyJoin}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
                  >
                    {copiedJoin ? (
                      <Check className="h-4 w-4 text-[#1F4D3A]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    {copiedJoin
                      ? t.appointmentPage.confirmation.copiedBtn
                      : t.appointmentPage.confirmation.copyBtn}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreparedJoin(null)}
                  className="text-xs font-medium text-[#1F4D3A] underline underline-offset-4"
                >
                  {t.appointmentPage.confirmation.newRequestBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleJoinSubmit} noValidate className="mt-6 space-y-5">
                {joinError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
                  >
                    {joinError}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {t.professionalsPage.joinFields.fullName}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {t.professionalsPage.joinFields.businessName}
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {t.professionalsPage.joinFields.role}
                    </label>
                    <select
                      value={role}
                      onChange={(e) =>
                        setRole(e.target.value as Exclude<UserType, 'customer'>)
                      }
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
                    >
                      {PROFESSIONAL_ROLE_LIST.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {t.professionalsPage.joinFields.city}
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {t.professionalsPage.joinFields.serviceAreas}
                    </label>
                    <input
                      type="text"
                      value={serviceAreas}
                      onChange={(e) => setServiceAreas(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {t.professionalsPage.joinFields.experience}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="70"
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 font-mono-num text-sm text-[#1C1B18]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {t.professionalsPage.joinFields.email}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {t.professionalsPage.joinFields.phone}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1C1B18]">
                    {t.professionalsPage.joinFields.summary}
                  </label>
                  <textarea
                    rows={4}
                    value={portfolioSummary}
                    onChange={(e) => setPortfolioSummary(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm text-[#1C1B18]"
                  />
                </div>

                <div className="space-y-2.5 border-t border-[#E4E0D8] pt-4 text-xs text-[#1C1B18]">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publishContactConsent}
                      onChange={(e) => setPublishContactConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                    />
                    <span>{t.professionalsPage.joinFields.publishContactConsent}</span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={submitConsent}
                      onChange={(e) => setSubmitConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                    />
                    <span>{t.professionalsPage.joinFields.submitConsent}</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
                >
                  {t.professionalsPage.joinSubmitBtn}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Report Profile Modal */}
      {reportTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E4E0D8] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                  {ta.directoryExtras.reportModalTitle}
                </h3>
                <p className="mt-1 text-xs text-[#5F5D57]">{reportTarget.label}</p>
              </div>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5F5D57] hover:bg-[#EDEAE2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {reportStatusMsg ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{reportStatusMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setReportTarget(null)}
                  className="w-full rounded-lg bg-[#1F4D3A] py-2.5 text-xs font-semibold text-[#F7F5F0]"
                >
                  {t.pwa.doneBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReport} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18]">
                    {ta.directoryExtras.reportReasonLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18]">
                    {ta.directoryExtras.reportDetailsLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportTarget(null)}
                    className="rounded-lg border border-[#D8D3C8] px-4 py-2 text-xs font-medium"
                  >
                    {ta.directoryExtras.reportCancelBtn}
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#1F4D3A] px-4 py-2 text-xs font-semibold text-[#F7F5F0]"
                  >
                    {ta.directoryExtras.reportSubmitBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
