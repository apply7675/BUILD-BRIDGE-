import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  UserPlus,
  Volume2,
  X,
} from 'lucide-react';
import {
  BUSINESS_NAME,
  SITE_CONTACT,
  UPLOAD_PREVIEW_LIMITS,
  VERIFIED_PUBLIC_SERVICES,
} from '../../config/siteConfig';
import { buildSafeCsv, downloadCsvFile } from '../../utils/csvExport';
import { generateReferenceId } from '../../lib/contactLinks';
import { logAdminAuditEvent, supabase } from '../../lib/supabaseClient';
import type { AppointmentStatus, DbAppointmentRecord, ServiceId } from '../../types';
import { CallActionLink } from '../CallActionLink';
import { CertificateTemplateCard } from './CertificateTemplateCard';

interface OwnerModeDashboardProps {
  appointments: DbAppointmentRecord[];
  adminEmail: string;
  lang: 'hi' | 'en';
  signedUrls: Record<string, string>;
  onGetSignedUrl: (bucket: 'private-enquiries' | 'private-credentials', path: string) => Promise<void>;
  onReload: () => Promise<void>;
  onOpenQuotationMaker: () => void;
  onFeedback: (message: string) => void;
}

type OwnerFilter = 'new' | 'followup' | 'quoted' | 'completed' | 'all';

type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type WindowWithSpeech = Window & {
  SpeechRecognition?: new () => BrowserSpeechRecognition;
  webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
};

const FOLLOW_UP_OPTIONS: Array<{
  id: NonNullable<DbAppointmentRecord['follow_up_status']>;
  hi: string;
  en: string;
}> = [
  { id: 'pending', hi: 'बात बाकी है', en: 'Follow-up pending' },
  { id: 'called', hi: 'फ़ोन पर बात हुई', en: 'Called' },
  { id: 'whatsapp_sent', hi: 'WhatsApp भेजा', en: 'WhatsApp sent' },
  { id: 'site_visit_pending', hi: 'साइट देखना बाकी', en: 'Site visit pending' },
  { id: 'done', hi: 'फ़ॉलो-अप पूरा', en: 'Done' },
];

const QUOTATION_OPTIONS: Array<{
  id: NonNullable<DbAppointmentRecord['quotation_status']>;
  hi: string;
  en: string;
}> = [
  { id: 'not_started', hi: 'अभी नहीं बना', en: 'Not started' },
  { id: 'draft', hi: 'बन रहा है', en: 'Draft' },
  { id: 'sent', hi: 'कोटेशन भेजा गया', en: 'Sent' },
  { id: 'approved', hi: 'काम पक्का हुआ', en: 'Approved' },
  { id: 'declined', hi: 'रद्द / मना', en: 'Declined' },
];

function getServiceLabel(id: string, lang: 'hi' | 'en'): string {
  const match = VERIFIED_PUBLIC_SERVICES.find((s) => s.id === id);
  return match ? match[lang] : id;
}

function cleanPhoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  return digits ? `tel:${digits}` : '';
}

function cleanWaDigits(phone: string): string {
  const d = phone.replace(/[^\d]/g, '');
  if (d.length === 10) return `91${d}`;
  return d;
}

function speakHindiHelp(text: string, onUnsupported: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onUnsupported();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'hi-IN';
    utter.rate = 0.94;
    window.speechSynthesis.speak(utter);
  } catch {
    onUnsupported();
  }
}

export const OwnerModeDashboard: React.FC<OwnerModeDashboardProps> = ({
  appointments,
  adminEmail,
  lang,
  signedUrls,
  onGetSignedUrl,
  onReload,
  onOpenQuotationMaker,
  onFeedback,
}) => {
  const [filter, setFilter] = useState<OwnerFilter>('new');
  const [modalMode, setModalMode] = useState<'none' | 'customer' | 'job' | 'photo' | 'call' | 'complete'>('none');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [voiceActiveField, setVoiceActiveField] = useState<string | null>(null);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  // Quick Add form state (minimal typing)
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custCity, setCustCity] = useState('');
  const [custService, setCustService] = useState<ServiceId>('painting');
  const [custNote, setCustNote] = useState('');
  const [custConsent, setCustConsent] = useState(true);
  const [uploadingPhotoId, setUploadingPhotoId] = useState<string | null>(null);

  const activeAppointments = useMemo(
    () => appointments.filter((a) => !a.is_archived),
    [appointments],
  );

  const filteredList = useMemo(() => {
    if (filter === 'all') return activeAppointments;
    if (filter === 'new') {
      return activeAppointments.filter((a) =>
        ['New', 'Contact Pending', 'Site Visit Requested'].includes(a.status),
      );
    }
    if (filter === 'followup') {
      return activeAppointments.filter((a) =>
        ['Contacted', 'Under Review', 'Appointment Proposed', 'Site Visit Confirmed', 'Site Visit Scheduled', 'Site Visit Completed', 'Negotiation', 'Negotiation / Revision', 'Confirmed', 'Project Won', 'Approved / Won'].includes(a.status),
      );
    }
    if (filter === 'quoted') {
      return activeAppointments.filter(
        (a) =>
          ['Quotation Preparation', 'Quotation In Progress', 'Quotation Sent', 'Quotation Shared'].includes(a.status) ||
          a.quotation_status === 'sent' ||
          a.quotation_status === 'draft',
      );
    }
    return activeAppointments.filter((a) => a.status === 'Completed');
  }, [activeAppointments, filter]);

  const counts = useMemo(
    () => ({
      new: activeAppointments.filter((a) =>
        ['New', 'Contact Pending', 'Site Visit Requested'].includes(a.status),
      ).length,
      followup: activeAppointments.filter((a) =>
        ['Contacted', 'Under Review', 'Appointment Proposed', 'Site Visit Confirmed', 'Site Visit Scheduled', 'Site Visit Completed', 'Negotiation', 'Negotiation / Revision', 'Confirmed', 'Project Won', 'Approved / Won'].includes(a.status),
      ).length,
      quoted: activeAppointments.filter(
        (a) =>
          ['Quotation Preparation', 'Quotation In Progress', 'Quotation Sent', 'Quotation Shared'].includes(a.status) ||
          a.quotation_status === 'sent' ||
          a.quotation_status === 'draft',
      ).length,
      completed: activeAppointments.filter((a) => a.status === 'Completed').length,
      all: activeAppointments.length,
    }),
    [activeAppointments],
  );

  const stopVoice = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    recognitionRef.current = null;
    setVoiceActiveField(null);
  }, []);

  const startVoice = useCallback(
    (field: 'name' | 'phone' | 'city' | 'note') => {
      if (voiceActiveField === field) {
        stopVoice();
        return;
      }
      const w = window as WindowWithSpeech;
      const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (!Rec) {
        setVoiceNote(
          lang === 'hi'
            ? 'इस ब्राउज़र में आवाज़ से लिखने की सुविधा उपलब्ध नहीं है। कृपया सामान्य टाइपिंग या कीबोर्ड माइक उपयोग करें।'
            : 'Voice dictation is not supported in this browser. Please type or use your keyboard microphone.',
        );
        return;
      }
      stopVoice();
      setVoiceNote(null);
      try {
        const rec = new Rec();
        rec.lang = 'hi-IN';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        rec.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript?.trim() || '';
          if (!transcript) return;
          if (field === 'name') setCustName((v) => (v ? `${v} ${transcript}` : transcript));
          if (field === 'phone') setCustPhone(transcript.replace(/[^\d+]/g, ''));
          if (field === 'city') setCustCity(transcript);
          if (field === 'note') setCustNote((v) => (v ? `${v} ${transcript}` : transcript));
        };
        rec.onerror = () => {
          setVoiceNote(
            lang === 'hi'
              ? 'आवाज़ साफ़ नहीं सुनी गई। कृपया फिर से बोलें या टाइप करें।'
              : 'Could not capture audio clearly. Please try again or type.',
          );
          setVoiceActiveField(null);
        };
        rec.onend = () => {
          setVoiceActiveField(null);
        };
        recognitionRef.current = rec;
        setVoiceActiveField(field);
        rec.start();
      } catch {
        setVoiceActiveField(null);
        setVoiceNote(
          lang === 'hi'
            ? 'माइक अनुमति नहीं मिली। कृपया कीबोर्ड से लिखें।'
            : 'Microphone permission unavailable. Please type instead.',
        );
      }
    },
    [lang, stopVoice, voiceActiveField],
  );

  const resetForm = () => {
    setCustName('');
    setCustPhone('');
    setCustCity('');
    setCustService('painting');
    setCustNote('');
    setCustConsent(true);
    setVoiceNote(null);
    stopVoice();
  };

  const handleSaveQuickRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (custName.trim().length < 2) {
      onFeedback('कृपया ग्राहक का नाम लिखें। / Please enter customer name.');
      return;
    }
    if (custPhone.replace(/[^\d]/g, '').length < 10) {
      onFeedback('कृपया सही 10 अंकों का फ़ोन नंबर लिखें। / Enter a valid 10-digit phone.');
      return;
    }
    if (!custConsent) {
      onFeedback('कृपया ग्राहक की सहमति चेकबॉक्स चुनें।');
      return;
    }

    setSaving(true);
    try {
      const kind: 'enquiry' | 'job' = modalMode === 'job' ? 'job' : 'enquiry';
      const refNum = generateReferenceId(kind === 'job' ? 'JOB' : 'MN');
      const { error } = await supabase.from('appointments').insert({
        reference_number: refNum,
        customer_id: null,
        customer_name: custName.trim(),
        preferred_contact: 'phone',
        customer_email: '',
        customer_phone: custPhone.trim(),
        city: custCity.trim() || 'Local',
        state: 'India',
        location_text: '',
        services: [custService],
        custom_service_note: '',
        budget_range: 'चर्चा के बाद तय',
        preferred_date: new Date().toISOString().split('T')[0],
        preferred_time_slot: 'flexible',
        area_sqft: 0,
        description: custNote.trim() || `${getServiceLabel(custService, 'hi')} — मालिक द्वारा जोड़ा गया।`,
        assigned_professional_ids: [],
        share_contact_with_assigned: false,
        is_public_brief: false,
        private_image_paths: [],
        owner_work_photos: [],
        status: kind === 'job' ? 'Confirmed' : 'New',
        follow_up_status: kind === 'job' ? 'called' : 'pending',
        quotation_status: 'not_started',
        record_kind: kind,
        customer_consent: true,
        consent_recorded_at: new Date().toISOString(),
      });

      if (error) {
        onFeedback(`सेव नहीं हो पाया: ${error.message}`);
        return;
      }

      await logAdminAuditEvent({
        adminEmail,
        action: kind === 'job' ? 'owner_add_job' : 'owner_add_customer',
        targetType: 'appointments',
        targetId: refNum,
        details: `Added ${kind}: ${custName.trim()} (${custService})`,
      });
      await onReload();
      onFeedback(
        kind === 'job'
          ? 'नया काम सुरक्षित रूप से जोड़ दिया गया।'
          : 'नया ग्राहक सुरक्षित रूप से जोड़ दिया गया।',
      );
      resetForm();
      setModalMode('none');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateFields = async (
    record: DbAppointmentRecord,
    patch: Partial<{
      status: AppointmentStatus;
      follow_up_status: NonNullable<DbAppointmentRecord['follow_up_status']>;
      quotation_status: NonNullable<DbAppointmentRecord['quotation_status']>;
    }>,
    toast: string,
  ) => {
    if (!supabase) return;
    const { error } = await supabase.from('appointments').update(patch).eq('id', record.id);
    if (error) {
      onFeedback(`अपडेट नहीं हो पाया: ${error.message}`);
      return;
    }
    await logAdminAuditEvent({
      adminEmail,
      action: 'owner_quick_update',
      targetType: 'appointments',
      targetId: record.reference_number,
      details: JSON.stringify(patch),
    });
    await onReload();
    onFeedback(toast);
  };

  const handleUploadWorkPhoto = async (
    record: DbAppointmentRecord,
    file: File | undefined,
  ) => {
    if (!supabase || !file) return;
    const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!allowed.has(file.type) || file.size > UPLOAD_PREVIEW_LIMITS.maxBytesEach) {
      onFeedback('कृपया JPG, PNG या WebP फ़ोटो (8 MB से कम) चुनें।');
      return;
    }
    setUploadingPhotoId(record.id);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `owner-work/${record.id}/${Date.now()}-${safeName}`;
      const { error: upErr } = await supabase.storage
        .from('private-enquiries')
        .upload(path, file, { upsert: false });
      if (upErr) {
        onFeedback(`फ़ोटो अपलोड नहीं हुई: ${upErr.message}`);
        return;
      }
      const nextPaths = [...(record.private_image_paths || []), path];
      const nextOwnerPhotos = [...(record.owner_work_photos || []), path];
      const { error: dbErr } = await supabase
        .from('appointments')
        .update({
          private_image_paths: nextPaths,
          owner_work_photos: nextOwnerPhotos,
        })
        .eq('id', record.id);
      if (dbErr) {
        onFeedback(`फ़ोटो लिंक सेव नहीं हुआ: ${dbErr.message}`);
        return;
      }
      await onGetSignedUrl('private-enquiries', path);
      await logAdminAuditEvent({
        adminEmail,
        action: 'owner_upload_photo',
        targetType: 'appointments',
        targetId: record.reference_number,
        details: `Uploaded work photo: ${safeName}`,
      });
      await onReload();
      onFeedback('फ़ोटो सुरक्षित रूप से जुड़ गई।');
      if (modalMode === 'photo') setModalMode('none');
    } finally {
      setUploadingPhotoId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Reference',
      'Type',
      'Customer Name',
      'Phone',
      'City',
      'Services',
      'Status',
      'Follow-Up Status',
      'Quotation Status',
      'Consent Recorded',
      'Notes',
      'Created At',
    ];
    const rows = activeAppointments.map((a) => [
      a.reference_number,
      a.record_kind === 'job' ? 'Job' : 'Enquiry',
      a.customer_name,
      a.customer_phone,
      a.city,
      (a.services || []).map((id) => getServiceLabel(id, 'en')).join(' | '),
      a.status,
      a.follow_up_status || 'pending',
      a.quotation_status || 'not_started',
      a.customer_consent ? 'Yes' : 'Legacy',
      a.description,
      new Date(a.created_at).toISOString(),
    ]);
    const csv = buildSafeCsv(headers, rows);
    const stamp = new Date().toISOString().split('T')[0];
    downloadCsvFile(`mn-construction-owner-leads-${stamp}.csv`, csv);
    onFeedback('सुरक्षित CSV फ़ाइल डाउनलोड हो गई।');
  };

  const primaryActions = [
    {
      label: 'नया ग्राहक',
      sub: 'Add Customer',
      icon: UserPlus,
      tone: 'bg-[#0B3D2E] text-[#F8F7F2] hover:bg-[#072B20]',
      onClick: () => {
        resetForm();
        setModalMode('customer');
      },
    },
    {
      label: 'नया काम',
      sub: 'New Job',
      icon: Briefcase,
      tone: 'bg-[#0B3D2E] text-[#F8F7F2] hover:bg-[#072B20]',
      onClick: () => {
        resetForm();
        setModalMode('job');
      },
    },
    {
      label: 'फोटो जोड़ें',
      sub: 'Add Work Photo',
      icon: Camera,
      tone: 'bg-[#C99A35] text-[#0B3D2E] hover:bg-[#d6a943]',
      onClick: () => {
        setSelectedRecordId(activeAppointments[0]?.id || null);
        setModalMode('photo');
      },
    },
    {
      label: 'ग्राहक को फोन करें',
      sub: 'Call Customer',
      icon: PhoneCall,
      tone: 'bg-white text-[#0B3D2E] border-2 border-[#0B3D2E] hover:bg-[#ECF4F1]',
      onClick: () => setModalMode('call'),
    },
    {
      label: 'कोटेशन भेजें',
      sub: 'Send Quotation',
      icon: FileText,
      tone: 'bg-white text-[#0B3D2E] border-2 border-[#0B3D2E] hover:bg-[#ECF4F1]',
      onClick: onOpenQuotationMaker,
    },
    {
      label: 'काम पूरा हुआ',
      sub: 'Mark Job Done',
      icon: CheckCircle2,
      tone: 'bg-[#166534] text-white hover:bg-[#14532d]',
      onClick: () => setModalMode('complete'),
    },
  ];

  const photoTargetRecord =
    activeAppointments.find((a) => a.id === selectedRecordId) || activeAppointments[0] || null;
  const openJobsForCompletion = activeAppointments.filter((a) => a.status !== 'Completed');

  return (
    <div className="mt-6 space-y-6">
      {/* Simple Voice Help Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C99A35]/50 bg-[#F8F7F2] p-4">
        <div className="space-y-0.5">
          <h2 className="font-display text-lg font-bold text-[#0B3D2E]">
            आसान मालिक मोड (Simple Owner Mode)
          </h2>
          <p className="text-xs text-[#5F5D57]">
            कम टाइपिंग, बड़े बटन और आवाज़ सहायता। किसी भी काम के लिए नीचे दिए बड़े बटन दबाएँ।
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              speakHindiHelp(
                'मालिक मोड में आपका स्वागत है। नया ग्राहक जोड़ने के लिए नया ग्राहक बटन दबाएँ। काम की फोटो जोड़ने के लिए फोटो जोड़ें दबाएँ। ग्राहक से बात करने के लिए ग्राहक को फोन करें चुनें। काम खत्म होने पर काम पूरा हुआ बटन दबाएँ।',
                () => setVoiceNote('इस फ़ोन/ब्राउज़र में आवाज़ पढ़कर सुनाने की सुविधा उपलब्ध नहीं है।'),
              )
            }
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#0B3D2E] bg-white px-4 py-2 text-sm font-semibold text-[#0B3D2E] hover:bg-[#ECF4F1]"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            <span>बोलकर सुनें</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#D8D3C8] bg-white px-4 py-2 text-sm font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <Download className="h-4 w-4 text-[#0B3D2E]" aria-hidden="true" />
            <span>CSV डाउनलोड करें</span>
          </button>
        </div>
      </div>

      {voiceNote && (
        <div
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950"
        >
          {voiceNote}
        </div>
      )}

      {/* 6 Mandatory Large Hindi Buttons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {primaryActions.map((btn) => {
          const Icon = btn.icon;
          return (
            <button
              key={btn.label}
              type="button"
              onClick={btn.onClick}
              className={`flex min-h-[68px] items-center gap-4 rounded-2xl px-5 py-4 text-left shadow-sm transition-transform active:scale-[0.98] ${btn.tone}`}
            >
              <Icon className="h-7 w-7 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <span className="block font-display text-lg font-bold leading-tight">
                  {btn.label}
                </span>
                <span className="block text-[11px] opacity-80">{btn.sub}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Simple Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'new', label: `नए ग्राहक (${counts.new})` },
            { id: 'followup', label: `बात चल रही है (${counts.followup})` },
            { id: 'quoted', label: `कोटेशन भेजा (${counts.quoted})` },
            { id: 'completed', label: `काम पूरा हुआ (${counts.completed})` },
            { id: 'all', label: `सभी (${counts.all})` },
          ] as Array<{ id: OwnerFilter; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[46px] rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              filter === tab.id
                ? 'bg-[#0B3D2E] text-[#F8F7F2]'
                : 'border border-[#D8D3C8] bg-white text-[#202522] hover:bg-[#EDEAE2]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Enquiry / Job Records List */}
      {filteredList.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E0D8] bg-white p-8 text-center">
          <p className="font-display text-lg font-bold text-[#202522]">
            इस सूची में अभी कोई रिकॉर्ड नहीं है
          </p>
          <p className="mt-1 text-sm text-[#707873]">
            ऊपर दिए <strong>“नया ग्राहक”</strong> या <strong>“नया काम”</strong> बटन से शुरुआत करें। कोई नकली डेटा नहीं दिखाया जाता।
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredList.map((rec) => {
            const phoneHref = cleanPhoneHref(rec.customer_phone || '');
            const waDigits = cleanWaDigits(rec.customer_phone || '');
            const waMsg = `नमस्ते ${rec.customer_name} जी, ${BUSINESS_NAME} से आपके ${(rec.services || [])
              .map((s) => getServiceLabel(s, 'hi'))
              .join(', ')} काम के बारे में संपर्क कर रहे हैं।`;
            const waHref = waDigits
              ? SITE_CONTACT.getWhatsAppCustomHref(waMsg, waDigits)
              : '';
            const allPhotos = Array.from(
              new Set([...(rec.private_image_paths || []), ...(rec.owner_work_photos || [])]),
            );

            return (
              <article
                key={rec.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5 space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="font-mono-num text-[#0B3D2E]">{rec.reference_number}</span>
                        <span className="text-[#8A5A36]">
                          · {rec.record_kind === 'job' ? 'काम (Job)' : 'पूछताछ (Enquiry)'}
                        </span>
                      </div>
                      <h3 className="mt-0.5 font-display text-xl font-bold text-[#202522]">
                        {rec.customer_name}
                      </h3>
                      <p className="text-xs font-medium text-[#5F5D57]">
                        {(rec.services || []).map((s) => getServiceLabel(s, 'hi')).join(', ') || 'सामान्य काम'}
                        {rec.city ? ` · ${rec.city}` : ''}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#0B3D2E]">
                      {rec.status === 'Completed' ? '✓ पूरा हुआ' : rec.status}
                    </span>
                  </div>

                  {rec.customer_phone && (
                    <p className="font-mono-num text-base font-bold text-[#202522]">
                      {rec.customer_phone}
                    </p>
                  )}

                  {rec.description && (
                    <p className="rounded-xl bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#5F5D57]">
                      {rec.description}
                    </p>
                  )}

                  {/* Quick Call & WhatsApp Row */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {phoneHref ? (
                      <CallActionLink
                        phone={rec.customer_phone || ''}
                        label={rec.customer_name || (lang === 'hi' ? 'ग्राहक को कॉल करें' : 'Call Customer')}
                        className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#0B3D2E] px-3 py-2 text-sm font-bold text-[#F8F7F2] hover:bg-[#072B20]"
                      >
                        <Phone className="h-4 w-4 text-[#C99A35]" aria-hidden="true" />
                        <span>फोन करें</span>
                      </CallActionLink>
                    ) : (
                      <span className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-[#E4E0D8] text-xs text-[#707873]">
                        फ़ोन उपलब्ध नहीं
                      </span>
                    )}
                    {waHref ? (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border-2 border-[#0B3D2E] bg-white px-3 py-2 text-sm font-bold text-[#0B3D2E] hover:bg-[#ECF4F1]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    ) : (
                      <span className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-[#E4E0D8] text-xs text-[#707873]">
                        WhatsApp नहीं
                      </span>
                    )}
                  </div>

                  {/* Follow-up & Quotation Status Selectors */}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <label className="block text-xs font-semibold text-[#202522]">
                      बातचीत स्थिति (Follow-Up)
                      <select
                        value={rec.follow_up_status || 'pending'}
                        onChange={(e) =>
                          void handleUpdateFields(
                            rec,
                            {
                              follow_up_status: e.target.value as NonNullable<
                                DbAppointmentRecord['follow_up_status']
                              >,
                            },
                            'फ़ॉलो-अप स्थिति अपडेट हो गई।',
                          )
                        }
                        className="mt-1 h-11 w-full rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs font-semibold"
                      >
                        {FOLLOW_UP_OPTIONS.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.hi}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-xs font-semibold text-[#202522]">
                      कोटेशन स्थिति (Quotation)
                      <select
                        value={rec.quotation_status || 'not_started'}
                        onChange={(e) =>
                          void handleUpdateFields(
                            rec,
                            {
                              quotation_status: e.target.value as NonNullable<
                                DbAppointmentRecord['quotation_status']
                              >,
                            },
                            'कोटेशन स्थिति अपडेट हो गई।',
                          )
                        }
                        className="mt-1 h-11 w-full rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-xs font-semibold"
                      >
                        {QUOTATION_OPTIONS.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.hi}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Private Work Photos */}
                  <div className="space-y-2 border-t border-[#EDEAE2] pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202522]">
                        <ImageIcon className="h-4 w-4 text-[#0B3D2E]" aria-hidden="true" />
                        काम की फ़ोटो ({allPhotos.length})
                      </span>
                      <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#0B3D2E] bg-white px-3 py-1.5 text-xs font-bold text-[#0B3D2E] hover:bg-[#ECF4F1]">
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        <span>{uploadingPhotoId === rec.id ? 'लोड हो रहा...' : 'फोटो जोड़ें'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          capture="environment"
                          className="sr-only"
                          onChange={(e) => {
                            void handleUploadWorkPhoto(rec, e.target.files?.[0]);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                    {allPhotos.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {allPhotos.map((path) => {
                          const signedUrl = signedUrls[`private-enquiries:${path}`];
                          return signedUrl ? (
                            <a
                              key={path}
                              href={signedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block h-16 w-16 overflow-hidden rounded-lg border border-[#0B3D2E]/40"
                            >
                              <img
                                src={signedUrl}
                                alt="Work site photo"
                                className="h-full w-full object-cover"
                              />
                            </a>
                          ) : (
                            <button
                              key={path}
                              type="button"
                              onClick={() => void onGetSignedUrl('private-enquiries', path)}
                              className="inline-flex h-10 items-center rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 text-[11px] font-semibold text-[#0B3D2E]"
                            >
                              फ़ोटो देखें
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Action Row */}
                <div className="flex flex-wrap gap-2 border-t border-[#EDEAE2] pt-3">
                  <button
                    type="button"
                    onClick={onOpenQuotationMaker}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs font-bold text-[#202522] hover:bg-[#EDEAE2]"
                  >
                    <FileText className="h-4 w-4 text-[#0B3D2E]" aria-hidden="true" />
                    कोटेशन भेजें
                  </button>
                  {rec.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() =>
                        void handleUpdateFields(
                          rec,
                          { status: 'Completed', follow_up_status: 'done' },
                          'काम पूरा हुआ चिह्नित कर दिया गया।',
                        )
                      }
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#166534] px-3 py-2 text-xs font-bold text-white hover:bg-[#14532d]"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      काम पूरा हुआ
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal: Quick Add Customer / New Job */}
      {(modalMode === 'customer' || modalMode === 'job') && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="w-full max-w-lg rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-[#E4E0D8] pb-3">
              <h3 className="font-display text-xl font-bold text-[#0B3D2E]">
                {modalMode === 'job' ? 'नया काम जोड़ें' : 'नया ग्राहक जोड़ें'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setModalMode('none');
                }}
                aria-label="Close"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D3C8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuickRecord} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#202522]">
                  ग्राहक का नाम *
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    required
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="उदा. राजेश जी"
                    className="h-12 flex-1 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-base"
                  />
                  <button
                    type="button"
                    onClick={() => startVoice('name')}
                    aria-label="बोलकर नाम लिखें"
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${
                      voiceActiveField === 'name'
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-[#0B3D2E] bg-[#ECF4F1] text-[#0B3D2E]'
                    }`}
                  >
                    {voiceActiveField === 'name' ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#202522]">
                  फ़ोन / WhatsApp नंबर *
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="h-12 flex-1 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 font-mono-num text-base"
                  />
                  <button
                    type="button"
                    onClick={() => startVoice('phone')}
                    aria-label="बोलकर फ़ोन नंबर लिखें"
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${
                      voiceActiveField === 'phone'
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-[#0B3D2E] bg-[#ECF4F1] text-[#0B3D2E]'
                    }`}
                  >
                    {voiceActiveField === 'phone' ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#202522]">
                    काम का प्रकार *
                  </label>
                  <select
                    value={custService}
                    onChange={(e) => setCustService(e.target.value as ServiceId)}
                    className="mt-1 h-12 w-full rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm font-medium"
                  >
                    {VERIFIED_PUBLIC_SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.hi}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#202522]">
                    शहर / इलाका
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      value={custCity}
                      onChange={(e) => setCustCity(e.target.value)}
                      placeholder="मोहल्ला / शहर"
                      className="h-12 flex-1 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => startVoice('city')}
                      aria-label="बोलकर शहर लिखें"
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#0B3D2E] bg-[#ECF4F1] text-[#0B3D2E]"
                    >
                      <Mic className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#202522]">
                  छोटा नोट (क्या काम है)
                </label>
                <div className="mt-1 flex gap-2">
                  <textarea
                    rows={2}
                    value={custNote}
                    onChange={(e) => setCustNote(e.target.value)}
                    placeholder="बोलकर या लिखकर बताएँ..."
                    className="flex-1 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] p-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => startVoice('note')}
                    aria-label="बोलकर नोट लिखें"
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#0B3D2E] bg-[#ECF4F1] text-[#0B3D2E]"
                  >
                    <Mic className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#202522] cursor-pointer">
                <input
                  type="checkbox"
                  checked={custConsent}
                  onChange={(e) => setCustConsent(e.target.checked)}
                  className="mt-0.5 h-5 w-5 accent-[#0B3D2E]"
                />
                <span>ग्राहक की सहमति से यह नंबर निजी रिकॉर्ड में सेव किया जा रहा है।</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="flex min-h-[58px] w-full items-center justify-center rounded-2xl bg-[#0B3D2E] px-6 py-3 text-lg font-bold text-[#F8F7F2] hover:bg-[#072B20] disabled:opacity-50"
              >
                {saving ? 'सेव हो रहा है...' : 'सेव करें'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Quick Call Picker */}
      {modalMode === 'call' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-[#E4E0D8] pb-3">
              <h3 className="font-display text-xl font-bold text-[#0B3D2E]">
                ग्राहक को फोन करें
              </h3>
              <button
                type="button"
                onClick={() => setModalMode('none')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D3C8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {activeAppointments.filter((a) => a.customer_phone).length === 0 ? (
                <p className="text-sm text-[#707873]">अभी किसी ग्राहक का फ़ोन नंबर उपलब्ध नहीं है।</p>
              ) : (
                activeAppointments
                  .filter((a) => a.customer_phone)
                  .slice(0, 12)
                  .map((rec) => (
                    <CallActionLink
                      key={rec.id}
                      phone={rec.customer_phone || ''}
                      label={rec.customer_name || (lang === 'hi' ? 'ग्राहक को कॉल करें' : 'Call Customer')}
                      className="flex min-h-[58px] items-center justify-between gap-3 rounded-2xl border-2 border-[#0B3D2E] bg-[#FAF9F6] px-4 py-3 hover:bg-[#ECF4F1]"
                    >
                      <div>
                        <p className="font-bold text-[#202522]">{rec.customer_name}</p>
                        <p className="font-mono-num text-xs text-[#5F5D57]">{rec.customer_phone}</p>
                      </div>
                      <Phone className="h-6 w-6 shrink-0 text-[#0B3D2E]" />
                    </CallActionLink>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Quick Photo Upload Picker */}
      {modalMode === 'photo' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E4E0D8] pb-3">
              <h3 className="font-display text-xl font-bold text-[#0B3D2E]">
                फोटो जोड़ें
              </h3>
              <button
                type="button"
                onClick={() => setModalMode('none')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D3C8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {!photoTargetRecord ? (
              <p className="text-sm text-[#707873]">
                फ़ोटो जोड़ने से पहले कम से कम एक ग्राहक या काम जोड़ें।
              </p>
            ) : (
              <>
                <label className="block text-sm font-semibold text-[#202522]">
                  किस ग्राहक / काम की फ़ोटो?
                  <select
                    value={photoTargetRecord.id}
                    onChange={(e) => setSelectedRecordId(e.target.value)}
                    className="mt-1 h-12 w-full rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 text-sm"
                  >
                    {activeAppointments.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.customer_name} ({a.reference_number})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex min-h-[64px] w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-[#C99A35] px-5 py-4 text-lg font-bold text-[#0B3D2E] hover:bg-[#d6a943]">
                  <Camera className="h-6 w-6" />
                  <span>
                    {uploadingPhotoId ? 'अपलोड हो रही है...' : 'कैमरा या गैलरी से चुनें'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="environment"
                    className="sr-only"
                    onChange={(e) => {
                      void handleUploadWorkPhoto(photoTargetRecord, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
                <p className="text-[11px] text-[#707873]">
                  फ़ोटो निजी स्टोरेज में सुरक्षित रखी जाती हैं — केवल अधिकृत मालिक देख सकते हैं।
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal: Quick Complete Job Picker */}
      {modalMode === 'complete' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-[#E4E0D8] pb-3">
              <h3 className="font-display text-xl font-bold text-[#166534]">
                कौन-सा काम पूरा हुआ?
              </h3>
              <button
                type="button"
                onClick={() => setModalMode('none')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D3C8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {openJobsForCompletion.length === 0 ? (
                <p className="text-sm text-[#707873]">कोई खुला काम बाकी नहीं है।</p>
              ) : (
                openJobsForCompletion.slice(0, 12).map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => {
                      void handleUpdateFields(
                        rec,
                        { status: 'Completed', follow_up_status: 'done' },
                        `${rec.customer_name} का काम पूरा हुआ चिह्नित किया गया।`,
                      );
                      setModalMode('none');
                    }}
                    className="flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#166534] bg-[#F0FDF4] px-4 py-3 text-left hover:bg-[#DCFCE7]"
                  >
                    <div>
                      <p className="font-bold text-[#14532d]">{rec.customer_name}</p>
                      <p className="text-xs text-[#166534]">{rec.reference_number}</p>
                    </div>
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-[#166534]" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Blank Printable Experience / Completion Certificate Template */}
      <CertificateTemplateCard lang={lang} />
    </div>
  );
};
