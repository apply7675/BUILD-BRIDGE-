import React, { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  FolderPlus,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Star,
  Upload,
} from 'lucide-react';
import {
  ALL_SERVICES,
  APPOINTMENT_STATUSES,
  AVAILABILITY_OPTIONS,
  INDIAN_STATES_LIST,
  PORTFOLIO_CATEGORY_LIST,
  SITE_CONTACT,
  SPOKEN_LANGUAGES_LIST,
  UPLOAD_PREVIEW_LIMITS,
} from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { SupabaseSetupNotice } from './SupabaseSetupNotice';
import { supabase } from '../lib/supabaseClient';
import type {
  DbAppointmentRecord,
  DbPortfolioProject,
  DbReviewRecord,
  PortfolioCategory,
  PortfolioImageItem,
  ProjectStage,
} from '../types';

interface AssignedEnquiryRow {
  id: string;
  reference_number: string;
  city: string;
  state: string;
  services: string[];
  custom_service_note: string;
  budget_range: string;
  preferred_date: string;
  preferred_time_slot: string;
  area_sqft: number;
  description: string;
  status: string;
  share_contact_with_assigned: boolean;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  created_at: string;
}

export const UserDashboardPage: React.FC = () => {
  const {
    lang,
    ta,
    supabaseConfigured,
    authLoading,
    authUser,
    userProfile,
    userPrivateDetails,
    profileLoadError,
    isApprovedAdmin,
    siteSettings,
    navigate,
    refreshUserSession,
    signOut,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'requests' | 'portfolio' | 'account'>(
    'profile',
  );

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState(INDIAN_STATES_LIST[0][lang]);
  const [phone, setPhone] = useState('');
  const [homeAddress, setHomeAddress] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [specializationsText, setSpecializationsText] = useState('');
  const [servicesOffered, setServicesOffered] = useState<string[]>([]);
  const [serviceAreasText, setServiceAreasText] = useState('');
  const [languages, setLanguages] = useState<string[]>([]);
  const [availability, setAvailability] = useState('');
  const [bio, setBio] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [showPhonePublic, setShowPhonePublic] = useState(false);
  const [showEmailPublic, setShowEmailPublic] = useState(false);
  const [privateCredentials, setPrivateCredentials] = useState('');
  const [privateDocPaths, setPrivateDocPaths] = useState<string[]>([]);
  const [privateDocLinks, setPrivateDocLinks] = useState<Record<string, string>>({});

  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Requests & Reviews state
  const [myAppointments, setMyAppointments] = useState<DbAppointmentRecord[]>([]);
  const [assignedEnquiries, setAssignedEnquiries] = useState<AssignedEnquiryRow[]>([]);
  const [proNamesById, setProNamesById] = useState<Record<string, string>>({});
  const [myReviews, setMyReviews] = useState<DbReviewRecord[]>([]);
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { rating: number; comment: string }>
  >({});
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  // Portfolio state
  const [myPortfolio, setMyPortfolio] = useState<DbPortfolioProject[]>([]);
  const [pfCategory, setPfCategory] = useState<PortfolioCategory>('wood_interiors');
  const [pfTitleHi, setPfTitleHi] = useState('');
  const [pfTitleEn, setPfTitleEn] = useState('');
  const [pfDescHi, setPfDescHi] = useState('');
  const [pfDescEn, setPfDescEn] = useState('');
  const [pfCity, setPfCity] = useState('');
  const [pfArea, setPfArea] = useState('');
  const [pfBudget, setPfBudget] = useState('');
  const [pfStage, setPfStage] = useState<ProjectStage>('completed');
  const [pfPublish, setPfPublish] = useState(false);
  const [pfImages, setPfImages] = useState<PortfolioImageItem[]>([]);
  const [savingPortfolio, setSavingPortfolio] = useState(false);
  const [portfolioMsg, setPortfolioMsg] = useState<string | null>(null);

  // Account deletion state
  const [deletionMsg, setDeletionMsg] = useState<string | null>(null);

  const isPro = Boolean(userProfile && userProfile.user_type !== 'customer');

  useEffect(() => {
    if (!userProfile) return;
    setFullName(userProfile.full_name || '');
    setBusinessName(userProfile.business_name || '');
    setCity(userProfile.city || '');
    setStateName(userProfile.state || INDIAN_STATES_LIST[0][lang]);
    setExperienceYears(String(userProfile.experience_years ?? 0));
    setSpecializationsText((userProfile.specializations || []).join(', '));
    setServicesOffered(userProfile.services_offered || []);
    setServiceAreasText((userProfile.service_areas || []).join(', '));
    setLanguages(userProfile.languages || []);
    setAvailability(userProfile.availability || '');
    setBio(userProfile.bio || '');
    setIsPublished(Boolean(userProfile.is_published));
    setShowPhonePublic(Boolean(userProfile.show_phone_public));
    setShowEmailPublic(Boolean(userProfile.show_email_public));
  }, [userProfile, lang]);

  useEffect(() => {
    if (!userPrivateDetails) return;
    setPhone(userPrivateDetails.phone || '');
    setHomeAddress(userPrivateDetails.private_home_address || '');
    setPrivateCredentials(userPrivateDetails.private_credentials || '');
    setPrivateDocPaths(userPrivateDetails.private_document_paths || []);
  }, [userPrivateDetails]);

  const loadDashboardData = useCallback(async () => {
    if (!supabase || !authUser) return;

    const [apptsRes, reviewsRes] = await Promise.all([
      supabase
        .from('appointments')
        .select('*')
        .eq('customer_id', authUser.id)
        .eq('is_archived', false)
        .order('created_at', { ascending: false }),
      supabase.from('reviews').select('*').eq('customer_id', authUser.id),
    ]);

    const appts = (apptsRes.data || []) as DbAppointmentRecord[];
    setMyAppointments(appts);
    setMyReviews((reviewsRes.data || []) as DbReviewRecord[]);

    const assignedIds = Array.from(
      new Set(appts.flatMap((a) => a.assigned_professional_ids || [])),
    );
    if (assignedIds.length > 0) {
      const { data: prosData } = await supabase
        .from('profiles')
        .select('id, full_name, business_name')
        .in('id', assignedIds);
      const map: Record<string, string> = {};
      for (const p of prosData || []) {
        map[p.id] = p.business_name ? `${p.full_name} (${p.business_name})` : p.full_name;
      }
      setProNamesById(map);
    }

    if (isPro) {
      const [assignedRes, pfRes] = await Promise.all([
        supabase.rpc('get_assigned_enquiries'),
        supabase
          .from('portfolio_projects')
          .select('*')
          .eq('owner_profile_id', authUser.id)
          .eq('is_archived', false)
          .order('created_at', { ascending: false }),
      ]);
      if (Array.isArray(assignedRes.data)) {
        setAssignedEnquiries(assignedRes.data as AssignedEnquiryRow[]);
      }
      setMyPortfolio((pfRes.data || []) as DbPortfolioProject[]);
    }
  }, [authUser, isPro]);

  useEffect(() => {
    if (authUser && userProfile) {
      void loadDashboardData();
    }
  }, [authUser, userProfile, loadDashboardData]);

  const toggleService = (id: string) => {
    setServicesOffered((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleLanguage = (id: string) => {
    setLanguages((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !authUser) return;

    setSavingProfile(true);
    setProfileFeedback(null);
    setProfileError(null);

    try {
      const accountEmail = userPrivateDetails?.account_email || authUser.email || '';
      const areas = serviceAreasText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const specs = specializationsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const { error: pErr } = await supabase
        .from('profiles')
        .upsert({
          id: authUser.id,
          user_type: userProfile?.user_type || 'customer',
          full_name: fullName.trim() || accountEmail.split('@')[0],
          business_name: isPro ? businessName.trim() : '',
          city: city.trim(),
          state: stateName,
          experience_years: isPro ? Math.max(0, Number(experienceYears) || 0) : 0,
          specializations: isPro ? specs : [],
          services_offered: isPro ? servicesOffered : [],
          service_areas: isPro ? areas : [],
          languages: isPro ? languages : [],
          availability: isPro ? availability : '',
          bio: isPro ? bio.trim() : '',
          is_published: isPro ? isPublished : false,
          show_phone_public: isPro && isPublished ? showPhonePublic : false,
          show_email_public: isPro && isPublished ? showEmailPublic : false,
          public_phone:
            isPro && isPublished && showPhonePublic ? phone.trim() || null : null,
          public_email:
            isPro && isPublished && showEmailPublic ? accountEmail || null : null,
        });

      if (pErr) {
        setProfileError(pErr.message);
        return;
      }

      const { error: privErr } = await supabase.from('profile_private_details').upsert({
        profile_id: authUser.id,
        account_email: accountEmail,
        phone: phone.trim(),
        private_home_address: homeAddress.trim(),
        private_credentials: isPro ? privateCredentials.trim() : '',
        private_document_paths: privateDocPaths,
      });

      if (privErr) {
        setProfileError(privErr.message);
        return;
      }

      await refreshUserSession();
      setProfileFeedback(ta.dashboard.profileSaved);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadPrivateDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase || !authUser) return;
    if (file.size > UPLOAD_PREVIEW_LIMITS.maxBytesEach) {
      setProfileError(
        lang === 'hi'
          ? 'फ़ाइल का आकार 5 MB से कम होना चाहिए।'
          : 'File must be smaller than 5 MB.',
      );
      return;
    }

    setUploadingDoc(true);
    setProfileError(null);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${authUser.id}/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage
        .from('private-credentials')
        .upload(path, file, { upsert: false });

      if (error) {
        setProfileError(error.message);
        return;
      }

      const nextPaths = [...privateDocPaths, path];
      setPrivateDocPaths(nextPaths);
      await supabase
        .from('profile_private_details')
        .upsert({
          profile_id: authUser.id,
          account_email: userPrivateDetails?.account_email || authUser.email || '',
          phone: phone.trim(),
          private_home_address: homeAddress.trim(),
          private_credentials: privateCredentials.trim(),
          private_document_paths: nextPaths,
        });
    } finally {
      setUploadingDoc(false);
      e.target.value = '';
    }
  };

  const handleOpenPrivateDoc = async (path: string) => {
    if (!supabase) return;
    const { data } = await supabase.storage
      .from('private-credentials')
      .createSignedUrl(path, 120);
    if (data?.signedUrl) {
      setPrivateDocLinks((prev) => ({ ...prev, [path]: data.signedUrl }));
    }
  };

  const handleToggleAppointmentFlag = async (
    apptId: string,
    field: 'share_contact_with_assigned' | 'is_public_brief',
    nextVal: boolean,
  ) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('appointments')
      .update({ [field]: nextVal })
      .eq('id', apptId);
    if (!error) {
      setMyAppointments((prev) =>
        prev.map((a) => (a.id === apptId ? { ...a, [field]: nextVal } : a)),
      );
    }
  };

  const handleSubmitReview = async (apptId: string, proId: string) => {
    if (!supabase || !authUser || !userProfile) return;
    const key = `${apptId}:${proId}`;
    const draft = reviewDrafts[key] || { rating: 5, comment: '' };
    if (draft.comment.trim().length < 5) return;

    const { error } = await supabase.from('reviews').insert({
      customer_id: authUser.id,
      professional_id: proId,
      appointment_id: apptId,
      reviewer_display_name: userProfile.full_name || 'Customer',
      rating: draft.rating,
      comment: draft.comment.trim(),
    });

    if (!error) {
      setReviewNotice(ta.dashboard.reviewSubmitted);
      await loadDashboardData();
    }
  };

  const handleUploadPortfolioPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase || !authUser) return;
    if (file.size > UPLOAD_PREVIEW_LIMITS.maxBytesEach) return;

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${authUser.id}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage
      .from('public-portfolio')
      .upload(path, file, { upsert: false });

    if (!error) {
      const { data: pub } = supabase.storage.from('public-portfolio').getPublicUrl(path);
      setPfImages((prev) => [
        ...prev,
        {
          url: pub.publicUrl,
          caption_hi: pfTitleHi || 'प्रोजेक्ट फ़ोटो',
          caption_en: pfTitleEn || 'Project photo',
          stage_label: 'after',
        },
      ]);
    }
    e.target.value = '';
  };

  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !authUser) return;
    if (!pfTitleHi.trim() && !pfTitleEn.trim()) return;

    setSavingPortfolio(true);
    setPortfolioMsg(null);
    try {
      const { error } = await supabase.from('portfolio_projects').insert({
        owner_profile_id: authUser.id,
        category: pfCategory,
        title_hi: pfTitleHi.trim() || pfTitleEn.trim(),
        title_en: pfTitleEn.trim() || pfTitleHi.trim(),
        description_hi: pfDescHi.trim() || pfDescEn.trim(),
        description_en: pfDescEn.trim() || pfDescHi.trim(),
        city_hi: pfCity.trim() || city.trim(),
        city_en: pfCity.trim() || city.trim(),
        state_hi: stateName,
        state_en: stateName,
        area_sqft: pfArea ? Number(pfArea) : null,
        budget_range_hi: pfBudget.trim(),
        budget_range_en: pfBudget.trim(),
        stage: pfStage,
        images: pfImages,
        is_published: pfPublish,
      });
      if (error) {
        setPortfolioMsg(
          lang === 'hi'
            ? `पोर्टफोलियो सहेजने में त्रुटि: ${error.message}`
            : `Could not save portfolio item: ${error.message}`,
        );
        return;
      }
      setPfTitleHi('');
      setPfTitleEn('');
      setPfDescHi('');
      setPfDescEn('');
      setPfArea('');
      setPfBudget('');
      setPfImages([]);
      setPortfolioMsg(ta.dashboard.portfolioSaved);
      await loadDashboardData();
    } finally {
      setSavingPortfolio(false);
    }
  };

  const handleTogglePortfolioPublish = async (id: string, nextVal: boolean) => {
    if (!supabase) return;
    await supabase.from('portfolio_projects').update({ is_published: nextVal }).eq('id', id);
    setMyPortfolio((prev) =>
      prev.map((item) => (item.id === id ? { ...item, is_published: nextVal } : item)),
    );
  };

  const handleDeletionRequest = async () => {
    if (!supabase || !authUser) return;
    const { error } = await supabase
      .from('profiles')
      .update({
        is_published: false,
        show_phone_public: false,
        show_email_public: false,
        deletion_requested_at: new Date().toISOString(),
      })
      .eq('id', authUser.id);

    if (!error) {
      await refreshUserSession();
      setDeletionMsg(ta.dashboard.deleteRequestedNotice);
    }
  };

  if (!supabaseConfigured) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <SupabaseSetupNotice />
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#5F5D57]">
        {lang === 'hi' ? 'खाता लोड हो रहा है...' : 'Loading account...'}
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E4E0D8] bg-white p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-[#1F4D3A]" />
          <h1 className="mt-4 font-display text-2xl font-bold text-[#1C1B18]">
            {ta.dashboard.notSignedInTitle}
          </h1>
          <p className="mt-2 text-sm text-[#5F5D57]">{ta.dashboard.notSignedInBody}</p>
          <button
            type="button"
            onClick={() => navigate('auth')}
            className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
          >
            {ta.dashboard.goToAuthBtn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E0D8] pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C1B18]">
            {isPro ? ta.dashboard.titlePro : ta.dashboard.titleCustomer}
          </h1>
          <p className="mt-1.5 text-sm text-[#5F5D57]">
            {ta.dashboard.subtitle} ({authUser.email})
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await signOut();
            navigate('home');
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2 text-xs font-semibold text-[#1C1B18] hover:bg-[#F1EEE7]"
        >
          <LogOut className="h-3.5 w-3.5" />
          {ta.dashboard.signOutBtn}
        </button>
      </div>

      {(profileLoadError || !userProfile) && (
        <div
          role="alert"
          className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-400 bg-amber-50 p-4 text-xs text-amber-950"
        >
          <div className="max-w-2xl space-y-1">
            <p className="font-bold">
              {lang === 'hi'
                ? 'प्रोफ़ाइल डेटा लोड करने में समस्या आई'
                : 'Profile details could not be loaded cleanly'}
            </p>
            <p className="leading-relaxed">
              {profileLoadError ||
                (lang === 'hi'
                  ? 'प्रोफ़ाइल रिकॉर्ड अभी तैयार नहीं मिला। कृपया पुनः प्रयास करें या नीचे फ़ॉर्म भरकर सेव करें।'
                  : 'No profile record was returned yet. Try reloading or fill out your details below and save.')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void refreshUserSession()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-3.5 py-1.5 font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'hi' ? 'पुनः लोड करें' : 'Retry Load'}
            </button>
            <a
              href={SITE_CONTACT.getWhatsAppSimpleHref(lang, siteSettings?.whatsapp_digits)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0B3D2E]/30 bg-white px-3.5 py-1.5 font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>
      )}

      {isApprovedAdmin && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1C1B18] bg-[#1C1B18] p-4 text-[#F7F5F0]">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#D4B46A]" />
            <span>{ta.dashboard.adminLinkBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="min-h-[38px] rounded-lg bg-[#F7F5F0] px-4 py-1.5 text-xs font-semibold text-[#1C1B18] hover:bg-[#E4E0D8]"
          >
            {ta.dashboard.openAdminBtn}
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { id: 'profile', label: ta.dashboard.tabs.profile },
            { id: 'requests', label: ta.dashboard.tabs.requests },
            ...(isPro ? [{ id: 'portfolio', label: ta.dashboard.tabs.portfolio }] : []),
            { id: 'account', label: ta.dashboard.tabs.account },
          ] as Array<{ id: 'profile' | 'requests' | 'portfolio' | 'account'; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-[#1F4D3A] text-[#F7F5F0]'
                : 'border border-[#D8D3C8] bg-white text-[#1C1B18] hover:bg-[#F1EEE7]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="mt-6 space-y-6">
          {profileFeedback && (
            <div className="flex items-center gap-2 rounded-xl border border-[#1F4D3A] bg-[#1F4D3A]/10 p-4 text-xs font-medium text-[#1C1B18]">
              <CheckCircle2 className="h-4 w-4 text-[#1F4D3A]" />
              <span>{profileFeedback}</span>
            </div>
          )}
          {profileError && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-900">
              {profileError}
            </div>
          )}

          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.authPage.fields.fullName}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              {isPro && (
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18]">
                    {ta.authPage.fields.businessName}
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                  />
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.authPage.fields.city}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.authPage.fields.state}
                </label>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                >
                  {INDIAN_STATES_LIST.map((st) => (
                    <option key={st.en} value={st[lang]}>
                      {st[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.authPage.fields.phoneOptional}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1B18]">
                {ta.dashboard.homeAddressLabel}
              </label>
              <input
                type="text"
                value={homeAddress}
                onChange={(e) => setHomeAddress(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              />
            </div>

            {isPro && (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {ta.authPage.fields.experienceYears}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="70"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {ta.directoryExtras.filterAvailabilityLabel}
                    </label>
                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                    >
                      {AVAILABILITY_OPTIONS.map((opt) => (
                        <option key={opt.id || 'none'} value={opt.id}>
                          {opt[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {ta.authPage.fields.serviceAreas}
                    </label>
                    <input
                      type="text"
                      value={serviceAreasText}
                      onChange={(e) => setServiceAreasText(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1C1B18]">
                    {lang === 'hi'
                      ? 'विशेषज्ञताएँ (कॉमा से अलग लिखें)'
                      : 'Specializations (comma-separated)'}
                  </label>
                  <input
                    type="text"
                    value={specializationsText}
                    onChange={(e) => setSpecializationsText(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#1C1B18]">
                    {ta.authPage.fields.servicesOffered}
                  </span>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {ALL_SERVICES.filter((s) => s.id !== 'other').map((srv) => {
                      const active = servicesOffered.includes(srv.id);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => toggleService(srv.id)}
                          className={`flex min-h-[38px] items-center justify-between rounded-lg border px-3 py-1.5 text-left text-xs font-medium ${
                            active
                              ? 'border-[#1F4D3A] bg-[#1F4D3A]/10 text-[#1F4D3A]'
                              : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#1C1B18]'
                          }`}
                        >
                          <span>{srv[lang]}</span>
                          {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#1C1B18]">
                    {ta.authPage.fields.languagesSpoken}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SPOKEN_LANGUAGES_LIST.map((l) => {
                      const active = languages.includes(l.id);
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => toggleLanguage(l.id)}
                          className={`rounded-lg border px-3 py-1 text-xs font-medium ${
                            active
                              ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#F7F5F0]'
                              : 'border-[#D8D3C8] bg-white text-[#1C1B18]'
                          }`}
                        >
                          {l[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1C1B18]">
                    {ta.authPage.fields.bio}
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
                  />
                </div>
              </>
            )}
          </div>

          {isPro && (
            <>
              <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                  {ta.dashboard.visibilitySectionTitle}
                </h2>
                <label className="flex items-start gap-2.5 text-xs font-medium text-[#1C1B18] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                  />
                  <span>{ta.dashboard.publishToggleLabel}</span>
                </label>
                {isPublished && (
                  <div className="space-y-2 pl-6 text-xs text-[#5F5D57]">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showPhonePublic}
                        onChange={(e) => setShowPhonePublic(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                      />
                      <span>{ta.dashboard.showPhoneToggleLabel}</span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showEmailPublic}
                        onChange={(e) => setShowEmailPublic(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                      />
                      <span>{ta.dashboard.showEmailToggleLabel}</span>
                    </label>
                  </div>
                )}
                <p className="text-xs text-[#5F5D57]">{ta.dashboard.unpublishHelp}</p>
              </div>

              <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                    {ta.dashboard.privateDetailsTitle}
                  </h2>
                  <p className="mt-1 text-xs text-[#5F5D57]">{ta.dashboard.privateDetailsNote}</p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1C1B18]">
                    {ta.dashboard.credentialsLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={privateCredentials}
                    onChange={(e) => setPrivateCredentials(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
                  />
                </div>

                <div>
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#1C1B18] hover:bg-[#F1EEE7]">
                    <Upload className="h-4 w-4" />
                    <span>
                      {uploadingDoc
                        ? lang === 'hi'
                          ? 'अपलोड हो रहा है...'
                          : 'Uploading...'
                        : ta.dashboard.uploadPrivateDocLabel}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleUploadPrivateDoc}
                      disabled={uploadingDoc}
                      className="sr-only"
                    />
                  </label>

                  {privateDocPaths.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      <p className="text-xs font-medium text-[#1C1B18]">
                        {ta.dashboard.privateDocsUploaded}
                      </p>
                      {privateDocPaths.map((path) => {
                        const signedUrl = privateDocLinks[path];
                        return (
                          <div
                            key={path}
                            className="flex items-center justify-between rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] px-3 py-2 text-xs"
                          >
                            <span className="truncate font-mono">{path.split('/').pop()}</span>
                            {signedUrl ? (
                              <a
                                href={signedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="shrink-0 font-semibold text-[#1F4D3A] underline"
                              >
                                {lang === 'hi' ? 'फ़ाइल खोलें ↗' : 'Open File ↗'}
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleOpenPrivateDoc(path)}
                                className="shrink-0 font-semibold text-[#1F4D3A] underline"
                              >
                                {lang === 'hi' ? 'लिंक तैयार करें' : 'View'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex min-h-[44px] items-center rounded-lg bg-[#1F4D3A] px-6 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A] disabled:opacity-50"
          >
            {ta.dashboard.saveProfileBtn}
          </button>
        </form>
      )}

      {/* REQUESTS TAB */}
      {activeTab === 'requests' && (
        <div className="mt-6 space-y-8">
          {reviewNotice && (
            <div className="rounded-xl border border-[#1F4D3A] bg-[#1F4D3A]/10 p-4 text-xs font-medium text-[#1C1B18]">
              {reviewNotice}
            </div>
          )}

          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              {ta.dashboard.customerRequestsTitle}
            </h2>
            {myAppointments.length === 0 ? (
              <div className="rounded-xl border border-[#E4E0D8] bg-white p-6 text-xs text-[#5F5D57]">
                {ta.dashboard.noRequestsYet}
              </div>
            ) : (
              myAppointments.map((appt) => {
                const statusMeta = APPOINTMENT_STATUSES.find((s) => s.id === appt.status);
                const reviewEligible =
                  (appt.status === 'Confirmed' || appt.status === 'Completed') &&
                  appt.assigned_professional_ids.length > 0;

                return (
                  <div
                    key={appt.id}
                    className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E0D8] pb-3">
                      <div>
                        <span className="font-mono-num text-xs font-bold text-[#1F4D3A]">
                          {appt.reference_number}
                        </span>
                        <h3 className="font-display text-base font-bold text-[#1C1B18]">
                          {appt.city}, {appt.state} · {appt.area_sqft} sq ft
                        </h3>
                      </div>
                      <span
                        className={`rounded-md px-3 py-1 text-xs font-semibold ${
                          appt.status === 'Confirmed' || appt.status === 'Completed'
                            ? 'bg-[#1F4D3A] text-[#F7F5F0]'
                            : appt.status === 'Cancelled'
                              ? 'bg-red-100 text-red-900'
                              : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {statusMeta ? statusMeta[lang] : appt.status}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[#5F5D57]">{appt.description}</p>
                    <p className="text-xs text-[#5F5D57]">
                      {appt.budget_range} · {appt.preferred_date} ({appt.preferred_time_slot})
                    </p>

                    <div className="space-y-2 rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4 text-xs">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={appt.share_contact_with_assigned}
                          onChange={(e) =>
                            handleToggleAppointmentFlag(
                              appt.id,
                              'share_contact_with_assigned',
                              e.target.checked,
                            )
                          }
                          className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                        />
                        <span className="font-medium text-[#1C1B18]">
                          {ta.dashboard.shareContactToggle}
                        </span>
                      </label>
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={appt.is_public_brief}
                          onChange={(e) =>
                            handleToggleAppointmentFlag(
                              appt.id,
                              'is_public_brief',
                              e.target.checked,
                            )
                          }
                          className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                        />
                        <span className="font-medium text-[#1C1B18]">
                          {ta.dashboard.publicBriefToggle}
                        </span>
                      </label>
                      <p className="pl-6 text-[11px] text-[#5F5D57]">
                        {ta.dashboard.publicBriefExplain}
                      </p>
                    </div>

                    {reviewEligible && (
                      <div className="border-t border-[#E4E0D8] pt-4 space-y-3">
                        <p className="text-xs font-semibold text-[#1C1B18]">
                          {ta.dashboard.reviewSectionTitle}
                        </p>
                        {appt.assigned_professional_ids.map((proId) => {
                          const existing = myReviews.find(
                            (r) => r.appointment_id === appt.id && r.professional_id === proId,
                          );
                          const key = `${appt.id}:${proId}`;
                          const draft = reviewDrafts[key] || { rating: 5, comment: '' };
                          return (
                            <div
                              key={proId}
                              className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4 space-y-2"
                            >
                              <p className="text-xs font-bold text-[#1C1B18]">
                                {proNamesById[proId] || proId}
                              </p>
                              {existing ? (
                                <div className="text-xs text-[#5F5D57]">
                                  <span className="font-semibold text-[#1F4D3A]">
                                    {'★'.repeat(existing.rating)} ({existing.moderation_status})
                                  </span>{' '}
                                  — {existing.comment}
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 text-xs">
                                    <span>{ta.dashboard.reviewRatingLabel}:</span>
                                    <select
                                      value={draft.rating}
                                      onChange={(e) =>
                                        setReviewDrafts((prev) => ({
                                          ...prev,
                                          [key]: { ...draft, rating: Number(e.target.value) },
                                        }))
                                      }
                                      className="rounded border border-[#D8D3C8] bg-white px-2 py-1"
                                    >
                                      {[5, 4, 3, 2, 1].map((n) => (
                                        <option key={n} value={n}>
                                          {n} ★
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={draft.comment}
                                    onChange={(e) =>
                                      setReviewDrafts((prev) => ({
                                        ...prev,
                                        [key]: { ...draft, comment: e.target.value },
                                      }))
                                    }
                                    placeholder={ta.dashboard.reviewCommentLabel}
                                    className="w-full rounded-lg border border-[#D8D3C8] bg-white p-2 text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSubmitReview(appt.id, proId)}
                                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#1F4D3A] px-3 py-1.5 text-xs font-semibold text-[#F7F5F0]"
                                  >
                                    <Star className="h-3.5 w-3.5" />
                                    {ta.dashboard.submitReviewBtn}
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </section>

          {isPro && (
            <section className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#1C1B18]">
                {ta.dashboard.proAssignedTitle}
              </h2>
              {assignedEnquiries.length === 0 ? (
                <div className="rounded-xl border border-[#E4E0D8] bg-white p-6 text-xs text-[#5F5D57]">
                  {ta.dashboard.noRequestsYet}
                </div>
              ) : (
                assignedEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="rounded-2xl border border-[#E4E0D8] bg-white p-5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-bold text-[#1F4D3A]">
                        {enq.reference_number}
                      </span>
                      <span className="rounded bg-[#EDEAE2] px-2.5 py-1 text-xs font-semibold">
                        {enq.status}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#1C1B18]">
                      {enq.city}, {enq.state} · {enq.area_sqft} sq ft · {enq.budget_range}
                    </p>
                    <p className="text-xs text-[#5F5D57]">{enq.description}</p>
                    <div className="rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] p-3 text-xs">
                      <p className="font-medium text-[#1C1B18]">{enq.customer_name}</p>
                      {enq.share_contact_with_assigned ? (
                        <p className="mt-1 text-[#5F5D57]">
                          {enq.customer_email || ''} {enq.customer_phone ? `· ${enq.customer_phone}` : ''}
                        </p>
                      ) : (
                        <p className="mt-1 text-[#5F5D57]">
                          {lang === 'hi'
                            ? 'ग्राहक संपर्क विवरण निजी हैं (ग्राहक अनुमति के बिना छिपा हुआ)'
                            : 'Customer contact details hidden until customer consents'}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </section>
          )}
        </div>
      )}

      {/* PORTFOLIO TAB */}
      {activeTab === 'portfolio' && isPro && (
        <div className="mt-6 space-y-8">
          <form
            onSubmit={handleAddPortfolio}
            className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4"
          >
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#1C1B18]">
              <FolderPlus className="h-5 w-5 text-[#1F4D3A]" />
              {ta.dashboard.proPortfolioTitle}
            </h2>
            {portfolioMsg && (
              <div className="rounded-lg border border-[#1F4D3A] bg-[#1F4D3A]/10 p-3 text-xs font-medium text-[#1C1B18]">
                {portfolioMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.dashboard.portfolioCategory}
                </label>
                <select
                  value={pfCategory}
                  onChange={(e) => setPfCategory(e.target.value as PortfolioCategory)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                >
                  {PORTFOLIO_CATEGORY_LIST.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.dashboard.portfolioTitleHi}
                </label>
                <input
                  type="text"
                  value={pfTitleHi}
                  onChange={(e) => setPfTitleHi(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.dashboard.portfolioTitleEn}
                </label>
                <input
                  type="text"
                  value={pfTitleEn}
                  onChange={(e) => setPfTitleEn(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.dashboard.portfolioDescHi}
                </label>
                <textarea
                  rows={2}
                  value={pfDescHi}
                  onChange={(e) => setPfDescHi(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.dashboard.portfolioDescEn}
                </label>
                <textarea
                  rows={2}
                  value={pfDescEn}
                  onChange={(e) => setPfDescEn(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <input
                type="text"
                value={pfCity}
                onChange={(e) => setPfCity(e.target.value)}
                placeholder={lang === 'hi' ? 'शहर' : 'City'}
                className="h-11 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              />
              <input
                type="number"
                value={pfArea}
                onChange={(e) => setPfArea(e.target.value)}
                placeholder="Area sq ft"
                className="h-11 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              />
              <input
                type="text"
                value={pfBudget}
                onChange={(e) => setPfBudget(e.target.value)}
                placeholder={lang === 'hi' ? 'बजट दायरा' : 'Budget range'}
                className="h-11 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              />
              <select
                value={pfStage}
                onChange={(e) => setPfStage(e.target.value as ProjectStage)}
                className="h-11 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              >
                <option value="completed">{lang === 'hi' ? 'पूर्ण' : 'Completed'}</option>
                <option value="in_progress">{lang === 'hi' ? 'प्रगति पर' : 'In Progress'}</option>
                <option value="planning">{lang === 'hi' ? 'योजना' : 'Planning'}</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold">
                <Upload className="h-4 w-4" />
                <span>{lang === 'hi' ? 'प्रोजेक्ट फ़ोटो अपलोड' : 'Upload Project Photo'}</span>
                <input
                  type="file"
                  accept={UPLOAD_PREVIEW_LIMITS.accept}
                  onChange={handleUploadPortfolioPhoto}
                  className="sr-only"
                />
              </label>
              <span className="text-xs text-[#5F5D57]">
                {pfImages.length} {lang === 'hi' ? 'फ़ोटो जुड़ीं' : 'photo(s) attached'}
              </span>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={pfPublish}
                  onChange={(e) => setPfPublish(e.target.checked)}
                  className="h-4 w-4 accent-[#1F4D3A]"
                />
                <span>{ta.dashboard.portfolioPublishToggle}</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={savingPortfolio}
              className="inline-flex min-h-[42px] items-center rounded-lg bg-[#1F4D3A] px-5 py-2 text-xs font-semibold text-[#F7F5F0]"
            >
              {ta.dashboard.addPortfolioBtn}
            </button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2">
            {myPortfolio.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#E4E0D8] bg-white p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1F4D3A]">{item.category}</span>
                  <button
                    type="button"
                    onClick={() => handleTogglePortfolioPublish(item.id, !item.is_published)}
                    className="inline-flex items-center gap-1 rounded border border-[#D8D3C8] px-2.5 py-1 text-xs font-medium"
                  >
                    {item.is_published ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-[#1F4D3A]" />
                        {lang === 'hi' ? 'प्रकाशित' : 'Published'}
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-[#5F5D57]" />
                        {lang === 'hi' ? 'छिपा हुआ' : 'Hidden'}
                      </>
                    )}
                  </button>
                </div>
                <h3 className="font-display text-base font-bold text-[#1C1B18]">
                  {lang === 'hi' ? item.title_hi : item.title_en}
                </h3>
                <p className="text-xs text-[#5F5D57]">
                  {lang === 'hi' ? item.description_hi : item.description_en}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACCOUNT TAB */}
      {activeTab === 'account' && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1B18]">
              <FileCheck2 className="h-4 w-4 text-[#1F4D3A]" />
              <span>{authUser.email}</span>
            </div>
            <p className="text-xs text-[#5F5D57]">
              {lang === 'hi'
                ? 'एडमिन सत्यापन स्थिति:'
                : 'Profile verification status:'}{' '}
              <span className="font-semibold text-[#1C1B18]">
                {userProfile
                  ? ta.directoryExtras.badges[userProfile.verification_status]
                  : 'new_profile'}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-red-200 bg-white p-6 space-y-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#1C1B18]">
              <Archive className="h-5 w-5 text-red-700" />
              {ta.dashboard.deleteRequestTitle}
            </h2>
            <p className="text-xs leading-relaxed text-[#5F5D57]">
              {ta.dashboard.deleteRequestBody}
            </p>
            {deletionMsg && (
              <p className="rounded-lg border border-[#1F4D3A] bg-[#1F4D3A]/10 p-3 text-xs font-medium text-[#1C1B18]">
                {deletionMsg}
              </p>
            )}
            <button
              type="button"
              onClick={handleDeletionRequest}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-900 hover:bg-red-100"
            >
              {ta.dashboard.deleteRequestBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
