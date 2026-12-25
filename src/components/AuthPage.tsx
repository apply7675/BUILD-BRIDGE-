import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Hammer,
  Home,
  Lock,
  LogIn,
  MailCheck,
  MessageCircle,
  UserPlus,
} from 'lucide-react';
import {
  ALL_SERVICES,
  INDIAN_STATES_LIST,
  SITE_CONTACT,
  SPOKEN_LANGUAGES_LIST,
  USER_TYPE_LIST,
} from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { checkApprovedAdminInDatabase, supabase } from '../lib/supabaseClient';
import type { ServiceId, UserType } from '../types';
import { SupabaseSetupNotice } from './SupabaseSetupNotice';

export const AuthPage: React.FC = () => {
  const {
    lang,
    ta,
    supabaseConfigured,
    authUser,
    isApprovedAdmin,
    siteSettings,
    navigate,
    refreshUserSession,
  } = useApp();

  const [tab, setTab] = useState<'signin' | 'signup' | 'reset'>('signin');

  // Shared fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign-Up fields
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [userType, setUserType] = useState<UserType>('customer');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState(INDIAN_STATES_LIST[0][lang]);
  const [phone, setPhone] = useState('');
  const [servicesOffered, setServicesOffered] = useState<ServiceId[]>(['construction']);
  const [serviceAreasText, setServiceAreasText] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [languages, setLanguages] = useState<string[]>(['Hindi', 'English']);
  const [bio, setBio] = useState('');
  const [publishOptIn, setPublishOptIn] = useState(false);
  const [showPhonePublic, setShowPhonePublic] = useState(false);
  const [showEmailPublic, setShowEmailPublic] = useState(false);

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isProSelected = userType !== 'customer';

  const toggleService = (id: ServiceId) => {
    setServicesOffered((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleLanguage = (id: string) => {
    setLanguages((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const persistProfileRow = async (
    userId: string,
    cleanEmail: string,
  ): Promise<string | null> => {
    if (!supabase) return null;
    const isPro = userType !== 'customer';
    const areas = serviceAreasText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const { error: pErr } = await supabase.from('profiles').upsert({
      id: userId,
      full_name: fullName.trim() || cleanEmail.split('@')[0],
      business_name: isPro ? businessName.trim() : '',
      user_type: userType,
      specializations: [],
      services_offered: isPro ? servicesOffered : [],
      experience_years: isPro ? Math.max(0, Number(experienceYears) || 0) : 0,
      city: city.trim(),
      state: stateName,
      service_areas: isPro ? (areas.length > 0 ? areas : [city.trim()]) : [],
      languages: isPro ? languages : [],
      bio: isPro ? bio.trim() : '',
      availability: '',
      is_published: isPro ? publishOptIn : false,
      show_phone_public: isPro && publishOptIn ? showPhonePublic : false,
      show_email_public: isPro && publishOptIn ? showEmailPublic : false,
      public_phone:
        isPro && publishOptIn && showPhonePublic ? phone.trim() || null : null,
      public_email:
        isPro && publishOptIn && showEmailPublic ? cleanEmail : null,
    });

    if (pErr) return pErr.message;

    const { error: privErr } = await supabase.from('profile_private_details').upsert({
      profile_id: userId,
      account_email: cleanEmail,
      phone: phone.trim(),
      private_home_address: '',
      private_credentials: '',
      private_document_paths: [],
    });

    if (privErr) return privErr.message;
    return null;
  };

  const ensureProfileFromMetadata = async (
    userId: string,
    userEmail: string,
    meta: Record<string, unknown>,
  ): Promise<string | null> => {
    if (!supabase) return null;
    const { data: existing, error: selErr } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();
    if (selErr) return selErr.message;
    if (existing) return null;

    const metaType = (meta.user_type as UserType) || 'customer';
    const isPro = metaType !== 'customer';
    const pub = Boolean(meta.publish_opt_in) && isPro;
    const showP = Boolean(meta.show_phone_public) && pub;
    const showE = Boolean(meta.show_email_public) && pub;
    const rawPhone = typeof meta.phone === 'string' ? meta.phone : '';

    const { error: pErr } = await supabase.from('profiles').upsert({
      id: userId,
      full_name:
        (typeof meta.full_name === 'string' && meta.full_name) ||
        userEmail.split('@')[0],
      business_name:
        isPro && typeof meta.business_name === 'string' ? meta.business_name : '',
      user_type: metaType,
      services_offered:
        isPro && Array.isArray(meta.services_offered)
          ? (meta.services_offered as string[])
          : [],
      experience_years:
        isPro && typeof meta.experience_years === 'number'
          ? meta.experience_years
          : 0,
      city: typeof meta.city === 'string' ? meta.city : '',
      state: typeof meta.state === 'string' ? meta.state : '',
      service_areas:
        isPro && Array.isArray(meta.service_areas)
          ? (meta.service_areas as string[])
          : [],
      languages:
        isPro && Array.isArray(meta.languages)
          ? (meta.languages as string[])
          : [],
      bio: isPro && typeof meta.bio === 'string' ? meta.bio : '',
      is_published: pub,
      show_phone_public: showP,
      show_email_public: showE,
      public_phone: showP ? rawPhone || null : null,
      public_email: showE ? userEmail : null,
    });

    if (pErr) return pErr.message;

    const { error: privErr } = await supabase.from('profile_private_details').upsert({
      profile_id: userId,
      account_email: userEmail,
      phone: rawPhone,
    });

    if (privErr) return privErr.message;
    return null;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!supabase) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg(ta.authPage.errors.email);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(ta.authPage.errors.password);
      return;
    }

    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error || !data.user) {
        setErrorMsg(error?.message || ta.authPage.errors.authFailed);
        return;
      }

      const profileErr = await ensureProfileFromMetadata(
        data.user.id,
        data.user.email || email.trim(),
        (data.user.user_metadata || {}) as Record<string, unknown>,
      );

      await refreshUserSession();
      if (profileErr) {
        setErrorMsg(
          lang === 'hi'
            ? `लॉगिन हुआ, लेकिन प्रोफ़ाइल लोड करने में दिक्कत आई: ${profileErr}`
            : `Signed in, but profile setup returned an error: ${profileErr}`,
        );
        return;
      }

      const adminOk = await checkApprovedAdminInDatabase();
      setSuccessMsg(ta.authPage.signInSuccess);
      navigate(adminOk ? 'admin' : 'dashboard');
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!supabase) return;
    if (fullName.trim().length < 2) {
      setErrorMsg(ta.authPage.errors.name);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg(ta.authPage.errors.email);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(ta.authPage.errors.password);
      return;
    }
    if (!city.trim()) {
      setErrorMsg(ta.authPage.errors.city);
      return;
    }
    if (isProSelected && servicesOffered.length === 0) {
      setErrorMsg(ta.authPage.errors.proServices);
      return;
    }

    const areas = serviceAreasText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setBusy(true);
    try {
      const cleanEmail = email.trim();
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            business_name: isProSelected ? businessName.trim() : '',
            user_type: userType,
            city: city.trim(),
            state: stateName,
            phone: phone.trim(),
            services_offered: isProSelected ? servicesOffered : [],
            service_areas: isProSelected
              ? areas.length > 0
                ? areas
                : [city.trim()]
              : [],
            experience_years: isProSelected
              ? Math.max(0, Number(experienceYears) || 0)
              : 0,
            languages: isProSelected ? languages : [],
            bio: isProSelected ? bio.trim() : '',
            publish_opt_in: isProSelected ? publishOptIn : false,
            show_phone_public: isProSelected && publishOptIn ? showPhonePublic : false,
            show_email_public: isProSelected && publishOptIn ? showEmailPublic : false,
          },
        },
      });

      if (error || !data.user) {
        setErrorMsg(error?.message || ta.authPage.errors.authFailed);
        return;
      }

      if (data.session) {
        const persistErr = await persistProfileRow(data.user.id, cleanEmail);
        await refreshUserSession();
        if (persistErr) {
          setErrorMsg(
            lang === 'hi'
              ? `खाता बन गया, पर प्रोफ़ाइल सहेजने में त्रुटि: ${persistErr}`
              : `Account created, but saving your profile failed: ${persistErr}`,
          );
          return;
        }
        setSuccessMsg(ta.authPage.signUpSuccessLoggedIn);
        navigate('dashboard');
      } else {
        setSuccessMsg(ta.authPage.signUpSuccessConfirmEmail);
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!supabase) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg(ta.authPage.errors.email);
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/#/auth`,
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setSuccessMsg(ta.authPage.resetSuccess);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E0D8] pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#1C1B18]">
          {ta.authPage.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5F5D57]">
          {ta.authPage.subtitle}
        </p>
      </div>

      <SupabaseSetupNotice className="mt-6" />

      {authUser && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1F4D3A] bg-white p-5">
          <div className="text-sm">
            <p className="font-semibold text-[#1C1B18]">{authUser.email}</p>
            <p className="text-xs text-[#5F5D57]">{ta.authPage.signInSuccess}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="min-h-[40px] rounded-lg bg-[#1F4D3A] px-4 py-2 text-xs font-semibold text-[#F7F5F0] hover:bg-[#16382A]"
            >
              {ta.nav.myAccount}
            </button>
            {isApprovedAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="min-h-[40px] rounded-lg border border-[#1C1B18] bg-[#1C1B18] px-4 py-2 text-xs font-semibold text-[#F7F5F0] hover:bg-[#32302B]"
              >
                {ta.nav.adminPanel}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="mt-6 inline-flex flex-wrap rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-1">
        <button
          type="button"
          onClick={() => {
            setTab('signin');
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'signin'
              ? 'bg-white text-[#1C1B18] shadow-sm'
              : 'text-[#5F5D57] hover:text-[#1C1B18]'
          }`}
        >
          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
          {ta.authPage.tabs.signIn}
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('signup');
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'signup'
              ? 'bg-white text-[#1C1B18] shadow-sm'
              : 'text-[#5F5D57] hover:text-[#1C1B18]'
          }`}
        >
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
          {ta.authPage.tabs.signUp}
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('reset');
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'reset'
              ? 'bg-white text-[#1C1B18] shadow-sm'
              : 'text-[#5F5D57] hover:text-[#1C1B18]'
          }`}
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          {ta.authPage.tabs.reset}
        </button>
      </div>

      <div className="mt-6 rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-8">
        {errorMsg && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
          >
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#1F4D3A] bg-[#1F4D3A]/10 px-4 py-3 text-xs font-medium text-[#1C1B18]"
          >
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4D3A]" />
            <span>{successMsg}</span>
          </div>
        )}

        {tab === 'signin' && (
          <form onSubmit={handleSignIn} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1C1B18]">
                {ta.authPage.fields.email}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!supabaseConfigured || busy}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18] disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1B18]">
                {ta.authPage.fields.password}
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={!supabaseConfigured || busy}
                  autoComplete="current-password"
                  className="h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 pr-11 text-sm text-[#1C1B18] disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? lang === 'hi'
                        ? 'पासवर्ड छिपाएँ'
                        : 'Hide password'
                      : lang === 'hi'
                        ? 'पासवर्ड दिखाएँ'
                        : 'Show password'
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5F5D57] hover:bg-[#EDEAE2]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!supabaseConfigured || busy}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A] disabled:opacity-50"
            >
              {ta.authPage.submitSignIn}
            </button>
          </form>
        )}

        {tab === 'signup' && (
          <form onSubmit={handleSignUp} noValidate className="space-y-5">
            {/* Friendly 2-card Account Type Switcher */}
            <div>
              <span className="block text-xs font-semibold text-[#1C1B18]">
                {lang === 'hi'
                  ? 'आप किस रूप में जुड़ना चाहते हैं?'
                  : 'How would you like to join?'}
              </span>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setUserType('customer')}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                    !isProSelected
                      ? 'border-[#0B3D2E] bg-[#0B3D2E]/5 ring-1 ring-[#0B3D2E]'
                      : 'border-[#D8D3C8] bg-[#FAF9F6] hover:bg-[#EDEAE2]'
                  }`}
                >
                  <Home className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3D2E]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-[#1C1B18]">
                      {lang === 'hi' ? 'ग्राहक / मकान मालिक' : 'Customer / Homeowner'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5F5D57]">
                      {lang === 'hi'
                        ? 'घर बनवाना, रेनोवेशन, पेंटिंग या इंटीरियर करवाना है'
                        : 'Looking to build, renovate, paint, or design a space'}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isProSelected) setUserType('contractor');
                  }}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                    isProSelected
                      ? 'border-[#0B3D2E] bg-[#0B3D2E]/5 ring-1 ring-[#0B3D2E]'
                      : 'border-[#D8D3C8] bg-[#FAF9F6] hover:bg-[#EDEAE2]'
                  }`}
                >
                  <Hammer className="mt-0.5 h-5 w-5 shrink-0 text-[#0B3D2E]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-[#1C1B18]">
                      {lang === 'hi' ? 'ठेकेदार / इंजीनियर / कारीगर' : 'Contractor / Pro / Worker'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5F5D57]">
                      {lang === 'hi'
                        ? 'अपनी प्रोफ़ाइल और काम दिखाना चाहते हैं'
                        : 'Offer construction, design, or skilled trade services'}
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.authPage.fields.fullName}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={!supabaseConfigured || busy}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.authPage.fields.userType}
                </label>
                <select
                  value={userType}
                  onChange={(e) => setUserType(e.target.value as UserType)}
                  disabled={!supabaseConfigured || busy}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18] disabled:opacity-60"
                >
                  {USER_TYPE_LIST.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u[lang]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.authPage.fields.email}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!supabaseConfigured || busy}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.authPage.fields.password}
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={!supabaseConfigured || busy}
                    autoComplete="new-password"
                    className="h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 pr-11 text-sm text-[#1C1B18] disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? lang === 'hi'
                          ? 'पासवर्ड छिपाएँ'
                          : 'Hide password'
                        : lang === 'hi'
                          ? 'पासवर्ड दिखाएँ'
                          : 'Show password'
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5F5D57] hover:bg-[#EDEAE2]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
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
                  disabled={!supabaseConfigured || busy}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.authPage.fields.state}
                </label>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  disabled={!supabaseConfigured || busy}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18] disabled:opacity-60"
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
                  disabled={!supabaseConfigured || busy}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18] disabled:opacity-60"
                />
              </div>
            </div>

            {isProSelected ? (
              <div className="space-y-4 rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1B18]">
                      {ta.authPage.fields.businessName}
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      disabled={!supabaseConfigured || busy}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-white px-3 text-sm text-[#1C1B18]"
                    />
                  </div>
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
                      disabled={!supabaseConfigured || busy}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-white px-3 font-mono-num text-sm text-[#1C1B18]"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#1C1B18]">
                    {ta.authPage.fields.servicesOffered}
                  </span>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {ALL_SERVICES.filter((s) => s.id !== 'other').map((srv) => {
                      const checked = servicesOffered.includes(srv.id);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => toggleService(srv.id)}
                          className={`flex min-h-[38px] items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-left text-xs font-medium ${
                            checked
                              ? 'border-[#1F4D3A] bg-[#1F4D3A]/10 text-[#1F4D3A]'
                              : 'border-[#D8D3C8] bg-white text-[#1C1B18]'
                          }`}
                        >
                          <span>{srv[lang]}</span>
                          {checked && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1C1B18]">
                    {ta.authPage.fields.serviceAreas}
                  </label>
                  <input
                    type="text"
                    value={serviceAreasText}
                    onChange={(e) => setServiceAreasText(e.target.value)}
                    disabled={!supabaseConfigured || busy}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-white px-3 text-sm text-[#1C1B18]"
                  />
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
                    disabled={!supabaseConfigured || busy}
                    className="mt-1.5 w-full rounded-lg border border-[#D8D3C8] bg-white p-3 text-sm text-[#1C1B18]"
                  />
                </div>

                <div className="space-y-2.5 border-t border-[#E4E0D8] pt-3 text-xs text-[#1C1B18]">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publishOptIn}
                      onChange={(e) => setPublishOptIn(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                    />
                    <span className="font-medium">
                      {ta.authPage.fields.publishDirectoryOptIn}
                    </span>
                  </label>

                  {publishOptIn && (
                    <div className="space-y-2 pl-6 text-[#5F5D57]">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showPhonePublic}
                          onChange={(e) => setShowPhonePublic(e.target.checked)}
                          className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                        />
                        <span>{ta.authPage.fields.showPhonePublicOptIn}</span>
                      </label>
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showEmailPublic}
                          onChange={(e) => setShowEmailPublic(e.target.checked)}
                          className="mt-0.5 h-4 w-4 accent-[#1F4D3A]"
                        />
                        <span>{ta.authPage.fields.showEmailPublicOptIn}</span>
                      </label>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4 text-xs leading-relaxed text-[#5F5D57]">
                {ta.authPage.fields.privacyCustomerNote}
              </div>
            )}

            <button
              type="submit"
              disabled={!supabaseConfigured || busy}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A] disabled:opacity-50"
            >
              {ta.authPage.submitSignUp}
            </button>
          </form>
        )}

        {tab === 'reset' && (
          <form onSubmit={handlePasswordReset} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1C1B18]">
                {ta.authPage.fields.email}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!supabaseConfigured || busy}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#1C1B18] disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={!supabaseConfigured || busy}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#16382A] disabled:opacity-50"
            >
              {ta.authPage.submitReset}
            </button>
          </form>
        )}

        <p className="mt-6 border-t border-[#E4E0D8] pt-4 text-xs text-[#5F5D57]">
          {ta.authPage.neverPasswordNote}
        </p>

        {/* Easy WhatsApp Help / Direct Join Alternative */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8D3C8] bg-[#EDEAE2]/70 p-4">
          <div className="max-w-md">
            <p className="text-xs font-bold text-[#0B3D2E]">
              {lang === 'hi'
                ? 'अकाउंट बनाने में परेशानी हो रही है?'
                : 'Need help signing in or joining?'}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[#5F5D57]">
              {lang === 'hi'
                ? 'आप बिना लॉगिन किए सीधे WhatsApp पर अपनी आवश्यकता या जुड़ने की जानकारी भेज सकते हैं।'
                : 'You can message M N CONSTRUCTION AND PAINT WORKS directly on WhatsApp without creating an account first.'}
            </p>
          </div>
          <a
            href={SITE_CONTACT.getWhatsAppSimpleHref(lang, siteSettings?.whatsapp_digits)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-4 py-2 text-xs font-semibold text-[#F8F7F2] hover:bg-[#072B20] whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
            {lang === 'hi' ? 'WhatsApp पर जुड़ें / मदद लें' : 'Help on WhatsApp'}
          </a>
        </div>
      </div>
    </div>
  );
};
