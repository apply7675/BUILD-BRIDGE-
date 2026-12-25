import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Columns2,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  FileSpreadsheet,
  HelpCircle,
  Loader2,
  MessageCircle,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Settings2,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import {
  ESTIMATOR_DISCLAIMER_EN,
  ESTIMATOR_DISCLAIMER_HI,
  ESTIMATOR_PRESETS,
  WORK_GROUPS,
  WORK_SUBCATEGORIES,
  getSubCategoryById,
  getWorkGroupMeta,
  type QualityTier,
  type WorkGroupId,
} from '../../data/costEstimatorCatalog';
import {
  CUSTOM_RATES_STORAGE_KEY,
  ESTIMATES_STORAGE_KEY,
  buildLineItemsForWork,
  computeEstimateTotals,
  createEstimateFromPreset,
  defaultAnswersForSubCategory,
  formatEstimateShareText,
  rebuildAllItems,
  type CostCategory,
  type CostLineItem,
  type ProjectEstimate,
  type ProjectWorkEntry,
  type SavedCustomRate,
} from '../../utils/costEstimatorEngine';
import {
  generateCostEstimatePdf,
  type GeneratedEstimatePdf,
} from '../../utils/costEstimatorPdf';
import {
  canUseNativePdfShare,
  isIOSDevice,
  scheduleBlobUrlRevoke,
  sharePdfFile,
  triggerSafePdfDownload,
} from '../../utils/pdfUtils';
import {
  downloadCsv,
  downloadJson,
  formatINR,
  triggerBrowserPrint,
} from '../../utils/toolExportHelpers';
import { GROUP_ICONS, SimpleWorkQuestionsCard } from './SimpleWorkQuestionsCard';

const CATEGORY_LABELS: Record<CostCategory, { hi: string; en: string }> = {
  material: { hi: 'सामग्री (Material)', en: 'Material' },
  labor: { hi: 'मज़दूरी (Labour)', en: 'Labour' },
  equipment: { hi: 'उपकरण / टूल्स', en: 'Equipment' },
  transport: { hi: 'ढुलाई / ट्रांसपोर्ट', en: 'Transport' },
  other: { hi: 'अन्य खर्च', en: 'Other' },
};

const CATEGORY_COLORS: Record<CostCategory, string> = {
  material: '#0B3D2E',
  labor: '#C99A35',
  equipment: '#4A6B5D',
  transport: '#8A5A36',
  other: '#7C827E',
};

const ESTIMATOR_FAQS: Array<{ id: string; qHi: string; qEn: string; aHi: string; aEn: string }> = [
  {
    id: 'faq-simple-use',
    qHi: 'मैं बिना निर्माण ज्ञान के खर्च कैसे निकालूँ?',
    qEn: 'How do I estimate cost without construction knowledge?',
    aHi: 'सिंपल मोड में केवल 1) काम चुनें, 2) कमरों की संख्या या क्षेत्रफल लिखें, 3) गुणवत्ता (Economy/Standard/Premium) चुनें, और 4) "खर्च निकालें" बटन दबाएँ। सभी ज़रूरी गणनाएँ अपने आप हो जाती हैं।',
    aEn: 'In Simple Mode, simply 1) pick a work card, 2) enter room count or area, 3) pick Economy/Standard/Premium, and 4) tap Calculate Estimate. Quantities and labour/material splits are calculated automatically.',
  },
  {
    id: 'faq-sample-rates',
    qHi: 'क्या ये दरें मेरे शहर का असली बाज़ार भाव हैं?',
    qEn: 'Are these built-in rates today’s actual local market prices?',
    aHi: 'नहीं। ये केवल शुरुआती योजना के लिए उदाहरण (Illustrative Sample) दरें हैं। असली खर्च शहर, ब्रांड, साइट की स्थिति और कारीगर पर निर्भर करता है। एडवांस्ड मोड में आप हर दर खुद बदल व सेव कर सकते हैं।',
    aEn: 'No. All built-in figures are strictly illustrative sample rates to help you plan. Final costs depend on your city, material brands, and contractor quotes. Switch to Advanced Mode to enter and save your own rates.',
  },
  {
    id: 'faq-multi-work',
    qHi: 'क्या एक ही प्रोजेक्ट में पेंटिंग, टाइल, प्लंबिंग और बिजली साथ जोड़ सकते हैं?',
    qEn: 'Can I combine painting, tiling, plumbing, and electrical in one estimate?',
    aHi: 'हाँ। "दूसरा काम जोड़ें" दबाकर कितने भी काम एक ही प्रोजेक्ट में जोड़ें। आपको अलग-अलग श्रेणी का खर्च और एक संयुक्त कुल अनुमान दोनों दिखेंगे।',
    aEn: 'Yes. Tap "Add Another Work" to combine as many categories as you need in a single project. You will see both individual category totals and the combined grand total.',
  },
  {
    id: 'faq-pdf-wa',
    qHi: 'क्या यह अनुमान PDF में डाउनलोड या WhatsApp पर शेयर होता है?',
    qEn: 'Can I download a PDF or share the estimate on WhatsApp?',
    aHi: 'हाँ। नीचे "PDF डाउनलोड करें", "प्रिंट", "PDF शेयर करें" और "WhatsApp" बटन दिए गए हैं। यदि ब्राउज़र में सीधी फ़ाइल शेयर न हो, तो PDF डाउनलोड करके WhatsApp में मैनुअल अटैच करें।',
    aEn: 'Yes. Use Download PDF, Print, Share PDF, or WhatsApp below. If your browser does not support direct PDF file sharing, the PDF downloads so you can attach it manually in WhatsApp.',
  },
];

interface ChartSlice {
  name: string;
  value: number;
  percent: number;
  color: string;
}

const CustomPieTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: ChartSlice }>;
}> = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-[#D8D3C8] bg-white px-3 py-2 text-xs shadow-md">
      <div className="font-semibold text-[#202522]">{d.name}</div>
      <div className="font-mono-num font-bold text-[#0B3D2E]">
        {formatINR(d.value)} ({d.percent.toFixed(1)}%)
      </div>
    </div>
  );
};

export const CostEstimatorTool: React.FC = () => {
  const { lang } = useApp();
  const isHi = lang === 'hi';
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const workSelectorRef = useRef<HTMLDivElement | null>(null);
  const importJsonRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'simple' | 'advanced'>('simple');
  const [selectedGroup, setSelectedGroup] = useState<WorkGroupId>('painting');
  const [showPicker, setShowPicker] = useState(false);
  const [showFullBreakdown, setShowFullBreakdown] = useState(false);
  const [chartView, setChartView] = useState<'materials_vs_labor' | 'all_categories'>(
    'materials_vs_labor',
  );
  const [compareMode, setCompareMode] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(ESTIMATOR_FAQS[0].id);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [readyPdf, setReadyPdf] = useState<GeneratedEstimatePdf | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const [estimates, setEstimates] = useState<ProjectEstimate[]>(() => {
    try {
      const raw = localStorage.getItem(ESTIMATES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ProjectEstimate[];
        if (Array.isArray(parsed) && parsed.length > 0 && Array.isArray(parsed[0].works)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return [
      createEstimateFromPreset(ESTIMATOR_PRESETS[0], lang),
      createEstimateFromPreset(ESTIMATOR_PRESETS[1], lang),
    ];
  });

  const [activeId, setActiveId] = useState<string>(() => estimates[0]?.id || '');
  const [compareOtherId, setCompareOtherId] = useState<string>(
    () => estimates[1]?.id || estimates[0]?.id || '',
  );

  const [savedRates, setSavedRates] = useState<SavedCustomRate[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_RATES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedCustomRate[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(ESTIMATES_STORAGE_KEY, JSON.stringify(estimates));
    } catch {
      // ignore quota
    }
  }, [estimates]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_RATES_STORAGE_KEY, JSON.stringify(savedRates));
    } catch {
      // ignore quota
    }
  }, [savedRates]);

  const activeEst = useMemo(
    () => estimates.find((e) => e.id === activeId) || estimates[0],
    [estimates, activeId],
  );
  const compareEst = useMemo(
    () => estimates.find((e) => e.id === compareOtherId) || estimates[0],
    [estimates, compareOtherId],
  );

  const totals = useMemo(() => computeEstimateTotals(activeEst), [activeEst]);
  const compareTotals = useMemo(() => computeEstimateTotals(compareEst), [compareEst]);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 3200);
  };

  const updateActive = (updater: (prev: ProjectEstimate) => ProjectEstimate) => {
    setEstimates((prev) =>
      prev.map((e) =>
        e.id === activeEst.id ? { ...updater(e), updatedAt: new Date().toISOString() } : e,
      ),
    );
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = ESTIMATOR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const created = createEstimateFromPreset(preset, lang);
    setEstimates((prev) => [created, ...prev]);
    setActiveId(created.id);
    setShowPicker(false);
    notify(isHi ? `"${preset.hi}" लोड हो गया।` : `Loaded preset "${preset.en}".`);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAddSubCategory = (subCategoryId: string) => {
    const sub = getSubCategoryById(subCategoryId);
    const newWork: ProjectWorkEntry = {
      id: `w-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      subCategoryId: sub.id,
      groupId: sub.groupId,
      quantity: sub.defaultAreaOrQty,
      quality: activeEst.works[0]?.quality || 'standard',
      answers: defaultAnswersForSubCategory(sub.id),
    };
    updateActive((prev) => {
      const next: ProjectEstimate = {
        ...prev,
        isExample: false,
        works: [...prev.works, newWork],
      };
      next.items = rebuildAllItems(next, lang);
      return next;
    });
    setShowPicker(false);
    notify(isHi ? `"${sub.hi}" प्रोजेक्ट में जुड़ गया।` : `Added "${sub.en}" to your estimate.`);
  };

  const handleReplaceSingleWork = (subCategoryId: string) => {
    const sub = getSubCategoryById(subCategoryId);
    const newWork: ProjectWorkEntry = {
      id: `w-${Date.now()}`,
      subCategoryId: sub.id,
      groupId: sub.groupId,
      quantity: sub.defaultAreaOrQty,
      quality: activeEst.works[0]?.quality || 'standard',
      answers: defaultAnswersForSubCategory(sub.id),
    };
    updateActive((prev) => {
      const next: ProjectEstimate = {
        ...prev,
        title: isHi ? `${sub.hi} अनुमान` : `${sub.en} Estimate`,
        isExample: false,
        works: [newWork],
        items: [],
      };
      next.items = rebuildAllItems(next, lang);
      return next;
    });
    setShowPicker(false);
    notify(isHi ? `"${sub.hi}" चुना गया।` : `Selected "${sub.en}".`);
  };

  const handleUpdateWork = (workId: string, updatedWork: ProjectWorkEntry) => {
    updateActive((prev) => {
      const works = prev.works.map((w) => (w.id === workId ? { ...updatedWork, useManualItems: false } : w));
      const keptOther = prev.items.filter((it) => it.workEntryId !== workId || it.isCustomEdited);
      const regenerated = buildLineItemsForWork(updatedWork, lang);
      return { ...prev, isExample: false, works, items: [...keptOther, ...regenerated] };
    });
  };

  const handleRemoveWork = (workId: string) => {
    if (activeEst.works.length <= 1) return;
    updateActive((prev) => ({
      ...prev,
      works: prev.works.filter((w) => w.id !== workId),
      items: prev.items.filter((it) => it.workEntryId !== workId),
    }));
  };

  const handleGlobalQualityChange = (q: QualityTier) => {
    updateActive((prev) => {
      const works = prev.works.map((w) => ({ ...w, quality: q, useManualItems: false }));
      const next = { ...prev, works };
      next.items = rebuildAllItems(next, lang);
      return next;
    });
    notify(
      isHi
        ? `सभी कार्यों की गुणवत्ता "${q}" में बदली गई।`
        : `Updated quality to ${q} across all selected works.`,
    );
  };

  const handleUpdateItem = (itemId: string, patch: Partial<CostLineItem>) => {
    updateActive((prev) => ({
      ...prev,
      ratesUpdatedAt: new Date().toISOString(),
      items: prev.items.map((it) =>
        it.id === itemId
          ? {
              ...it,
              ...patch,
              quantity:
                patch.quantity !== undefined ? Math.max(0, Number(patch.quantity) || 0) : it.quantity,
              unitRate:
                patch.unitRate !== undefined ? Math.max(0, Number(patch.unitRate) || 0) : it.unitRate,
              isCustomEdited: true,
            }
          : it,
      ),
    }));
  };

  const handleAddCustomLineItem = () => {
    const newItem: CostLineItem = {
      id: `custom-${Date.now()}`,
      workEntryId: activeEst.works[0]?.id || 'custom',
      groupId: activeEst.works[0]?.groupId || 'construction',
      subCategoryId: activeEst.works[0]?.subCategoryId || 'const-new-house',
      name: isHi ? 'नया कस्टम आइटम' : 'New Custom Item',
      category: 'material',
      quantity: 1,
      unit: 'unit',
      unitRate: 0,
      formulaNote: 'Custom entry',
      isCustomEdited: true,
    };
    updateActive((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const handleDeleteItem = (itemId: string) => {
    updateActive((prev) => ({ ...prev, items: prev.items.filter((it) => it.id !== itemId) }));
  };

  const handleSaveRateLocally = (item: CostLineItem) => {
    const entry: SavedCustomRate = {
      id: `sr-${Date.now()}`,
      label: item.name.trim() || 'Saved Rate',
      category: item.category,
      unit: item.unit || 'unit',
      rate: Math.max(0, Number(item.unitRate) || 0),
      updatedAt: new Date().toISOString(),
    };
    setSavedRates((prev) => [entry, ...prev.slice(0, 29)]);
    notify(isHi ? 'दर आपके ब्राउज़र में सहेजी गई।' : 'Rate saved locally for future reuse.');
  };

  const handleInsertSavedRate = (sr: SavedCustomRate) => {
    const newItem: CostLineItem = {
      id: `ins-${Date.now()}`,
      workEntryId: activeEst.works[0]?.id || 'custom',
      groupId: activeEst.works[0]?.groupId || 'construction',
      subCategoryId: activeEst.works[0]?.subCategoryId || 'const-new-house',
      name: sr.label,
      category: sr.category,
      quantity: 1,
      unit: sr.unit,
      unitRate: sr.rate,
      formulaNote: `Saved local rate (${new Date(sr.updatedAt).toLocaleDateString('en-IN')})`,
      isCustomEdited: true,
    };
    updateActive((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const handleDuplicate = () => {
    const copy: ProjectEstimate = {
      ...activeEst,
      id: `est-${Date.now()}`,
      title: `${activeEst.title} (${isHi ? 'कॉपी' : 'Copy'})`,
      isExample: false,
      works: activeEst.works.map((w, i) => ({ ...w, id: `${w.id}-c${i}` })),
      items: activeEst.items.map((it, i) => ({ ...it, id: `${it.id}-c${i}` })),
      updatedAt: new Date().toISOString(),
    };
    setEstimates((prev) => [copy, ...prev]);
    setActiveId(copy.id);
    setCompareOtherId(activeEst.id);
    notify(isHi ? 'एस्टीमेट की कॉपी बन गई।' : 'Estimate duplicated.');
  };

  const handleReset = () => {
    const fresh = createEstimateFromPreset(ESTIMATOR_PRESETS[0], lang);
    setEstimates([fresh, createEstimateFromPreset(ESTIMATOR_PRESETS[1], lang)]);
    setActiveId(fresh.id);
    setShowFullBreakdown(false);
    notify(isHi ? 'उदाहरण एस्टीमेट रीसेट हो गए।' : 'Reset to clean sample estimates.');
  };

  const updateReadyPdf = (next: GeneratedEstimatePdf | null) => {
    setReadyPdf((prev) => {
      if (prev && prev.blobUrl !== next?.blobUrl) {
        scheduleBlobUrlRevoke(prev.blobUrl, 60_000);
      }
      return next;
    });
  };

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    setPdfError(null);
    const isIos = isIOSDevice();
    try {
      const pdf = await generateCostEstimatePdf(activeEst, totals, lang);
      updateReadyPdf(pdf);
      const sizeKb = Math.max(1, Math.round(pdf.byteSize / 1024));
      if (!isIos) {
        triggerSafePdfDownload(pdf.blobUrl, pdf.filename);
      }
      notify(
        isIos
          ? isHi
            ? `${pdf.filename} तैयार है (${pdf.pageCount} पेज, ${sizeKb} KB)। नीचे "Save / Share PDF" या "Open PDF" दबाएँ।`
            : `${pdf.filename} ready (${pdf.pageCount} page${pdf.pageCount > 1 ? 's' : ''}, ${sizeKb} KB). Tap "Save / Share PDF" or "Open PDF" below.`
          : isHi
            ? `${pdf.filename} डाउनलोड हुआ (${pdf.pageCount} पेज, ${sizeKb} KB)।`
            : `Downloaded ${pdf.filename} (${pdf.pageCount} page${pdf.pageCount > 1 ? 's' : ''}, ${sizeKb} KB).`,
      );
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Unexpected PDF error.';
      setPdfError(
        isHi
          ? `PDF बनाने में समस्या: ${detail} कृपया पुनः प्रयास करें या "Print PDF" उपयोग करें।`
          : `PDF error: ${detail} Please retry or use "Print PDF".`,
      );
    } finally {
      setPdfBusy(false);
    }
  };

  const handleSharePdf = async () => {
    setPdfBusy(true);
    setPdfError(null);
    try {
      const pdf = readyPdf ?? (await generateCostEstimatePdf(activeEst, totals, lang));
      if (!readyPdf) updateReadyPdf(pdf);
      const msg = formatEstimateShareText(activeEst, totals, lang, formatINR);
      const outcome = await sharePdfFile(pdf.blob, pdf.filename, {
        title: pdf.filename,
        text: msg,
      });
      if (outcome === 'shared') {
        notify(isHi ? 'PDF शेयर विंडो खोली गई।' : 'Share sheet opened with PDF.');
        return;
      }
      if (outcome === 'cancelled') {
        return;
      }
      triggerSafePdfDownload(pdf.blobUrl, pdf.filename);
      notify(
        isHi
          ? 'इस ब्राउज़र में सीधी PDF शेयरिंग उपलब्ध नहीं है। PDF डाउनलोड हो गया है—कृपया इसे WhatsApp में मैनुअल अटैच करें।'
          : 'Direct PDF sharing is unsupported in this browser. The PDF has been downloaded—please attach it manually on WhatsApp.',
      );
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Share unavailable.';
      setPdfError(isHi ? `PDF शेयर त्रुटि: ${detail}` : `PDF share error: ${detail}`);
    } finally {
      setPdfBusy(false);
    }
  };

  const shareSummaryText = useMemo(
    () => formatEstimateShareText(activeEst, totals, lang, formatINR),
    [activeEst, totals, lang],
  );
  const waShareHref = `https://wa.me/?text=${encodeURIComponent(shareSummaryText)}`;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(shareSummaryText);
      notify(isHi ? 'अनुमान सारांश कॉपी हो गया।' : 'Estimate summary copied.');
    } catch {
      notify(isHi ? 'कॉपी नहीं हो सका।' : 'Could not copy automatically.');
    }
  };

  const handleExportCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Project', activeEst.title],
      ['Customer', activeEst.customerName],
      ['Location', activeEst.location],
      ['Disclaimer', ESTIMATOR_DISCLAIMER_EN],
      [],
      ['Item', 'Category', 'Qty', 'Unit', 'Rate (INR)', 'Amount (INR)'],
      ...activeEst.items.map((it) => [
        it.name,
        it.category,
        it.quantity,
        it.unit,
        it.unitRate,
        Math.round((Number(it.quantity) || 0) * (Number(it.unitRate) || 0)),
      ]),
      [],
      ['Direct Subtotal', totals.directSubtotal],
      ['Discount', -totals.discountAmount],
      ['Contingency', totals.contingencyAmount],
      ['Tax', totals.taxAmount],
      ['Grand Total (INR)', totals.grandTotal],
    ];
    downloadCsv(rows, `mn-construction-estimate-${activeEst.id}.csv`);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as ProjectEstimate;
      if (!parsed || !Array.isArray(parsed.items)) {
        notify(isHi ? 'अमान्य JSON फ़ाइल।' : 'Invalid JSON file.');
        return;
      }
      const imported: ProjectEstimate = {
        ...parsed,
        id: `est-imp-${Date.now()}`,
        works: Array.isArray(parsed.works) && parsed.works.length > 0 ? parsed.works : activeEst.works,
        updatedAt: new Date().toISOString(),
      };
      setEstimates((prev) => [imported, ...prev]);
      setActiveId(imported.id);
      notify(isHi ? 'एस्टीमेट इम्पोर्ट हो गया।' : 'Estimate imported.');
    } catch {
      notify(isHi ? 'फ़ाइल पढ़ने में त्रुटि।' : 'Could not read JSON file.');
    }
  };

  // Chart data
  const otherChargesTotal =
    totals.byCategory.equipment + totals.byCategory.transport + totals.byCategory.other;
  const matLabSum = totals.byCategory.material + totals.byCategory.labor;

  const pieData: ChartSlice[] = useMemo(() => {
    if (chartView === 'materials_vs_labor') {
      if (matLabSum <= 0) return [];
      return [
        {
          name: isHi ? 'सामग्री (Material)' : 'Materials',
          value: totals.byCategory.material,
          percent: (totals.byCategory.material / matLabSum) * 100,
          color: CATEGORY_COLORS.material,
        },
        {
          name: isHi ? 'मज़दूरी (Labour)' : 'Labour',
          value: totals.byCategory.labor,
          percent: (totals.byCategory.labor / matLabSum) * 100,
          color: CATEGORY_COLORS.labor,
        },
      ].filter((d) => d.value > 0);
    }
    if (totals.directSubtotal <= 0) return [];
    return (Object.keys(CATEGORY_LABELS) as CostCategory[])
      .map((cat) => ({
        name: CATEGORY_LABELS[cat][lang],
        value: totals.byCategory[cat],
        percent: (totals.byCategory[cat] / totals.directSubtotal) * 100,
        color: CATEGORY_COLORS[cat],
      }))
      .filter((d) => d.value > 0);
  }, [chartView, isHi, lang, matLabSum, totals.byCategory, totals.directSubtotal]);

  const groupBarData = useMemo(
    () =>
      totals.byWorkGroup.map((wg) => {
        const meta = getWorkGroupMeta(wg.groupId);
        return {
          name: isHi ? meta.hi : meta.en,
          total: wg.total,
          color: meta.accentHex,
        };
      }),
    [isHi, totals.byWorkGroup],
  );

  const visibleSubCategories = useMemo(
    () => WORK_SUBCATEGORIES.filter((s) => s.groupId === selectedGroup),
    [selectedGroup],
  );

  return (
    <div className="space-y-6">
      {/* Top Mode Switcher & Title */}
      <div className="print-hide flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E0D8] bg-white p-4 sm:p-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0B3D2E]">
            <Sparkles className="h-3.5 w-3.5 text-[#C99A35]" />
            {isHi ? 'सरल निर्माण खर्च कैलकुलेटर' : 'Smart Construction Cost Estimator'}
          </p>
          <h2 className="mt-0.5 font-display text-xl font-bold text-[#202522] sm:text-2xl">
            {isHi
              ? '2 मिनट में अपने काम का शुरुआती खर्च जानें'
              : 'Get a Clear Starting Budget in 2 Minutes'}
          </h2>
          <p className="mt-1 text-xs text-[#707873]">
            {isHi
              ? 'बिना किसी कठिन फ़ॉर्मूले के काम चुनें, क्षेत्रफल डालें और तुरंत अनुमान देखें।'
              : 'No construction math required — pick a work, enter size, and see an instant ₹ INR breakdown.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] p-1">
          <button
            type="button"
            onClick={() => setMode('simple')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
              mode === 'simple'
                ? 'bg-[#0B3D2E] text-white shadow-sm'
                : 'text-[#5F5D57] hover:text-[#202522]'
            }`}
          >
            {isHi ? 'आसान मोड (Simple)' : 'Simple Mode'}
          </button>
          <button
            type="button"
            onClick={() => setMode('advanced')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
              mode === 'advanced'
                ? 'bg-[#0B3D2E] text-white shadow-sm'
                : 'text-[#5F5D57] hover:text-[#202522]'
            }`}
          >
            <Settings2 className="h-3.5 w-3.5" />
            {isHi ? 'एडवांस्ड / एक्सपर्ट मोड' : 'Advanced Edit / Expert Mode'}
          </button>
        </div>
      </div>

      {/* Prominent Preliminary Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="font-bold">Preliminary Estimate — Not a Final Market Quote</p>
          <p className="mt-0.5">{isHi ? ESTIMATOR_DISCLAIMER_HI : ESTIMATOR_DISCLAIMER_EN}</p>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#0B3D2E]/30 bg-[#ECF4F1] px-4 py-2.5 text-xs font-semibold text-[#0B3D2E]">
          <Check className="h-4 w-4" />
          {statusMsg}
        </div>
      )}

      {/* Ready-Made Smart Presets */}
      <section className="print-hide space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[#0B3D2E]">
            {isHi ? 'रेडीमेड उदाहरण (1 क्लिक में शुरू करें)' : 'Quick Start Presets (One-Click Examples)'}
          </h3>
          <span className="text-[10.5px] font-medium text-[#707873]">
            {isHi ? 'केवल उदाहरण दरें (Sample Rates)' : 'Illustrative sample rates only'}
          </span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {ESTIMATOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className="group rounded-xl border border-[#E4E0D8] bg-white p-3.5 text-left transition-colors hover:border-[#0B3D2E]"
            >
              <p className="font-display text-xs font-bold text-[#202522] group-hover:text-[#0B3D2E]">
                {isHi ? preset.hi : preset.en}
              </p>
              <p className="mt-0.5 text-[11px] text-[#707873]">
                {isHi ? preset.descHi : preset.descEn}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Active Estimate Selector & Global Project Details */}
      <div className="print-hide rounded-2xl border border-[#E4E0D8] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeEst.id}
              onChange={(e) => setActiveId(e.target.value)}
              aria-label={isHi ? 'सक्रिय एस्टीमेट चुनें' : 'Select saved estimate'}
              className="min-h-[38px] max-w-xs rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#202522]"
            >
              {estimates.map((est) => (
                <option key={est.id} value={est.id}>
                  {est.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleDuplicate}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
            >
              <Copy className="h-3.5 w-3.5" />
              {isHi ? 'कॉपी' : 'Duplicate'}
            </button>
            <button
              type="button"
              onClick={() => setCompareMode((v) => !v)}
              className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold ${
                compareMode
                  ? 'border-[#0B3D2E] bg-[#ECF4F1] text-[#0B3D2E]'
                  : 'border-[#D8D3C8] bg-white text-[#202522]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              {isHi ? 'तुलना करें' : 'Compare Estimates'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1 text-xs font-semibold text-[#5F5D57] hover:bg-[#EDEAE2]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {isHi ? 'रीसेट' : 'Reset'}
            </button>
          </div>
          <span className="text-[10.5px] text-[#707873]">
            {activeEst.ratesUpdatedAt
              ? `${isHi ? 'दरें अपडेट:' : 'Rates updated:'} ${new Date(activeEst.ratesUpdatedAt).toLocaleDateString('en-IN')}`
              : isHi
                ? 'उदाहरण दरें सक्रिय (Sample)'
                : 'Sample rates active'}
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          <input
            type="text"
            value={activeEst.title}
            onChange={(e) => updateActive((p) => ({ ...p, title: e.target.value, isExample: false }))}
            placeholder={isHi ? 'प्रोजेक्ट नाम (उदा. मेरा घर पेंटिंग)' : 'Project Name (e.g. My Home Painting)'}
            className="min-h-[40px] rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium"
          />
          <input
            type="text"
            value={activeEst.customerName}
            onChange={(e) => updateActive((p) => ({ ...p, customerName: e.target.value }))}
            placeholder={isHi ? 'आपका / ग्राहक नाम (वैकल्पिक)' : 'Customer Name (optional)'}
            className="min-h-[40px] rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs"
          />
          <input
            type="text"
            value={activeEst.location}
            onChange={(e) => updateActive((p) => ({ ...p, location: e.target.value }))}
            placeholder={isHi ? 'शहर / लोकेशन (उदा. जयपुर)' : 'City / Location (optional)'}
            className="min-h-[40px] rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Side-by-Side Compare Estimates */}
      {compareMode && (
        <div className="rounded-2xl border border-[#0B3D2E]/30 bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#0B3D2E]">
              {isHi ? 'दो अनुमानों की तुलना' : 'Compare Estimates Side-by-Side'}
            </h3>
            <select
              value={compareEst.id}
              onChange={(e) => setCompareOtherId(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
            >
              {estimates.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E4E0D8] text-[#5F5D57]">
                  <th className="py-2 pr-3">{isHi ? 'मद' : 'Category'}</th>
                  <th className="py-2 pr-3">{activeEst.title}</th>
                  <th className="py-2 pr-3">{compareEst.title}</th>
                  <th className="py-2">{isHi ? 'अंतर (A − B)' : 'Difference'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDEAE2] font-mono-num">
                {(['material', 'labor', 'equipment', 'transport', 'other'] as CostCategory[]).map(
                  (cat) => (
                    <tr key={cat}>
                      <td className="py-2 pr-3 font-sans">{CATEGORY_LABELS[cat][lang]}</td>
                      <td className="py-2 pr-3">{formatINR(totals.byCategory[cat])}</td>
                      <td className="py-2 pr-3">{formatINR(compareTotals.byCategory[cat])}</td>
                      <td className="py-2">
                        {formatINR(totals.byCategory[cat] - compareTotals.byCategory[cat])}
                      </td>
                    </tr>
                  ),
                )}
                <tr className="bg-[#FAF9F6] font-bold">
                  <td className="py-2 pr-3 font-sans">{isHi ? 'अनुमानित कुल खर्च' : 'Grand Total'}</td>
                  <td className="py-2 pr-3 text-[#0B3D2E]">{formatINR(totals.grandTotal)}</td>
                  <td className="py-2 pr-3 text-[#0B3D2E]">{formatINR(compareTotals.grandTotal)}</td>
                  <td className="py-2">{formatINR(totals.grandTotal - compareTotals.grandTotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STEP 1 & 2: VISUAL CATEGORY PICKER + SMART QUESTIONS                  */}
      {/* ===================================================================== */}
      <div className="print-hide space-y-5">
        {/* Visual Work Category Selector (always accessible, collapsible after selection) */}
        <div
          ref={workSelectorRef}
          className="rounded-2xl border border-[#E4E0D8] bg-white p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#0B3D2E]">
                {isHi ? '1. काम चुनें (Select Work)' : '1. Select Work Category'}
              </h3>
              <p className="text-xs text-[#707873]">
                {isHi
                  ? '61 तैयार श्रेणियाँ — एक या अधिक काम एक साथ जोड़ें।'
                  : '61 ready-made work categories across 8 trades — combine multiple works in one project.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPicker((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0B3D2E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#072B20]"
            >
              <Plus className="h-3.5 w-3.5" />
              {showPicker
                ? isHi ? 'श्रेणी छुपाएँ' : 'Hide Categories'
                : isHi ? 'काम जोड़ें / बदलें' : 'Add / Change Work'}
            </button>
          </div>

          {/* 8 Visual Group Tabs */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {WORK_GROUPS.map((g) => {
              const Icon = GROUP_ICONS[g.id];
              const active = selectedGroup === g.id && showPicker;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setSelectedGroup(g.id);
                    setShowPicker(true);
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-colors ${
                    active
                      ? 'border-[#0B3D2E] bg-[#0B3D2E] text-white'
                      : 'border-[#E4E0D8] bg-[#FAF9F6] text-[#202522] hover:border-[#0B3D2E]'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="text-[11px] font-bold leading-tight">
                    {isHi ? g.hi : g.en}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Subcategory Cards for Selected Group */}
          {showPicker && (
            <div className="grid gap-2.5 border-t border-[#EDEAE2] pt-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleSubCategories.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3.5"
                >
                  <div>
                    <p className="font-display text-sm font-bold text-[#0B3D2E]">
                      {isHi ? sub.hi : sub.en}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#707873]">
                      {isHi ? sub.tipHi : sub.tipEn}
                    </p>
                    <p className="mt-1.5 font-mono-num text-[10.5px] font-semibold text-[#5F5D57]">
                      {isHi ? 'उदाहरण दर:' : 'Sample:'}{' '}
                      ₹{sub.materialRates.standard + sub.laborRates.standard}/{sub.defaultUnit}{' '}
                      <span className="font-sans font-normal text-[#707873]">(Standard)</span>
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAddSubCategory(sub.id)}
                      className="flex-1 rounded-lg bg-[#0B3D2E] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#072B20]"
                    >
                      + {isHi ? 'प्रोजेक्ट में जोड़ें' : 'Add to Project'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReplaceSingleWork(sub.id)}
                      className="rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#202522] hover:bg-[#EDEAE2]"
                    >
                      {isHi ? 'सिर्फ यही' : 'Only This'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 2: Smart Question Cards for Every Selected Work */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#0B3D2E]">
              {isHi
                ? '2. सरल जानकारी भरें (Enter Details)'
                : '2. Answer Simple Questions'}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-medium text-[#707873]">
                {isHi ? 'सभी की गुणवत्ता बदलें:' : 'Set all quality:'}
              </span>
              {(['economy', 'standard', 'premium'] as QualityTier[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleGlobalQualityChange(q)}
                  className="rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 font-semibold capitalize text-[#202522] hover:border-[#0B3D2E]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {activeEst.works.map((w, idx) => (
            <SimpleWorkQuestionsCard
              key={w.id}
              work={w}
              index={idx}
              canRemove={activeEst.works.length > 1}
              isHi={isHi}
              onChangeWork={handleUpdateWork}
              onRemoveWork={handleRemoveWork}
            />
          ))}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0B3D2E] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#072B20]"
            >
              <Calculator className="h-4.5 w-4.5 text-[#C99A35]" />
              {isHi ? 'खर्च निकालें (Calculate Estimate)' : 'Calculate Estimate'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowPicker(true);
                workSelectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#0B3D2E] bg-white px-5 py-3 text-sm font-bold text-[#0B3D2E] hover:bg-[#ECF4F1]"
            >
              <Plus className="h-4 w-4" />
              {isHi ? 'दूसरा काम जोड़ें' : 'Add Another Work'}
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* VISUAL RESULTS SCREEN                                                 */}
      {/* ===================================================================== */}
      <div
        ref={resultsRef}
        className="rounded-2xl border-2 border-[#0B3D2E]/25 bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDEAE2] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B3D2E]">
              {isHi ? 'अनुमानित परिणाम (Preliminary Result)' : 'Estimated Budget Summary'}
            </p>
            <h3 className="mt-0.5 font-display text-lg font-bold text-[#202522]">
              {activeEst.title}
            </h3>
            <p className="mt-1 text-xs text-[#707873]">
              {activeEst.works.map((w) => {
                const s = getSubCategoryById(w.subCategoryId);
                return `${isHi ? s.hi : s.en} (${w.quantity} ${s.defaultUnit})`;
              }).join(' + ')}
              {activeEst.location ? ` · ${activeEst.location}` : ''}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold text-[#5F5D57]">
              {isHi ? 'अनुमानित कुल खर्च' : 'Estimated Grand Total'}
            </p>
            <p className="font-mono-num text-3xl font-extrabold text-[#0B3D2E]">
              {formatINR(totals.grandTotal)}
            </p>
            {totals.costPerPrimaryUnit > 0 && (
              <p className="font-mono-num text-xs font-semibold text-[#707873]">
                ≈ {formatINR(totals.costPerPrimaryUnit)} / {totals.primaryUnitLabel}
              </p>
            )}
          </div>
        </div>

        {/* Simple KPI Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E4E0D8] bg-[#ECF4F1] p-3.5">
            <p className="text-[11px] font-semibold text-[#0B3D2E]">
              {isHi ? 'सामग्री (Material)' : 'Material Estimate'}
            </p>
            <p className="font-mono-num mt-1 text-lg font-bold text-[#0B3D2E]">
              {formatINR(totals.byCategory.material)}
            </p>
          </div>
          <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF4E6] p-3.5">
            <p className="text-[11px] font-semibold text-[#7A5610]">
              {isHi ? 'मज़दूरी (Labour)' : 'Labour Estimate'}
            </p>
            <p className="font-mono-num mt-1 text-lg font-bold text-[#7A5610]">
              {formatINR(totals.byCategory.labor)}
            </p>
          </div>
          <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3.5">
            <p className="text-[11px] font-semibold text-[#5F5D57]">
              {isHi ? 'अन्य (उपकरण/ढुलाई)' : 'Other Charges'}
            </p>
            <p className="font-mono-num mt-1 text-lg font-bold text-[#202522]">
              {formatINR(otherChargesTotal + totals.contingencyAmount + totals.taxAmount)}
            </p>
          </div>
          <div className="rounded-xl border border-[#E4E0D8] bg-[#FAF9F6] p-3.5">
            <p className="text-[11px] font-semibold text-[#5F5D57]">
              {isHi ? 'कुल क्षेत्रफल (लगभग)' : 'Total Area (Approx)'}
            </p>
            <p className="font-mono-num mt-1 text-lg font-bold text-[#202522]">
              {totals.totalSqFtApprox > 0
                ? `${totals.totalSqFtApprox.toLocaleString('en-IN')} sq ft`
                : `${activeEst.works.length} ${isHi ? 'काम' : 'work(s)'}`}
            </p>
          </div>
        </div>

        {/* Visual Recharts Charts */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-[#EDEAE2] bg-[#FAF9F6] p-4 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
                {isHi ? 'खर्च का हिस्सा (चार्ट)' : 'Cost Split Chart'}
              </h4>
              <div className="inline-flex rounded-lg border border-[#D8D3C8] bg-white p-0.5 text-[10.5px] font-semibold">
                <button
                  type="button"
                  onClick={() => setChartView('materials_vs_labor')}
                  className={`rounded px-2 py-0.5 ${
                    chartView === 'materials_vs_labor' ? 'bg-[#0B3D2E] text-white' : 'text-[#5F5D57]'
                  }`}
                >
                  {isHi ? 'मटेरियल / लेबर' : 'Mat vs Lab'}
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('all_categories')}
                  className={`rounded px-2 py-0.5 ${
                    chartView === 'all_categories' ? 'bg-[#0B3D2E] text-white' : 'text-[#5F5D57]'
                  }`}
                >
                  {isHi ? 'सभी मदें' : 'All'}
                </button>
              </div>
            </div>
            {pieData.length > 0 ? (
              <div className="mt-2 h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {pieData.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-16 text-center text-xs text-[#707873]">
                {isHi ? 'चार्ट देखने के लिए मात्रा/दर भरें।' : 'Add quantities/rates to view chart.'}
              </p>
            )}
            <div className="mt-1 flex flex-wrap justify-center gap-3 text-[11px]">
              {pieData.map((d) => (
                <span key={d.name} className="inline-flex items-center gap-1.5 font-medium text-[#202522]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  {d.name}: <strong>{d.percent.toFixed(0)}%</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#EDEAE2] bg-[#FAF9F6] p-4 lg:col-span-6">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#0B3D2E]">
              {isHi ? 'काम के अनुसार अनुमानित खर्च' : 'Category-Wise Project Totals'}
            </h4>
            <div className="mt-3 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={groupBarData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E0D8" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#5F5D57' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#5F5D57' }} width={56} />
                  <Tooltip
                    formatter={(val) => formatINR(Number(val) || 0)}
                  />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                    {groupBarData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Share, PDF & Edit Action Bar */}
        <div className="print-hide flex flex-wrap items-center gap-2 border-t border-[#EDEAE2] pt-4">
          <button
            type="button"
            disabled={pdfBusy}
            onClick={handleDownloadPdf}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0B3D2E] px-4 py-2 text-xs font-bold text-white hover:bg-[#072B20] disabled:opacity-60"
          >
            {pdfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4 text-[#C99A35]" />}
            {isHi ? 'PDF डाउनलोड करें' : 'Download PDF'}
          </button>
          <a
            href={waShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1A6B4A] px-4 py-2 text-xs font-bold text-white hover:bg-[#14553B]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
          <button
            type="button"
            disabled={pdfBusy}
            onClick={handleSharePdf}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#0B3D2E] bg-white px-3.5 py-2 text-xs font-bold text-[#0B3D2E] hover:bg-[#ECF4F1]"
          >
            <Share2 className="h-3.5 w-3.5" />
            {isHi ? 'PDF शेयर करें' : 'Share PDF'}
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <Copy className="h-3.5 w-3.5" />
            {isHi ? 'सारांश कॉपी' : 'Copy Summary'}
          </button>
          <button
            type="button"
            onClick={triggerBrowserPrint}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8D3C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <Printer className="h-3.5 w-3.5" />
            {isHi ? 'Print PDF' : 'Print PDF'}
          </button>
          <button
            type="button"
            onClick={() => notify(isHi ? 'यह अनुमान ब्राउज़र में स्वतः सहेजा जा चुका है।' : 'Estimate saved locally in your browser.')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D8D3C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#202522] hover:bg-[#EDEAE2]"
          >
            <Save className="h-3.5 w-3.5" />
            {isHi ? 'सेव करें' : 'Save Estimate'}
          </button>
        </div>

        {pdfError && (
          <div className="print-hide mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
              <span>{pdfError}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="rounded-lg bg-red-700 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-800"
              >
                {isHi ? 'पुनः प्रयास करें' : 'Retry'}
              </button>
              <button
                type="button"
                onClick={triggerBrowserPrint}
                className="inline-flex items-center gap-1 rounded-lg border border-[#0B3D2E] bg-white px-3 py-1 text-[11px] font-semibold text-[#0B3D2E]"
              >
                <Printer className="h-3 w-3" />
                {isHi ? 'Print PDF' : 'Print PDF'}
              </button>
              <button
                type="button"
                onClick={() => setPdfError(null)}
                className="rounded-lg border border-red-300 px-2 py-1 text-[11px] text-red-800"
                aria-label="Dismiss error"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {readyPdf && (
          <div className="print-hide mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-700/30 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-950">
            <div className="min-w-0">
              <span className="font-bold">{readyPdf.filename}</span>{' '}
              <span className="text-emerald-800">
                ({readyPdf.pageCount} {readyPdf.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                {Math.max(1, Math.round(readyPdf.byteSize / 1024))} KB)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {canUseNativePdfShare() && (
                <button
                  type="button"
                  onClick={handleSharePdf}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0B3D2E] px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  <Share2 className="h-3 w-3 text-[#C99A35]" />
                  {isHi ? 'Save / Share PDF' : 'Save / Share PDF'}
                </button>
              )}
              <a
                href={readyPdf.blobUrl}
                download={readyPdf.filename}
                className="inline-flex items-center gap-1 rounded-lg border border-[#0B3D2E] bg-white px-3 py-1.5 text-[11px] font-bold text-[#0B3D2E]"
              >
                <Download className="h-3 w-3" />
                {isHi ? 'Download' : 'Download'}
              </a>
              <a
                href={readyPdf.blobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[#0B3D2E] bg-white px-3 py-1.5 text-[11px] font-bold text-[#0B3D2E]"
              >
                <ExternalLink className="h-3 w-3" />
                {isHi ? 'Open PDF' : 'Open PDF'}
              </a>
            </div>
          </div>
        )}

        {/* Toggle Full Cost Breakdown (Hidden by default in Simple Mode!) */}
        <div className="border-t border-[#EDEAE2] pt-3">
          <button
            type="button"
            onClick={() => setShowFullBreakdown((v) => !v)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#0B3D2E]/30 bg-[#FAF9F6] px-4 py-2 text-xs font-bold text-[#0B3D2E] hover:bg-[#ECF4F1]"
          >
            {showFullBreakdown ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            {showFullBreakdown
              ? isHi ? 'विस्तृत विवरण छुपाएँ' : 'Hide Full Cost Breakdown'
              : isHi ? 'पूरा खर्च विवरण देखें (See Full Cost Breakdown)' : 'See Full Cost Breakdown'}
          </button>

          {(showFullBreakdown || mode === 'advanced') && (
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4E0D8]">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-[#0B3D2E] text-white">
                  <tr>
                    <th className="px-3 py-2.5">{isHi ? 'विवरण (Item)' : 'Description'}</th>
                    <th className="px-3 py-2.5">{isHi ? 'मद' : 'Category'}</th>
                    <th className="px-3 py-2.5 text-right">{isHi ? 'मात्रा' : 'Qty'}</th>
                    <th className="px-3 py-2.5">{isHi ? 'इकाई' : 'Unit'}</th>
                    <th className="px-3 py-2.5 text-right">{isHi ? 'दर (₹)' : 'Rate (₹)'}</th>
                    <th className="px-3 py-2.5 text-right">{isHi ? 'कुल (₹)' : 'Amount (₹)'}</th>
                    {mode === 'advanced' && <th className="px-3 py-2.5 text-right">{isHi ? 'विकल्प' : 'Actions'}</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDEAE2]">
                  {activeEst.items.map((it) => {
                    const lineAmt = Math.round((Number(it.quantity) || 0) * (Number(it.unitRate) || 0));
                    return (
                      <tr key={it.id} className="bg-white hover:bg-[#FAF9F6]">
                        <td className="px-3 py-2">
                          {mode === 'advanced' ? (
                            <input
                              type="text"
                              value={it.name}
                              onChange={(e) => handleUpdateItem(it.id, { name: e.target.value })}
                              className="w-full rounded border border-[#D8D3C8] px-2 py-1 text-xs font-medium"
                            />
                          ) : (
                            <div>
                              <span className="font-medium text-[#202522]">{it.name}</span>
                              <span className="block text-[10px] text-[#707873]">{it.formulaNote}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          {mode === 'advanced' ? (
                            <select
                              value={it.category}
                              onChange={(e) =>
                                handleUpdateItem(it.id, { category: e.target.value as CostCategory })
                              }
                              className="rounded border border-[#D8D3C8] px-2 py-1 text-[11px]"
                            >
                              {(Object.keys(CATEGORY_LABELS) as CostCategory[]).map((c) => (
                                <option key={c} value={c}>
                                  {CATEGORY_LABELS[c][lang]}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-[#5F5D57]">{CATEGORY_LABELS[it.category][lang]}</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right font-mono-num">
                          {mode === 'advanced' ? (
                            <input
                              type="number"
                              min={0}
                              value={it.quantity}
                              onChange={(e) =>
                                handleUpdateItem(it.id, { quantity: Number(e.target.value) || 0 })
                              }
                              className="w-20 rounded border border-[#D8D3C8] px-2 py-1 text-right font-mono-num"
                            />
                          ) : (
                            it.quantity
                          )}
                        </td>
                        <td className="px-3 py-2">
                          {mode === 'advanced' ? (
                            <input
                              type="text"
                              value={it.unit}
                              onChange={(e) => handleUpdateItem(it.id, { unit: e.target.value })}
                              className="w-16 rounded border border-[#D8D3C8] px-2 py-1 text-[11px]"
                            />
                          ) : (
                            it.unit
                          )}
                        </td>
                        <td className="px-3 py-2 text-right font-mono-num">
                          {mode === 'advanced' ? (
                            <input
                              type="number"
                              min={0}
                              value={it.unitRate}
                              onChange={(e) =>
                                handleUpdateItem(it.id, { unitRate: Number(e.target.value) || 0 })
                              }
                              className="w-24 rounded border border-[#D8D3C8] px-2 py-1 text-right font-mono-num font-bold"
                            />
                          ) : (
                            formatINR(it.unitRate)
                          )}
                        </td>
                        <td className="px-3 py-2 text-right font-mono-num font-bold text-[#0B3D2E]">
                          {formatINR(lineAmt)}
                        </td>
                        {mode === 'advanced' && (
                          <td className="px-3 py-2 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleSaveRateLocally(it)}
                              className="mr-1.5 text-[10.5px] font-semibold text-[#0B3D2E] hover:underline"
                            >
                              {isHi ? 'दर सेव' : 'Save rate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(it.id)}
                              className="text-red-700 hover:text-red-900"
                              aria-label="Delete item"
                            >
                              <Trash2 className="inline h-3.5 w-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* ADVANCED EDIT / EXPERT MODE PANEL                                     */}
      {/* ===================================================================== */}
      {mode === 'advanced' && (
        <div className="print-hide rounded-2xl border border-[#0B3D2E]/30 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEAE2] pb-3">
            <h3 className="font-display text-sm font-bold text-[#0B3D2E]">
              {isHi
                ? 'एक्सपर्ट सेटिंग्स (छूट, आकस्मिक खर्च, टैक्स, मान्यताएँ और सेव दरें)'
                : 'Expert Controls (Discount, Contingency, Tax, Notes & Saved Rates)'}
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleAddCustomLineItem}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#0B3D2E] px-3 py-1 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                {isHi ? 'नया आइटम जोड़ें' : 'Add Custom Item'}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 text-xs font-semibold"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                CSV
              </button>
              <button
                type="button"
                onClick={() => downloadJson(activeEst, `mn-construction-estimate-${activeEst.id}.json`)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5" />
                JSON
              </button>
              <button
                type="button"
                onClick={() => importJsonRef.current?.click()}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 text-xs font-semibold"
              >
                <Upload className="h-3.5 w-3.5" />
                {isHi ? 'इम्पोर्ट' : 'Import'}
              </button>
              <input
                ref={importJsonRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-semibold text-[#5F5D57]">
              {isHi ? 'छूट / Discount (%)' : 'Optional Discount (%)'}
              <input
                type="number"
                min={0}
                max={100}
                value={activeEst.discountPct}
                onChange={(e) =>
                  updateActive((p) => ({
                    ...p,
                    discountPct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  }))
                }
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1"
              />
            </label>
            <label className="text-xs font-semibold text-[#5F5D57]">
              {isHi ? 'आकस्मिक खर्च / Contingency (%)' : 'Contingency Buffer (%)'}
              <input
                type="number"
                min={0}
                max={100}
                value={activeEst.contingencyPct}
                onChange={(e) =>
                  updateActive((p) => ({
                    ...p,
                    contingencyPct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  }))
                }
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1"
              />
            </label>
            <label className="text-xs font-semibold text-[#5F5D57]">
              {isHi ? 'वैकल्पिक टैक्स / GST (%)' : 'Optional Tax / GST (%)'}
              <input
                type="number"
                min={0}
                max={100}
                value={activeEst.taxPct}
                onChange={(e) =>
                  updateActive((p) => ({
                    ...p,
                    taxPct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  }))
                }
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#5F5D57]">
              {isHi ? 'मान्यताएँ व स्कोप नोट्स' : 'Assumptions & Scope Notes'}
              <textarea
                rows={3}
                value={activeEst.assumptionsNote}
                onChange={(e) => updateActive((p) => ({ ...p, assumptionsNote: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-2.5 text-xs"
              />
            </label>
            <label className="text-xs font-semibold text-[#5F5D57]">
              {isHi ? 'शामिल नहीं (Exclusions)' : 'Exclusions'}
              <textarea
                rows={3}
                value={activeEst.exclusionsNote}
                onChange={(e) => updateActive((p) => ({ ...p, exclusionsNote: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-2.5 text-xs"
              />
            </label>
          </div>

          {/* Saved Custom Rates */}
          <div className="border-t border-[#EDEAE2] pt-3">
            <p className="text-xs font-bold text-[#0B3D2E]">
              {isHi
                ? `सहेजी गई स्थानीय दरें (${savedRates.length})`
                : `Saved Local Rates (${savedRates.length})`}
            </p>
            {savedRates.length === 0 ? (
              <p className="mt-1 text-[11px] text-[#707873]">
                {isHi
                  ? 'ऊपर तालिका में किसी भी पंक्ति पर "दर सेव" दबाएँ ताकि आप उसे बाद में एक क्लिक से जोड़ सकें।'
                  : 'Click "Save rate" on any line item above to store and reuse your local rates here.'}
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {savedRates.map((sr) => (
                  <button
                    key={sr.id}
                    type="button"
                    onClick={() => handleInsertSavedRate(sr)}
                    className="rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#202522] hover:border-[#0B3D2E]"
                  >
                    + {sr.label} ({formatINR(sr.rate)}/{sr.unit})
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* How to Use Section */}
      <section className="rounded-2xl border border-[#E4E0D8] bg-[#FAF9F6] p-5">
        <h3 className="font-display text-sm font-bold text-[#0B3D2E]">
          {isHi ? 'कैसे इस्तेमाल करें? (How to Use)' : 'How to Use in 3 Easy Steps'}
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-xl border border-[#E4E0D8] bg-white p-3.5">
            <strong className="text-[#0B3D2E]">1. {isHi ? 'काम चुनें' : 'Pick Your Work'}</strong>
            <p className="mt-1 text-[#5F5D57]">
              {isHi
                ? 'पेंटिंग, टाइल, निर्माण, प्लंबिंग या रेडीमेड उदाहरण चुनें।'
                : 'Tap any category card or quick-start preset. Combine multiple trades easily.'}
            </p>
          </div>
          <div className="rounded-xl border border-[#E4E0D8] bg-white p-3.5">
            <strong className="text-[#0B3D2E]">2. {isHi ? 'क्षेत्रफल व गुणवत्ता' : 'Enter Size & Quality'}</strong>
            <p className="mt-1 text-[#5F5D57]">
              {isHi
                ? 'कमरे या sq ft डालें और Economy, Standard या Premium चुनें।'
                : 'Fill rooms, sq ft, or length × width and choose Economy, Standard, or Premium.'}
            </p>
          </div>
          <div className="rounded-xl border border-[#E4E0D8] bg-white p-3.5">
            <strong className="text-[#0B3D2E]">3. {isHi ? 'खर्च देखें व PDF भेजें' : 'Review & Share PDF'}</strong>
            <p className="mt-1 text-[#5F5D57]">
              {isHi
                ? 'अनुमानित बजट देखकर PDF डाउनलोड करें या WhatsApp पर शेयर करें।'
                : 'Download your A4 estimate PDF or share the summary directly on WhatsApp.'}
            </p>
          </div>
        </div>
      </section>

      {/* Bilingual FAQs */}
      <section className="rounded-2xl border border-[#E4E0D8] bg-white p-5 space-y-2.5">
        <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#0B3D2E]">
          <HelpCircle className="h-4 w-4" />
          {isHi ? 'अक्सर पूछे जाने वाले सवाल (FAQs)' : 'Frequently Asked Questions'}
        </h3>
        <div className="divide-y divide-[#EDEAE2]">
          {ESTIMATOR_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-2 text-left text-xs font-bold text-[#202522]"
                >
                  <span>{isHi ? faq.qHi : faq.qEn}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#0B3D2E] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5F5D57]">
                    {isHi ? faq.aHi : faq.aEn}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
