import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileDown,
  FilePlus2,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LayoutTemplate,
  Loader2,
  Lock,
  Mic,
  MicOff,
  PenTool,
  Plus,
  Printer,
  Redo2,
  RotateCcw,
  Save,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Undo2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SAMPLE_QUOTATIONS, cloneSampleAsDraft } from '../data/quotationSamples';
import {
  DOCUMENT_TYPES_LIST,
  QUOTATION_TEMPLATES,
  getTemplateById,
} from '../data/quotationTemplates';
import {
  computeQuotationTotals,
  type DocumentLifecycleStatus,
  type QuotationDocType,
  type QuotationDocument,
  type QuotationLineItem,
  type QuotationSection,
  type TaxMode,
  type TaxSplit,
  type TemplateCategory,
} from '../types/quotation';
import {
  buildThreeStageSchedule,
  buildTwoStageSchedule,
  computeMilestoneAmounts,
  ensureMandatoryTerms,
  getStandardPaymentMilestones,
  getStandardTermsClauses,
  validatePaymentScheduleTotal,
} from '../utils/quotationDefaults';
import {
  canUseNativePdfShare,
  generateQuotationPdf,
  isIOSDevice,
  sharePdfFile,
  triggerPdfDownload,
  type GeneratedPdfResult,
} from '../utils/quotationPdfGenerator';
import {
  downloadBlob,
  downloadJson,
  formatINR,
  triggerBrowserPrint,
} from '../utils/toolExportHelpers';
import {
  buildUpiUri,
  computeAdvanceSummary,
  generateUpiQrDataUrl,
  validateUpiId,
} from '../utils/upiPaymentHelpers';
import {
  isSpeechRecognitionSupported,
  parseNaturalQuotationText,
  startSpeechRecognition,
  type ParsedQuotationIntent,
} from '../utils/voiceQuotationParser';
import { QuotationLogoSettingsCard } from './quotation/QuotationLogoSettingsCard';
import { QuotationPreviewSheet } from './quotation/QuotationPreviewSheet';
import { QuotationUpiAndSharePanel } from './quotation/QuotationUpiAndSharePanel';
import { SignaturePadModal } from './quotation/SignaturePadModal';

const DOCS_STORAGE_KEY = 'bb_saved_quotations_v2';
const ACTIVE_DRAFT_KEY = 'bb_active_quotation_v2';
const CUSTOM_TPL_KEY = 'bb_custom_quote_templates_v2';

type StudioTab = 'editor' | 'templates' | 'samples' | 'documents';

interface CustomSavedTemplate {
  id: string;
  name: string;
  baseTemplateId: string;
  doc: QuotationDocument;
  createdAt: string;
}

function createBlankDocument(templateId = 'classic-indian-contractor'): QuotationDocument {
  const tpl = getTemplateById(templateId);
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: `doc-${Date.now()}`,
    title: 'New Quotation Draft',
    status: 'DRAFT',
    templateId: tpl.id,
    docType: tpl.docType,
    docLang: 'en',
    updatedAt: new Date().toISOString(),
    fontFamily: 'sans',
    fontScale: 'normal',
    showSpecColumn: false,
    showDiscountColumn: false,
    showGstColumn: false,
    showSummaryPage: false,
    includePageNumbers: true,
    pageMarginMm: 14,
    companyName: '',
    proprietorName: '',
    companyAddress: '',
    companyPhone: '',
    companyEmail: '',
    companyWebsite: '',
    companyGstin: '',
    companyPan: '',
    bankDetails: '',
    logoDataUrl: '',
    logoMode: 'buildbridge',
    showBothLogos: false,
    logoPosition: 'left',
    logoSizePx: 52,
    stampDataUrl: '',
    clientName: '',
    clientCompany: '',
    billingAddress: '',
    siteAddress: '',
    clientPhone: '',
    clientEmail: '',
    clientGstin: '',
    quoteNumber: `BBQ-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`,
    referenceNumber: '',
    issueDate: today,
    validUntil: '',
    projectName: '',
    subject: '',
    workLocation: '',
    buildingOrFloor: '',
    areaLabel: '',
    projectDuration: '',
    preparedBy: '',
    sections: [
      {
        id: `sec-${Date.now()}`,
        title: 'Scope of Work',
        items: [
          {
            id: `it-${Date.now()}-1`,
            description: 'Interior Painting Work',
            specification: '',
            unit: 'Sq.ft',
            quantity: 1000,
            rate: 35,
            discountPct: 0,
            gstPct: 0,
            workType: 'combined',
          },
        ],
      },
    ],
    globalDiscountAmount: 0,
    additionalCharges: 0,
    additionalChargesLabel: 'Additional Charges',
    taxMode: 'none',
    taxSplit: 'cgst_sgst',
    defaultGstPct: 18,
    advanceMode: 'percent',
    advancePercent: 25,
    advanceFixedAmount: 0,
    amountReceived: 0,
    paymentPlanPreset: 'three_stage',
    upiId: '',
    upiPayeeName: '',
    upiNote: '',
    upiInstructions: '',
    upiQrUploadDataUrl: '',
    useCustomUploadedQr: false,
    paymentSchedule: getStandardPaymentMilestones('en'),
    terms: getStandardTermsClauses('en'),
    notes: '',
    clientSignature: {
      mode: 'blank',
      typedName: '',
      designation: 'Customer Signature',
      date: '',
      imageDataUrl: '',
    },
    authorisedSignature: {
      mode: 'blank',
      typedName: '',
      designation: 'Authorized Signature',
      date: '',
      imageDataUrl: '',
    },
  };
}

export const QuotationMakerPage: React.FC = () => {
  const { lang } = useApp();
  const isHi = lang === 'hi';

  const [activeTab, setActiveTab] = useState<StudioTab>('editor');
  const [editorMode, setEditorMode] = useState<'simple' | 'advanced'>('simple');
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  // Active document + undo/redo stacks
  const [doc, setDoc] = useState<QuotationDocument>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_DRAFT_KEY);
      if (saved) return ensureMandatoryTerms(JSON.parse(saved) as QuotationDocument);
    } catch {
      // ignore
    }
    return ensureMandatoryTerms(cloneSampleAsDraft(SAMPLE_QUOTATIONS[0]));
  });
  const [past, setPast] = useState<QuotationDocument[]>([]);
  const [future, setFuture] = useState<QuotationDocument[]>([]);

  // Saved documents library
  const [savedDocs, setSavedDocs] = useState<QuotationDocument[]>(() => {
    try {
      const raw = localStorage.getItem(DOCS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as QuotationDocument[]) : [];
    } catch {
      return [];
    }
  });
  const [customTemplates, setCustomTemplates] = useState<CustomSavedTemplate[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_TPL_KEY);
      return raw ? (JSON.parse(raw) as CustomSavedTemplate[]) : [];
    } catch {
      return [];
    }
  });

  // UI feedback & filters
  const [toast, setToast] = useState<string>('');
  const [tplFilter, setTplFilter] = useState<'all' | TemplateCategory>('all');
  const [docSearch, setDocSearch] = useState('');
  const [docStatusFilter, setDocStatusFilter] = useState<'all' | DocumentLifecycleStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [customTplName, setCustomTplName] = useState('');

  // Signature modal
  const [sigTarget, setSigTarget] = useState<'client' | 'authorised' | null>(null);

  // Payment terms lock (25/50/25 protected by default; wording always editable)
  const [paymentPctUnlocked, setPaymentPctUnlocked] = useState(false);

  // Client-side PDF generation & preview modal state
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfAction, setPdfAction] = useState<'download' | 'preview' | 'export' | null>(null);
  const [lastPdfAction, setLastPdfAction] = useState<'download' | 'preview' | 'export'>('download');
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfSuccess, setPdfSuccess] = useState<string | null>(null);
  const [previewPdf, setPreviewPdf] = useState<GeneratedPdfResult | null>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [previewResetKey, setPreviewResetKey] = useState(0);
  const previewUrlRef = useRef<string | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  // Voice & natural-language entry
  const [voiceText, setVoiceText] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [parsedPreview, setParsedPreview] = useState<ParsedQuotationIntent | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string | null>(null);

  const stampInputRef = useRef<HTMLInputElement | null>(null);
  const importJsonRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  // Autosave active draft
  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_DRAFT_KEY, JSON.stringify(doc));
    } catch {
      // ignore quota errors
    }
  }, [doc]);

  useEffect(() => {
    try {
      localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(savedDocs));
    } catch {
      // ignore
    }
  }, [savedDocs]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_TPL_KEY, JSON.stringify(customTemplates));
    } catch {
      // ignore
    }
  }, [customTemplates]);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
  };

  const updateDoc = (updater: (prev: QuotationDocument) => QuotationDocument) => {
    setDoc((prev) => {
      const next = updater(prev);
      setPast((p) => [...p.slice(-24), prev]);
      setFuture([]);
      return { ...next, updatedAt: new Date().toISOString() };
    });
  };

  const undo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [doc, ...f.slice(0, 24)]);
    setDoc(prev);
  };

  const redo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p.slice(-24), doc]);
    setDoc(next);
  };

  const totals = useMemo(() => computeQuotationTotals(doc), [doc]);
  const paymentValidation = useMemo(
    () => validatePaymentScheduleTotal(doc.paymentSchedule),
    [doc.paymentSchedule],
  );
  const paymentAllocation = useMemo(
    () => computeMilestoneAmounts(totals.grandTotal, doc.paymentSchedule),
    [totals.grandTotal, doc.paymentSchedule],
  );
  const advanceSummary = useMemo(
    () => computeAdvanceSummary(totals.grandTotal, doc),
    [totals.grandTotal, doc],
  );
  const upiValidation = useMemo(() => validateUpiId(doc.upiId), [doc.upiId]);
  const upiUri = useMemo(() => {
    if (!upiValidation.isValid || advanceSummary.advancePayable <= 0) return null;
    return buildUpiUri({
      upiId: upiValidation.normalized,
      payeeName: doc.upiPayeeName || doc.companyName || 'M N CONSTRUCTION AND PAINT WORKS',
      amount: advanceSummary.advancePayable,
      quoteNumber: doc.quoteNumber || 'Quotation',
      note: doc.upiNote,
    });
  }, [
    upiValidation.isValid,
    upiValidation.normalized,
    advanceSummary.advancePayable,
    doc.upiPayeeName,
    doc.companyName,
    doc.quoteNumber,
    doc.upiNote,
  ]);

  useEffect(() => {
    let cancelled = false;
    if (!upiUri) {
      setUpiQrDataUrl(null);
      return;
    }
    generateUpiQrDataUrl(upiUri, 320)
      .then((url) => {
        if (!cancelled) setUpiQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setUpiQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [upiUri]);

  const activePdfQrSrc =
    doc.useCustomUploadedQr && doc.upiQrUploadDataUrl ? doc.upiQrUploadDataUrl : upiQrDataUrl;

  const replacePreviewPdf = (next: GeneratedPdfResult | null) => {
    if (previewUrlRef.current && previewUrlRef.current !== next?.blobUrl) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = next?.blobUrl ?? null;
    setPreviewPdf(next);
  };

  const handleGeneratePdf = async (mode: 'download' | 'preview' | 'export') => {
    setPdfError(null);
    setPdfSuccess(null);
    setLastPdfAction(mode);

    if (advanceSummary.exceedsGrandTotal) {
      setPdfError(
        isHi
          ? 'अग्रिम राशि कुल कोटेशन राशि से अधिक नहीं हो सकती। कृपया अग्रिम राशि ठीक करें।'
          : 'Advance payment cannot exceed the quotation grand total. Please lower the fixed advance amount.',
      );
      return;
    }

    if (!paymentValidation.isValid) {
      setPdfError(
        isHi
          ? `भुगतान चरणों का कुल योग ${paymentValidation.totalPct}% है। PDF बनाने से पहले इसे ठीक 100% करें।`
          : `Payment milestones currently total ${paymentValidation.totalPct}%. Please adjust them to total exactly 100% before exporting PDF.`,
      );
      return;
    }

    const isIos = isIOSDevice();
    setPdfBusy(true);
    setPdfAction(mode);
    try {
      const normalized = ensureMandatoryTerms(doc);
      const result = await generateQuotationPdf(normalized, { upiQrDataUrl: activePdfQrSrc });
      replacePreviewPdf(result);

      const sizeKb = Math.max(1, Math.round(result.byteSize / 1024));
      if (mode === 'preview' || isIos) {
        setShowPdfModal(true);
        setPdfSuccess(
          isIos && mode !== 'preview'
            ? isHi
              ? `PDF तैयार है (${result.pageCount} पेज, ${sizeKb} KB)। iPhone/iPad पर सेव करने के लिए नीचे "Save / Share PDF" या "Open PDF" दबाएँ।`
              : `PDF ready (${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}, ${sizeKb} KB). On iPhone/iPad, tap "Save / Share PDF" or "Open PDF" below.`
            : isHi
              ? `PDF प्रिव्यू तैयार है (${result.pageCount} पेज, ${sizeKb} KB)।`
              : `PDF preview ready (${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}, ${sizeKb} KB).`,
        );
      } else {
        triggerPdfDownload(result.blobUrl, result.filename);
        setPdfSuccess(
          isHi
            ? `${result.filename} डाउनलोड शुरू हो गया (${result.pageCount} पेज, ${sizeKb} KB)।`
            : `${result.filename} downloaded (${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}, ${sizeKb} KB).`,
        );
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Unexpected browser PDF export error.';
      setPdfError(
        isHi
          ? `PDF बनाने में त्रुटि: ${detail} कृपया दोबारा प्रयास करें या "Print PDF" विकल्प का उपयोग करें।`
          : `PDF generation failed: ${detail} Please retry or use the "Print PDF" fallback.`,
      );
    } finally {
      setPdfBusy(false);
      setPdfAction(null);
    }
  };

  const handleShareReadyPdf = async () => {
    if (!previewPdf) return;
    const outcome = await sharePdfFile(previewPdf.blob, previewPdf.filename, {
      title: previewPdf.filename,
      text: `${doc.companyName || 'M N CONSTRUCTION AND PAINT WORKS'} — ${doc.quoteNumber || 'Quotation'}`,
    });
    if (outcome === 'shared') {
      setPdfSuccess(
        isHi
          ? `${previewPdf.filename} शेयर / सेव करने के लिए खोला गया।`
          : `Opened share sheet for ${previewPdf.filename}.`,
      );
    } else if (outcome === 'unsupported') {
      triggerPdfDownload(previewPdf.blobUrl, previewPdf.filename);
    }
  };

  const handleEnsurePdfResult = async (): Promise<GeneratedPdfResult | null> => {
    setPdfError(null);
    if (advanceSummary.exceedsGrandTotal || !paymentValidation.isValid) {
      setPdfError(
        isHi
          ? 'PDF बनाने से पहले अग्रिम राशि व भुगतान चरण (100%) सही करें।'
          : 'Fix advance amount and payment milestones (must total 100%) before sharing the PDF.',
      );
      return null;
    }
    setPdfBusy(true);
    try {
      const normalized = ensureMandatoryTerms(doc);
      const result = await generateQuotationPdf(normalized, { upiQrDataUrl: activePdfQrSrc });
      replacePreviewPdf(result);
      return result;
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Unexpected error.';
      setPdfError(isHi ? `PDF त्रुटि: ${detail}` : `PDF generation failed: ${detail}`);
      return null;
    } finally {
      setPdfBusy(false);
    }
  };

  const handleResetPreview = () => {
    replacePreviewPdf(null);
    setShowPdfModal(false);
    setPdfError(null);
    setPdfSuccess(null);
    setShowMobilePreview(false);
    setPreviewResetKey((k) => k + 1);
    previewContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    showNotice(isHi ? 'प्रिव्यू रीसेट हो गया।' : 'Preview reset.');
  };

  // Save document to dashboard
  const handleSaveDocument = (statusOverride?: DocumentLifecycleStatus) => {
    const cleanDoc: QuotationDocument = {
      ...doc,
      isReadOnlySample: false,
      status: statusOverride || (doc.status === 'SAMPLE' ? 'DRAFT' : doc.status),
      updatedAt: new Date().toISOString(),
    };
    setDoc(cleanDoc);
    setSavedDocs((prev) => {
      const exists = prev.some((d) => d.id === cleanDoc.id);
      if (exists) return prev.map((d) => (d.id === cleanDoc.id ? cleanDoc : d));
      return [cleanDoc, ...prev];
    });
    showNotice(
      statusOverride === 'FINAL'
        ? isHi
          ? 'कोटेशन FINAL के रूप में सहेजा गया।'
          : 'Quotation saved as FINAL.'
        : isHi
          ? 'दस्तावेज़ डैशबोर्ड में सहेजा गया।'
          : 'Document saved to My Documents.',
    );
  };

  const handleSaveAsTemplate = () => {
    const name = customTplName.trim();
    if (!name) return;
    const tpl: CustomSavedTemplate = {
      id: `ctpl-${Date.now()}`,
      name,
      baseTemplateId: doc.templateId,
      doc: JSON.parse(JSON.stringify(doc)),
      createdAt: new Date().toISOString(),
    };
    setCustomTemplates((prev) => [tpl, ...prev]);
    setCustomTplName('');
    showNotice(isHi ? 'कस्टम टेम्पलेट सहेजा गया।' : 'Saved to My Templates.');
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoDataUrl' | 'stampDataUrl',
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || file.size > 2 * 1024 * 1024) {
      showNotice(isHi ? 'कृपया 2MB से छोटी छवि चुनें।' : 'Please choose an image under 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateDoc((prev) => ({ ...prev, [field]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Download a clean PNG Summary Card via HTML5 Canvas (zero external APIs)
  const handleDownloadSummaryPng = () => {
    const tpl = getTemplateById(doc.templateId);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = tpl.visualStyle === 'premium-gold' ? '#17191A' : '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = doc.customPrimaryColor || tpl.primaryColor;
    ctx.fillRect(0, 0, canvas.width, 130);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText(doc.companyName || 'M N CONSTRUCTION AND PAINT WORKS Quotation', 56, 62);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#F2E7CA';
    ctx.fillText(`${doc.docType} · ${doc.quoteNumber} · ${doc.issueDate}`, 56, 102);

    const textCol = tpl.visualStyle === 'premium-gold' ? '#F5EFE2' : '#1C1B18';
    const subCol = tpl.visualStyle === 'premium-gold' ? '#C4BBA7' : '#5F5D57';

    ctx.fillStyle = subCol;
    ctx.font = '18px sans-serif';
    ctx.fillText('CLIENT / PROJECT', 56, 190);
    ctx.fillStyle = textCol;
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(doc.clientName || '—', 56, 228);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = subCol;
    ctx.fillText(doc.projectName || doc.siteAddress || '', 56, 260);

    // Sections summary
    let y = 325;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = doc.customAccentColor || tpl.accentColor;
    ctx.fillText('SUMMARY', 56, y);
    y += 14;
    ctx.strokeStyle = tpl.borderColor;
    ctx.beginPath();
    ctx.moveTo(56, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
    y += 32;

    ctx.font = '22px sans-serif';
    doc.sections.slice(0, 5).forEach((sec) => {
      const secAmt = totals.sections.find((s) => s.sectionId === sec.id)?.sectionTotal ?? 0;
      ctx.fillStyle = textCol;
      ctx.fillText(sec.title.slice(0, 48), 56, y);
      ctx.textAlign = 'right';
      ctx.fillText(formatINR(secAmt), 1024, y);
      ctx.textAlign = 'left';
      y += 38;
    });

    // Grand total box
    ctx.fillStyle = doc.customPrimaryColor || tpl.primaryColor;
    ctx.fillRect(56, 540, 968, 86);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('GRAND TOTAL (INR)', 88, 592);
    ctx.textAlign = 'right';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(formatINR(totals.grandTotal), 992, 595);
    ctx.textAlign = 'left';

    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${doc.quoteNumber || 'quotation'}-summary.png`);
    }, 'image/png');
  };

  // Voice handlers
  const handleToggleVoice = () => {
    setVoiceError('');
    if (listening) {
      stopVoiceRef.current?.();
      setListening(false);
      return;
    }
    setListening(true);
    const stop = startSpeechRecognition({
      lang: isHi ? 'hi-IN' : 'en-IN',
      onResult: (transcript) => {
        setVoiceText(transcript);
        setParsedPreview(parseNaturalQuotationText(transcript));
      },
      onError: (msg) => setVoiceError(msg),
      onEnd: () => setListening(false),
    });
    stopVoiceRef.current = stop;
  };

  const applyParsedVoice = () => {
    if (!parsedPreview) return;
    updateDoc((prev) => {
      const next: QuotationDocument = { ...prev };
      if (parsedPreview.clientName) next.clientName = parsedPreview.clientName;
      if (parsedPreview.projectLocation) {
        next.workLocation = parsedPreview.projectLocation;
        next.siteAddress = parsedPreview.projectLocation;
      }
      if (parsedPreview.advancePercent !== undefined) {
        const adv = Math.max(0, Math.min(100, Math.round(parsedPreview.advancePercent)));
        const rem = 100 - adv;
        const mid = rem > 25 ? Math.round(rem / 2) : 0;
        const fin = rem - mid;
        setPaymentPctUnlocked(true);
        next.advanceMode = 'percent';
        next.advancePercent = adv;
        next.paymentPlanPreset = mid > 0 ? 'three_stage' : 'two_stage';
        next.paymentSchedule =
          mid > 0
            ? buildThreeStageSchedule(adv, mid, prev.docLang === 'hi' ? 'hi' : 'en')
            : buildTwoStageSchedule(adv, prev.docLang === 'hi' ? 'hi' : 'en');
        if (next.paymentSchedule.length === 0) {
          next.paymentSchedule = [
            {
              id: `pm-${Date.now()}-3`,
              label: 'Upon Completion',
              percent: fin || 100,
              dueNote: 'Payable upon completion.',
            },
          ];
        }
      }
      if (parsedPreview.gstPercent !== undefined) {
        next.taxMode = parsedPreview.gstPercent > 0 ? 'exclusive' : 'none';
        next.defaultGstPct = parsedPreview.gstPercent;
        next.showGstColumn = parsedPreview.gstPercent > 0;
      }
      if (parsedPreview.item) {
        const newItem: QuotationLineItem = {
          id: `it-${Date.now()}`,
          description: parsedPreview.item.description,
          specification: '',
          unit: parsedPreview.item.unit,
          quantity: parsedPreview.item.quantity,
          rate: parsedPreview.item.rate,
          discountPct: 0,
          gstPct: next.defaultGstPct,
          workType: 'combined',
        };
        const firstSec = next.sections[0];
        if (firstSec) {
          next.sections = [
            { ...firstSec, items: [...firstSec.items, newItem] },
            ...next.sections.slice(1),
          ];
        } else {
          next.sections = [
            { id: `sec-${Date.now()}`, title: 'Scope of Work', items: [newItem] },
          ];
        }
      }
      return next;
    });
    setParsedPreview(null);
    setVoiceText('');
    showNotice(
      isHi ? 'वॉइस/टेक्स्ट विवरण कोटेशन में जोड़ दिया गया!' : 'Parsed entry applied to quotation!',
    );
  };

  // Section & Item mutations
  const addSection = () => {
    const newSec: QuotationSection = {
      id: `sec-${Date.now()}`,
      title: `Section ${doc.sections.length + 1}`,
      pageBreakBefore: doc.sections.length > 0,
      items: [
        {
          id: `it-${Date.now()}`,
          description: 'New Work Item',
          specification: '',
          unit: 'Sq.ft',
          quantity: 1,
          rate: 0,
          discountPct: 0,
          gstPct: doc.defaultGstPct,
          workType: 'combined',
        },
      ],
    };
    updateDoc((prev) => ({ ...prev, sections: [...prev.sections, newSec] }));
  };

  const updateSection = (secId: string, patch: Partial<QuotationSection>) => {
    updateDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === secId ? { ...s, ...patch } : s)),
    }));
  };

  const removeSection = (secId: string) => {
    if (doc.sections.length <= 1) return;
    updateDoc((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== secId),
    }));
  };

  const addItem = (secId: string) => {
    updateDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === secId
          ? {
              ...s,
              items: [
                ...s.items,
                {
                  id: `it-${Date.now()}-${Math.floor(Math.random() * 100)}`,
                  description: '',
                  specification: '',
                  unit: 'Sq.ft',
                  quantity: 1,
                  rate: 0,
                  discountPct: 0,
                  gstPct: prev.defaultGstPct,
                  workType: 'combined',
                },
              ],
            }
          : s,
      ),
    }));
  };

  const updateItem = (secId: string, itemId: string, patch: Partial<QuotationLineItem>) => {
    updateDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === secId
          ? { ...s, items: s.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)) }
          : s,
      ),
    }));
  };

  const duplicateItem = (secId: string, item: QuotationLineItem) => {
    updateDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === secId
          ? {
              ...s,
              items: [...s.items, { ...item, id: `it-${Date.now()}-${Math.floor(Math.random() * 100)}` }],
            }
          : s,
      ),
    }));
  };

  const moveItem = (secId: string, idx: number, dir: -1 | 1) => {
    updateDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== secId) return s;
        const target = idx + dir;
        if (target < 0 || target >= s.items.length) return s;
        const next = [...s.items];
        const [moved] = next.splice(idx, 1);
        next.splice(target, 0, moved);
        return { ...s, items: next };
      }),
    }));
  };

  const removeItem = (secId: string, itemId: string) => {
    updateDoc((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === secId ? { ...s, items: s.items.filter((it) => it.id !== itemId) } : s,
      ),
    }));
  };

  // JSON Backup import
  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as unknown;
      if (Array.isArray(parsed)) {
        const valid = parsed.filter((x): x is QuotationDocument => Boolean(x && typeof x === 'object' && 'sections' in x));
        if (valid.length > 0) {
          setSavedDocs((prev) => [...valid, ...prev]);
          showNotice(`${valid.length} ${isHi ? 'दस्तावेज़ इम्पोर्ट हुए।' : 'documents imported.'}`);
        }
      } else if (parsed && typeof parsed === 'object' && 'sections' in parsed) {
        const nextDoc = ensureMandatoryTerms(parsed as QuotationDocument);
        setDoc({ ...nextDoc, id: `doc-${Date.now()}`, isReadOnlySample: false });
        setActiveTab('editor');
        showNotice(isHi ? 'कोटेशन इम्पोर्ट हुआ।' : 'Quotation imported into editor.');
      }
    } catch {
      showNotice(isHi ? 'अमान्य JSON फ़ाइल।' : 'Invalid JSON backup file.');
    }
  };

  const filteredTemplates =
    tplFilter === 'all'
      ? QUOTATION_TEMPLATES
      : QUOTATION_TEMPLATES.filter((t) => t.category === tplFilter);

  const filteredSavedDocs = savedDocs.filter((d) => {
    const matchesStatus = docStatusFilter === 'all' || d.status === docStatusFilter;
    const q = docSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.clientName.toLowerCase().includes(q) ||
      d.quoteNumber.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const activeTemplate = getTemplateById(doc.templateId);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 pb-20 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="print-hide flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E0D8] pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
            {isHi
              ? 'मुफ़्त · बिना API · बिना वॉटरमार्क · ₹ INR'
              : 'Free · Zero Paid API · Zero Watermark · ₹ INR'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#202522] sm:text-3xl">
            {isHi ? 'M N CONSTRUCTION AND PAINT WORKS कोटेशन मेकर स्टूडियो' : 'M N CONSTRUCTION AND PAINT WORKS Quotation Maker Studio'}
          </h1>
          <p className="mt-1 text-xs text-[#707873] sm:text-sm">
            {isHi
              ? '20 भारतीय व्यापार टेम्पलेट, 6 डेमो सैंपल, मल्टी-पेज A4 PDF, वॉइस टाइपिंग, वैकल्पिक GST और दोहरे हस्ताक्षर।'
              : '20 Indian business templates, 6 editable DEMO samples, multi-page A4 PDF, voice entry, optional GST & dual signatures.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSaveDocument('DRAFT')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0B3D2E] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
          >
            <Save className="h-3.5 w-3.5" />
            {isHi ? 'ड्राफ्ट सहेजें' : 'Save Draft'}
          </button>
          <button
            type="button"
            onClick={() => handleSaveDocument('FINAL')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#C99A35] bg-[#C99A35]/15 px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#C99A35]/25"
          >
            <Check className="h-3.5 w-3.5" />
            {isHi ? 'FINAL मार्क करें' : 'Save Final'}
          </button>
          <button
            type="button"
            onClick={handleDownloadSummaryPng}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            PNG
          </button>
        </div>
      </div>

      {/* Dedicated 5-Button PDF & Preview Action Bar */}
      <div className="print-hide mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#0B3D2E]/20 bg-[#F7F5F0] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => handleGeneratePdf('download')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#072B20] disabled:opacity-60"
          >
            {pdfBusy && pdfAction === 'download' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5 text-[#C99A35]" />
            )}
            {isHi ? 'Download PDF' : 'Download PDF'}
          </button>
          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => handleGeneratePdf('preview')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0B3D2E] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2] disabled:opacity-60"
          >
            {pdfBusy && pdfAction === 'preview' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            {isHi ? 'Preview PDF' : 'Preview PDF'}
          </button>
          <button
            type="button"
            onClick={triggerBrowserPrint}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <Printer className="h-3.5 w-3.5 text-[#0B3D2E]" />
            {isHi ? 'Print PDF' : 'Print PDF'}
          </button>
          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => handleGeneratePdf('export')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#C99A35] bg-[#FFFDF6] px-3.5 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#C99A35]/15 disabled:opacity-60"
          >
            {pdfBusy && pdfAction === 'export' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileDown className="h-3.5 w-3.5" />
            )}
            {isHi ? 'Export PDF' : 'Export PDF'}
          </button>
          <button
            type="button"
            disabled={pdfBusy}
            onClick={handleResetPreview}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#5F5D57] hover:bg-[#EDEAE2] disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isHi ? 'Reset Preview' : 'Reset Preview'}
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-semibold">
          {paymentValidation.isValid ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-700/20 bg-emerald-50 px-2.5 py-1 text-emerald-800">
              <Check className="h-3 w-3" />
              {isHi ? 'भुगतान नियम: 100% मान्य' : 'Payment Terms: 100% Valid'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-600/40 bg-amber-50 px-2.5 py-1 text-amber-900">
              <AlertTriangle className="h-3 w-3" />
              {isHi
                ? `भुगतान योग: ${paymentValidation.totalPct}% (100% आवश्यक)`
                : `Payment Total: ${paymentValidation.totalPct}% (Must be 100%)`}
            </span>
          )}
        </div>
      </div>

      {pdfBusy && (
        <div className="print-hide mt-3 flex items-center gap-2 rounded-xl border border-[#0B3D2E]/25 bg-[#0B3D2E]/5 px-4 py-2.5 text-xs font-semibold text-[#0B3D2E]">
          <Loader2 className="h-4 w-4 animate-spin" />
          {isHi
            ? 'मल्टी-पेज A4 PDF आपके ब्राउज़र में तैयार हो रहा है (हिंदी, ₹, लोगो, नियम व हस्ताक्षर सहित)...'
            : 'Generating multi-page A4 PDF in your browser (with Hindi/English text, ₹ INR, logo, terms & signatures)...'}
        </div>
      )}

      {pdfError && (
        <div className="print-hide mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-900">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
            <span>{pdfError}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleGeneratePdf(lastPdfAction)}
              className="rounded-lg bg-red-700 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-800"
            >
              {isHi ? 'पुनः प्रयास करें' : 'Retry'}
            </button>
            <button
              type="button"
              onClick={() => triggerBrowserPrint()}
              className="inline-flex items-center gap-1 rounded-lg border border-[#0B3D2E] bg-white px-3 py-1 text-[11px] font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
            >
              <Printer className="h-3 w-3" />
              {isHi ? 'Print PDF' : 'Print PDF'}
            </button>
            <button
              type="button"
              onClick={() => setPdfError(null)}
              className="rounded-lg border border-red-300 px-2 py-1 text-[11px] font-semibold text-red-800"
              aria-label="Dismiss error"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {pdfSuccess && !pdfBusy && (
        <div className="print-hide mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4 shrink-0 text-emerald-700" />
            {pdfSuccess}
          </span>
          {previewPdf && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowPdfModal(true)}
                className="underline hover:text-[#0B3D2E]"
              >
                {isHi ? 'PDF विकल्प खोलें' : 'Open / Share'}
              </button>
              <a
                href={previewPdf.blobUrl}
                download={previewPdf.filename}
                className="underline hover:text-[#0B3D2E]"
              >
                {isHi ? 'दोबारा डाउनलोड करें' : 'Download again'}
              </a>
            </div>
          )}
        </div>
      )}

      {toast && (
        <div className="print-hide mt-3 rounded-xl border border-[#0B3D2E]/30 bg-[#0B3D2E]/10 px-4 py-2.5 text-xs font-semibold text-[#0B3D2E]">
          {toast}
        </div>
      )}

      {/* Primary Studio Navigation Tabs */}
      <div className="print-hide mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'editor', label: isHi ? 'एडिटर व लाइव प्रिव्यू' : 'Editor & Preview', icon: FileText },
              { id: 'templates', label: isHi ? 'टेम्पलेट्स (20)' : 'Templates (20)', icon: LayoutTemplate },
              { id: 'samples', label: isHi ? 'डेमो सैंपल (6)' : 'DEMO Samples (6)', icon: Sparkles },
              { id: 'documents', label: isHi ? `मेरे दस्तावेज़ (${savedDocs.length})` : `My Documents (${savedDocs.length})`, icon: FolderOpen },
            ] as const
          ).map((tItem) => {
            const Icon = tItem.icon;
            return (
              <button
                key={tItem.id}
                type="button"
                onClick={() => setActiveTab(tItem.id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === tItem.id
                    ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                    : 'border-[#D8D3C8] bg-white text-[#202522] hover:bg-[#EDEAE2]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tItem.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'editor' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={past.length === 0}
              onClick={undo}
              title="Undo"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8D3C8] bg-white text-[#202522] disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={redo}
              title="Redo"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8D3C8] bg-white text-[#202522] disabled:opacity-40"
            >
              <Redo2 className="h-4 w-4" />
            </button>
            <div className="inline-flex rounded-lg border border-[#D8D3C8] bg-white p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setEditorMode('simple')}
                className={`rounded-md px-3 py-1 ${editorMode === 'simple' ? 'bg-[#0B3D2E] text-white' : 'text-[#5F5D57]'}`}
              >
                {isHi ? 'सरल' : 'Simple'}
              </button>
              <button
                type="button"
                onClick={() => setEditorMode('advanced')}
                className={`rounded-md px-3 py-1 ${editorMode === 'advanced' ? 'bg-[#0B3D2E] text-white' : 'text-[#5F5D57]'}`}
              >
                {isHi ? 'एडवांस्ड' : 'Advanced'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowMobilePreview((v) => !v)}
              className="xl:hidden inline-flex h-9 items-center gap-1 rounded-lg border border-[#0B3D2E] bg-white px-3 text-xs font-semibold text-[#0B3D2E]"
            >
              <Eye className="h-3.5 w-3.5" />
              {showMobilePreview ? (isHi ? 'एडिटर' : 'Edit') : (isHi ? 'प्रिव्यू' : 'Preview')}
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: EDITOR & LIVE PREVIEW */}
      {activeTab === 'editor' && (
        <div className="mt-6 grid gap-6 xl:grid-cols-12">
          {/* LEFT: Form Editor */}
          <div className={`print-hide space-y-5 xl:col-span-5 ${showMobilePreview ? 'hidden xl:block' : 'block'}`}>
            {/* Voice & Natural Language Quick Entry */}
            <div className="rounded-2xl border border-[#C99A35]/40 bg-[#FFFDF6] p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-[#0B3D2E]">
                  {isHi ? 'वॉइस या टेक्स्ट से तेज़ एंट्री (बिना AI API)' : 'Quick Voice / Text Entry (No Paid API)'}
                </h2>
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold ${
                    listening
                      ? 'bg-red-700 text-white'
                      : 'bg-[#0B3D2E] text-white hover:bg-[#072B20]'
                  }`}
                >
                  {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {listening ? (isHi ? 'रोकें' : 'Stop') : (isHi ? 'बोलें' : 'Speak')}
                </button>
              </div>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={voiceText}
                  onChange={(e) => {
                    setVoiceText(e.target.value);
                    setParsedPreview(e.target.value.trim() ? parseNaturalQuotationText(e.target.value) : null);
                  }}
                  placeholder={
                    isHi
                      ? 'उदा.: 1500 sqft interior painting rate 40 rupees client Rahul Sharma'
                      : 'e.g. 1500 sqft interior painting rate 40 rupees client Rahul Sharma'
                  }
                  className="min-h-[38px] flex-1 rounded-lg border border-[#D8D3C8] bg-white px-3 text-xs text-[#202522]"
                />
              </div>
              {!isSpeechRecognitionSupported() && (
                <p className="mt-1.5 text-[10.5px] text-[#707873]">
                  {isHi
                    ? 'इस ब्राउज़र में माइक उपलब्ध नहीं है — आप सीधे ऊपर वाक्य टाइप करके Parse कर सकते हैं।'
                    : 'Browser speech API unavailable here — type a sentence above to parse locally.'}
                </p>
              )}
              {voiceError && <p className="mt-1.5 text-[11px] font-medium text-red-700">{voiceError}</p>}
              {parsedPreview && parsedPreview.matchedFields.length > 0 && (
                <div className="mt-3 rounded-xl border border-[#0B3D2E]/20 bg-white p-3 text-xs space-y-1.5">
                  <p className="font-semibold text-[#0B3D2E]">
                    {isHi ? 'पहचाना गया विवरण (पुष्टि करें):' : 'Detected fields (confirm to apply):'}
                  </p>
                  {parsedPreview.clientName && <p>• Client: <strong>{parsedPreview.clientName}</strong></p>}
                  {parsedPreview.projectLocation && <p>• Location: <strong>{parsedPreview.projectLocation}</strong></p>}
                  {parsedPreview.advancePercent !== undefined && <p>• Advance: <strong>{parsedPreview.advancePercent}%</strong></p>}
                  {parsedPreview.gstPercent !== undefined && <p>• GST: <strong>{parsedPreview.gstPercent}%</strong></p>}
                  {parsedPreview.item && (
                    <p>
                      • Item: <strong>{parsedPreview.item.description}</strong> — {parsedPreview.item.quantity}{' '}
                      {parsedPreview.item.unit} × ₹{parsedPreview.item.rate}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={applyParsedVoice}
                    className="mt-1 inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#0B3D2E] px-3 py-1 text-xs font-semibold text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {isHi ? 'कोटेशन में जोड़ें' : 'Apply to Quotation'}
                  </button>
                </div>
              )}
            </div>

            {/* Template & Document Header Card */}
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-[#0B3D2E]">
                  {isHi ? 'दस्तावेज़ व टेम्पलेट सेटिंग' : 'Document & Template Settings'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setPast([]);
                    setFuture([]);
                    setDoc(createBlankDocument(doc.templateId));
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B3D2E] hover:underline"
                >
                  <FilePlus2 className="h-3.5 w-3.5" />
                  {isHi ? 'नया खाली ड्राफ्ट' : 'New Blank'}
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  {isHi ? 'दस्तावेज़ प्रकार' : 'Document Type'}
                  <select
                    value={doc.docType}
                    onChange={(e) =>
                      updateDoc((prev) => ({ ...prev, docType: e.target.value as QuotationDocType }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-2 text-xs font-semibold text-[#202522]"
                  >
                    {DOCUMENT_TYPES_LIST.map((dt) => (
                      <option key={dt} value={dt}>
                        {dt}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  {isHi ? 'टेम्पलेट डिज़ाइन' : 'Template Design'}
                  <select
                    value={doc.templateId}
                    onChange={(e) =>
                      updateDoc((prev) =>
                        ensureMandatoryTerms({ ...prev, templateId: e.target.value }),
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-2 text-xs font-semibold text-[#202522]"
                  >
                    {QUOTATION_TEMPLATES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {isHi ? t.nameHi : t.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  {isHi ? 'कोटेशन संख्या' : 'Quote No.'}
                  <input
                    type="text"
                    value={doc.quoteNumber}
                    onChange={(e) => updateDoc((prev) => ({ ...prev, quoteNumber: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono-num text-xs"
                  />
                </label>
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  {isHi ? 'दिनांक' : 'Issue Date'}
                  <input
                    type="date"
                    value={doc.issueDate}
                    onChange={(e) => updateDoc((prev) => ({ ...prev, issueDate: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono-num text-xs"
                  />
                </label>
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  {isHi ? 'वैध तिथि' : 'Valid Until'}
                  <input
                    type="date"
                    value={doc.validUntil}
                    onChange={(e) => updateDoc((prev) => ({ ...prev, validUntil: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono-num text-xs"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-3 pt-1 text-[11px]">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={doc.showSummaryPage}
                    onChange={(e) =>
                      updateDoc((prev) => ({ ...prev, showSummaryPage: e.target.checked }))
                    }
                  />
                  {isHi ? 'अलग सारांश पेज जोड़ें' : 'Add Summary Page'}
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={doc.includePageNumbers}
                    onChange={(e) =>
                      updateDoc((prev) => ({ ...prev, includePageNumbers: e.target.checked }))
                    }
                  />
                  {isHi ? 'पेज नंबर' : 'Page Numbers'}
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={doc.docLang === 'hi'}
                    onChange={(e) =>
                      updateDoc((prev) => ({ ...prev, docLang: e.target.checked ? 'hi' : 'en' }))
                    }
                  />
                  {isHi ? 'प्रिंट लेबल हिंदी में' : 'Print labels in Hindi'}
                </label>
              </div>

              {editorMode === 'advanced' && (
                <div className="grid gap-3 border-t border-[#E4E0D8] pt-3 sm:grid-cols-3">
                  <label className="text-[11px] font-medium text-[#5F5D57]">
                    {isHi ? 'फ़ॉन्ट' : 'Font'}
                    <select
                      value={doc.fontFamily}
                      onChange={(e) =>
                        updateDoc((prev) => ({
                          ...prev,
                          fontFamily: e.target.value as 'sans' | 'serif' | 'mono',
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2 py-1.5 text-xs"
                    >
                      <option value="sans">Modern Sans</option>
                      <option value="serif">Classic Serif</option>
                      <option value="mono">Technical Mono</option>
                    </select>
                  </label>
                  <label className="text-[11px] font-medium text-[#5F5D57]">
                    {isHi ? 'प्राइमरी रंग' : 'Primary Color'}
                    <input
                      type="color"
                      value={doc.customPrimaryColor || activeTemplate.primaryColor}
                      onChange={(e) =>
                        updateDoc((prev) => ({ ...prev, customPrimaryColor: e.target.value }))
                      }
                      className="mt-1 h-8 w-full cursor-pointer rounded border border-[#D8D3C8]"
                    />
                  </label>
                  <label className="text-[11px] font-medium text-[#5F5D57]">
                    {isHi ? 'एक्सेंट रंग' : 'Accent Color'}
                    <input
                      type="color"
                      value={doc.customAccentColor || activeTemplate.accentColor}
                      onChange={(e) =>
                        updateDoc((prev) => ({ ...prev, customAccentColor: e.target.value }))
                      }
                      className="mt-1 h-8 w-full cursor-pointer rounded border border-[#D8D3C8]"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Company Details & Logo/Stamp */}
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-4 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#0B3D2E]">
                {isHi ? 'आपकी कंपनी का विवरण' : 'Your Business Details'}
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder={isHi ? 'कंपनी / फ़र्म नाम' : 'Company / Firm Name'}
                  value={doc.companyName}
                  onChange={(e) => updateDoc((p) => ({ ...p, companyName: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder={isHi ? 'प्रोप्राइटर / नाम' : 'Proprietor / Name'}
                  value={doc.proprietorName}
                  onChange={(e) => updateDoc((p) => ({ ...p, proprietorName: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder={isHi ? 'मोबाइल / WhatsApp' : 'Phone / WhatsApp'}
                  value={doc.companyPhone}
                  onChange={(e) => updateDoc((p) => ({ ...p, companyPhone: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs font-mono-num"
                />
                <input
                  type="email"
                  placeholder={isHi ? 'ईमेल पता' : 'Email Address'}
                  value={doc.companyEmail}
                  onChange={(e) => updateDoc((p) => ({ ...p, companyEmail: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder={isHi ? 'पूरा पता' : 'Business Address'}
                  value={doc.companyAddress}
                  onChange={(e) => updateDoc((p) => ({ ...p, companyAddress: e.target.value }))}
                  className="sm:col-span-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                {editorMode === 'advanced' && (
                  <>
                    <input
                      type="text"
                      placeholder="GSTIN (optional)"
                      value={doc.companyGstin}
                      onChange={(e) => updateDoc((p) => ({ ...p, companyGstin: e.target.value }))}
                      className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs font-mono-num"
                    />
                    <input
                      type="text"
                      placeholder="Website (optional)"
                      value={doc.companyWebsite}
                      onChange={(e) => updateDoc((p) => ({ ...p, companyWebsite: e.target.value }))}
                      className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Bank Name / A/C / IFSC (optional)"
                      value={doc.bankDetails}
                      onChange={(e) => updateDoc((p) => ({ ...p, bankDetails: e.target.value }))}
                      className="sm:col-span-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                    />
                  </>
                )}
              </div>

              <QuotationLogoSettingsCard
                doc={doc}
                isHi={isHi}
                onUpdate={updateDoc}
                onNotify={showNotice}
              />

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => stampInputRef.current?.click()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1 text-[11px] font-semibold text-[#202522]"
                >
                  <Upload className="h-3 w-3" />
                  {doc.stampDataUrl ? (isHi ? 'स्टैम्प बदलें' : 'Change Stamp') : (isHi ? 'स्टैम्प अपलोड (वैकल्पिक)' : 'Upload Stamp (Optional)')}
                </button>
                {doc.stampDataUrl && (
                  <button
                    type="button"
                    onClick={() => updateDoc((p) => ({ ...p, stampDataUrl: '' }))}
                    className="text-[11px] font-semibold text-red-700"
                  >
                    {isHi ? 'स्टैम्प हटाएँ' : 'Clear Stamp'}
                  </button>
                )}
                <input
                  ref={stampInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleImageUpload(e, 'stampDataUrl')}
                  className="hidden"
                />
              </div>
            </div>

            {/* Client & Project Details */}
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-4 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#0B3D2E]">
                {isHi ? 'ग्राहक व प्रोजेक्ट विवरण' : 'Client & Project Details'}
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder={isHi ? 'ग्राहक / संस्था का नाम' : 'Client / Organization Name'}
                  value={doc.clientName}
                  onChange={(e) => updateDoc((p) => ({ ...p, clientName: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder={isHi ? 'प्रोजेक्ट नाम' : 'Project Name'}
                  value={doc.projectName}
                  onChange={(e) => updateDoc((p) => ({ ...p, projectName: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder={isHi ? 'ग्राहक मोबाइल / फ़ोन' : 'Client Phone (optional)'}
                  value={doc.clientPhone}
                  onChange={(e) => updateDoc((p) => ({ ...p, clientPhone: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs font-mono-num"
                />
                <input
                  type="email"
                  placeholder={isHi ? 'ग्राहक ईमेल (वैकल्पिक)' : 'Client Email (optional)'}
                  value={doc.clientEmail}
                  onChange={(e) => updateDoc((p) => ({ ...p, clientEmail: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder={isHi ? 'बिलिंग पता' : 'Billing Address'}
                  value={doc.billingAddress}
                  onChange={(e) => updateDoc((p) => ({ ...p, billingAddress: e.target.value }))}
                  className="sm:col-span-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder={isHi ? 'प्रोजेक्ट साइट का पता' : 'Project Site Address (optional)'}
                  value={doc.siteAddress}
                  onChange={(e) => updateDoc((p) => ({ ...p, siteAddress: e.target.value }))}
                  className="sm:col-span-2 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder={isHi ? 'विषय (वैकल्पिक)' : 'Subject line (optional)'}
                  value={doc.subject}
                  onChange={(e) => updateDoc((p) => ({ ...p, subject: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder={isHi ? 'अनुमानित कार्य अवधि (उदा. 45 दिन)' : 'Estimated Duration (e.g. 45 Days)'}
                  value={doc.projectDuration}
                  onChange={(e) => updateDoc((p) => ({ ...p, projectDuration: e.target.value }))}
                  className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* Sections & Dynamic Item Table */}
            <div className="space-y-4">
              {doc.sections.map((sec, sIdx) => (
                <div
                  key={sec.id}
                  className="rounded-2xl border border-[#E4E0D8] bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => updateSection(sec.id, { title: e.target.value })}
                      className="flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-bold text-[#0B3D2E]"
                    />
                    {sIdx > 0 && (
                      <label className="inline-flex items-center gap-1 text-[10.5px] text-[#5F5D57]">
                        <input
                          type="checkbox"
                          checked={Boolean(sec.pageBreakBefore)}
                          onChange={(e) =>
                            updateSection(sec.id, { pageBreakBefore: e.target.checked })
                          }
                        />
                        {isHi ? 'नया पेज' : 'New Page'}
                      </label>
                    )}
                    {doc.sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSection(sec.id)}
                        className="rounded p-1.5 text-red-700 hover:bg-red-50"
                        title="Remove section"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {sec.items.map((item, idx) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#EDEAE2] bg-[#FAF9F6] p-3 space-y-2"
                      >
                        <div className="flex items-start gap-2">
                          <span className="mt-1.5 font-mono-num text-[11px] font-bold text-[#707873]">
                            {idx + 1}.
                          </span>
                          <input
                            type="text"
                            placeholder={isHi ? 'कार्य विवरण' : 'Item description'}
                            value={item.description}
                            onChange={(e) =>
                              updateItem(sec.id, item.id, { description: e.target.value })
                            }
                            className="flex-1 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 text-xs font-medium"
                          />
                          <div className="flex gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => moveItem(sec.id, idx, -1)}
                              disabled={idx === 0}
                              className="rounded border border-[#D8D3C8] bg-white p-1 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveItem(sec.id, idx, 1)}
                              disabled={idx === sec.items.length - 1}
                              className="rounded border border-[#D8D3C8] bg-white p-1 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateItem(sec.id, item)}
                              className="rounded border border-[#D8D3C8] bg-white p-1"
                              title="Duplicate row"
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(sec.id, item.id)}
                              className="rounded border border-red-200 bg-white p-1 text-red-700"
                              title="Delete row"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                          <label className="text-[10px] text-[#707873]">
                            {isHi ? 'मात्रा' : 'Qty'}
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={item.quantity}
                              onChange={(e) =>
                                updateItem(sec.id, item.id, { quantity: Number(e.target.value) || 0 })
                              }
                              className="mt-0.5 w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 font-mono-num text-xs text-[#202522]"
                            />
                          </label>
                          <label className="text-[10px] text-[#707873]">
                            {isHi ? 'इकाई' : 'Unit'}
                            <input
                              type="text"
                              value={item.unit}
                              onChange={(e) => updateItem(sec.id, item.id, { unit: e.target.value })}
                              className="mt-0.5 w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 text-xs text-[#202522]"
                            />
                          </label>
                          <label className="text-[10px] text-[#707873]">
                            {isHi ? 'दर (₹)' : 'Rate (₹)'}
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={item.rate}
                              onChange={(e) =>
                                updateItem(sec.id, item.id, { rate: Number(e.target.value) || 0 })
                              }
                              className="mt-0.5 w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 font-mono-num text-xs text-[#202522]"
                            />
                          </label>
                          <div className="flex flex-col justify-end text-right">
                            <span className="text-[10px] text-[#707873]">Amount</span>
                            <span className="font-mono-num text-xs font-bold text-[#0B3D2E]">
                              {formatINR(
                                (Number(item.quantity) || 0) *
                                  (Number(item.rate) || 0) *
                                  (1 - (Number(item.discountPct) || 0) / 100),
                              )}
                            </span>
                          </div>
                        </div>

                        {editorMode === 'advanced' && (
                          <div className="grid gap-2 sm:grid-cols-3">
                            <input
                              type="text"
                              placeholder={isHi ? 'विनिर्देश / ब्रांड' : 'Specification'}
                              value={item.specification}
                              onChange={(e) =>
                                updateItem(sec.id, item.id, { specification: e.target.value })
                              }
                              className="rounded border border-[#D8D3C8] bg-white px-2 py-1 text-[11px]"
                            />
                            <input
                              type="number"
                              min="0"
                              max="100"
                              placeholder="Disc %"
                              value={item.discountPct}
                              onChange={(e) =>
                                updateItem(sec.id, item.id, { discountPct: Number(e.target.value) || 0 })
                              }
                              className="rounded border border-[#D8D3C8] bg-white px-2 py-1 font-mono-num text-[11px]"
                            />
                            <input
                              type="number"
                              min="0"
                              max="28"
                              placeholder="GST %"
                              value={item.gstPct}
                              onChange={(e) =>
                                updateItem(sec.id, item.id, { gstPct: Number(e.target.value) || 0 })
                              }
                              className="rounded border border-[#D8D3C8] bg-white px-2 py-1 font-mono-num text-[11px]"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => addItem(sec.id)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-dashed border-[#0B3D2E] px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#0B3D2E]/5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {isHi ? 'आइटम पंक्ति जोड़ें' : 'Add Item Row'}
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={addSection}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#0B3D2E] bg-white px-4 py-2 text-xs font-semibold text-[#0B3D2E] hover:bg-[#0B3D2E]/5"
              >
                <Plus className="h-4 w-4" />
                {isHi ? 'नया अनुभाग / नया पेज जोड़ें' : 'Add New Section / Page'}
              </button>
            </div>

            {/* Tax, Charges, Terms & Signatures */}
            <div className="rounded-2xl border border-[#E4E0D8] bg-white p-4 space-y-4">
              <h2 className="font-display text-sm font-bold text-[#0B3D2E]">
                {isHi ? 'वैकल्पिक GST, भुगतान व हस्ताक्षर' : 'Optional GST, Payment & Signatures'}
              </h2>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  GST Mode
                  <select
                    value={doc.taxMode}
                    onChange={(e) => {
                      const mode = e.target.value as TaxMode;
                      updateDoc((p) => ({
                        ...p,
                        taxMode: mode,
                        showGstColumn: mode !== 'none',
                      }));
                    }}
                    className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2 py-1.5 text-xs"
                  >
                    <option value="none">{isHi ? 'GST नहीं' : 'No GST'}</option>
                    <option value="exclusive">{isHi ? 'GST अतिरिक्त (Excl.)' : 'GST Exclusive'}</option>
                    <option value="inclusive">{isHi ? 'GST शामिल (Incl.)' : 'GST Inclusive'}</option>
                  </select>
                </label>
                {doc.taxMode !== 'none' && (
                  <>
                    <label className="text-[11px] font-medium text-[#5F5D57]">
                      Tax Split
                      <select
                        value={doc.taxSplit}
                        onChange={(e) =>
                          updateDoc((p) => ({ ...p, taxSplit: e.target.value as TaxSplit }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2 py-1.5 text-xs"
                      >
                        <option value="cgst_sgst">CGST + SGST</option>
                        <option value="igst">IGST</option>
                      </select>
                    </label>
                    <label className="text-[11px] font-medium text-[#5F5D57]">
                      Default GST %
                      <input
                        type="number"
                        min="0"
                        max="28"
                        value={doc.defaultGstPct}
                        onChange={(e) => {
                          const g = Number(e.target.value) || 0;
                          updateDoc((p) => ({
                            ...p,
                            defaultGstPct: g,
                            sections: p.sections.map((s) => ({
                              ...s,
                              items: s.items.map((it) => ({ ...it, gstPct: g })),
                            })),
                          }));
                        }}
                        className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2 py-1.5 font-mono-num text-xs"
                      />
                    </label>
                  </>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  {isHi ? 'कुल छूट (₹)' : 'Global Discount (₹)'}
                  <input
                    type="number"
                    min="0"
                    value={doc.globalDiscountAmount}
                    onChange={(e) =>
                      updateDoc((p) => ({ ...p, globalDiscountAmount: Number(e.target.value) || 0 }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono-num text-xs"
                  />
                </label>
                <label className="text-[11px] font-medium text-[#5F5D57]">
                  {isHi ? 'अतिरिक्त शुल्क (₹)' : 'Additional Charges (₹)'}
                  <input
                    type="number"
                    min="0"
                    value={doc.additionalCharges}
                    onChange={(e) =>
                      updateDoc((p) => ({ ...p, additionalCharges: Number(e.target.value) || 0 }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 font-mono-num text-xs"
                  />
                </label>
              </div>

              {/* Custom Advance Payment & Flexible Payment Schedule */}
              <div className="space-y-3 border-t border-[#E4E0D8] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
                      {isHi ? 'कस्टम अग्रिम भुगतान और शेड्यूल' : 'Custom Advance Payment & Schedule'}
                    </h3>
                    <p className="text-[10.5px] text-[#707873]">
                      {isHi
                        ? 'कोई तय 25/50/25 बाध्यता नहीं — अपनी सुविधा अनुसार % या ₹ अग्रिम और किस्तें सेट करें।'
                        : 'No fixed 25/50/25 forced — choose custom % or fixed ₹ advance and any instalment plan.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPaymentPctUnlocked((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-[10.5px] font-semibold text-[#202522] hover:border-[#0B3D2E]"
                    >
                      {paymentPctUnlocked ? <Unlock className="h-3 w-3 text-[#C99A35]" /> : <Lock className="h-3 w-3 text-[#0B3D2E]" />}
                      {paymentPctUnlocked
                        ? isHi ? '% लॉक करें' : 'Lock %'
                        : isHi ? '% संपादित करें' : 'Edit %'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentPctUnlocked(true);
                        updateDoc((p) => ({
                          ...p,
                          advanceMode: 'percent',
                          advancePercent: 25,
                          paymentPlanPreset: 'three_stage',
                          paymentSchedule: getStandardPaymentMilestones(p.docLang === 'hi' ? 'hi' : 'en'),
                        }));
                        showNotice(isHi ? 'मानक 25% / 50% / 25% लोड हुआ।' : 'Loaded standard 25% / 50% / 25% preset.');
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-[#0B3D2E]/40 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {isHi ? '25/50/25 प्रीसेट' : '25/50/25 Preset'}
                    </button>
                  </div>
                </div>

                {/* Advance Mode + Quick Chips */}
                <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#202522]">
                      {isHi ? 'अग्रिम भुगतान प्रकार' : 'Advance Calculation Mode'}
                    </span>
                    <div className="inline-flex rounded-lg border border-[#D8D3C8] bg-white p-0.5 text-[10.5px] font-semibold">
                      <button
                        type="button"
                        onClick={() => updateDoc((p) => ({ ...p, advanceMode: 'percent' }))}
                        className={`rounded-md px-2.5 py-1 ${
                          advanceSummary.advanceMode === 'percent'
                            ? 'bg-[#0B3D2E] text-white'
                            : 'text-[#5F5D57]'
                        }`}
                      >
                        {isHi ? 'प्रतिशत (%)' : 'Percentage (%)'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            advanceMode: 'fixed',
                            advanceFixedAmount:
                              p.advanceFixedAmount && p.advanceFixedAmount > 0
                                ? p.advanceFixedAmount
                                : Math.round(advanceSummary.advancePayable),
                          }))
                        }
                        className={`rounded-md px-2.5 py-1 ${
                          advanceSummary.advanceMode === 'fixed'
                            ? 'bg-[#0B3D2E] text-white'
                            : 'text-[#5F5D57]'
                        }`}
                      >
                        {isHi ? 'निश्चित राशि (₹)' : 'Fixed Amount (₹)'}
                      </button>
                    </div>
                  </div>

                  {/* Quick Advance % Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[0, 10, 20, 25, 30, 50].map((pct) => {
                      const active =
                        advanceSummary.advanceMode === 'percent' &&
                        Math.abs(advanceSummary.advanceEffectivePct - pct) < 0.2;
                      return (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => {
                            setPaymentPctUnlocked(true);
                            updateDoc((p) => {
                              const dl = p.docLang === 'hi' ? 'hi' : 'en';
                              const preset = p.paymentPlanPreset || 'three_stage';
                              let nextSchedule = p.paymentSchedule;
                              if (preset === 'two_stage' || pct === 0) {
                                nextSchedule = buildTwoStageSchedule(pct, dl);
                              } else if (preset === 'three_stage') {
                                const rem = 100 - pct;
                                const mid = Math.round(rem / 2);
                                nextSchedule = buildThreeStageSchedule(pct, mid, dl);
                              }
                              return {
                                ...p,
                                advanceMode: 'percent',
                                advancePercent: pct,
                                paymentSchedule: nextSchedule,
                              };
                            });
                          }}
                          className={`rounded-md border px-2.5 py-1 font-mono-num text-[11px] font-bold transition-colors ${
                            active
                              ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                              : 'border-[#D8D3C8] bg-white text-[#202522] hover:border-[#0B3D2E]'
                          }`}
                        >
                          {pct}%
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {advanceSummary.advanceMode === 'percent' ? (
                      <label className="text-[11px] font-medium text-[#5F5D57]">
                        {isHi ? 'कस्टम अग्रिम (%)' : 'Custom Advance (%)'}
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="any"
                          value={doc.advancePercent ?? advanceSummary.advanceEffectivePct}
                          onChange={(e) => {
                            const pct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                            updateDoc((p) => {
                              const dl = p.docLang === 'hi' ? 'hi' : 'en';
                              const preset = p.paymentPlanPreset || 'three_stage';
                              let nextSchedule = p.paymentSchedule;
                              if (preset === 'two_stage' || pct === 0) {
                                nextSchedule = buildTwoStageSchedule(pct, dl);
                              } else if (preset === 'three_stage') {
                                const rem = Math.max(0, 100 - pct);
                                const mid = Math.round((rem / 2) * 100) / 100;
                                nextSchedule = buildThreeStageSchedule(pct, mid, dl);
                              }
                              return {
                                ...p,
                                advanceMode: 'percent',
                                advancePercent: pct,
                                paymentSchedule: nextSchedule,
                              };
                            });
                          }}
                          className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 font-mono-num text-xs font-bold text-[#0B3D2E]"
                        />
                      </label>
                    ) : (
                      <label className="text-[11px] font-medium text-[#5F5D57]">
                        {isHi ? 'निश्चित अग्रिम राशि (₹)' : 'Custom Fixed Advance (₹)'}
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={doc.advanceFixedAmount ?? 0}
                          onChange={(e) => {
                            const amt = Math.max(0, Number(e.target.value) || 0);
                            updateDoc((p) => {
                              const dl = p.docLang === 'hi' ? 'hi' : 'en';
                              const pct =
                                totals.grandTotal > 0
                                  ? Math.min(100, Math.round((amt / totals.grandTotal) * 10000) / 100)
                                  : 0;
                              const preset = p.paymentPlanPreset || 'two_stage';
                              const nextSchedule =
                                preset === 'three_stage'
                                  ? buildThreeStageSchedule(
                                      pct,
                                      Math.round(((100 - pct) / 2) * 100) / 100,
                                      dl,
                                    )
                                  : buildTwoStageSchedule(pct, dl);
                              return {
                                ...p,
                                advanceMode: 'fixed',
                                advanceFixedAmount: amt,
                                advancePercent: pct,
                                paymentSchedule: nextSchedule,
                              };
                            });
                          }}
                          className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 font-mono-num text-xs font-bold text-[#0B3D2E]"
                        />
                      </label>
                    )}

                    <label className="text-[11px] font-medium text-[#5F5D57]">
                      {isHi ? 'प्राप्त राशि — मैनुअल (₹, वैकल्पिक)' : 'Amount Received — Manual (₹, optional)'}
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={doc.amountReceived ?? 0}
                        onChange={(e) =>
                          updateDoc((p) => ({
                            ...p,
                            amountReceived: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 font-mono-num text-xs text-[#202522]"
                      />
                    </label>
                  </div>

                  {advanceSummary.exceedsGrandTotal && (
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {isHi
                        ? `चेतावनी: अग्रिम राशि कुल राशि (${formatINR(totals.grandTotal)}) से अधिक है — गणना में इसे सीमित कर दिया गया है।`
                        : `Warning: Advance exceeds grand total (${formatINR(totals.grandTotal)}) and has been clamped.`}
                    </p>
                  )}

                  {/* Plan Preset Selector */}
                  <div className="grid grid-cols-3 gap-1.5 pt-1 text-[10.5px] font-semibold">
                    {(
                      [
                        {
                          id: 'two_stage',
                          label: isHi ? 'अग्रिम + अंतिम' : 'Advance + Final',
                        },
                        {
                          id: 'three_stage',
                          label: isHi ? 'अग्रिम + मध्य + अंतिम' : 'Adv + Mid + Final',
                        },
                        {
                          id: 'custom',
                          label: isHi ? 'कस्टम किस्तें' : 'Custom Milestones',
                        },
                      ] as const
                    ).map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => {
                          setPaymentPctUnlocked(true);
                          updateDoc((p) => {
                            const dl = p.docLang === 'hi' ? 'hi' : 'en';
                            const advPct = Math.max(
                              0,
                              Math.min(100, advanceSummary.advanceEffectivePct),
                            );
                            if (plan.id === 'two_stage') {
                              return {
                                ...p,
                                paymentPlanPreset: 'two_stage',
                                paymentSchedule: buildTwoStageSchedule(advPct, dl),
                              };
                            }
                            if (plan.id === 'three_stage') {
                              const rem = Math.max(0, 100 - advPct);
                              const mid = Math.round((rem / 2) * 100) / 100;
                              return {
                                ...p,
                                paymentPlanPreset: 'three_stage',
                                paymentSchedule: buildThreeStageSchedule(advPct, mid, dl),
                              };
                            }
                            return { ...p, paymentPlanPreset: 'custom' };
                          });
                        }}
                        className={`rounded-lg border px-2 py-1.5 ${
                          (doc.paymentPlanPreset || 'three_stage') === plan.id
                            ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                            : 'border-[#D8D3C8] bg-white text-[#202522]'
                        }`}
                      >
                        {plan.label}
                      </button>
                    ))}
                  </div>

                  {/* Live Advance Summary Strip */}
                  <div className="grid grid-cols-2 gap-2 border-t border-[#E4E0D8] pt-2 text-[11px] sm:grid-cols-4">
                    <div>
                      <span className="block text-[9.5px] uppercase text-[#707873]">
                        {isHi ? 'कुल राशि' : 'Grand Total'}
                      </span>
                      <span className="font-mono-num font-bold text-[#0B3D2E]">
                        {formatINR(totals.grandTotal)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9.5px] uppercase text-[#707873]">
                        {isHi ? `अग्रिम (${advanceSummary.advanceEffectivePct}%)` : `Advance (${advanceSummary.advanceEffectivePct}%)`}
                      </span>
                      <span className="font-mono-num font-bold text-[#0B3D2E]">
                        {formatINR(advanceSummary.advancePayable)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9.5px] uppercase text-[#707873]">
                        {isHi ? 'प्राप्त (मैनुअल)' : 'Received (Manual)'}
                      </span>
                      <span className="font-mono-num font-bold text-emerald-800">
                        {formatINR(advanceSummary.amountReceived)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9.5px] uppercase text-[#707873]">
                        {isHi ? 'शेष राशि' : 'Remaining'}
                      </span>
                      <span className="font-mono-num font-bold text-[#202522]">
                        {formatINR(
                          advanceSummary.amountReceived > 0
                            ? advanceSummary.remainingAfterReceived
                            : advanceSummary.remainingAfterAdvance,
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {doc.paymentSchedule.map((pm, idx) => {
                    const computedAmt = paymentAllocation.items[idx]?.amount ?? 0;
                    return (
                      <div
                        key={pm.id}
                        className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-2.5 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num text-[11px] font-bold text-[#0B3D2E]">
                            {idx + 1}.
                          </span>
                          <input
                            type="text"
                            value={pm.label}
                            onChange={(e) =>
                              updateDoc((p) => ({
                                ...p,
                                paymentSchedule: p.paymentSchedule.map((x) =>
                                  x.id === pm.id ? { ...x, label: e.target.value } : x,
                                ),
                              }))
                            }
                            placeholder={isHi ? 'चरण का नाम' : 'Milestone title'}
                            className="min-w-[120px] flex-1 rounded border border-[#D8D3C8] bg-white px-2 py-1 text-xs font-semibold text-[#202522]"
                          />
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="any"
                              disabled={!paymentPctUnlocked}
                              value={pm.percent}
                              onChange={(e) =>
                                updateDoc((p) => ({
                                  ...p,
                                  paymentPlanPreset: 'custom',
                                  paymentSchedule: p.paymentSchedule.map((x) =>
                                    x.id === pm.id
                                      ? { ...x, percent: Math.max(0, Math.min(100, Number(e.target.value) || 0)) }
                                      : x,
                                  ),
                                }))
                              }
                              className="w-16 rounded border border-[#D8D3C8] bg-white px-2 py-1 text-right font-mono-num text-xs font-bold text-[#0B3D2E] disabled:bg-[#EDEAE2]/70 disabled:text-[#5F5D57]"
                            />
                            <span className="text-xs font-bold text-[#0B3D2E]">%</span>
                          </div>
                          <span className="min-w-[88px] text-right font-mono-num text-xs font-bold text-[#0B3D2E]">
                            {formatINR(computedAmt)}
                          </span>
                          {paymentPctUnlocked && doc.paymentSchedule.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateDoc((p) => ({
                                  ...p,
                                  paymentPlanPreset: 'custom',
                                  paymentSchedule: p.paymentSchedule.filter((x) => x.id !== pm.id),
                                }))
                              }
                              className="rounded border border-red-200 bg-white p-1 text-red-700"
                              title="Remove milestone"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={pm.dueNote}
                          onChange={(e) =>
                            updateDoc((p) => ({
                              ...p,
                              paymentSchedule: p.paymentSchedule.map((x) =>
                                x.id === pm.id ? { ...x, dueNote: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder={isHi ? 'भुगतान शर्त विवरण...' : 'Payment term description...'}
                          className="w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 text-[11px] text-[#5F5D57]"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1 font-mono-num font-bold ${
                      paymentValidation.isValid
                        ? 'text-emerald-800'
                        : paymentValidation.exceedsMax
                          ? 'text-red-700'
                          : 'text-amber-800'
                    }`}
                  >
                    {paymentValidation.isValid ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {isHi ? 'कुल योग:' : 'Total:'} {paymentValidation.totalPct}% = {formatINR(paymentAllocation.sumAmount)}
                    {!paymentValidation.isValid && (
                      <span className="font-sans font-semibold">
                        {' '}
                        ({paymentValidation.remainingPct > 0
                          ? `${paymentValidation.remainingPct}% ${isHi ? 'शेष' : 'remaining'}`
                          : `${Math.abs(paymentValidation.remainingPct)}% ${isHi ? 'अधिक (कुल 100% से अधिक नहीं होना चाहिए)' : 'over (must not exceed 100%)'}`})
                      </span>
                    )}
                  </span>

                  {paymentPctUnlocked && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDoc((p) => ({
                          ...p,
                          paymentPlanPreset: 'custom',
                          paymentSchedule: [
                            ...p.paymentSchedule,
                            {
                              id: `pm-${Date.now()}`,
                              label: 'New Stage',
                              percent: Math.max(0, paymentValidation.remainingPct),
                              dueNote: 'Payable as per agreed work stage.',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded border border-dashed border-[#0B3D2E] px-2.5 py-1 text-[10.5px] font-semibold text-[#0B3D2E]"
                    >
                      <Plus className="h-3 w-3" />
                      {isHi ? 'चरण जोड़ें' : 'Add Stage'}
                    </button>
                  )}
                </div>
              </div>

              {/* Dual Signature Controls (No fake signatures inserted automatically) */}
              <div className="space-y-3 border-t border-[#E4E0D8] pt-3">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
                  {isHi ? 'हस्ताक्षर अनुभाग' : 'Signature Section'}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#0B3D2E]">
                        {isHi ? `For ${doc.companyName || '[Company]'}` : `For ${doc.companyName || '[Company]'}`}
                      </span>
                      {doc.authorisedSignature.mode !== 'blank' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDoc((p) => ({
                              ...p,
                              authorisedSignature: {
                                ...p.authorisedSignature,
                                mode: 'blank',
                                imageDataUrl: '',
                              },
                            }))
                          }
                          className="text-[10px] font-semibold text-red-700 hover:underline"
                        >
                          {isHi ? 'हटाएँ' : 'Clear'}
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSigTarget('authorised')}
                      className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#0B3D2E] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0B3D2E] hover:bg-[#0B3D2E]/5"
                    >
                      <PenTool className="h-3 w-3" />
                      {isHi ? 'अधिकृत हस्ताक्षर' : 'Authorized Signature'} ({doc.authorisedSignature.mode})
                    </button>
                    <input
                      type="text"
                      placeholder={isHi ? 'नाम' : 'Name'}
                      value={doc.authorisedSignature.typedName}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          authorisedSignature: { ...p.authorisedSignature, typedName: e.target.value },
                        }))
                      }
                      className="w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 text-[11px]"
                    />
                    <input
                      type="text"
                      placeholder={isHi ? 'पद / Designation' : 'Designation'}
                      value={doc.authorisedSignature.designation}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          authorisedSignature: { ...p.authorisedSignature, designation: e.target.value },
                        }))
                      }
                      className="w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 text-[11px]"
                    />
                    <input
                      type="date"
                      value={doc.authorisedSignature.date}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          authorisedSignature: { ...p.authorisedSignature, date: e.target.value },
                        }))
                      }
                      className="w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 font-mono-num text-[11px]"
                    />
                  </div>

                  <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#202522]">
                        {isHi ? 'Customer Acceptance' : 'Customer Acceptance'}
                      </span>
                      {doc.clientSignature.mode !== 'blank' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDoc((p) => ({
                              ...p,
                              clientSignature: {
                                ...p.clientSignature,
                                mode: 'blank',
                                imageDataUrl: '',
                              },
                            }))
                          }
                          className="text-[10px] font-semibold text-red-700 hover:underline"
                        >
                          {isHi ? 'हटाएँ' : 'Clear'}
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSigTarget('client')}
                      className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#202522] hover:border-[#0B3D2E]"
                    >
                      <PenTool className="h-3 w-3 text-[#0B3D2E]" />
                      {isHi ? 'ग्राहक हस्ताक्षर' : 'Customer Signature'} ({doc.clientSignature.mode})
                    </button>
                    <input
                      type="text"
                      placeholder={isHi ? 'ग्राहक का नाम' : 'Name'}
                      value={doc.clientSignature.typedName}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          clientSignature: { ...p.clientSignature, typedName: e.target.value },
                        }))
                      }
                      className="w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 text-[11px]"
                    />
                    <input
                      type="text"
                      placeholder={isHi ? 'पद / संबंध (वैकल्पिक)' : 'Designation (optional)'}
                      value={doc.clientSignature.designation}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          clientSignature: { ...p.clientSignature, designation: e.target.value },
                        }))
                      }
                      className="w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 text-[11px]"
                    />
                    <input
                      type="date"
                      value={doc.clientSignature.date}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          clientSignature: { ...p.clientSignature, date: e.target.value },
                        }))
                      }
                      className="w-full rounded border border-[#D8D3C8] bg-white px-2 py-1 font-mono-num text-[11px]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-[#E4E0D8] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#0B3D2E]">
                    {isHi ? 'अन्य नियम एवं शर्तें (हर पंक्ति अलग नियम)' : 'Other Terms & Conditions (one per line)'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      updateDoc((p) => ({
                        ...p,
                        terms: getStandardTermsClauses(p.docLang === 'hi' ? 'hi' : 'en'),
                      }));
                      showNotice(isHi ? '11 मानक नियम रीसेट हुए।' : 'Loaded 11 standard editable clauses.');
                    }}
                    className="inline-flex items-center gap-1 rounded border border-[#D8D3C8] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {isHi ? '11 मानक नियम रीसेट' : 'Reset 11 Standard Clauses'}
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={doc.terms.join('\n')}
                  onChange={(e) =>
                    updateDoc((p) => ({
                      ...p,
                      terms: e.target.value
                        .split('\n')
                        .map((x) => x.trim())
                        .filter(Boolean),
                    }))
                  }
                  className="w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs leading-relaxed"
                />
                <p className="text-[10px] text-[#707873]">
                  {isHi
                    ? 'वारंटी नोट: जब तक आप स्पष्ट रूप से वारंटी अवधि न लिखें, कोई स्वचालित वारंटी लागू नहीं मानी जाएगी।'
                    : 'Warranty note: No warranty is claimed or implied unless you expressly enter warranty details above.'}
                </p>
              </div>

              {/* Save current design as reusable template */}
              <div className="flex gap-2 border-t border-[#E4E0D8] pt-3">
                <input
                  type="text"
                  value={customTplName}
                  onChange={(e) => setCustomTplName(e.target.value)}
                  placeholder={isHi ? 'कस्टम टेम्पलेट नाम...' : 'Save as custom template name...'}
                  className="flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleSaveAsTemplate}
                  className="rounded-lg border border-[#0B3D2E] px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
                >
                  {isHi ? 'टेम्पलेट सेव' : 'Save Template'}
                </button>
              </div>
            </div>

            <QuotationUpiAndSharePanel
              doc={doc}
              grandTotal={totals.grandTotal}
              isHi={isHi}
              upiUri={upiUri}
              upiQrDataUrl={upiQrDataUrl}
              previewPdf={previewPdf}
              onUpdate={updateDoc}
              onNotify={showNotice}
              onGeneratePdfIfNeeded={handleEnsurePdfResult}
            />
          </div>

          {/* RIGHT: Live A4 Preview */}
          <div className={`xl:col-span-7 ${showMobilePreview ? 'block' : 'hidden xl:block'}`}>
            <div ref={previewContainerRef} className="xl:sticky xl:top-20 space-y-3">
              <div className="print-hide flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4E0D8] bg-white px-4 py-2.5 text-xs">
                <span className="font-semibold text-[#0B3D2E]">
                  {isHi ? 'लाइव A4 प्रिव्यू' : 'Live A4 Preview'} ·{' '}
                  {isHi ? activeTemplate.nameHi : activeTemplate.name}
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-mono-num font-bold text-[#0B3D2E]">
                    {formatINR(totals.grandTotal)}
                  </span>
                  <button
                    type="button"
                    disabled={pdfBusy}
                    onClick={() => handleGeneratePdf('download')}
                    className="inline-flex items-center gap-1 rounded-md bg-[#0B3D2E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#072B20] disabled:opacity-60"
                  >
                    <Download className="h-3 w-3 text-[#C99A35]" />
                    PDF
                  </button>
                </div>
              </div>
              <QuotationPreviewSheet
                key={previewResetKey}
                doc={doc}
                upiQrDataUrl={activePdfQrSrc}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 20 TEMPLATES GALLERY */}
      {activeTab === 'templates' && (
        <div className="print-hide mt-6 space-y-6">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: isHi ? 'सभी (20)' : 'All (20)' },
                { id: 'contractor', label: isHi ? 'कॉन्ट्रैक्टर' : 'Contractor' },
                { id: 'painting', label: isHi ? 'पेंटिंग' : 'Painting' },
                { id: 'interior', label: isHi ? 'इंटीरियर / फर्नीचर' : 'Interior & Wood' },
                { id: 'construction', label: isHi ? 'कंस्ट्रक्शन' : 'Construction' },
                { id: 'estimate', label: isHi ? 'एस्टीमेट' : 'Estimate' },
                { id: 'invoice', label: isHi ? 'प्रोफॉर्मा / बिल' : 'Invoice' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTplFilter(f.id)}
                className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold ${
                  tplFilter === f.id
                    ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                    : 'border-[#D8D3C8] bg-white text-[#202522]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredTemplates.map((tpl) => {
              const selected = doc.templateId === tpl.id;
              return (
                <div
                  key={tpl.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white transition-colors ${
                    selected ? 'border-[#0B3D2E] ring-2 ring-[#0B3D2E]/20' : 'border-[#E4E0D8]'
                  }`}
                >
                  {/* Visual Mini Preview */}
                  <div
                    className="p-3 border-b border-[#E4E0D8]"
                    style={{
                      backgroundColor: tpl.visualStyle === 'premium-gold' ? '#17191A' : '#FAF9F6',
                    }}
                  >
                    <div
                      className="rounded px-2 py-1 text-[10px] font-bold"
                      style={{
                        backgroundColor: tpl.primaryColor,
                        color: tpl.visualStyle === 'premium-gold' ? tpl.accentColor : '#FFFFFF',
                      }}
                    >
                      {tpl.docType}
                    </div>
                    <div className="mt-2 space-y-1">
                      <div
                        className="h-2 w-full rounded-xs"
                        style={{ backgroundColor: tpl.tableHeaderBg, opacity: 0.9 }}
                      />
                      <div className="h-1.5 w-4/5 rounded-xs bg-black/15" />
                      <div className="h-1.5 w-3/5 rounded-xs bg-black/10" />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#202522]">
                        {isHi ? tpl.nameHi : tpl.name}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#707873]">
                        {isHi ? tpl.descriptionHi : tpl.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateDoc((prev) =>
                          ensureMandatoryTerms({
                            ...prev,
                            templateId: tpl.id,
                            docType: tpl.docType,
                            customPrimaryColor: undefined,
                            customAccentColor: undefined,
                          }),
                        );
                        setActiveTab('editor');
                        showNotice(`${isHi ? 'टेम्पलेट लागू:' : 'Applied template:'} ${tpl.name}`);
                      }}
                      className="mt-3 min-h-[36px] w-full rounded-lg bg-[#0B3D2E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#072B20]"
                    >
                      {isHi ? 'यह टेम्पलेट उपयोग करें' : 'Use Template'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {customTemplates.length > 0 && (
            <div className="space-y-3 border-t border-[#E4E0D8] pt-6">
              <h2 className="font-display text-lg font-bold text-[#0B3D2E]">
                {isHi ? 'मेरे सहेजे गए टेम्पलेट्स' : 'My Saved Custom Templates'}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {customTemplates.map((ct) => (
                  <div key={ct.id} className="rounded-xl border border-[#E4E0D8] bg-white p-4">
                    <p className="font-display text-sm font-bold text-[#202522]">{ct.name}</p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDoc(ensureMandatoryTerms({ ...JSON.parse(JSON.stringify(ct.doc)), id: `doc-${Date.now()}`, status: 'DRAFT' }));
                          setActiveTab('editor');
                        }}
                        className="flex-1 rounded-lg bg-[#0B3D2E] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        {isHi ? 'लोड करें' : 'Load'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomTemplates((prev) => prev.filter((x) => x.id !== ct.id))}
                        className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 6 DEMO SAMPLES */}
      {activeTab === 'samples' && (
        <div className="print-hide mt-6 space-y-5">
          <div className="rounded-xl border border-[#C99A35]/50 bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
            <strong>{isHi ? 'DEMO SAMPLE सूचना:' : 'DEMO SAMPLE Notice:'}</strong>{' '}
            {isHi
              ? 'ये 6 नमूने केवल संदर्भ के लिए हैं (पहला नमूना आपके अपलोड किए गए 4-पेज MN Paints Works PDF से ₹4,34,040 के सटीक जोड़ सहित है)। संपादन के लिए "कॉपी एडिट करें" दबाएँ।'
              : 'These 6 samples are read-only illustrative references (Sample A reproduces the exact 4-page MN Paints Works PDF totals: ₹1,26,940 + ₹1,21,340 + ₹1,85,760 = ₹4,34,040). Click "Edit a Copy" to customize.'}
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_QUOTATIONS.map((sample) => {
              const sTotal = computeQuotationTotals(sample).grandTotal;
              const sTpl = getTemplateById(sample.templateId);
              return (
                <article
                  key={sample.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E4E0D8] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded border border-[#C99A35]/60 bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                        DEMO SAMPLE
                      </span>
                      <span className="text-[11px] font-medium text-[#707873]">
                        {sample.sections.length} {sample.sections.length === 1 ? 'Section' : 'Sections'}
                        {sample.showSummaryPage ? ' + Summary' : ''}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-base font-bold text-[#202522]">
                      {sample.title.replace(/^DEMO SAMPLE\s*—\s*/i, '')}
                    </h3>
                    <p className="mt-1 text-xs text-[#707873]">
                      {sample.clientName} · {isHi ? sTpl.nameHi : sTpl.name}
                    </p>
                    <p className="mt-3 font-mono-num text-xl font-extrabold text-[#0B3D2E]">
                      {formatINR(sTotal)}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDoc(JSON.parse(JSON.stringify(sample)));
                        setActiveTab('editor');
                        setShowMobilePreview(true);
                      }}
                      className="flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
                    >
                      {isHi ? 'प्रिव्यू' : 'Preview'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = cloneSampleAsDraft(sample);
                        setDoc(copy);
                        setActiveTab('editor');
                        setShowMobilePreview(false);
                        showNotice(isHi ? 'सैंपल की एडिटेबल कॉपी खुल गई!' : 'Opened editable draft copy!');
                      }}
                      className="flex-1 rounded-lg bg-[#0B3D2E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#072B20]"
                    >
                      {isHi ? 'कॉपी एडिट करें' : 'Edit a Copy'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: SAVED DOCUMENTS DASHBOARD */}
      {activeTab === 'documents' && (
        <div className="print-hide mt-6 space-y-5">
          {/* Metrics Row */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
              <p className="text-xs text-[#707873]">{isHi ? 'कुल सहेजे गए दस्तावेज़' : 'Total Saved'}</p>
              <p className="mt-1 font-mono-num text-2xl font-bold text-[#0B3D2E]">{savedDocs.length}</p>
            </div>
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
              <p className="text-xs text-[#707873]">Draft</p>
              <p className="mt-1 font-mono-num text-2xl font-bold text-[#8A5A36]">
                {savedDocs.filter((d) => d.status === 'DRAFT').length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4E0D8] bg-white p-4">
              <p className="text-xs text-[#707873]">Final</p>
              <p className="mt-1 font-mono-num text-2xl font-bold text-[#0B3D2E]">
                {savedDocs.filter((d) => d.status === 'FINAL').length}
              </p>
            </div>
          </div>

          {/* Search & Backup Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E0D8] bg-white p-4">
            <div className="flex flex-1 flex-wrap items-center gap-2 min-w-[220px]">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#707873]" />
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder={isHi ? 'नाम या कोटेशन नंबर से खोजें...' : 'Search by client, title or quote no...'}
                  className="w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] py-2 pl-9 pr-3 text-xs"
                />
              </div>
              <select
                value={docStatusFilter}
                onChange={(e) =>
                  setDocStatusFilter(e.target.value as 'all' | DocumentLifecycleStatus)
                }
                className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold"
              >
                <option value="all">{isHi ? 'सभी स्थिति' : 'All Status'}</option>
                <option value="DRAFT">DRAFT</option>
                <option value="FINAL">FINAL</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => importJsonRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#202522]"
              >
                <Upload className="h-3.5 w-3.5" />
                {isHi ? 'JSON इम्पोर्ट' : 'Import JSON'}
              </button>
              <input
                ref={importJsonRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => downloadJson(savedDocs, 'mn-construction-quotations-backup.json')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                {isHi ? 'बैकअप JSON' : 'Export Backup'}
              </button>
            </div>
          </div>

          {filteredSavedDocs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8D3C8] bg-white p-10 text-center text-sm text-[#707873]">
              {isHi
                ? 'अभी कोई सहेजा गया कोटेशन नहीं मिला। एडिटर से "ड्राफ्ट सहेजें" दबाएँ।'
                : 'No saved quotations yet. Click "Save Draft" or "Save Final" from the editor.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSavedDocs.map((item) => {
                const total = computeQuotationTotals(item).grandTotal;
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4E0D8] bg-white p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            item.status === 'FINAL'
                              ? 'bg-[#0B3D2E] text-white'
                              : 'bg-[#EDEAE2] text-[#202522]'
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="font-mono-num text-xs text-[#707873]">
                          {item.quoteNumber}
                        </span>
                      </div>
                      {renamingId === item.id ? (
                        <div className="mt-1.5 flex gap-2">
                          <input
                            type="text"
                            value={renameText}
                            onChange={(e) => setRenameText(e.target.value)}
                            className="rounded border border-[#0B3D2E] px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setSavedDocs((prev) =>
                                prev.map((x) => (x.id === item.id ? { ...x, title: renameText.trim() || x.title } : x)),
                              );
                              setRenamingId(null);
                            }}
                            className="rounded bg-[#0B3D2E] px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <p className="mt-1 truncate font-display text-sm font-bold text-[#202522]">
                          {item.title}
                        </p>
                      )}
                      <p className="text-xs text-[#707873]">
                        {item.clientName || '—'} ·{' '}
                        <span className="font-mono-num font-bold text-[#0B3D2E]">
                          {formatINR(total)}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDoc(ensureMandatoryTerms(JSON.parse(JSON.stringify(item)) as QuotationDocument));
                          setActiveTab('editor');
                        }}
                        className="rounded-lg bg-[#0B3D2E] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        {isHi ? 'खोलें' : 'Open'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(item.id);
                          setRenameText(item.title);
                        }}
                        className="rounded-lg border border-[#D8D3C8] px-3 py-1.5 text-xs font-semibold"
                      >
                        {isHi ? 'नाम बदलें' : 'Rename'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const dup: QuotationDocument = {
                            ...JSON.parse(JSON.stringify(item)),
                            id: `doc-${Date.now()}`,
                            title: `${item.title} (Copy)`,
                            status: 'DRAFT',
                          };
                          setSavedDocs((prev) => [dup, ...prev]);
                        }}
                        className="rounded-lg border border-[#D8D3C8] px-3 py-1.5 text-xs font-semibold"
                      >
                        {isHi ? 'कॉपी' : 'Duplicate'}
                      </button>
                      {confirmDeleteId === item.id ? (
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSavedDocs((prev) => prev.filter((x) => x.id !== item.id));
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-lg bg-red-700 px-2.5 py-1.5 text-xs font-semibold text-white"
                          >
                            {isHi ? 'पुष्टि करें' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-[#D8D3C8] px-2.5 py-1.5 text-xs"
                          >
                            {isHi ? 'नहीं' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Signature Pad Modal */}
      <SignaturePadModal
        open={sigTarget !== null}
        title={
          sigTarget === 'client'
            ? isHi
              ? 'ग्राहक के हस्ताक्षर'
              : 'Client / Party Signature'
            : isHi
              ? 'अधिकृत हस्ताक्षर'
              : 'Authorised Signature'
        }
        lang={lang}
        value={sigTarget === 'client' ? doc.clientSignature : doc.authorisedSignature}
        onClose={() => setSigTarget(null)}
        onSave={(next) => {
          if (sigTarget === 'client') {
            updateDoc((p) => ({ ...p, clientSignature: next }));
          } else if (sigTarget === 'authorised') {
            updateDoc((p) => ({ ...p, authorisedSignature: next }));
          }
        }}
      />

      {/* In-App Real PDF Preview & iOS Safari Download Modal */}
      {showPdfModal && previewPdf && (
        <div
          className="print-hide fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="PDF Preview"
        >
          <div
            className={`flex w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E4E0D8] bg-white shadow-2xl ${
              isIOSDevice() ? 'max-h-[90vh]' : 'h-[90vh]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E0D8] bg-[#FAF9F6] px-4 py-3">
              <div className="min-w-0">
                <h2 className="truncate font-display text-sm font-bold text-[#0B3D2E] sm:text-base">
                  {previewPdf.filename}
                </h2>
                <p className="text-[11px] text-[#707873]">
                  {previewPdf.pageCount} {previewPdf.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                  {Math.max(1, Math.round(previewPdf.byteSize / 1024))} KB · A4 PDF
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canUseNativePdfShare() && (
                  <button
                    type="button"
                    onClick={handleShareReadyPdf}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#C99A35] px-3.5 py-1.5 text-xs font-bold text-[#0B3D2E] hover:brightness-95"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {isHi ? 'Save / Share PDF' : 'Save / Share PDF'}
                  </button>
                )}
                <a
                  href={previewPdf.blobUrl}
                  download={previewPdf.filename}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0B3D2E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#072B20]"
                >
                  <Download className="h-3.5 w-3.5 text-[#C99A35]" />
                  {isHi ? 'Download PDF' : 'Download PDF'}
                </a>
                <a
                  href={previewPdf.blobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#0B3D2E] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] hover:bg-[#EDEAE2]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {isHi ? 'Open PDF' : 'Open PDF'}
                </a>
                <button
                  type="button"
                  onClick={() => setShowPdfModal(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8D3C8] bg-white text-[#202522] hover:bg-[#EDEAE2]"
                  aria-label="Close PDF preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {isIOSDevice() ? (
              <div className="space-y-4 overflow-y-auto p-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B3D2E]/10 text-[#0B3D2E]">
                  <FileText className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-[#0B3D2E]">
                    {isHi ? 'आपका A4 PDF तैयार है' : 'Your A4 PDF is ready'}
                  </h3>
                  <p className="mx-auto max-w-md text-xs leading-relaxed text-[#5F5D57]">
                    {isHi
                      ? 'iPhone / iPad Safari में इनलाइन PDF स्क्रॉल ठीक से नहीं खुलता। PDF को Files ऐप में सेव करने या WhatsApp पर भेजने के लिए नीचे कोई एक बटन दबाएँ।'
                      : 'iPhone/iPad Safari does not display multi-page inline PDFs inside frames. Use one of the buttons below to save to Files, share via WhatsApp, or view all pages.'}
                  </p>
                </div>
                <div className="mx-auto flex max-w-sm flex-col gap-2.5">
                  {canUseNativePdfShare() && (
                    <button
                      type="button"
                      onClick={handleShareReadyPdf}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0B3D2E] px-4 py-2.5 text-sm font-bold text-white"
                    >
                      <Share2 className="h-4 w-4 text-[#C99A35]" />
                      {isHi ? 'Files में सेव / शेयर करें' : 'Save to Files / Share PDF'}
                    </button>
                  )}
                  <a
                    href={previewPdf.blobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#0B3D2E] bg-white px-4 py-2.5 text-sm font-bold text-[#0B3D2E]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {isHi ? 'नई टैब में PDF खोलें' : 'Open PDF in Safari Viewer'}
                  </a>
                  <a
                    href={previewPdf.blobUrl}
                    download={previewPdf.filename}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-[#202522]"
                  >
                    <Download className="h-4 w-4" />
                    {isHi ? 'सीधे डाउनलोड करें' : 'Direct Download PDF'}
                  </a>
                  <button
                    type="button"
                    onClick={() => triggerBrowserPrint()}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#D8D3C8] bg-white px-4 py-2 text-xs font-semibold text-[#5F5D57]"
                  >
                    <Printer className="h-4 w-4" />
                    {isHi ? 'Print PDF (विकल्प)' : 'Print PDF (Fallback)'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative flex-1 bg-[#E5E2DB]">
                <iframe
                  src={previewPdf.blobUrl}
                  title={previewPdf.filename}
                  className="h-full w-full border-0"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E0D8] bg-[#FAF9F6] px-4 py-2 text-[11px] text-[#5F5D57]">
              <span>
                {isHi
                  ? 'यदि डाउनलोड न शुरू हो तो "Open PDF" दबाएँ या "Print PDF" चुनकर Save as PDF करें।'
                  : 'If download does not start automatically, click "Open PDF" or use "Print PDF" -> Save as PDF.'}
              </span>
              <button
                type="button"
                onClick={() => triggerBrowserPrint()}
                className="font-semibold text-[#0B3D2E] hover:underline"
              >
                {isHi ? 'Print PDF' : 'Print PDF'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
