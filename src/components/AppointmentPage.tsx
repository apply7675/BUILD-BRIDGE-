import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  Copy,
  Database,
  ExternalLink,
  FileText,
  ImagePlus,
  Mail,
  MapPin,
  MessageCircle,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  INDIAN_STATES_LIST,
  NON_OFFERED_TECHNICAL_NOTICE,
  PROJECT_BUDGET_OPTIONS,
  PROPERTY_TYPES,
  SITE_CONTACT,
  TIME_SLOTS,
  UPLOAD_PREVIEW_LIMITS,
  URGENCY_OPTIONS,
  VERIFIED_PUBLIC_SERVICES,
} from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { PROFESSIONAL_LISTINGS } from '../data/siteData';
import {
  buildAppointmentCopyText,
  buildAppointmentMailtoUrl,
  buildAppointmentWhatsAppUrl,
  buildGoogleMapsSearchLink,
  formatServicesList,
  formatTimeSlotLabel,
  generateReferenceId,
} from '../lib/contactLinks';
import { supabase } from '../lib/supabaseClient';
import type {
  AppointmentRequestData,
  PreferredContactMethod,
  ServiceId,
  UploadedAttachmentRef,
} from '../types';
import { SupabaseSetupNotice } from './SupabaseSetupNotice';

interface LocalAttachmentPreview {
  id: string;
  name: string;
  file: File;
  previewUrl: string | null;
  isPdf: boolean;
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

export const AppointmentPage: React.FC = () => {
  const {
    lang,
    t,
    ta,
    supabaseConfigured,
    authUser,
    userProfile,
    userPrivateDetails,
    siteSettings,
    appointmentPrefill,
    selectedProIds,
    toggleSelectPro,
    clearSelectedPros,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Section A: Client Info
  const [customerName, setCustomerName] = useState(() => userProfile?.full_name || '');
  const [preferredContact, setPreferredContact] =
    useState<PreferredContactMethod>('whatsapp');
  const [email, setEmail] = useState(() => authUser?.email || '');
  const [phone, setPhone] = useState(() => userPrivateDetails?.phone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(() => userPrivateDetails?.phone || '');

  // Section B: Project Location
  const [country, setCountry] = useState('India');
  const [stateName, setStateName] = useState(INDIAN_STATES_LIST[0][lang]);
  const [city, setCity] = useState(() => userProfile?.city || '');
  const [locationText, setLocationText] = useState('');
  const [pincode, setPincode] = useState('');
  const [mapsLink, setMapsLink] = useState('');

  // Section C: Project Requirements
  const [propertyType, setPropertyType] = useState(PROPERTY_TYPES[1].id);
  const [services, setServices] = useState<ServiceId[]>(() =>
    appointmentPrefill.serviceId ? [appointmentPrefill.serviceId] : ['painting'],
  );
  const [customServiceNote, setCustomServiceNote] = useState('');
  const [plotArea, setPlotArea] = useState('');
  const [areaSqFt, setAreaSqFt] = useState('');
  const [floors, setFloors] = useState('');
  const [description, setDescription] = useState(() =>
    appointmentPrefill.portfolioTitle
      ? `${lang === 'hi' ? 'संदर्भ कार्य:' : 'Reference project:'} ${appointmentPrefill.portfolioTitle}`
      : '',
  );
  const [materialPreferences, setMaterialPreferences] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');

  // Section D: Budget
  const [budgetId, setBudgetId] = useState(PROJECT_BUDGET_OPTIONS[3].id);

  // Section E: Schedule & Site Visit
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0].id);
  const [expectedStartDate, setExpectedStartDate] = useState('');
  const [urgency, setUrgency] = useState(URGENCY_OPTIONS[2].id);
  const [flexibleSchedule, setFlexibleSchedule] = useState(true);

  // Section F: Attachments & Privacy
  const [shareContactWithAssigned, setShareContactWithAssigned] = useState(false);
  const [isPublicBrief, setIsPublicBrief] = useState(false);
  const [localFiles, setLocalFiles] = useState<LocalAttachmentPreview[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [consentGiven, setConsentGiven] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedToSupabase, setSavedToSupabase] = useState(false);
  const [dbSaveError, setDbSaveError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] =
    useState<AppointmentRequestData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const matched = INDIAN_STATES_LIST.find(
      (s) => s.hi === stateName || s.en === stateName,
    );
    if (matched) setStateName(matched[lang]);
  }, [lang]);

  useEffect(() => {
    if (userProfile?.full_name && !customerName) setCustomerName(userProfile.full_name);
    if (authUser?.email && !email) setEmail(authUser.email);
    if (userPrivateDetails?.phone && !phone) setPhone(userPrivateDetails.phone);
    if (userPrivateDetails?.phone && !whatsappNumber) setWhatsappNumber(userPrivateDetails.phone);
    if (userProfile?.city && !city) setCity(userProfile.city);
  }, [userProfile, authUser, userPrivateDetails]);

  useEffect(() => {
    if (appointmentPrefill.serviceId) {
      setServices((prev) =>
        prev.includes(appointmentPrefill.serviceId!)
          ? prev
          : [...prev, appointmentPrefill.serviceId!],
      );
    }
    if (appointmentPrefill.portfolioTitle && !description) {
      setDescription(
        `${lang === 'hi' ? 'संदर्भ कार्य:' : 'Reference project:'} ${appointmentPrefill.portfolioTitle}`,
      );
    }
  }, [appointmentPrefill]);

  useEffect(() => {
    return () => {
      localFiles.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
    };
  }, []);

  const toggleService = (id: ServiceId) => {
    setServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const addSelectedFiles = (files: File[]) => {
    setPhotoError(null);
    if (files.length === 0) return;

    const remaining = Math.max(0, UPLOAD_PREVIEW_LIMITS.maxCount - localFiles.length);
    if (remaining === 0) {
      setPhotoError(
        lang === 'hi'
          ? `अधिकतम ${UPLOAD_PREVIEW_LIMITS.maxCount} फ़ाइलें चुनी जा सकती हैं।`
          : `You can attach up to ${UPLOAD_PREVIEW_LIMITS.maxCount} files.`,
      );
      return;
    }

    const additions: LocalAttachmentPreview[] = [];
    for (const file of files.slice(0, remaining)) {
      if (!ALLOWED_MIME_TYPES.has(file.type) || file.size > UPLOAD_PREVIEW_LIMITS.maxBytesEach) {
        setPhotoError(
          lang === 'hi'
            ? 'केवल JPG, PNG, WebP या PDF फ़ाइलें (अधिकतम 8 MB प्रत्येक) समर्थित हैं।'
            : 'Only JPG, PNG, WebP, or PDF files (max 8 MB each) are accepted.',
        );
        continue;
      }
      const isPdf = file.type === 'application/pdf';
      additions.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        file,
        isPdf,
        previewUrl: isPdf ? null : URL.createObjectURL(file),
      });
    }

    if (additions.length > 0) {
      setLocalFiles((prev) => [...prev, ...additions]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addSelectedFiles(Array.from(e.dataTransfer.files || []));
  };

  const removeLocalFile = (id: string) => {
    setLocalFiles((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const isUuid = (val: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

  const selectedPros = PROFESSIONAL_LISTINGS.filter((p) => selectedProIds.includes(p.id));
  const selectedUuidPros = selectedProIds.filter(isUuid);

  const validateStep = (targetStep: 1 | 2 | 3): string | null => {
    if (targetStep >= 1) {
      if (customerName.trim().length < 2) return t.appointmentPage.errors.name;
      const phoneDigits = (whatsappNumber || phone).replace(/[^\d]/g, '');
      if (phoneDigits.length < 10) {
        return lang === 'hi'
          ? 'कृपया सही 10 अंकों का मोबाइल / WhatsApp नंबर लिखें।'
          : 'Please enter a valid 10-digit mobile or WhatsApp number.';
      }
      if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return t.appointmentPage.errors.email;
      }
      if (!city.trim()) return t.appointmentPage.errors.city;
    }
    if (targetStep >= 2) {
      if (services.length === 0) return t.appointmentPage.errors.services;
      if (services.includes('other') && customServiceNote.trim().length < 4) {
        return t.appointmentPage.errors.customService;
      }
      const parsedArea = Number(areaSqFt);
      if (!areaSqFt.trim() || !Number.isFinite(parsedArea) || parsedArea <= 0) {
        return t.appointmentPage.errors.area;
      }
      if (description.trim().length < 15) return t.appointmentPage.errors.description;
    }
    if (targetStep >= 3) {
      if (!preferredDate) return t.appointmentPage.errors.date;
      if (!consentGiven) return t.appointmentPage.errors.consent;
    }
    return null;
  };

  const goNextStep = () => {
    const err = validateStep(step);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : 3));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setDbSaveError(null);
    setSavedToSupabase(false);

    const err = validateStep(3);
    if (err) {
      setFormError(err);
      return;
    }

    const parsedArea = Number(areaSqFt);
    const budgetObj =
      PROJECT_BUDGET_OPTIONS.find((b) => b.id === budgetId) || PROJECT_BUDGET_OPTIONS[0];
    const propObj = PROPERTY_TYPES.find((p) => p.id === propertyType);
    const urgObj = URGENCY_OPTIONS.find((u) => u.id === urgency);

    const refNumber = generateReferenceId('BB');
    const uploadedAttachments: UploadedAttachmentRef[] = [];

    if (supabaseConfigured && supabase) {
      setSubmitting(true);
      try {
        const uploadedPrivatePaths: string[] = [];
        if (authUser && localFiles.length > 0) {
          for (const item of localFiles) {
            const safeName = item.name.replace(/[^a-zA-Z0-9._-]/g, '_');
            const objectPath = `${authUser.id}/${refNumber}/${Date.now()}-${safeName}`;
            const { error: upErr } = await supabase.storage
              .from('private-enquiries')
              .upload(objectPath, item.file, { upsert: false });
            if (!upErr) {
              uploadedPrivatePaths.push(objectPath);
              const { data: signedData } = await supabase.storage
                .from('private-enquiries')
                .createSignedUrl(objectPath, 60 * 60 * 24 * 7);
              uploadedAttachments.push({
                name: item.name,
                sizeBytes: item.file.size,
                mimeType: item.file.type,
                storagePath: objectPath,
                signedUrl: signedData?.signedUrl,
              });
            }
          }
        }

        const enrichedDesc = [
          description.trim(),
          propObj ? `Property: ${propObj.en}` : '',
          plotArea ? `Plot Area: ${plotArea}` : '',
          floors ? `Floors: ${floors}` : '',
          pincode ? `PIN: ${pincode}` : '',
          mapsLink ? `Maps: ${mapsLink}` : '',
          materialPreferences ? `Materials: ${materialPreferences}` : '',
          expectedStartDate ? `Expected Start: ${expectedStartDate}` : '',
          urgObj ? `Urgency: ${urgObj.en}` : '',
          specialNotes ? `Notes: ${specialNotes}` : '',
        ]
          .filter(Boolean)
          .join('\n');

        const { error: insErr } = await supabase.from('appointments').insert({
          reference_number: refNumber,
          customer_id: authUser?.id || null,
          customer_name: customerName.trim(),
          preferred_contact: preferredContact,
          customer_email: email.trim(),
          customer_phone: (whatsappNumber || phone).trim(),
          city: city.trim(),
          state: stateName,
          location_text: locationText.trim(),
          services,
          custom_service_note: customServiceNote.trim(),
          budget_range: budgetObj[lang],
          preferred_date: preferredDate,
          preferred_time_slot: preferredTimeSlot,
          area_sqft: Math.round(parsedArea),
          description: enrichedDesc,
          assigned_professional_ids: selectedUuidPros,
          share_contact_with_assigned: shareContactWithAssigned,
          is_public_brief: isPublicBrief,
          private_image_paths: uploadedPrivatePaths,
          customer_consent: true,
          consent_recorded_at: new Date().toISOString(),
          status: 'Site Visit Requested',
        });

        if (insErr) {
          setDbSaveError(insErr.message);
        } else {
          setSavedToSupabase(true);
        }
      } finally {
        setSubmitting(false);
      }
    }

    const payload: AppointmentRequestData = {
      referenceNumber: refNumber,
      customerName: customerName.trim(),
      preferredContact,
      email: email.trim(),
      phone: phone.trim(),
      whatsappNumber: whatsappNumber.trim(),
      preferredLanguage: lang,
      country: country.trim(),
      city: city.trim(),
      state: stateName,
      pincode: pincode.trim(),
      mapsLink: mapsLink.trim(),
      propertyType: propObj ? propObj[lang] : '',
      plotArea: plotArea.trim(),
      floors: floors.trim(),
      services,
      customServiceNote: customServiceNote.trim(),
      budgetRange: budgetObj[lang],
      preferredDate,
      preferredTimeSlot,
      expectedStartDate,
      urgency: urgObj ? urgObj[lang] : '',
      flexibleSchedule,
      areaSqFt: String(Math.round(parsedArea)),
      locationText: locationText.trim(),
      description: description.trim(),
      materialPreferences: materialPreferences.trim(),
      specialNotes: specialNotes.trim(),
      selectedProfessionalIds: selectedUuidPros,
      selectedProfessionalNames: selectedPros.map((p) => p.name[lang]),
      localImageCount: localFiles.length,
      uploadedAttachments: uploadedAttachments.length > 0 ? uploadedAttachments : undefined,
      consentGiven: true,
      createdAt: new Date().toISOString(),
    };

    setSubmittedRequest(payload);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyDetails = async () => {
    if (!submittedRequest) return;
    try {
      await navigator.clipboard.writeText(buildAppointmentCopyText(submittedRequest, lang));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  const minDateIso = new Date().toISOString().split('T')[0];
  const ownerWhatsapp = siteSettings?.whatsapp_digits || SITE_CONTACT.whatsappDigits;
  const ownerEmail = siteSettings?.owner_email || SITE_CONTACT.ownerEmail;

  if (submittedRequest) {
    const waHref = buildAppointmentWhatsAppUrl(submittedRequest, lang, ownerWhatsapp);
    const mailHref = buildAppointmentMailtoUrl(submittedRequest, lang, ownerEmail);

    return (
      <div className="mx-auto max-w-4xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#0B3D2E] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E0D8] pb-4 text-xs">
            <div>
              <span className="text-[#707873]">
                {t.appointmentPage.confirmation.statusLabel}:
              </span>{' '}
              <strong className="font-semibold text-[#0B3D2E]">
                {lang === 'hi'
                  ? 'साइट विज़िट अनुरोधित — पुष्टि प्रतीक्षित'
                  : 'Site Visit Requested — Confirmation Pending'}
              </strong>
            </div>
            <div className="font-mono-num text-[#202522]">
              {t.appointmentPage.confirmation.refLabel}:{' '}
              <strong>{submittedRequest.referenceNumber}</strong>
            </div>
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold text-[#202522] sm:text-3xl">
            {lang === 'hi' ? 'आपकी प्रोजेक्ट पूछताछ तैयार है' : 'Your Project Enquiry Is Ready'}
          </h1>

          {savedToSupabase ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#0B3D2E]/30 bg-[#0B3D2E]/5 p-4 text-xs font-medium text-[#202522]">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#0B3D2E]" />
              <span>
                {lang === 'hi'
                  ? 'आपका अनुरोध सुरक्षित रूप से डेटाबेस में सेव हो गया है। साइट विज़िट केवल टीम द्वारा समीक्षा व पुष्टि के बाद ही कन्फ़र्म होगी।'
                  : 'Saved securely in Supabase. Your site visit is NOT auto-confirmed — it becomes confirmed only after administrator review.'}
              </span>
            </div>
          ) : (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                {dbSaveError
                  ? dbSaveError
                  : lang === 'hi'
                    ? 'डेटाबेस सेव उपलब्ध नहीं है। कृपया नीचे दिए WhatsApp या ईमेल बटन से संदेश स्वयं भेजें या विवरण कॉपी करें।'
                    : 'Not saved to database (Supabase unconfigured). Please tap WhatsApp or Email below to send your enquiry manually.'}
              </span>
            </div>
          )}

          <div className="mt-4 rounded-xl border border-[#C99A35]/40 bg-[#F8F7F2] p-4 text-xs leading-relaxed text-[#202522]">
            {lang === 'hi'
              ? 'महत्वपूर्ण: "WhatsApp में भेजें" दबाने पर तैयार संदेश के साथ WhatsApp खुलेगा। कोई स्वचालित मैसेज नहीं जाता — कृपया जांचकर स्वयं Send दबाएँ।'
              : 'Important: Tapping "Continue in WhatsApp" opens a pre-filled draft message. Nothing is sent automatically — please review and tap Send yourself.'}
          </div>

          {submittedRequest.localImageCount > 0 && !submittedRequest.uploadedAttachments?.length && (
            <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              {lang === 'hi'
                ? `आपने ${submittedRequest.localImageCount} फ़ाइल चुनी हैं। कृपया WhatsApp या ईमेल खुलने पर उन्हें अपने डिवाइस से मैन्युअल अटैच करें।`
                : `You selected ${submittedRequest.localImageCount} file(s). Please attach them manually inside WhatsApp or Email when sending.`}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0B3D2E] px-5 py-2.5 text-sm font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
            >
              <MessageCircle className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
              {lang === 'hi' ? 'WhatsApp में जारी रखें' : 'Continue in WhatsApp'}
            </a>

            <a
              href={mailHref}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-5 py-2.5 text-sm font-semibold text-[#202522] hover:bg-[#EDEAE2]"
            >
              <Mail className="h-4 w-4 text-[#0B3D2E]" aria-hidden="true" />
              {t.appointmentPage.confirmation.emailBtn}
            </a>

            <button
              type="button"
              onClick={() => void handleCopyDetails()}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-4 py-2.5 text-sm font-medium text-[#202522] hover:bg-[#EDEAE2]"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#0B3D2E]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              {copied
                ? t.appointmentPage.confirmation.copiedBtn
                : t.appointmentPage.confirmation.copyBtn}
            </button>
          </div>

          <dl className="mt-6 space-y-2.5 border-t border-[#E4E0D8] pt-5 text-xs">
            <div className="grid gap-1 sm:grid-cols-3">
              <dt className="text-[#707873]">{t.appointmentPage.confirmation.summaryLabels.name}</dt>
              <dd className="font-medium text-[#202522] sm:col-span-2">
                {submittedRequest.customerName} ({submittedRequest.email}
                {submittedRequest.whatsappNumber ? `, ${submittedRequest.whatsappNumber}` : ''})
              </dd>
            </div>
            <div className="grid gap-1 sm:grid-cols-3">
              <dt className="text-[#707873]">{t.appointmentPage.confirmation.summaryLabels.location}</dt>
              <dd className="font-medium text-[#202522] sm:col-span-2">
                {[submittedRequest.locationText, submittedRequest.city, submittedRequest.state, submittedRequest.pincode]
                  .filter(Boolean)
                  .join(', ')}
              </dd>
            </div>
            <div className="grid gap-1 sm:grid-cols-3">
              <dt className="text-[#707873]">{t.appointmentPage.confirmation.summaryLabels.budget}</dt>
              <dd className="font-medium text-[#202522] sm:col-span-2">{submittedRequest.budgetRange}</dd>
            </div>
            <div className="grid gap-1 sm:grid-cols-3">
              <dt className="text-[#707873]">{t.appointmentPage.confirmation.summaryLabels.appointment}</dt>
              <dd className="font-medium text-[#202522] sm:col-span-2">
                {submittedRequest.preferredDate} · {formatTimeSlotLabel(submittedRequest.preferredTimeSlot, lang)}
              </dd>
            </div>
            <div className="grid gap-1 sm:grid-cols-3">
              <dt className="text-[#707873]">{t.appointmentPage.confirmation.summaryLabels.services}</dt>
              <dd className="font-medium text-[#202522] sm:col-span-2">
                {formatServicesList(submittedRequest.services, submittedRequest.customServiceNote, lang)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-[#E4E0D8] pt-4">
            <button
              type="button"
              onClick={() => {
                setSubmittedRequest(null);
                setStep(1);
              }}
              className="text-xs font-semibold text-[#0B3D2E] underline underline-offset-4"
            >
              {t.appointmentPage.confirmation.newRequestBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stepsMeta = [
    { num: 1 as const, labelHi: 'संपर्क व स्थान', labelEn: 'Client & Location' },
    { num: 2 as const, labelHi: 'आवश्यकता व बजट', labelEn: 'Scope & Budget' },
    { num: 3 as const, labelHi: 'साइट विज़िट व फ़ाइलें', labelEn: 'Visit & Files' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E0D8] pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
          {lang === 'hi' ? 'M N CONSTRUCTION AND PAINT WORKS WhatsApp पूछताछ प्रणाली' : 'M N CONSTRUCTION AND PAINT WORKS Project Enquiry System'}
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#202522]">
          {lang === 'hi' ? 'प्रोजेक्ट पूछताछ और साइट विज़िट अनुरोध' : 'Project Enquiry & Site Visit Request'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#707873]">
          {lang === 'hi'
            ? 'विवरण भरें, वैकल्पिक रूप से फ़ोटो/ड्रॉइंग जोड़ें और तैयार संदेश को सीधे WhatsApp (+91 98217 42695) या ईमेल से भेजें।'
            : 'Share your project scope, optionally attach site photos or plans, and send a formatted WhatsApp enquiry (+91 98217 42695) or email manually.'}
        </p>
      </div>

      <SupabaseSetupNotice compact className="mt-5" />

      {selectedPros.length > 0 && (
        <div className="mt-5 rounded-xl border border-[#0B3D2E]/30 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#202522]">
              {t.appointmentPage.selectedProsTitle}
            </p>
            <button
              type="button"
              onClick={clearSelectedPros}
              className="text-xs text-[#707873] underline hover:text-[#202522]"
            >
              {t.professionalsPage.clearSelectedBtn}
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {selectedPros.map((pro) => (
              <span
                key={pro.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#202522]"
              >
                <span>{pro.name[lang]}</span>
                <button
                  type="button"
                  onClick={() => toggleSelectPro(pro.id)}
                  aria-label={`${t.appointmentPage.removeProAria}: ${pro.name[lang]}`}
                  className="text-[#707873] hover:text-red-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Multi-Step Progress Header */}
      <div className="mt-6 grid grid-cols-3 gap-2">
        {stepsMeta.map((s) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) {
                  setFormError(null);
                  setStep(s.num);
                }
              }}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                active
                  ? 'border-[#0B3D2E] bg-[#0B3D2E] text-[#F8F7F2]'
                  : done
                    ? 'border-[#0B3D2E]/40 bg-[#0B3D2E]/10 text-[#0B3D2E]'
                    : 'border-[#E4E0D8] bg-white text-[#707873]'
              }`}
            >
              <span className="font-mono-num text-[11px] font-bold">
                0{s.num} {done ? '✓' : ''}
              </span>
              <p className="mt-0.5 text-xs font-semibold truncate">
                {lang === 'hi' ? s.labelHi : s.labelEn}
              </p>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 space-y-6 rounded-2xl border border-[#E4E0D8] bg-white p-6 sm:p-8"
      >
        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
          >
            {formError}
          </div>
        )}

        {/* STEP 1: Client Info + Project Location */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B3D2E]">
                {lang === 'hi' ? 'A. ग्राहक जानकारी' : 'A. Client Information'}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="appt-name" className="block text-xs font-medium text-[#202522]">
                    {t.appointmentPage.fields.name}
                  </label>
                  <input
                    id="appt-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.appointmentPage.fields.namePlaceholder}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <span className="block text-xs font-medium text-[#202522]">
                    {t.appointmentPage.fields.preferredContact}
                  </span>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {(['whatsapp', 'email', 'phone'] as PreferredContactMethod[]).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPreferredContact(method)}
                        className={`min-h-[44px] rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                          preferredContact === method
                            ? 'border-[#0B3D2E] bg-[#0B3D2E] text-[#F8F7F2]'
                            : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#202522] hover:bg-[#EDEAE2]'
                        }`}
                      >
                        {t.appointmentPage.fields.contactOptions[method]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="appt-phone" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                  </label>
                  <input
                    id="appt-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="appt-wa" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'WhatsApp नंबर (वैकल्पिक)' : 'WhatsApp Number (Optional)'}
                  </label>
                  <input
                    id="appt-wa"
                    type="tel"
                    inputMode="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="appt-email" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'ईमेल (वैकल्पिक)' : 'Email (Optional)'}
                  </label>
                  <input
                    id="appt-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
              </div>
              <p className="mt-2 text-[11px] text-[#707873]">
                {lang === 'hi'
                  ? 'गोपनीयता: आपका फ़ोन नंबर वेबसाइट पर कभी सार्वजनिक रूप से नहीं दिखाया जाता।'
                  : 'Privacy: Your phone number is kept private and is never published on the website.'}
              </p>
            </div>

            <div className="border-t border-[#E4E0D8] pt-6">
              <h2 className="font-display text-base font-bold text-[#0B3D2E]">
                {lang === 'hi' ? 'B. प्रोजेक्ट स्थान (Project Location)' : 'B. Project Location'}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="appt-country" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'देश' : 'Country'}
                  </label>
                  <input
                    id="appt-country"
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="appt-state" className="block text-xs font-medium text-[#202522]">
                    {t.appointmentPage.fields.state}
                  </label>
                  <select
                    id="appt-state"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  >
                    {INDIAN_STATES_LIST.map((st) => (
                      <option key={st.en} value={st[lang]}>
                        {st[lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="appt-city" className="block text-xs font-medium text-[#202522]">
                    {t.appointmentPage.fields.city}
                  </label>
                  <input
                    id="appt-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t.appointmentPage.fields.cityPlaceholder}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="appt-location" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'साइट पता / इलाका' : 'Site Address / Locality'}
                  </label>
                  <input
                    id="appt-location"
                    type="text"
                    value={locationText}
                    onChange={(e) => setLocationText(e.target.value)}
                    placeholder={t.appointmentPage.fields.locationPlaceholder}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="appt-pin" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'पिन कोड' : 'PIN Code'}
                  </label>
                  <input
                    id="appt-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder="110001"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 font-mono-num text-sm text-[#202522]"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <input
                  type="url"
                  value={mapsLink}
                  onChange={(e) => setMapsLink(e.target.value)}
                  placeholder={
                    lang === 'hi'
                      ? 'वैकल्पिक Google Maps लिंक या कोऑर्डिनेट्स पेस्ट करें'
                      : 'Optional Google Maps pin link or coordinates'
                  }
                  className="h-11 min-w-[200px] flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                />
                {(locationText.trim() || city.trim()) && (
                  <a
                    href={buildGoogleMapsSearchLink(locationText, city, stateName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3.5 py-2 text-xs font-medium text-[#202522] hover:bg-[#EDEAE2]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#0B3D2E]" />
                    <span>{lang === 'hi' ? 'Maps खोलें' : 'Find on Maps'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Project Requirements & Configurable Budget */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B3D2E]">
                {lang === 'hi' ? 'C. प्रोजेक्ट आवश्यकताएँ' : 'C. Project Requirements'}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="appt-prop" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'प्रॉपर्टी का प्रकार' : 'Property Type'}
                  </label>
                  <select
                    id="appt-prop"
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  >
                    {PROPERTY_TYPES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p[lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="appt-budget" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'D. अनुमानित बजट दायरा *' : 'D. Approximate Budget Range *'}
                  </label>
                  <select
                    id="appt-budget"
                    value={budgetId}
                    onChange={(e) => setBudgetId(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  >
                    {PROJECT_BUDGET_OPTIONS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="appt-area" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'बिल्ट-अप / कार्य क्षेत्रफल (sq ft) *' : 'Built-Up / Work Area (sq ft) *'}
                  </label>
                  <input
                    id="appt-area"
                    type="number"
                    min="50"
                    value={areaSqFt}
                    onChange={(e) => setAreaSqFt(e.target.value)}
                    placeholder="2400"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 font-mono-num text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="appt-plot" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'प्लॉट साइज़ (वैकल्पिक)' : 'Plot Area (Optional)'}
                  </label>
                  <input
                    id="appt-plot"
                    type="text"
                    value={plotArea}
                    onChange={(e) => setPlotArea(e.target.value)}
                    placeholder="30x50 ft / 1500 sq ft"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="appt-floors" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'मंजिलें (वैकल्पिक)' : 'Floors (Optional)'}
                  </label>
                  <input
                    id="appt-floors"
                    type="text"
                    value={floors}
                    onChange={(e) => setFloors(e.target.value)}
                    placeholder={lang === 'hi' ? 'जैसे: G + 2' : 'e.g., G + 2'}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
              </div>

              <div className="mt-5">
                <span className="block text-xs font-medium text-[#202522]">
                  {lang === 'hi'
                    ? 'आवश्यक सेवाएँ चुनें (एक या अधिक) *'
                    : 'Select Required Services (one or more) *'}
                </span>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {VERIFIED_PUBLIC_SERVICES.map((srv) => {
                    const checked = services.includes(srv.id);
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => toggleService(srv.id)}
                        className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                          checked
                            ? 'border-[#0B3D2E] bg-[#0B3D2E]/10 font-semibold text-[#0B3D2E]'
                            : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#202522] hover:bg-[#EDEAE2]'
                        }`}
                      >
                        <span className="leading-snug">{srv[lang]}</span>
                        {checked && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[#707873]">
                  {NON_OFFERED_TECHNICAL_NOTICE[lang]}
                </p>
                {services.includes('other') && (
                  <input
                    type="text"
                    value={customServiceNote}
                    onChange={(e) => setCustomServiceNote(e.target.value)}
                    placeholder={t.appointmentPage.fields.customServicePlaceholder}
                    className="mt-3 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                )}
              </div>

              <div className="mt-4">
                <label htmlFor="appt-description" className="block text-xs font-medium text-[#202522]">
                  {t.appointmentPage.fields.description}
                </label>
                <textarea
                  id="appt-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.appointmentPage.fields.descriptionPlaceholder}
                  className="mt-1.5 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm text-[#202522]"
                />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="appt-mat" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'सामग्री / डिज़ाइन पसंद (वैकल्पिक)' : 'Material / Design Preferences'}
                  </label>
                  <input
                    id="appt-mat"
                    type="text"
                    value={materialPreferences}
                    onChange={(e) => setMaterialPreferences(e.target.value)}
                    placeholder={lang === 'hi' ? 'जैसे: टीक विनियर, PU मैट, इटैलियन मार्बल' : 'e.g., Teak veneer, matte PU, Kota stone'}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="appt-notes" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'अतिरिक्त नोट्स (वैकल्पिक)' : 'Special Notes (Optional)'}
                  </label>
                  <input
                    id="appt-notes"
                    type="text"
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder={lang === 'hi' ? 'सोसायटी नियम, काम का समय आदि' : 'Access rules, timing constraints'}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Schedule, Site Visit, Drag-and-Drop Uploads & Consent */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B3D2E]">
                <CalendarClock className="h-4 w-4 text-[#C99A35]" />
                {lang === 'hi' ? 'E. समय-सारणी व साइट विज़िट अनुरोध' : 'E. Project Schedule & Site Visit Request'}
              </h2>
              <p className="mt-1 text-xs text-[#707873]">
                {lang === 'hi'
                  ? 'साइट विज़िट स्वतः पक्की नहीं होती — हमारी टीम समीक्षा के बाद पुष्टि या वैकल्पिक समय सुझाएगी।'
                  : 'Site visits are NOT auto-confirmed. Our team will review availability and confirm or propose another slot.'}
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="appt-date" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'पसंदीदा साइट विज़िट तारीख *' : 'Preferred Site Visit Date *'}
                  </label>
                  <input
                    id="appt-date"
                    type="date"
                    min={minDateIso}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 font-mono-num text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="appt-time" className="block text-xs font-medium text-[#202522]">
                    {t.appointmentPage.fields.preferredTime}
                  </label>
                  <select
                    id="appt-time"
                    value={preferredTimeSlot}
                    onChange={(e) => setPreferredTimeSlot(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot.id} value={slot.id}>
                        {slot[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="appt-start" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'काम शुरू करने की संभावित तारीख' : 'Expected Start Date'}
                  </label>
                  <input
                    id="appt-start"
                    type="date"
                    min={minDateIso}
                    value={expectedStartDate}
                    onChange={(e) => setExpectedStartDate(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 font-mono-num text-sm text-[#202522]"
                  />
                </div>
                <div>
                  <label htmlFor="appt-urgency" className="block text-xs font-medium text-[#202522]">
                    {lang === 'hi' ? 'प्रोजेक्ट प्राथमिकता' : 'Urgency'}
                  </label>
                  <select
                    id="appt-urgency"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm text-[#202522]"
                  >
                    {URGENCY_OPTIONS.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="mt-3 flex items-center gap-2 text-xs text-[#202522] cursor-pointer">
                <input
                  type="checkbox"
                  checked={flexibleSchedule}
                  onChange={(e) => setFlexibleSchedule(e.target.checked)}
                  className="h-4 w-4 accent-[#0B3D2E]"
                />
                <span>
                  {lang === 'hi'
                    ? 'मेरी साइट विज़िट की तारीख लचीली है'
                    : 'My site visit schedule is flexible'}
                </span>
              </label>
            </div>

            {/* Section F: Drag-and-Drop Multi-File Upload */}
            <div className="border-t border-[#E4E0D8] pt-6">
              <h2 className="font-display text-base font-bold text-[#0B3D2E]">
                {lang === 'hi'
                  ? 'F. साइट फ़ोटो, फ़्लोर प्लान और PDF दस्तावेज़'
                  : 'F. Site Photos, Floor Plans & PDF Documents'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#707873]">
                {authUser && supabaseConfigured
                  ? lang === 'hi'
                    ? 'साइन-इन उपयोगकर्ता की फ़ाइलें निजी Supabase स्टोरेज में सुरक्षित अपलोड होती हैं और सीमित अवधि के सुरक्षित लिंक से साझा की जाती हैं।'
                    : 'Signed-in uploads are stored inside private Supabase Storage and referenced using time-limited signed links.'
                  : lang === 'hi'
                    ? 'ब्राउज़र में फ़ोटो/PDF चुनें और प्रीव्यू देखें। WhatsApp या ईमेल खुलने पर इन्हें चैट में मैन्युअल संलग्न (attach) करें।'
                    : 'Select photos or PDFs to preview locally. Attach them manually inside WhatsApp or Email when sending.'}
              </p>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`mt-3 rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                  isDragging
                    ? 'border-[#0B3D2E] bg-[#0B3D2E]/5'
                    : 'border-[#D8D3C8] bg-[#FAF9F6]'
                }`}
              >
                <UploadCloud className="mx-auto h-7 w-7 text-[#0B3D2E]" aria-hidden="true" />
                <p className="mt-2 text-xs font-medium text-[#202522]">
                  {lang === 'hi'
                    ? 'फ़ाइलें यहाँ खींचें और छोड़ें या नीचे से चुनें'
                    : 'Drag & drop site photos, drawings, or PDFs here'}
                </p>
                <p className="mt-0.5 text-[11px] text-[#707873]">
                  JPG, PNG, WebP, PDF · Max {UPLOAD_PREVIEW_LIMITS.maxCount} files · 8 MB each
                </p>
                <label className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]">
                  <ImagePlus className="h-4 w-4 text-[#0B3D2E]" />
                  <span>{lang === 'hi' ? 'फ़ाइलें चुनें' : 'Choose Files'}</span>
                  <input
                    type="file"
                    accept={UPLOAD_PREVIEW_LIMITS.accept}
                    multiple
                    onChange={(e) => {
                      addSelectedFiles(Array.from(e.target.files || []));
                      e.target.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
              </div>

              {photoError && <p className="mt-2 text-xs text-red-700">{photoError}</p>}

              {localFiles.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {localFiles.map((item) => (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-lg border border-[#D8D3C8] bg-white"
                    >
                      {item.isPdf ? (
                        <div className="flex h-24 flex-col items-center justify-center bg-[#F8F7F2] px-2 text-[#0B3D2E]">
                          <FileText className="h-7 w-7" />
                          <span className="mt-1 text-[10px] font-semibold">PDF</span>
                        </div>
                      ) : (
                        <img
                          src={item.previewUrl || ''}
                          alt={item.name}
                          className="h-24 w-full object-cover"
                        />
                      )}
                      <div className="flex items-center justify-between gap-2 px-2 py-1.5 text-[11px]">
                        <span className="truncate text-[#707873]">{item.name}</span>
                        <button
                          type="button"
                          onClick={() => removeLocalFile(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#707873] hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {supabaseConfigured && (
              <div className="space-y-3 rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-4 text-xs">
                <label className="flex items-start gap-2.5 cursor-pointer text-[#202522]">
                  <input
                    type="checkbox"
                    checked={shareContactWithAssigned}
                    onChange={(e) => setShareContactWithAssigned(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#0B3D2E]"
                  />
                  <span>{ta.dashboard.shareContactToggle}</span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer text-[#202522]">
                  <input
                    type="checkbox"
                    checked={isPublicBrief}
                    onChange={(e) => setIsPublicBrief(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#0B3D2E]"
                  />
                  <div>
                    <span className="font-medium">{ta.dashboard.publicBriefToggle}</span>
                    <p className="mt-0.5 text-[#707873]">{ta.dashboard.publicBriefExplain}</p>
                  </div>
                </label>
              </div>
            )}

            <label className="flex items-start gap-3 cursor-pointer rounded-xl border border-[#D8D3C8] bg-[#F8F7F2] p-4 text-xs leading-relaxed text-[#202522]">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#0B3D2E]"
              />
              <span>
                {lang === 'hi'
                  ? 'मैं सहमति देता/देती हूँ कि मेरा नाम, फ़ोन नंबर और काम का विवरण मेरी पूछताछ के जवाब व कोटेशन के लिए निजी रूप से सुरक्षित रखा जाए और WhatsApp (+91 98217 42695) या ईमेल ड्राफ्ट में तैयार किया जाए। (फ़ोन नंबर कभी सार्वजनिक नहीं होंगे) *'
                  : 'I consent to storing my name, phone number, and project details privately so the owner can respond with a quotation, and to preparing a WhatsApp (+91 98217 42695) or email draft to send manually. (Phone numbers are never made public.) *'}
              </span>
            </label>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E0D8] pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : 1));
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2 text-sm font-medium text-[#202522] hover:bg-[#EDEAE2]"
            >
              <ArrowLeft className="h-4 w-4" />
              {lang === 'hi' ? 'पिछला चरण' : 'Back'}
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={goNextStep}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0B3D2E] px-5 py-2.5 text-sm font-semibold text-[#F8F7F2] hover:bg-[#072B20]"
            >
              {lang === 'hi' ? 'आगे बढ़ें' : 'Continue'}
              <ArrowRight className="h-4 w-4 text-[#C99A35]" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0B3D2E] px-6 py-3 text-sm font-semibold text-[#F8F7F2] transition-colors hover:bg-[#072B20] disabled:opacity-50"
            >
              <MessageCircle className="h-4 w-4 text-[#C99A35]" />
              {submitting
                ? lang === 'hi'
                  ? 'तैयार हो रहा है...'
                  : 'Preparing...'
                : lang === 'hi'
                  ? 'पूछताछ व WhatsApp संदेश तैयार करें'
                  : 'Prepare Enquiry & WhatsApp Message'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
