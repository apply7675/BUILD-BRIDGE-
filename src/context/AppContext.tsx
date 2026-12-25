import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { User } from '@supabase/supabase-js';
import {
  AUTH_ADMIN_TRANSLATIONS,
  type AuthAdminTranslations,
} from '../i18n/authAdminTranslations';
import { TRANSLATIONS, type Translations } from '../i18n/translations';
import {
  applyRuntimeSupabaseConfig,
  checkApprovedAdminInDatabase,
  supabase,
  supabaseConfigInfo,
  type SupabaseConfigInfo,
  type SupabaseConfigStatus,
} from '../lib/supabaseClient';
import type {
  AppRoute,
  AppointmentPrefill,
  Language,
  ProfilePrivateDetails,
  ProfileRecord,
  SiteSettingsRecord,
} from '../types';

const LANG_STORAGE_KEY = 'buildbridge_lang_v1';
const WELCOME_SEEN_KEY = 'buildbridge_welcome_seen_v1';

const VALID_ROUTES = new Set<AppRoute>([
  'home',
  'about',
  'services',
  'portfolio',
  'professionals',
  'join-professional',
  'appointment',
  'color-mixer',
  'quotation-maker',
  'construction-planner',
  'tools',
  'help',
  'contact',
  'privacy',
  'terms',
  'auth',
  'dashboard',
  'admin',
]);

function parseHashRoute(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim();
  if (!raw) return 'home';
  if (raw === 'about-us') return 'about';
  if (raw === 'enquiry') return 'appointment';
  if (raw === 'directory') return 'professionals';
  if (raw === 'quotation' || raw === 'quote-maker') return 'quotation-maker';
  if (raw === 'planner' || raw === '4d-planner') return 'construction-planner';
  if (raw === 'login' || raw === 'signup') return 'auth';
  if (VALID_ROUTES.has(raw as AppRoute)) return raw as AppRoute;
  return 'not-found';
}

function getInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'en' || stored === 'hi') return stored;
  } catch {
    // Ignore storage errors
  }
  return 'hi';
}

function getInitialWelcomeOpen(): boolean {
  try {
    return localStorage.getItem(WELCOME_SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

interface AppContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  t: Translations;
  ta: AuthAdminTranslations;
  route: AppRoute;
  navigate: (nextRoute: AppRoute, prefill?: AppointmentPrefill) => void;
  appointmentPrefill: AppointmentPrefill;
  setAppointmentPrefill: React.Dispatch<React.SetStateAction<AppointmentPrefill>>;
  selectedProIds: string[];
  toggleSelectPro: (id: string) => void;
  clearSelectedPros: () => void;
  showWelcome: boolean;
  dismissWelcome: () => void;
  replayWelcome: () => void;
  // Supabase Auth & Settings State
  supabaseConfigured: boolean;
  supabaseConfigStatus: SupabaseConfigStatus;
  supabaseConfigError: { hi: string; en: string } | null;
  authLoading: boolean;
  authUser: User | null;
  userProfile: ProfileRecord | null;
  userPrivateDetails: ProfilePrivateDetails | null;
  profileLoadError: string | null;
  isApprovedAdmin: boolean;
  siteSettings: SiteSettingsRecord | null;
  refreshUserSession: () => Promise<void>;
  refreshSiteSettings: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);
  const [route, setRoute] = useState<AppRoute>(parseHashRoute);
  const [appointmentPrefill, setAppointmentPrefill] = useState<AppointmentPrefill>({});
  const [selectedProIds, setSelectedProIds] = useState<string[]>([]);
  const [showWelcome, setShowWelcome] = useState<boolean>(getInitialWelcomeOpen);

  const [configInfo, setConfigInfo] = useState<SupabaseConfigInfo>(supabaseConfigInfo);
  const supabaseConfigured = configInfo.status === 'configured';
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<ProfileRecord | null>(null);
  const [userPrivateDetails, setUserPrivateDetails] =
    useState<ProfilePrivateDetails | null>(null);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [isApprovedAdmin, setIsApprovedAdmin] = useState<boolean>(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsRecord | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const refreshSiteSettings = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 'main')
        .maybeSingle();
      if (data) {
        setSiteSettings(data as SiteSettingsRecord);
      }
    } catch {
      // Fallback gracefully if site_settings table is not yet initialized
    }
  }, []);

  const loadUserDetails = useCallback(async (user: User | null) => {
    if (!supabase || !user) {
      setUserProfile(null);
      setUserPrivateDetails(null);
      setProfileLoadError(null);
      setIsApprovedAdmin(false);
      return;
    }

    setProfileLoadError(null);
    const errors: string[] = [];

    const [profileRes, privateRes, adminOk] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      supabase
        .from('profile_private_details')
        .select('*')
        .eq('profile_id', user.id)
        .maybeSingle(),
      checkApprovedAdminInDatabase(),
    ]);

    if (profileRes.error) {
      errors.push(profileRes.error.message);
    }
    if (privateRes.error) {
      errors.push(privateRes.error.message);
    }

    let finalProfile = (profileRes.data as ProfileRecord) || null;
    let finalPrivate = (privateRes.data as ProfilePrivateDetails) || null;

    if (!finalProfile && !profileRes.error) {
      const meta = (user.user_metadata || {}) as Record<string, unknown>;
      const userEmail = user.email || '';
      const metaType =
        typeof meta.user_type === 'string' ? meta.user_type : 'customer';
      const isPro = metaType !== 'customer';
      const pub = Boolean(meta.publish_opt_in) && isPro;
      const showP = Boolean(meta.show_phone_public) && pub;
      const showE = Boolean(meta.show_email_public) && pub;
      const rawPhone = typeof meta.phone === 'string' ? meta.phone : '';

      const { data: createdProf, error: createProfErr } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          full_name:
            (typeof meta.full_name === 'string' && meta.full_name) ||
            userEmail.split('@')[0] ||
            'User',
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
          public_email: showE ? userEmail || null : null,
        })
        .select('*')
        .maybeSingle();

      if (createProfErr) {
        errors.push(createProfErr.message);
      }

      const { data: createdPriv, error: createPrivErr } = await supabase
        .from('profile_private_details')
        .upsert({
          profile_id: user.id,
          account_email: userEmail,
          phone: rawPhone,
        })
        .select('*')
        .maybeSingle();

      if (createPrivErr) {
        errors.push(createPrivErr.message);
      }

      if (createdProf) finalProfile = createdProf as ProfileRecord;
      if (createdPriv) finalPrivate = createdPriv as ProfilePrivateDetails;
    }

    if (errors.length > 0) {
      console.warn('[MNConstruction] Profile load error:', errors.join(' | '));
      setProfileLoadError(errors[0]);
    }

    setUserProfile(finalProfile);
    setUserPrivateDetails(finalPrivate);
    setIsApprovedAdmin(adminOk);
  }, []);

  const refreshUserSession = useCallback(async () => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    setAuthLoading(true);
    try {
      const { data } = await supabase.auth.getUser();
      const user = data.user || null;
      setAuthUser(user);
      await loadUserDetails(user);
    } finally {
      setAuthLoading(false);
    }
  }, [loadUserDetails]);

  useEffect(() => {
    let cancelled = false;
    let unsubscribeAuth: (() => void) | undefined;

    async function bootstrapSupabase() {
      if (supabaseConfigInfo.status === 'missing') {
        try {
          const res = await fetch('/api/public-config', { cache: 'no-store' });
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.includes('application/json')) {
            const payload = (await res.json()) as {
              supabaseUrl?: string;
              supabaseAnonKey?: string;
            };
            const urlVal = typeof payload.supabaseUrl === 'string' ? payload.supabaseUrl : '';
            const keyVal = typeof payload.supabaseAnonKey === 'string' ? payload.supabaseAnonKey : '';
            if (urlVal || keyVal) {
              const nextInfo = applyRuntimeSupabaseConfig(urlVal, keyVal);
              if (!cancelled) {
                setConfigInfo(nextInfo);
              }
            }
          }
        } catch {
          // Ignore on pure static hosts where /api/public-config does not exist (handled by Cloudflare Pages Functions & server.ts)
        }
      }

      if (cancelled) return;

      if (!supabase) {
        setAuthLoading(false);
        return;
      }

      void refreshSiteSettings();
      await refreshUserSession();

      if (cancelled || !supabase) return;
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        const nextUser = session?.user || null;
        setAuthUser(nextUser);
        void loadUserDetails(nextUser);
      });
      unsubscribeAuth = () => sub.subscription.unsubscribe();
    }

    void bootstrapSupabase();

    return () => {
      cancelled = true;
      unsubscribeAuth?.();
    };
  }, [refreshSiteSettings, refreshUserSession, loadUserDetails]);

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAuthUser(null);
    setUserProfile(null);
    setUserPrivateDetails(null);
    setProfileLoadError(null);
    setIsApprovedAdmin(false);
  };

  const mergedTranslations = useMemo<Translations>(() => {
    const base = TRANSLATIONS[lang];
    const overrides = siteSettings?.text_overrides?.[lang] || {};
    const footerTaglineOverride =
      lang === 'hi'
        ? siteSettings?.footer_tagline_hi?.trim()
        : siteSettings?.footer_tagline_en?.trim();

    return {
      ...base,
      home: {
        ...base.home,
        heroTitle: overrides.heroTitle?.trim() || base.home.heroTitle,
        heroDesc: overrides.heroDesc?.trim() || base.home.heroDesc,
      },
      footer: {
        ...base.footer,
        tagline: footerTaglineOverride || base.footer.tagline,
      },
    };
  }, [lang, siteSettings]);

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'hi' ? 'en' : 'hi'));

  const navigate = (nextRoute: AppRoute, prefill?: AppointmentPrefill) => {
    if (prefill) {
      setAppointmentPrefill(prefill);
      if (prefill.professionalIds) {
        setSelectedProIds(prefill.professionalIds);
      }
    }
    const targetHash = nextRoute === 'home' ? '#/' : `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const toggleSelectPro = (id: string) => {
    setSelectedProIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const clearSelectedPros = () => setSelectedProIds([]);

  const dismissWelcome = () => {
    setShowWelcome(false);
    try {
      localStorage.setItem(WELCOME_SEEN_KEY, '1');
    } catch {
      // Ignore
    }
  };

  const replayWelcome = () => setShowWelcome(true);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: mergedTranslations,
        ta: AUTH_ADMIN_TRANSLATIONS[lang],
        route,
        navigate,
        appointmentPrefill,
        setAppointmentPrefill,
        selectedProIds,
        toggleSelectPro,
        clearSelectedPros,
        showWelcome,
        dismissWelcome,
        replayWelcome,
        supabaseConfigured,
        supabaseConfigStatus: configInfo.status,
        supabaseConfigError:
          configInfo.status === 'invalid'
            ? { hi: configInfo.messageHi, en: configInfo.messageEn }
            : null,
        authLoading,
        authUser,
        userProfile,
        userPrivateDetails,
        profileLoadError,
        isApprovedAdmin,
        siteSettings,
        refreshUserSession,
        refreshSiteSettings,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
