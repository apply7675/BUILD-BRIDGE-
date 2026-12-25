import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Copy,
  Eye,
  FileText,
  FolderPlus,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ALL_SERVICES,
  APPOINTMENT_STATUSES,
  PORTFOLIO_CATEGORY_LIST,
  UPLOAD_PREVIEW_LIMITS,
} from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../i18n/translations';
import { SupabaseSetupNotice } from './SupabaseSetupNotice';
import { OwnerModeDashboard } from './owner/OwnerModeDashboard';
import { logAdminAuditEvent, supabase } from '../lib/supabaseClient';
import type {
  AdminAuditLog,
  AppointmentStatus,
  DbAppointmentRecord,
  DbPortfolioProject,
  DbReportRecord,
  DbReviewRecord,
  PortfolioCategory,
  PortfolioImageItem,
  ProfilePrivateDetails,
  ProfileRecord,
  ProjectStage,
  VerificationStatus,
} from '../types';

type AdminTab =
  | 'overview'
  | 'appointments'
  | 'profiles'
  | 'portfolio'
  | 'moderation'
  | 'content'
  | 'audit';

export const AdminDashboardPage: React.FC = () => {
  const {
    lang,
    ta,
    supabaseConfigured,
    supabaseConfigStatus,
    authLoading,
    authUser,
    isApprovedAdmin,
    siteSettings,
    refreshSiteSettings,
    navigate,
  } = useApp();

  const [ownerSimpleView, setOwnerSimpleView] = useState(true);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [appointments, setAppointments] = useState<DbAppointmentRecord[]>([]);
  const [profiles, setProfiles] = useState<ProfileRecord[]>([]);
  const [privateDetailsById, setPrivateDetailsById] = useState<
    Record<string, ProfilePrivateDetails>
  >({});
  const [portfolioItems, setPortfolioItems] = useState<DbPortfolioProject[]>([]);
  const [reports, setReports] = useState<DbReportRecord[]>([]);
  const [reviews, setReviews] = useState<DbReviewRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  // Appointment inline edit buffers
  const [apptStatusDraft, setApptStatusDraft] = useState<Record<string, AppointmentStatus>>({});
  const [apptNotesDraft, setApptNotesDraft] = useState<Record<string, string>>({});
  const [apptAssignedDraft, setApptAssignedDraft] = useState<Record<string, string[]>>({});
  const [showArchived, setShowArchived] = useState(false);

  // Portfolio create form
  const [pfCategory, setPfCategory] = useState<PortfolioCategory>('interiors' as PortfolioCategory);
  const [pfTitleHi, setPfTitleHi] = useState('');
  const [pfTitleEn, setPfTitleEn] = useState('');
  const [pfDescHi, setPfDescHi] = useState('');
  const [pfDescEn, setPfDescEn] = useState('');
  const [pfCity, setPfCity] = useState('');
  const [pfState, setPfState] = useState('');
  const [pfBudget, setPfBudget] = useState('');
  const [pfArea, setPfArea] = useState('');
  const [pfStage, setPfStage] = useState<ProjectStage>('completed');
  const [pfPublish, setPfPublish] = useState(true);
  const [pfFeatured, setPfFeatured] = useState(false);
  const [pfImages, setPfImages] = useState<PortfolioImageItem[]>([]);

  // Site settings & bilingual overrides form
  const [brandName, setBrandName] = useState('M N CONSTRUCTION AND PAINT WORKS');
  const [logoUrl, setLogoUrl] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [whatsappDigits, setWhatsappDigits] = useState('919821742695');
  const [ownerEmail, setOwnerEmail] = useState('mnabi98217@gmail.com');
  const [instagramUrl, setInstagramUrl] = useState('https://www.instagram.com/mcontractactor/');
  const [footerHi, setFooterHi] = useState('');
  const [footerEn, setFooterEn] = useState('');
  const [showNotice, setShowNotice] = useState(false);
  const [noticeHi, setNoticeHi] = useState('');
  const [noticeEn, setNoticeEn] = useState('');
  const [heroTitleHi, setHeroTitleHi] = useState('');
  const [heroTitleEn, setHeroTitleEn] = useState('');
  const [heroDescHi, setHeroDescHi] = useState('');
  const [heroDescEn, setHeroDescEn] = useState('');
  const [faqsJson, setFaqsJson] = useState('');
  const [presetsJson, setPresetsJson] = useState('');
  const [servicesJson, setServicesJson] = useState('');

  const adminEmail = authUser?.email || '';

  useEffect(() => {
    if (siteSettings) {
      setBrandName(siteSettings.brand_name || 'M N CONSTRUCTION AND PAINT WORKS');
      setLogoUrl(siteSettings.logo_url || '');
      setIconUrl(siteSettings.icon_url || '');
      setWhatsappDigits(siteSettings.whatsapp_digits || '919821742695');
      setOwnerEmail(siteSettings.owner_email || 'mnabi98217@gmail.com');
      setInstagramUrl(
        siteSettings.instagram_url || 'https://www.instagram.com/mcontractactor/',
      );
      setFooterHi(siteSettings.footer_tagline_hi || '');
      setFooterEn(siteSettings.footer_tagline_en || '');
      setShowNotice(Boolean(siteSettings.show_public_notice));
      setNoticeHi(siteSettings.public_notice_hi || '');
      setNoticeEn(siteSettings.public_notice_en || '');
      setHeroTitleHi(siteSettings.text_overrides?.hi?.heroTitle || '');
      setHeroTitleEn(siteSettings.text_overrides?.en?.heroTitle || '');
      setHeroDescHi(siteSettings.text_overrides?.hi?.heroDesc || '');
      setHeroDescEn(siteSettings.text_overrides?.en?.heroDesc || '');
      setFaqsJson(
        JSON.stringify(
          siteSettings.faqs_overrides?.length
            ? siteSettings.faqs_overrides
            : TRANSLATIONS.hi.helpPage.faqs.map((f, idx) => ({
                qHi: f.q,
                qEn: TRANSLATIONS.en.helpPage.faqs[idx]?.q || f.q,
                aHi: f.a,
                aEn: TRANSLATIONS.en.helpPage.faqs[idx]?.a || f.a,
              })),
          null,
          2,
        ),
      );
      const defaultPresetHex = [
        { wallHex: '#F2ECE1', accentHex: '#B65A3A', trimHex: '#FCFAF6', floorTone: 'terrazzo' },
        { wallHex: '#EDEAE2', accentHex: '#2E5947', trimHex: '#F9F8F5', floorTone: 'kota' },
        { wallHex: '#EAE0D0', accentHex: '#28456C', trimHex: '#F7F3EC', floorTone: 'teak' },
        { wallHex: '#F5F2EB', accentHex: '#6E5038', trimHex: '#FFFFFF', floorTone: 'teak' },
      ];
      setPresetsJson(
        JSON.stringify(
          siteSettings.color_presets?.length
            ? siteSettings.color_presets
            : TRANSLATIONS.hi.colorMixer.presets.map((p, idx) => ({
                nameHi: p.name,
                nameEn: TRANSLATIONS.en.colorMixer.presets[idx]?.name || p.name,
                subtitleHi: p.subtitle,
                subtitleEn: TRANSLATIONS.en.colorMixer.presets[idx]?.subtitle || p.subtitle,
                ...(defaultPresetHex[idx] || defaultPresetHex[0]),
              })),
          null,
          2,
        ),
      );
      setServicesJson(
        JSON.stringify(
          siteSettings.services_overrides?.length
            ? siteSettings.services_overrides
            : ALL_SERVICES,
          null,
          2,
        ),
      );
    }
  }, [siteSettings]);

  const loadAllAdminData = useCallback(async () => {
    if (!supabase || !isApprovedAdmin) return;
    setLoadingData(true);
    try {
      const [apptsRes, profRes, privRes, pfRes, repRes, revRes, auditRes] =
        await Promise.all([
          supabase.from('appointments').select('*').order('created_at', { ascending: false }),
          supabase.from('profiles').select('*').order('created_at', { ascending: false }),
          supabase.from('profile_private_details').select('*'),
          supabase
            .from('portfolio_projects')
            .select('*')
            .order('created_at', { ascending: false }),
          supabase.from('reports').select('*').order('created_at', { ascending: false }),
          supabase.from('reviews').select('*').order('created_at', { ascending: false }),
          supabase
            .from('admin_audit_logs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(100),
        ]);

      const apptsList = (apptsRes.data || []) as DbAppointmentRecord[];
      setAppointments(apptsList);

      const sMap: Record<string, AppointmentStatus> = {};
      const nMap: Record<string, string> = {};
      const aMap: Record<string, string[]> = {};
      for (const a of apptsList) {
        sMap[a.id] = a.status;
        nMap[a.id] = a.admin_notes || '';
        aMap[a.id] = a.assigned_professional_ids || [];
      }
      setApptStatusDraft(sMap);
      setApptNotesDraft(nMap);
      setApptAssignedDraft(aMap);

      setProfiles((profRes.data || []) as ProfileRecord[]);
      const privMap: Record<string, ProfilePrivateDetails> = {};
      for (const row of (privRes.data || []) as ProfilePrivateDetails[]) {
        privMap[row.profile_id] = row;
      }
      setPrivateDetailsById(privMap);
      setPortfolioItems((pfRes.data || []) as DbPortfolioProject[]);
      setReports((repRes.data || []) as DbReportRecord[]);
      setReviews((revRes.data || []) as DbReviewRecord[]);
      setAuditLogs((auditRes.data || []) as AdminAuditLog[]);
    } finally {
      setLoadingData(false);
    }
  }, [isApprovedAdmin]);

  useEffect(() => {
    if (isApprovedAdmin) {
      void loadAllAdminData();
    }
  }, [isApprovedAdmin, loadAllAdminData]);

  const handleGetSignedUrl = async (
    bucket: 'private-enquiries' | 'private-credentials',
    path: string,
  ) => {
    if (!supabase) return;
    const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 300);
    if (data?.signedUrl) {
      setSignedUrls((prev) => ({ ...prev, [`${bucket}:${path}`]: data.signedUrl }));
    }
  };

  const handleSaveAppointment = async (appt: DbAppointmentRecord) => {
    if (!supabase) return;
    const nextStatus = apptStatusDraft[appt.id] || appt.status;
    const nextNotes = apptNotesDraft[appt.id] ?? appt.admin_notes;
    const nextAssigned = apptAssignedDraft[appt.id] ?? appt.assigned_professional_ids;

    const { error } = await supabase
      .from('appointments')
      .update({
        status: nextStatus,
        admin_notes: nextNotes,
        assigned_professional_ids: nextAssigned,
      })
      .eq('id', appt.id);

    if (!error) {
      await logAdminAuditEvent({
        adminEmail,
        action: 'update_appointment',
        targetType: 'appointment',
        targetId: appt.reference_number,
        details: `Status -> ${nextStatus}; Assigned=${nextAssigned.length}`,
      });
      setFeedback(`${appt.reference_number} updated`);
      await loadAllAdminData();
    }
  };

  const handleArchiveToggleAppointment = async (
    appt: DbAppointmentRecord,
    archive: boolean,
  ) => {
    if (!supabase) return;
    await supabase.from('appointments').update({ is_archived: archive }).eq('id', appt.id);
    await logAdminAuditEvent({
      adminEmail,
      action: archive ? 'archive_appointment' : 'restore_appointment',
      targetType: 'appointment',
      targetId: appt.reference_number,
      details: `is_archived=${archive}`,
    });
    await loadAllAdminData();
  };

  const handleDeleteAppointment = async (appt: DbAppointmentRecord) => {
    if (!supabase) return;
    await supabase.from('appointments').delete().eq('id', appt.id);
    await logAdminAuditEvent({
      adminEmail,
      action: 'delete_appointment',
      targetType: 'appointment',
      targetId: appt.reference_number,
      details: 'Permanently deleted',
    });
    setConfirmDeleteId(null);
    await loadAllAdminData();
  };

  const handlePromoteEnquiryToPortfolio = async (appt: DbAppointmentRecord) => {
    if (!supabase) return;
    const publicImages: PortfolioImageItem[] = [];
    for (const privPath of appt.private_image_paths) {
      const { data: blob } = await supabase.storage
        .from('private-enquiries')
        .download(privPath);
      if (blob) {
        const destPath = `admin-promoted/${appt.reference_number}-${privPath.split('/').pop()}`;
        const { error: upErr } = await supabase.storage
          .from('public-portfolio')
          .upload(destPath, blob, { upsert: true });
        if (!upErr) {
          const { data: pub } = supabase.storage
            .from('public-portfolio')
            .getPublicUrl(destPath);
          publicImages.push({
            url: pub.publicUrl,
            caption_hi: `${appt.city} प्रोजेक्ट फ़ोटो`,
            caption_en: `${appt.city} project photo`,
            stage_label: 'after',
          });
        }
      }
    }

    await supabase.from('portfolio_projects').insert({
      category: 'renovation',
      title_hi: `${appt.city} प्रोजेक्ट (${appt.reference_number})`,
      title_en: `${appt.city} Project (${appt.reference_number})`,
      description_hi: appt.description,
      description_en: appt.description,
      city_hi: appt.city,
      city_en: appt.city,
      state_hi: appt.state,
      state_en: appt.state,
      area_sqft: appt.area_sqft,
      budget_range_hi: appt.budget_range,
      budget_range_en: appt.budget_range,
      stage: 'completed',
      images: publicImages,
      is_published: false,
    });

    await logAdminAuditEvent({
      adminEmail,
      action: 'promote_enquiry_to_portfolio_draft',
      targetType: 'appointment',
      targetId: appt.reference_number,
      details: `Copied ${publicImages.length} image(s) into unpublished portfolio draft`,
    });
    setFeedback(
      lang === 'hi'
        ? 'पोर्टफोलियो ड्राफ़्ट बनाया गया (प्रकाशन से पहले समीक्षा करें)।'
        : 'Unpublished portfolio draft created for admin review.',
    );
    await loadAllAdminData();
  };

  const handleUpdateProfileAdmin = async (
    prof: ProfileRecord,
    patch: Partial<
      Pick<ProfileRecord, 'verification_status' | 'is_featured' | 'is_published' | 'is_archived'>
    >,
  ) => {
    if (!supabase) return;
    await supabase.from('profiles').update(patch).eq('id', prof.id);
    await logAdminAuditEvent({
      adminEmail,
      action: 'moderate_profile',
      targetType: 'profile',
      targetId: prof.id,
      details: `${prof.full_name}: ${JSON.stringify(patch)}`,
    });
    await loadAllAdminData();
  };

  const handleDeleteProfile = async (prof: ProfileRecord) => {
    if (!supabase) return;
    await supabase.from('profiles').delete().eq('id', prof.id);
    await logAdminAuditEvent({
      adminEmail,
      action: 'delete_profile',
      targetType: 'profile',
      targetId: prof.id,
      details: `Deleted profile ${prof.full_name}`,
    });
    setConfirmDeleteId(null);
    await loadAllAdminData();
  };

  const handleAdminUploadPortfolioPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;
    if (file.size > UPLOAD_PREVIEW_LIMITS.maxBytesEach) return;

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `admin/${Date.now()}-${safeName}`;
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
          caption_en: pfTitleEn || 'Project image',
          stage_label: 'after',
        },
      ]);
    }
    e.target.value = '';
  };

  const handleCreatePortfolioAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || (!pfTitleHi.trim() && !pfTitleEn.trim())) return;

    const { data, error } = await supabase
      .from('portfolio_projects')
      .insert({
        category: pfCategory,
        title_hi: pfTitleHi.trim() || pfTitleEn.trim(),
        title_en: pfTitleEn.trim() || pfTitleHi.trim(),
        description_hi: pfDescHi.trim() || pfDescEn.trim(),
        description_en: pfDescEn.trim() || pfDescHi.trim(),
        city_hi: pfCity.trim(),
        city_en: pfCity.trim(),
        state_hi: pfState.trim(),
        state_en: pfState.trim(),
        area_sqft: pfArea ? Number(pfArea) : null,
        budget_range_hi: pfBudget.trim(),
        budget_range_en: pfBudget.trim(),
        stage: pfStage,
        images: pfImages,
        is_published: pfPublish,
        is_featured: pfFeatured,
      })
      .select('id')
      .single();

    if (!error && data) {
      await logAdminAuditEvent({
        adminEmail,
        action: 'create_portfolio',
        targetType: 'portfolio',
        targetId: data.id,
        details: pfTitleEn || pfTitleHi,
      });
      setPfTitleHi('');
      setPfTitleEn('');
      setPfDescHi('');
      setPfDescEn('');
      setPfCity('');
      setPfState('');
      setPfBudget('');
      setPfArea('');
      setPfImages([]);
      await loadAllAdminData();
    }
  };

  const handleUpdatePortfolioAdmin = async (
    item: DbPortfolioProject,
    patch: Partial<Pick<DbPortfolioProject, 'is_published' | 'is_featured' | 'is_archived'>>,
  ) => {
    if (!supabase) return;
    await supabase.from('portfolio_projects').update(patch).eq('id', item.id);
    await logAdminAuditEvent({
      adminEmail,
      action: 'update_portfolio',
      targetType: 'portfolio',
      targetId: item.id,
      details: `${item.title_en}: ${JSON.stringify(patch)}`,
    });
    await loadAllAdminData();
  };

  const handleDeletePortfolioAdmin = async (item: DbPortfolioProject) => {
    if (!supabase) return;
    await supabase.from('portfolio_projects').delete().eq('id', item.id);
    await logAdminAuditEvent({
      adminEmail,
      action: 'delete_portfolio',
      targetType: 'portfolio',
      targetId: item.id,
      details: `Deleted portfolio ${item.title_en}`,
    });
    setConfirmDeleteId(null);
    await loadAllAdminData();
  };

  const handleModerateReport = async (
    rep: DbReportRecord,
    status: 'resolved' | 'dismissed',
  ) => {
    if (!supabase) return;
    await supabase.from('reports').update({ status }).eq('id', rep.id);
    await logAdminAuditEvent({
      adminEmail,
      action: 'moderate_report',
      targetType: 'report',
      targetId: rep.id,
      details: `${rep.target_label} -> ${status}`,
    });
    await loadAllAdminData();
  };

  const handleModerateReview = async (
    rev: DbReviewRecord,
    moderation_status: 'approved' | 'hidden' | 'removed',
  ) => {
    if (!supabase) return;
    await supabase.from('reviews').update({ moderation_status }).eq('id', rev.id);
    await logAdminAuditEvent({
      adminEmail,
      action: 'moderate_review',
      targetType: 'review',
      targetId: rev.id,
      details: `Review by ${rev.reviewer_display_name} -> ${moderation_status}`,
    });
    await loadAllAdminData();
  };

  const handleDeleteReview = async (rev: DbReviewRecord) => {
    if (!supabase) return;
    await supabase.from('reviews').delete().eq('id', rev.id);
    await logAdminAuditEvent({
      adminEmail,
      action: 'delete_review',
      targetType: 'review',
      targetId: rev.id,
      details: `Deleted review by ${rev.reviewer_display_name}`,
    });
    setConfirmDeleteId(null);
    await loadAllAdminData();
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    let parsedFaqs: unknown[] = [];
    let parsedPresets: unknown[] = [];
    let parsedServices: unknown[] = [];
    try {
      parsedFaqs = faqsJson.trim() ? JSON.parse(faqsJson) : [];
      parsedPresets = presetsJson.trim() ? JSON.parse(presetsJson) : [];
      parsedServices = servicesJson.trim() ? JSON.parse(servicesJson) : [];
    } catch {
      setFeedback(
        lang === 'hi'
          ? 'JSON प्रारूप में त्रुटि है (FAQs / Color Presets / Services)। कृपया मान्य JSON जांचें।'
          : 'Invalid JSON syntax in FAQs, Color Presets, or Services overrides.',
      );
      return;
    }

    const { error } = await supabase.from('site_settings').upsert({
      id: 'main',
      brand_name: brandName.trim() || 'M N CONSTRUCTION AND PAINT WORKS',
      logo_url: logoUrl.trim(),
      icon_url: iconUrl.trim(),
      whatsapp_digits: whatsappDigits.replace(/[^\d]/g, '') || '919821742695',
      owner_email: ownerEmail.trim() || 'mnabi98217@gmail.com',
      instagram_url: instagramUrl.trim(),
      footer_tagline_hi: footerHi.trim(),
      footer_tagline_en: footerEn.trim(),
      public_notice_hi: noticeHi.trim(),
      public_notice_en: noticeEn.trim(),
      show_public_notice: showNotice,
      text_overrides: {
        hi: {
          ...(heroTitleHi.trim() ? { heroTitle: heroTitleHi.trim() } : {}),
          ...(heroDescHi.trim() ? { heroDesc: heroDescHi.trim() } : {}),
        },
        en: {
          ...(heroTitleEn.trim() ? { heroTitle: heroTitleEn.trim() } : {}),
          ...(heroDescEn.trim() ? { heroDesc: heroDescEn.trim() } : {}),
        },
      },
      faqs_overrides: parsedFaqs,
      color_presets: parsedPresets,
      services_overrides: parsedServices,
      updated_by: adminEmail,
    });

    if (!error) {
      await logAdminAuditEvent({
        adminEmail,
        action: 'update_site_settings',
        targetType: 'site_settings',
        targetId: 'main',
        details: 'Updated brand, contact links, public notice, and text/content overrides',
      });
      await refreshSiteSettings();
      await loadAllAdminData();
      setFeedback(ta.admin.content.savedSuccess);
    }
  };

  if (!supabaseConfigured) {
    if (supabaseConfigStatus === 'invalid') {
      return (
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <SupabaseSetupNotice />
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950"
        >
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
            <div>
              <h1 className="font-display text-xl font-bold">
                {ta.setupBanner.adminLockedTitle}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-amber-900">
                {ta.setupBanner.adminLockedBody}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#5F5D57]">
        {lang === 'hi' ? 'एडमिन सत्यापन जांचा जा रहा है...' : 'Verifying administrator session...'}
      </div>
    );
  }

  if (!authUser || !isApprovedAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-700" />
          <h1 className="mt-4 font-display text-2xl font-bold text-[#1C1B18]">
            {ta.admin.accessDeniedTitle}
          </h1>
          <p className="mt-2 text-sm text-[#5F5D57]">{ta.admin.accessDeniedBody}</p>
          <p className="mt-3 text-xs font-medium text-[#1C1B18]">
            {ta.admin.allowedEmailsNote}
          </p>
          <button
            type="button"
            onClick={() => navigate('auth')}
            className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-[#F7F5F0]"
          >
            {ta.dashboard.goToAuthBtn}
          </button>
        </div>
      </div>
    );
  }

  const proChoices = profiles.filter((p) => p.user_type !== 'customer' && !p.is_archived);
  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E0D8] pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#1C1B18] px-2.5 py-1 text-xs font-semibold text-[#F7F5F0]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D4B46A]" />
            {adminEmail}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1C1B18]">
            {ta.admin.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-[#5F5D57]">{ta.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOwnerSimpleView((v) => !v)}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              ownerSimpleView
                ? 'border border-[#0B3D2E] bg-white text-[#0B3D2E] hover:bg-[#ECF4F1]'
                : 'bg-[#0B3D2E] text-[#F8F7F2] hover:bg-[#072B20]'
            }`}
          >
            {ownerSimpleView
              ? 'एडवांस एडमिन / Advanced Admin'
              : '← आसान मालिक मोड (Owner Mode)'}
          </button>

          {!ownerSimpleView && (
            <label className="flex items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-3 py-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                className="h-4 w-4 accent-[#1F4D3A]"
              />
              <span>{lang === 'hi' ? 'आर्काइव आइटम दिखाएँ' : 'Show Archived Items'}</span>
            </label>
          )}
        </div>
      </div>

      {feedback && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#1F4D3A] bg-[#1F4D3A]/10 px-4 py-3 text-xs font-medium text-[#1C1B18]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#1F4D3A]" />
            {feedback}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-semibold underline"
          >
            OK
          </button>
        </div>
      )}

      {ownerSimpleView ? (
        <OwnerModeDashboard
          appointments={appointments}
          adminEmail={adminEmail}
          lang={lang}
          signedUrls={signedUrls}
          onGetSignedUrl={handleGetSignedUrl}
          onReload={loadAllAdminData}
          onOpenQuotationMaker={() => navigate('quotation-maker')}
          onFeedback={setFeedback}
        />
      ) : (
        <>
          {/* Admin Navigation Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {(
              [
                { id: 'overview', label: ta.admin.tabs.overview },
                { id: 'appointments', label: ta.admin.tabs.appointments },
                { id: 'profiles', label: ta.admin.tabs.profiles },
                { id: 'portfolio', label: ta.admin.tabs.portfolio },
                { id: 'moderation', label: ta.admin.tabs.moderation },
                { id: 'content', label: ta.admin.tabs.content },
                { id: 'audit', label: ta.admin.tabs.audit },
              ] as Array<{ id: AdminTab; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  tab === item.id
                    ? 'bg-[#1C1B18] text-[#F7F5F0]'
                    : 'border border-[#D8D3C8] bg-white text-[#1C1B18] hover:bg-[#F1EEE7]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {loadingData && (
            <p className="mt-4 text-xs text-[#5F5D57]">
              {lang === 'hi' ? 'डेटा सिंक हो रहा है...' : 'Syncing records...'}
            </p>
          )}

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-5">
            <p className="text-xs font-medium text-[#5F5D57]">{ta.admin.stats.appointments}</p>
            <p className="mt-2 font-mono-num text-3xl font-bold text-[#1C1B18]">
              {appointments.filter((a) => !a.is_archived).length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-5">
            <p className="text-xs font-medium text-[#5F5D57]">{ta.admin.stats.profiles}</p>
            <p className="mt-2 font-mono-num text-3xl font-bold text-[#1C1B18]">
              {profiles.filter((p) => !p.is_archived).length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-5">
            <p className="text-xs font-medium text-[#5F5D57]">{ta.admin.stats.portfolio}</p>
            <p className="mt-2 font-mono-num text-3xl font-bold text-[#1C1B18]">
              {portfolioItems.filter((p) => !p.is_archived).length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-5">
            <p className="text-xs font-medium text-[#5F5D57]">{ta.admin.stats.openReports}</p>
            <p className="mt-2 font-mono-num text-3xl font-bold text-amber-700">
              {openReportsCount}
            </p>
          </div>
        </div>
      )}

      {/* APPOINTMENTS */}
      {tab === 'appointments' && (
        <div className="mt-6 space-y-4">
          {appointments
            .filter((a) => showArchived || !a.is_archived)
            .map((appt) => {
              const assignedIds = apptAssignedDraft[appt.id] || [];
              return (
                <div
                  key={appt.id}
                  className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E4E0D8] pb-3">
                    <div>
                      <span className="font-mono-num text-xs font-bold text-[#1F4D3A]">
                        {appt.reference_number}
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#1C1B18]">
                        {appt.customer_name} · {appt.city}, {appt.state}
                      </h2>
                      <p className="text-xs text-[#5F5D57]">
                        {appt.customer_email}{' '}
                        {appt.customer_phone ? `· ${appt.customer_phone}` : ''} ·{' '}
                        {appt.area_sqft} sq ft · {appt.budget_range}
                      </p>
                    </div>
                    {appt.is_archived && (
                      <span className="rounded bg-stone-200 px-2.5 py-1 text-xs font-semibold">
                        Archived
                      </span>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-[#5F5D57]">{appt.description}</p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#1C1B18]">
                        {ta.admin.appointments.statusLabel}
                      </label>
                      <select
                        value={apptStatusDraft[appt.id] || appt.status}
                        onChange={(e) =>
                          setApptStatusDraft((prev) => ({
                            ...prev,
                            [appt.id]: e.target.value as AppointmentStatus,
                          }))
                        }
                        className="mt-1 h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs font-semibold"
                      >
                        {APPOINTMENT_STATUSES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s[lang]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1C1B18]">
                        {ta.admin.appointments.adminNotesLabel}
                      </label>
                      <input
                        type="text"
                        value={apptNotesDraft[appt.id] ?? ''}
                        onChange={(e) =>
                          setApptNotesDraft((prev) => ({
                            ...prev,
                            [appt.id]: e.target.value,
                          }))
                        }
                        className="mt-1 h-10 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs"
                      />
                    </div>
                  </div>

                  {proChoices.length > 0 && (
                    <div>
                      <span className="block text-xs font-medium text-[#1C1B18]">
                        {lang === 'hi'
                          ? 'प्रोफेशनल्स असाइन करें (Assigned Professionals):'
                          : 'Assign Professionals:'}
                      </span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {proChoices.map((pro) => {
                          const selected = assignedIds.includes(pro.id);
                          return (
                            <button
                              key={pro.id}
                              type="button"
                              onClick={() =>
                                setApptAssignedDraft((prev) => ({
                                  ...prev,
                                  [appt.id]: selected
                                    ? assignedIds.filter((x) => x !== pro.id)
                                    : [...assignedIds, pro.id],
                                }))
                              }
                              className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                                selected
                                  ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#F7F5F0]'
                                  : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#1C1B18]'
                              }`}
                            >
                              {pro.full_name} ({pro.city})
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {appt.private_image_paths.length > 0 && (
                    <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4 space-y-2">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1B18]">
                        <ImageIcon className="h-4 w-4 text-[#1F4D3A]" />
                        {ta.admin.appointments.privateImagesTitle}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {appt.private_image_paths.map((path) => {
                          const signedUrl = signedUrls[`private-enquiries:${path}`];
                          return signedUrl ? (
                            <a
                              key={path}
                              href={signedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded border border-[#1F4D3A] bg-white px-2.5 py-1 text-xs font-mono font-semibold text-[#1F4D3A] underline"
                            >
                              {path.split('/').pop()} ↗
                            </a>
                          ) : (
                            <button
                              key={path}
                              type="button"
                              onClick={() => handleGetSignedUrl('private-enquiries', path)}
                              className="rounded border border-[#D8D3C8] bg-white px-2.5 py-1 text-xs font-mono hover:bg-[#F1EEE7]"
                            >
                              {path.split('/').pop()}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePromoteEnquiryToPortfolio(appt)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#1F4D3A] bg-white px-3 py-1 text-xs font-semibold text-[#1F4D3A]"
                      >
                        <FolderPlus className="h-3.5 w-3.5" />
                        {ta.admin.appointments.publishToPortfolioBtn}
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSaveAppointment(appt)}
                      className="min-h-[38px] rounded-lg bg-[#0B3D2E] px-4 py-1.5 text-xs font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
                    >
                      {ta.admin.appointments.saveStatusBtn}
                    </button>
                    {appt.customer_phone && appt.customer_phone.replace(/[^\d]/g, '').length >= 8 && (
                      <a
                        href={`https://wa.me/${(() => {
                          const raw = appt.customer_phone.replace(/[^\d]/g, '');
                          return raw.length === 10 ? `91${raw}` : raw;
                        })()}?text=${encodeURIComponent(
                          lang === 'hi'
                            ? `नमस्ते ${appt.customer_name}, M N CONSTRUCTION AND PAINT WORKS से आपके प्रोजेक्ट पूछताछ (${appt.reference_number}) के संबंध में संपर्क किया जा रहा है। वर्तमान स्थिति: ${apptStatusDraft[appt.id] || appt.status}`
                            : `Hi ${appt.customer_name}, reaching out from M N CONSTRUCTION AND PAINT WORKS regarding your project enquiry (${appt.reference_number}). Status: ${apptStatusDraft[appt.id] || appt.status}`,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0B3D2E]/30 bg-[#0B3D2E]/5 px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#0B3D2E]/10"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        {lang === 'hi' ? 'WhatsApp ग्राहक' : 'WhatsApp Customer'}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const summary = [
                          `Ref: ${appt.reference_number}`,
                          `Client: ${appt.customer_name}`,
                          `Phone: ${appt.customer_phone || '-'}`,
                          `Email: ${appt.customer_email}`,
                          `Location: ${appt.location_text ? `${appt.location_text}, ` : ''}${appt.city}, ${appt.state}`,
                          `Area: ${appt.area_sqft} sq ft | Budget: ${appt.budget_range}`,
                          `Preferred Slot: ${appt.preferred_date} (${appt.preferred_time_slot})`,
                          `Status: ${apptStatusDraft[appt.id] || appt.status}`,
                          `Summary: ${appt.description}`,
                        ].join('\n');
                        navigator.clipboard?.writeText(summary).catch(() => {});
                        setFeedback(
                          lang === 'hi'
                            ? `पूछताछ सारांश कॉपी हुआ (${appt.reference_number})`
                            : `Enquiry summary copied (${appt.reference_number})`,
                        );
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#202522] hover:bg-[#F8F7F2]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'सारांश कॉपी' : 'Copy Summary'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('tools')}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#C99A35]/60 bg-[#C99A35]/10 px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#C99A35]/20"
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'कोटेशन बिल्डर' : 'Quotation Builder'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleArchiveToggleAppointment(appt, !appt.is_archived)
                      }
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold"
                    >
                      {appt.is_archived ? (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" />
                          {ta.admin.appointments.restoreBtn}
                        </>
                      ) : (
                        <>
                          <Archive className="h-3.5 w-3.5" />
                          {ta.admin.appointments.archiveBtn}
                        </>
                      )}
                    </button>

                    {confirmDeleteId === `appt:${appt.id}` ? (
                      <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-1 text-xs text-red-900">
                        <span>{ta.admin.appointments.confirmDelete}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteAppointment(appt)}
                          className="rounded bg-red-700 px-2.5 py-1 font-semibold text-white"
                        >
                          {ta.admin.appointments.deleteBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="underline"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(`appt:${appt.id}`)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {ta.admin.appointments.deleteBtn}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* PROFILES & VERIFICATION */}
      {tab === 'profiles' && (
        <div className="mt-6 space-y-4">
          {profiles
            .filter((p) => showArchived || !p.is_archived)
            .map((prof) => {
              const priv = privateDetailsById[prof.id];
              return (
                <div
                  key={prof.id}
                  className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E4E0D8] pb-3">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#1F4D3A]">
                        {prof.user_type}
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#1C1B18]">
                        {prof.full_name}
                        {prof.business_name ? ` — ${prof.business_name}` : ''}
                      </h2>
                      <p className="text-xs text-[#5F5D57]">
                        {prof.city}, {prof.state} · {priv?.account_email || ''}{' '}
                        {priv?.phone ? `· ${priv.phone}` : ''}
                      </p>
                      {prof.deletion_requested_at && (
                        <p className="mt-1 inline-flex items-center gap-1 rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-900">
                          <AlertTriangle className="h-3 w-3" />
                          Deletion requested
                        </p>
                      )}
                    </div>
                  </div>

                  {priv && (
                    <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4 text-xs space-y-1.5">
                      <p className="font-semibold text-[#1C1B18]">
                        {ta.admin.profiles.privateCredsTitle}
                      </p>
                      {priv.private_home_address && (
                        <p className="text-[#5F5D57]">
                          Address: {priv.private_home_address}
                        </p>
                      )}
                      <p className="text-[#5F5D57]">
                        {priv.private_credentials || ta.admin.profiles.noCreds}
                      </p>
                      {priv.private_document_paths.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {priv.private_document_paths.map((path) => {
                            const signedUrl = signedUrls[`private-credentials:${path}`];
                            return signedUrl ? (
                              <a
                                key={path}
                                href={signedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded border border-[#1F4D3A] bg-white px-2.5 py-1 font-mono font-semibold text-[#1F4D3A] underline"
                              >
                                {path.split('/').pop()} ↗
                              </a>
                            ) : (
                              <button
                                key={path}
                                type="button"
                                onClick={() => handleGetSignedUrl('private-credentials', path)}
                                className="rounded border border-[#D8D3C8] bg-white px-2.5 py-1 font-mono hover:bg-[#F1EEE7]"
                              >
                                {path.split('/').pop()}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <select
                      value={prof.verification_status}
                      onChange={(e) =>
                        handleUpdateProfileAdmin(prof, {
                          verification_status: e.target.value as VerificationStatus,
                        })
                      }
                      className="h-9 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 font-semibold"
                    >
                      <option value="new_profile">{ta.directoryExtras.badges.new_profile}</option>
                      <option value="not_yet_verified">
                        {ta.directoryExtras.badges.not_yet_verified}
                      </option>
                      <option value="verified">{ta.directoryExtras.badges.verified}</option>
                    </select>

                    {prof.user_type !== 'customer' && (
                      <>
                        <label className="flex items-center gap-1.5 font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={prof.is_published}
                            onChange={(e) =>
                              handleUpdateProfileAdmin(prof, { is_published: e.target.checked })
                            }
                            className="h-4 w-4 accent-[#1F4D3A]"
                          />
                          {ta.admin.profiles.publishedLabel}
                        </label>
                        <label className="flex items-center gap-1.5 font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={prof.is_featured}
                            onChange={(e) =>
                              handleUpdateProfileAdmin(prof, { is_featured: e.target.checked })
                            }
                            className="h-4 w-4 accent-[#1F4D3A]"
                          />
                          {ta.admin.profiles.featuredLabel}
                        </label>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateProfileAdmin(prof, { is_archived: !prof.is_archived })
                      }
                      className="rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 font-semibold"
                    >
                      {prof.is_archived
                        ? ta.admin.profiles.restoreBtn
                        : ta.admin.profiles.archiveBtn}
                    </button>

                    {confirmDeleteId === `prof:${prof.id}` ? (
                      <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-1 text-red-900">
                        <span>{ta.admin.profiles.confirmDelete}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteProfile(prof)}
                          className="rounded bg-red-700 px-2.5 py-1 font-semibold text-white"
                        >
                          {ta.admin.profiles.deleteBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="underline"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(`prof:${prof.id}`)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 font-semibold text-red-700"
                      >
                        {ta.admin.profiles.deleteBtn}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* PORTFOLIO */}
      {tab === 'portfolio' && (
        <div className="mt-6 space-y-8">
          <form
            onSubmit={handleCreatePortfolioAdmin}
            className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#1C1B18]">
              {ta.admin.portfolio.createTitle}
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <select
                value={pfCategory}
                onChange={(e) => setPfCategory(e.target.value as PortfolioCategory)}
                className="h-11 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              >
                {PORTFOLIO_CATEGORY_LIST.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat[lang]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={pfTitleHi}
                onChange={(e) => setPfTitleHi(e.target.value)}
                placeholder={ta.dashboard.portfolioTitleHi}
                className="h-11 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              />
              <input
                type="text"
                value={pfTitleEn}
                onChange={(e) => setPfTitleEn(e.target.value)}
                placeholder={ta.dashboard.portfolioTitleEn}
                className="h-11 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <textarea
                rows={2}
                value={pfDescHi}
                onChange={(e) => setPfDescHi(e.target.value)}
                placeholder={ta.dashboard.portfolioDescHi}
                className="w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
              />
              <textarea
                rows={2}
                value={pfDescEn}
                onChange={(e) => setPfDescEn(e.target.value)}
                placeholder={ta.dashboard.portfolioDescEn}
                className="w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <input
                type="text"
                value={pfCity}
                onChange={(e) => setPfCity(e.target.value)}
                placeholder="City"
                className="h-11 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              />
              <input
                type="text"
                value={pfState}
                onChange={(e) => setPfState(e.target.value)}
                placeholder="State"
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
                placeholder="Budget (INR)"
                className="h-11 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <select
                value={pfStage}
                onChange={(e) => setPfStage(e.target.value as ProjectStage)}
                className="h-10 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3"
              >
                <option value="completed">Completed</option>
                <option value="in_progress">In Progress</option>
                <option value="planning">Planning</option>
              </select>
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-4 py-2 font-semibold">
                <Upload className="h-4 w-4" />
                <span>Upload Image ({pfImages.length})</span>
                <input
                  type="file"
                  accept={UPLOAD_PREVIEW_LIMITS.accept}
                  onChange={handleAdminUploadPortfolioPhoto}
                  className="sr-only"
                />
              </label>
              <label className="flex items-center gap-1.5 font-medium">
                <input
                  type="checkbox"
                  checked={pfPublish}
                  onChange={(e) => setPfPublish(e.target.checked)}
                  className="h-4 w-4 accent-[#1F4D3A]"
                />
                {ta.admin.portfolio.publishToggle}
              </label>
              <label className="flex items-center gap-1.5 font-medium">
                <input
                  type="checkbox"
                  checked={pfFeatured}
                  onChange={(e) => setPfFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#1F4D3A]"
                />
                {ta.admin.portfolio.featuredToggle}
              </label>
            </div>

            <button
              type="submit"
              className="min-h-[42px] rounded-lg bg-[#1F4D3A] px-5 py-2 text-xs font-semibold text-[#F7F5F0]"
            >
              {ta.admin.portfolio.saveBtn}
            </button>
          </form>

          <div className="space-y-4">
            {portfolioItems
              .filter((p) => showArchived || !p.is_archived)
              .map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E4E0D8] bg-white p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-[#1F4D3A]">{item.category}</span>
                      <h3 className="font-display text-base font-bold text-[#1C1B18]">
                        {item.title_hi} / {item.title_en}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <label className="flex items-center gap-1.5 font-medium">
                        <input
                          type="checkbox"
                          checked={item.is_published}
                          onChange={(e) =>
                            handleUpdatePortfolioAdmin(item, { is_published: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#1F4D3A]"
                        />
                        <Eye className="h-3.5 w-3.5" />
                        {ta.admin.portfolio.publishToggle}
                      </label>
                      <label className="flex items-center gap-1.5 font-medium">
                        <input
                          type="checkbox"
                          checked={item.is_featured}
                          onChange={(e) =>
                            handleUpdatePortfolioAdmin(item, { is_featured: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#1F4D3A]"
                        />
                        {ta.admin.portfolio.featuredToggle}
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdatePortfolioAdmin(item, { is_archived: !item.is_archived })
                        }
                        className="rounded border border-[#D8D3C8] px-2.5 py-1 font-semibold"
                      >
                        {item.is_archived
                          ? ta.admin.portfolio.restoreBtn
                          : ta.admin.portfolio.archiveBtn}
                      </button>

                      {confirmDeleteId === `pf:${item.id}` ? (
                        <div className="flex items-center gap-2 rounded border border-red-300 bg-red-50 px-2.5 py-1 text-red-900">
                          <span>{ta.admin.portfolio.confirmDelete}</span>
                          <button
                            type="button"
                            onClick={() => handleDeletePortfolioAdmin(item)}
                            className="rounded bg-red-700 px-2 py-0.5 text-white"
                          >
                            {ta.admin.portfolio.deleteBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="underline"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(`pf:${item.id}`)}
                          className="rounded border border-red-200 px-2.5 py-1 font-semibold text-red-700"
                        >
                          {ta.admin.portfolio.deleteBtn}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* MODERATION: REPORTS & REVIEWS */}
      {tab === 'moderation' && (
        <div className="mt-6 space-y-8">
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              {ta.admin.moderation.reportsTitle}
            </h2>
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-xl border border-[#E4E0D8] bg-white p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#1C1B18]">
                    [{rep.target_type}] {rep.target_label} — {rep.reason}
                  </span>
                  <span className="rounded bg-[#EDEAE2] px-2 py-0.5 font-semibold">
                    {rep.status}
                  </span>
                </div>
                {rep.details && <p className="text-xs text-[#5F5D57]">{rep.details}</p>}
                <div className="flex gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => handleModerateReport(rep, 'resolved')}
                    className="rounded bg-[#1F4D3A] px-3 py-1 font-semibold text-[#F7F5F0]"
                  >
                    {ta.admin.moderation.resolveBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModerateReport(rep, 'dismissed')}
                    className="rounded border border-[#D8D3C8] px-3 py-1 font-semibold"
                  >
                    {ta.admin.moderation.dismissBtn}
                  </button>
                </div>
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              {ta.admin.moderation.reviewsTitle}
            </h2>
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-[#E4E0D8] bg-white p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#1C1B18]">
                    {rev.reviewer_display_name} · {'★'.repeat(rev.rating)}
                  </span>
                  <span className="rounded bg-[#EDEAE2] px-2 py-0.5 font-semibold">
                    {rev.moderation_status}
                  </span>
                </div>
                <p className="text-xs text-[#5F5D57]">{rev.comment}</p>
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => handleModerateReview(rev, 'approved')}
                    className="rounded bg-[#1F4D3A] px-3 py-1 font-semibold text-[#F7F5F0]"
                  >
                    {ta.admin.moderation.approveReviewBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModerateReview(rev, 'hidden')}
                    className="rounded border border-[#D8D3C8] px-3 py-1 font-semibold"
                  >
                    {ta.admin.moderation.hideReviewBtn}
                  </button>
                  {confirmDeleteId === `rev:${rev.id}` ? (
                    <div className="flex items-center gap-2 rounded border border-red-300 bg-red-50 px-2.5 py-1 text-red-900">
                      <span>{ta.admin.moderation.confirmDeleteReview}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev)}
                        className="rounded bg-red-700 px-2 py-0.5 text-white"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="underline"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(`rev:${rev.id}`)}
                      className="rounded border border-red-200 px-3 py-1 font-semibold text-red-700"
                    >
                      {ta.admin.moderation.removeReviewBtn}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* SITE TEXT & SETTINGS */}
      {tab === 'content' && (
        <form onSubmit={handleSaveSiteSettings} className="mt-6 space-y-6">
          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#1C1B18]">
              <FileText className="h-5 w-5 text-[#1F4D3A]" />
              {ta.admin.content.brandAndContactTitle}
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.brandNameLabel}
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.logoUrlLabel}
                </label>
                <input
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.iconUrlLabel}
                </label>
                <input
                  type="text"
                  value={iconUrl}
                  onChange={(e) => setIconUrl(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.whatsappLabel}
                </label>
                <input
                  type="text"
                  value={whatsappDigits}
                  onChange={(e) => setWhatsappDigits(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.emailLabel}
                </label>
                <input
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.instagramLabel}
                </label>
                <input
                  type="url"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.footerHiLabel}
                </label>
                <input
                  type="text"
                  value={footerHi}
                  onChange={(e) => setFooterHi(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.footerEnLabel}
                </label>
                <input
                  type="text"
                  value={footerEn}
                  onChange={(e) => setFooterEn(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#1C1B18]">
              {ta.admin.content.publicNoticeTitle}
            </h2>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={showNotice}
                onChange={(e) => setShowNotice(e.target.checked)}
                className="h-4 w-4 accent-[#1F4D3A]"
              />
              {ta.admin.content.showNoticeLabel}
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.noticeHiLabel}
                </label>
                <input
                  type="text"
                  value={noticeHi}
                  onChange={(e) => setNoticeHi(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.noticeEnLabel}
                </label>
                <input
                  type="text"
                  value={noticeEn}
                  onChange={(e) => setNoticeEn(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#1C1B18]">
              {ta.admin.content.textOverridesTitle}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.heroTitleHiLabel}
                </label>
                <input
                  type="text"
                  value={heroTitleHi}
                  onChange={(e) => setHeroTitleHi(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.heroTitleEnLabel}
                </label>
                <input
                  type="text"
                  value={heroTitleEn}
                  onChange={(e) => setHeroTitleEn(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.heroDescHiLabel}
                </label>
                <textarea
                  rows={2}
                  value={heroDescHi}
                  onChange={(e) => setHeroDescHi(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {ta.admin.content.heroDescEnLabel}
                </label>
                <textarea
                  rows={2}
                  value={heroDescEn}
                  onChange={(e) => setHeroDescEn(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {lang === 'hi' ? 'सेवाएँ / श्रेणियाँ (JSON)' : 'Services / Categories (JSON)'}
                </label>
                <textarea
                  rows={6}
                  value={servicesJson}
                  onChange={(e) => setServicesJson(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-2 font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {lang === 'hi' ? 'कलर मिक्सर प्रीसेट (JSON)' : 'Color Mixer Presets (JSON)'}
                </label>
                <textarea
                  rows={6}
                  value={presetsJson}
                  onChange={(e) => setPresetsJson(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-2 font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18]">
                  {lang === 'hi' ? 'सहायता और FAQs (JSON)' : 'Help Content & FAQs (JSON)'}
                </label>
                <textarea
                  rows={6}
                  value={faqsJson}
                  onChange={(e) => setFaqsJson(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-2 font-mono text-[11px]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[44px] rounded-lg bg-[#1F4D3A] px-6 py-2.5 text-sm font-semibold text-[#F7F5F0]"
          >
            {ta.admin.content.saveContentBtn}
          </button>
        </form>
      )}

      {/* AUDIT LOG */}
      {tab === 'audit' && (
        <div className="mt-6 rounded-2xl border border-[#E4E0D8] bg-white p-6 space-y-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#1C1B18]">
            <ClipboardList className="h-5 w-5 text-[#1F4D3A]" />
            {ta.admin.audit.title}
          </h2>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-[#5F5D57]">{ta.admin.audit.empty}</p>
          ) : (
            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] px-4 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#1C1B18]">{log.action}</span>{' '}
                    <span className="text-[#5F5D57]">
                      ({log.target_type}: {log.target_id})
                    </span>
                    {log.details && <p className="text-[11px] text-[#5F5D57]">{log.details}</p>}
                  </div>
                  <div className="text-right text-[11px] text-[#5F5D57]">
                    <p className="font-medium text-[#1C1B18]">{log.admin_email}</p>
                    <p>{new Date(log.created_at).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
};
