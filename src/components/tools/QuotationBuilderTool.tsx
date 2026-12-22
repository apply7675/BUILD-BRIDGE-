import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  ImagePlus,
  Info,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TOOLS_TRANSLATIONS } from '../../i18n/toolsTranslations';
import type { Language } from '../../types';
import {
  copyPlainText,
  downloadCsv,
  downloadJson,
  formatINR,
  triggerBrowserPrint,
} from '../../utils/toolExportHelpers';

type TradeTemplateId =
  | 'builder'
  | 'contractor'
  | 'architect'
  | 'engineer'
  | 'painter'
  | 'carpenter'
  | 'furniture'
  | 'interior';

interface QuoteItem {
  id: string;
  description: string;
  category: 'material' | 'labor' | 'design' | 'other';
  quantity: number;
  unit: string;
  rate: number;
}

interface QuotationState {
  templateId: TradeTemplateId;
  docLang: Language;
  businessName: string;
  businessContact: string;
  logoDataUrl: string;
  quoteNumber: string;
  issueDate: string;
  validUntil: string;
  clientName: string;
  clientContact: string;
  projectLocation: string;
  projectScope: string;
  items: QuoteItem[];
  discountAmount: number;
  taxPct: number;
  paymentMilestones: string;
  exclusions: string;
  terms: string;
  signatoryName: string;
}

const QUOTE_STORAGE_KEY = 'bb_quotation_draft_v1';

const TRADE_TEMPLATES: Array<{
  id: TradeTemplateId;
  hi: string;
  en: string;
  scopeHi: string;
  scopeEn: string;
  itemsHi: Array<Omit<QuoteItem, 'id'>>;
  itemsEn: Array<Omit<QuoteItem, 'id'>>;
  milestonesHi: string;
  milestonesEn: string;
  exclusionsHi: string;
  exclusionsEn: string;
}> = [
  {
    id: 'builder',
    hi: 'बिल्डर (सिविल व टर्नकी)',
    en: 'Builder',
    scopeHi: 'आवासीय निर्माण कार्य — स्ट्रक्चर, चिनाई, प्लास्टर और बेसिक फ़िनिशिंग (उदाहरण टेम्पलेट)।',
    scopeEn: 'Residential civil construction — structure, masonry, plastering & basic finishing (sample template).',
    itemsHi: [
      { description: 'आरसीसी स्ट्रक्चर व चिनाई कार्य (मटेरियल + लेबर)', category: 'material', quantity: 1000, unit: 'sq ft', rate: 0 },
      { description: 'आंतरिक व बाहरी प्लास्टर कार्य', category: 'labor', quantity: 1000, unit: 'sq ft', rate: 0 },
    ],
    itemsEn: [
      { description: 'RCC Structure & Brickwork (Material + Labor)', category: 'material', quantity: 1000, unit: 'sq ft', rate: 0 },
      { description: 'Internal & External Plastering', category: 'labor', quantity: 1000, unit: 'sq ft', rate: 0 },
    ],
    milestonesHi: '1) बुकिंग/मार्किंग 15% · 2) प्लिंथ 20% · 3) स्लैब 25% · 4) प्लास्टर 20% · 5) फ़िनिशिंग व हैंडओवर 20%',
    milestonesEn: '1) Booking 15% · 2) Plinth 20% · 3) Slab 25% · 4) Plaster 20% · 5) Finishing & Handover 20%',
    exclusionsHi: 'नगर निगम/सरकारी शुल्क, बोरवेल, बिजली/पानी कनेक्शन शुल्क और अतिरिक्त गहराई की नींव।',
    exclusionsEn: 'Municipal approval fees, borewell, utility connections, and extra foundation depth if required.',
  },
  {
    id: 'contractor',
    hi: 'कॉन्ट्रैक्टर (लेबर / ठेका)',
    en: 'Contractor',
    scopeHi: 'साइट निष्पादन, मेसन, प्लंबिंग, इलेक्ट्रिकल व फ़िनिशिंग सुपरविज़न।',
    scopeEn: 'Site execution, masonry, plumbing, electrical & finishing supervision.',
    itemsHi: [
      { description: 'मुख्य सिविल लेबर ठेका', category: 'labor', quantity: 1200, unit: 'sq ft', rate: 0 },
      { description: 'टाइल व पत्थर बिछाने का लेबर कार्य', category: 'labor', quantity: 900, unit: 'sq ft', rate: 0 },
    ],
    itemsEn: [
      { description: 'Primary Civil Labor Contract', category: 'labor', quantity: 1200, unit: 'sq ft', rate: 0 },
      { description: 'Tile & Stone Laying Labor', category: 'labor', quantity: 900, unit: 'sq ft', rate: 0 },
    ],
    milestonesHi: 'साप्ताहिक कार्य प्रगति के अनुसार माप-पुस्तिका आधारित भुगतान।',
    milestonesEn: 'Weekly progress billing based on measured site work.',
    exclusionsHi: 'सीमेंट, सरिया, रेत, टाइल्स व फिटिंग सामग्री ग्राहक द्वारा आपूर्ति।',
    exclusionsEn: 'Cement, steel, sand, tiles & fixtures supplied by client unless specified.',
  },
  {
    id: 'architect',
    hi: 'आर्किटेक्ट (प्लान व ड्राइंग)',
    en: 'Architect',
    scopeHi: 'कॉन्सेप्ट फ़्लोर प्लान, एलिवेशन, वर्किंग ड्राइंग और साइट विज़िट परामर्श।',
    scopeEn: 'Concept floor plans, elevation views, working drawings & periodic site visits.',
    itemsHi: [
      { description: 'कॉन्सेप्ट फ़्लोर प्लान और 2D लेआउट विकल्प', category: 'design', quantity: 1, unit: 'package', rate: 0 },
      { description: 'वर्किंग ड्राइंग व एलिवेशन सेट', category: 'design', quantity: 1, unit: 'set', rate: 0 },
    ],
    itemsEn: [
      { description: 'Concept Floor Plans & 2D Layout Options', category: 'design', quantity: 1, unit: 'package', rate: 0 },
      { description: 'Working Drawings & Elevation Set', category: 'design', quantity: 1, unit: 'set', rate: 0 },
    ],
    milestonesHi: '1) कॉन्सेप्ट पर 30% · 2) वर्किंग ड्राइंग पर 50% · 3) अंतिम डिलीवरी पर 20%',
    milestonesEn: '1) Concept Approval 30% · 2) Working Drawings 50% · 3) Final Delivery 20%',
    exclusionsHi: 'लाइसेंस स्ट्रक्चरल/एमईपी सर्टिफिकेशन या सरकारी फाइलिंग शुल्क (अलग से तय)।',
    exclusionsEn: 'Third-party statutory stamping or municipal submission fees unless included.',
  },
  {
    id: 'engineer',
    hi: 'सिविल / स्ट्रक्चरल इंजीनियर',
    en: 'Engineer',
    scopeHi: 'स्ट्रक्चरल डिज़ाइन, बीबीएस (स्टील शेड्यूल) और साइट गुणवत्ता निरीक्षण।',
    scopeEn: 'Structural framing calculations, bar bending schedule & site inspection visits.',
    itemsHi: [
      { description: 'स्ट्रक्चरल ड्राइंग व कॉलम-बीम लेआउट', category: 'design', quantity: 1, unit: 'project', rate: 0 },
      { description: 'स्लैब कास्टिंग से पूर्व स्टील जांच विज़िट', category: 'other', quantity: 2, unit: 'visit', rate: 0 },
    ],
    itemsEn: [
      { description: 'Structural Framing & Column-Beam Drawings', category: 'design', quantity: 1, unit: 'project', rate: 0 },
      { description: 'Pre-Slab Reinforcement Inspection Visits', category: 'other', quantity: 2, unit: 'visit', rate: 0 },
    ],
    milestonesHi: 'ड्राइंग जारी करने पर 70% और साइट विज़िट पर 30%।',
    milestonesEn: '70% on drawing issue, 30% upon scheduled site inspection.',
    exclusionsHi: 'मिट्टी परीक्षण (Soil Testing) प्रयोगशाला शुल्क शामिल नहीं है।',
    exclusionsEn: 'Geotechnical soil testing laboratory charges excluded.',
  },
  {
    id: 'painter',
    hi: 'पेंटर / पॉलिशर',
    en: 'Painter',
    scopeHi: 'सैंडिंग, 2 कोट पुट्टी, प्राइमर और इमल्शन पेंट / लकड़ी पॉलिश कार्य।',
    scopeEn: 'Surface sanding, 2 putty coats, primer & emulsion paint / wood polish finish.',
    itemsHi: [
      { description: 'दीवार पुट्टी, प्राइमर व 2 कोट इमल्शन पेंट', category: 'material', quantity: 1500, unit: 'sq ft', rate: 0 },
      { description: 'दरवाज़े / चौखट पीयू या मेलामाइन पॉलिश', category: 'labor', quantity: 120, unit: 'sq ft', rate: 0 },
    ],
    itemsEn: [
      { description: 'Wall Putty, Primer & 2 Coats Emulsion', category: 'material', quantity: 1500, unit: 'sq ft', rate: 0 },
      { description: 'Doors & Frames PU / Melamine Polish', category: 'labor', quantity: 120, unit: 'sq ft', rate: 0 },
    ],
    milestonesHi: 'मटेरियल डिलीवरी पर 40% · प्राइमर चरण पर 35% · हैंडओवर पर 25%',
    milestonesEn: '40% on material arrival · 35% after primer coat · 25% on final touch-up',
    exclusionsHi: 'गहरी दीवार सीलन या सिविल प्लंबिंग रिपेयर शामिल नहीं है।',
    exclusionsEn: 'Severe dampness treatment or civil plumbing repairs excluded.',
  },
  {
    id: 'carpenter',
    hi: 'बढ़ई / वुडवर्क',
    en: 'Carpenter',
    scopeHi: 'दरवाजे, चौखट, मॉड्यूलर किचन फ्रेमिंग, वॉल पैनलिंग व हार्डवेयर फिटिंग।',
    scopeEn: 'Doors, frames, kitchen carcasses, wall paneling & hardware installation.',
    itemsHi: [
      { description: 'किचन बेस व वॉल कैबिनेट निर्माण (लेबर + बेसिक फ़िनिश)', category: 'labor', quantity: 85, unit: 'sq ft', rate: 0 },
      { description: 'फ़्लश डोर व लॉक-हिंज इंस्टॉलेशन', category: 'labor', quantity: 4, unit: 'door', rate: 0 },
    ],
    itemsEn: [
      { description: 'Kitchen Base & Wall Cabinet Carpentry', category: 'labor', quantity: 85, unit: 'sq ft', rate: 0 },
      { description: 'Flush Door & Lock-Hinge Installation', category: 'labor', quantity: 4, unit: 'door', rate: 0 },
    ],
    milestonesHi: 'अग्रिम 30% · बॉक्स संरचना तैयार होने पर 40% · लेमिनेट व हार्डवेयर पूर्ण होने पर 30%',
    milestonesEn: '30% advance · 40% on carcass completion · 30% after laminate & hardware fit-out',
    exclusionsHi: 'ग्रेनाइट कटिंग, प्लंबिंग और इलेक्ट्रिकल पॉइंट कार्य अलग से।',
    exclusionsEn: 'Granite cutting, plumbing & electrical point shifting excluded.',
  },
  {
    id: 'furniture',
    hi: 'फर्नीचर निर्माता',
    en: 'Furniture Maker',
    scopeHi: 'कस्टम वार्डरोब, बेड, टीवी यूनिट और स्टडी टेबल निर्माण एवं फ़िनिशिंग।',
    scopeEn: 'Custom wardrobe, bed, TV unit & study table fabrication & finishing.',
    itemsHi: [
      { description: 'फुल-हाइट स्लाइडिंग/हिंग्ड वार्डरोब (18mm प्लाई + लेमिनेट)', category: 'material', quantity: 70, unit: 'sq ft', rate: 0 },
      { description: 'स्टोरेज बेड व साइड टेबल', category: 'material', quantity: 1, unit: 'unit', rate: 0 },
    ],
    itemsEn: [
      { description: 'Full-Height Wardrobe (18mm Ply + Laminate)', category: 'material', quantity: 70, unit: 'sq ft', rate: 0 },
      { description: 'Storage Bed & Side Tables', category: 'material', quantity: 1, unit: 'unit', rate: 0 },
    ],
    milestonesHi: 'ऑर्डर कन्फर्मेशन पर 40% · वर्कशॉप डिस्पैच पर 40% · इंस्टॉलेशन पर 20%',
    milestonesEn: '40% on order · 40% prior to site delivery · 20% post installation',
    exclusionsHi: 'गद्दे, कुशन फैब्रिक और लिफ्ट न होने पर ऊपरी मंजिल चढ़ाई शुल्क।',
    exclusionsEn: 'Mattresses, soft upholstery & manual stair-carry above ground floor if no lift.',
  },
  {
    id: 'interior',
    hi: 'इंटीरियर प्रोफेशनल',
    en: 'Interior Professional',
    scopeHi: 'फॉल सीलिंग, लाइटिंग लेआउट, वॉल फ़िनिश, मॉड्यूलर वुडवर्क व डेकोर समन्वय।',
    scopeEn: 'False ceiling, lighting layout, wall finishes, modular woodwork & decor coordination.',
    itemsHi: [
      { description: 'जिप्सम फॉल सीलिंग व कोव प्रोफ़ाइल', category: 'material', quantity: 450, unit: 'sq ft', rate: 0 },
      { description: 'लिविंग रूम टीवी यूनिट व वॉल पैनलिंग', category: 'material', quantity: 65, unit: 'sq ft', rate: 0 },
    ],
    itemsEn: [
      { description: 'Gypsum False Ceiling & Cove Profile', category: 'material', quantity: 450, unit: 'sq ft', rate: 0 },
      { description: 'Living Room TV Unit & Wall Paneling', category: 'material', quantity: 65, unit: 'sq ft', rate: 0 },
    ],
    milestonesHi: '1) डिज़ाइन 20% · 2) सीलिंग व इलेक्ट्रिकल 30% · 3) वुडवर्क 30% · 4) हैंडओवर 20%',
    milestonesEn: '1) Design 20% · 2) Ceiling/Electrical 30% · 3) Woodwork 30% · 4) Handover 20%',
    exclusionsHi: 'ढीले उपकरण (AC/TV/फ्रिज), पर्दे और क्लाइंट-सप्लाई शोपीस।',
    exclusionsEn: 'Appliances, loose soft furnishings & client-supplied fixtures.',
  },
];

function buildInitialQuote(templateId: TradeTemplateId, docLang: Language): QuotationState {
  const tpl = TRADE_TEMPLATES.find((t) => t.id === templateId) || TRADE_TEMPLATES[0];
  const today = new Date();
  const valid = new Date(today.getTime() + 15 * 86400000);
  const itemsRaw = docLang === 'hi' ? tpl.itemsHi : tpl.itemsEn;
  return {
    templateId,
    docLang,
    businessName: docLang === 'hi' ? 'आपका व्यवसाय / फर्म नाम' : 'Your Business / Studio Name',
    businessContact:
      docLang === 'hi' ? 'फ़ोन / ईमेल / शहर (यहाँ भरें)' : 'Phone / Email / City (enter yours)',
    logoDataUrl: '',
    quoteNumber: `QT-${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}01`,
    issueDate: today.toISOString().slice(0, 10),
    validUntil: valid.toISOString().slice(0, 10),
    clientName: docLang === 'hi' ? 'ग्राहक का नाम' : 'Client Name',
    clientContact: '',
    projectLocation: '',
    projectScope: docLang === 'hi' ? tpl.scopeHi : tpl.scopeEn,
    items: itemsRaw.map((it, idx) => ({ ...it, id: `q-${Date.now()}-${idx}` })),
    discountAmount: 0,
    taxPct: 0,
    paymentMilestones: docLang === 'hi' ? tpl.milestonesHi : tpl.milestonesEn,
    exclusions: docLang === 'hi' ? tpl.exclusionsHi : tpl.exclusionsEn,
    terms:
      docLang === 'hi'
        ? '1. यह प्रारंभिक कोटेशन वास्तविक साइट माप के अधीन है।\n2. अतिरिक्त कार्य या डिज़ाइन परिवर्तन का शुल्क अलग से तय होगा।'
        : '1. Preliminary quotation subject to final on-site measurement.\n2. Any extra scope or design changes will be billed separately with prior approval.',
    signatoryName: docLang === 'hi' ? 'अधिकृत हस्ताक्षरकर्ता' : 'Authorized Signatory',
  };
}

export const QuotationBuilderTool: React.FC = () => {
  const { lang } = useApp();
  const tt = TOOLS_TRANSLATIONS[lang];

  const [quote, setQuote] = useState<QuotationState>(() => {
    try {
      const saved = localStorage.getItem(QUOTE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as QuotationState;
        if (parsed && Array.isArray(parsed.items)) return parsed;
      }
    } catch {
      // ignore
    }
    return buildInitialQuote('contractor', lang);
  });

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(quote));
    } catch {
      // ignore
    }
  }, [quote]);

  const subtotal = useMemo(
    () =>
      quote.items.reduce(
        (acc, it) => acc + (Number(it.quantity) || 0) * (Number(it.rate) || 0),
        0,
      ),
    [quote.items],
  );
  const taxableBase = Math.max(0, subtotal - (Number(quote.discountAmount) || 0));
  const taxAmount = taxableBase * ((Number(quote.taxPct) || 0) / 100);
  const grandTotal = taxableBase + taxAmount;

  const dl = quote.docLang;

  const applyTemplate = (tplId: TradeTemplateId, targetDocLang: Language = quote.docLang) => {
    const fresh = buildInitialQuote(tplId, targetDocLang);
    setQuote((prev) => ({
      ...fresh,
      businessName: prev.businessName,
      businessContact: prev.businessContact,
      logoDataUrl: prev.logoDataUrl,
      signatoryName: prev.signatoryName,
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setQuote((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyText = async () => {
    const lines = [
      `${quote.businessName} (${quote.businessContact})`,
      `${dl === 'hi' ? 'कोटेशन संख्या' : 'Quotation No.'}: ${quote.quoteNumber} | ${dl === 'hi' ? 'दिनांक' : 'Date'}: ${quote.issueDate}`,
      `${dl === 'hi' ? 'ग्राहक' : 'Client'}: ${quote.clientName} | ${quote.projectLocation}`,
      `${dl === 'hi' ? 'कार्य विवरण' : 'Scope'}: ${quote.projectScope}`,
      '---',
      ...quote.items.map(
        (it, i) =>
          `${i + 1}. ${it.description} — ${it.quantity} ${it.unit} × ${formatINR(it.rate)} = ${formatINR(it.quantity * it.rate)}`,
      ),
      '---',
      `${dl === 'hi' ? 'उप-योग' : 'Subtotal'}: ${formatINR(subtotal)}`,
      quote.discountAmount > 0
        ? `${dl === 'hi' ? 'छूट' : 'Discount'}: -${formatINR(quote.discountAmount)}`
        : '',
      quote.taxPct > 0
        ? `${dl === 'hi' ? 'टैक्स' : 'Tax'} (${quote.taxPct}%): ${formatINR(taxAmount)}`
        : '',
      `${dl === 'hi' ? 'कुल राशि' : 'Grand Total'}: ${formatINR(grandTotal)}`,
      `${dl === 'hi' ? 'भुगतान चरण' : 'Payment Milestones'}: ${quote.paymentMilestones}`,
      `${dl === 'hi' ? 'अतिरिक्त/शामिल नहीं' : 'Exclusions'}: ${quote.exclusions}`,
    ].filter(Boolean);
    const ok = await copyPlainText(lines.join('\n'));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      [
        ['Quotation No', quote.quoteNumber, 'Date', quote.issueDate, 'Valid Until', quote.validUntil],
        ['Business', quote.businessName, 'Client', quote.clientName, 'Location', quote.projectLocation],
        [],
        ['Item', 'Category', 'Qty', 'Unit', 'Rate (INR)', 'Amount (INR)'],
        ...quote.items.map((it) => [
          it.description,
          it.category,
          it.quantity,
          it.unit,
          it.rate,
          it.quantity * it.rate,
        ]),
        [],
        ['Subtotal', subtotal],
        ['Discount', quote.discountAmount],
        [`Tax (${quote.taxPct}%)`, taxAmount],
        ['Grand Total', grandTotal],
      ],
      `quotation-${quote.quoteNumber}.csv`,
    );
  };

  return (
    <div className="space-y-6">
      {/* Manual Sharing Info */}
      <div className="print-hide flex items-start gap-3 rounded-xl border border-[#D8D3C8] bg-[#EDEAE2] p-4 text-xs leading-relaxed text-[#1C1B18]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4D3A]" aria-hidden="true" />
        <p>
          {lang === 'hi'
            ? 'यह कोटेशन बिल्डर बिना किसी पेड API के प्रिंट-रेडी PDF/टेक्स्ट बनाता है। कोटेशन किसी को अपने आप ईमेल या WhatsApp नहीं होता—प्रिंट / PDF सहेजें या टेक्स्ट कॉपी कर स्वयं साझा करें।'
            : 'This builder generates print-ready A4 PDFs and text locally with zero paid APIs. Quotations are NOT emailed or sent automatically—download/print PDF or copy text and share manually.'}
        </p>
      </div>

      {/* Controls Bar */}
      <div className="print-hide flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E0D8] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-semibold text-[#5F5D57]">
            {lang === 'hi' ? 'कार्य श्रेणी टेम्पलेट:' : 'Trade template:'}
          </label>
          <select
            value={quote.templateId}
            onChange={(e) => applyTemplate(e.target.value as TradeTemplateId, quote.docLang)}
            className="min-h-[40px] rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1B18]"
          >
            {TRADE_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl[lang]}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center gap-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-0.5 text-xs">
            <span className="px-2 text-[11px] font-medium text-[#5F5D57]">
              {lang === 'hi' ? 'दस्तावेज़ भाषा:' : 'Doc language:'}
            </span>
            <button
              type="button"
              onClick={() => setQuote((p) => ({ ...p, docLang: 'hi' }))}
              className={`rounded-md px-2.5 py-1 font-semibold ${
                quote.docLang === 'hi' ? 'bg-[#1F4D3A] text-white' : 'text-[#5F5D57]'
              }`}
            >
              हिंदी
            </button>
            <button
              type="button"
              onClick={() => setQuote((p) => ({ ...p, docLang: 'en' }))}
              className={`rounded-md px-2.5 py-1 font-semibold ${
                quote.docLang === 'en' ? 'bg-[#1F4D3A] text-white' : 'text-[#5F5D57]'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => applyTemplate(quote.templateId, quote.docLang)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#5F5D57] hover:bg-[#EDEAE2]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {tt.common.reset}
          </button>
          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#1F4D3A]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? tt.common.copied : tt.common.copyText}
          </button>
          <button
            type="button"
            onClick={() => downloadJson(quote, `quotation-${quote.quoteNumber}.json`)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
          >
            <Download className="h-3.5 w-3.5" />
            JSON
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={triggerBrowserPrint}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1F4D3A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#16382A]"
          >
            <Printer className="h-3.5 w-3.5" />
            {tt.common.printPdf}
          </button>
        </div>
      </div>

      {/* Editor + Live Print Preview */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Form Editor (hidden when printing!) */}
        <div className="print-hide space-y-5 xl:col-span-6">
          <div className="rounded-2xl border border-[#E4E0D8] bg-white p-5">
            <h3 className="font-display text-sm font-bold text-[#1C1B18]">
              {lang === 'hi' ? '1. व्यवसाय व लोगो विवरण' : '1. Business & Logo Details'}
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'फर्म / व्यवसाय का नाम' : 'Business / Studio Name'}
                </label>
                <input
                  type="text"
                  value={quote.businessName}
                  onChange={(e) => setQuote({ ...quote, businessName: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'संपर्क विवरण (फ़ोन, ईमेल, शहर)' : 'Business Contact (phone, email, city)'}
                </label>
                <input
                  type="text"
                  value={quote.businessContact}
                  onChange={(e) => setQuote({ ...quote, businessContact: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs"
                />
              </div>
              <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]">
                  <ImagePlus className="h-3.5 w-3.5 text-[#1F4D3A]" />
                  {lang === 'hi' ? 'लोगो चुनें (लोकल प्रिव्यू)' : 'Upload Logo (local preview)'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {quote.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setQuote({ ...quote, logoDataUrl: '' })}
                    className="text-xs text-red-700 hover:underline"
                  >
                    {lang === 'hi' ? 'लोगो हटाएँ' : 'Remove logo'}
                  </button>
                )}
              </div>
            </div>

            <h3 className="mt-6 border-t border-[#E4E0D8] pt-4 font-display text-sm font-bold text-[#1C1B18]">
              {lang === 'hi' ? '2. कोटेशन व ग्राहक जानकारी' : '2. Quote & Client Info'}
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'कोटेशन नंबर' : 'Quote No.'}
                </label>
                <input
                  type="text"
                  value={quote.quoteNumber}
                  onChange={(e) => setQuote({ ...quote, quoteNumber: e.target.value })}
                  className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'दिनांक' : 'Issue Date'}
                </label>
                <input
                  type="date"
                  value={quote.issueDate}
                  onChange={(e) => setQuote({ ...quote, issueDate: e.target.value })}
                  className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'मान्य तिथि' : 'Valid Until'}
                </label>
                <input
                  type="date"
                  value={quote.validUntil}
                  onChange={(e) => setQuote({ ...quote, validUntil: e.target.value })}
                  className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
                />
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'ग्राहक का नाम' : 'Client Name'}
                </label>
                <input
                  type="text"
                  value={quote.clientName}
                  onChange={(e) => setQuote({ ...quote, clientName: e.target.value })}
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'ग्राहक संपर्क' : 'Client Phone/Email'}
                </label>
                <input
                  type="text"
                  value={quote.clientContact}
                  onChange={(e) => setQuote({ ...quote, clientContact: e.target.value })}
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'प्रोजेक्ट लोकेशन' : 'Project Location'}
                </label>
                <input
                  type="text"
                  value={quote.projectLocation}
                  onChange={(e) => setQuote({ ...quote, projectLocation: e.target.value })}
                  placeholder={lang === 'hi' ? 'उदा. सेक्टर 14, गुरुग्राम' : 'e.g. Sector 14, Gurugram'}
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'कार्य का सारांश (Scope)' : 'Project Scope'}
                </label>
                <textarea
                  rows={2}
                  value={quote.projectScope}
                  onChange={(e) => setQuote({ ...quote, projectScope: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#E4E0D8] pt-4">
              <h3 className="font-display text-sm font-bold text-[#1C1B18]">
                {lang === 'hi' ? '3. आइटम व दरें' : '3. Itemized Materials & Labor'}
              </h3>
              <button
                type="button"
                onClick={() =>
                  setQuote((prev) => ({
                    ...prev,
                    items: [
                      ...prev.items,
                      {
                        id: `q-${Date.now()}`,
                        description: lang === 'hi' ? 'नया कार्य आइटम' : 'New work item',
                        category: 'material',
                        quantity: 1,
                        unit: 'unit',
                        rate: 0,
                      },
                    ],
                  }))
                }
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#1F4D3A] px-2.5 py-1 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                {tt.common.addRow}
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {quote.items.map((it) => (
                <div
                  key={it.id}
                  className="grid gap-2 rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] p-2.5 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={it.description}
                    onChange={(e) =>
                      setQuote((prev) => ({
                        ...prev,
                        items: prev.items.map((row) =>
                          row.id === it.id ? { ...row, description: e.target.value } : row,
                        ),
                      }))
                    }
                    className="min-h-[36px] rounded border border-[#D8D3C8] bg-white px-2 text-xs sm:col-span-5"
                  />
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={it.quantity}
                    onChange={(e) =>
                      setQuote((prev) => ({
                        ...prev,
                        items: prev.items.map((row) =>
                          row.id === it.id
                            ? { ...row, quantity: Math.max(0, Number(e.target.value) || 0) }
                            : row,
                        ),
                      }))
                    }
                    placeholder="Qty"
                    className="font-mono-num min-h-[36px] rounded border border-[#D8D3C8] bg-white px-2 text-xs sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={it.unit}
                    onChange={(e) =>
                      setQuote((prev) => ({
                        ...prev,
                        items: prev.items.map((row) =>
                          row.id === it.id ? { ...row, unit: e.target.value } : row,
                        ),
                      }))
                    }
                    placeholder="Unit"
                    className="min-h-[36px] rounded border border-[#D8D3C8] bg-white px-2 text-xs sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={it.rate}
                    onChange={(e) =>
                      setQuote((prev) => ({
                        ...prev,
                        items: prev.items.map((row) =>
                          row.id === it.id
                            ? { ...row, rate: Math.max(0, Number(e.target.value) || 0) }
                            : row,
                        ),
                      }))
                    }
                    placeholder="Rate ₹"
                    className="font-mono-num min-h-[36px] rounded border border-[#D8D3C8] bg-white px-2 text-xs sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setQuote((prev) => ({
                        ...prev,
                        items: prev.items.filter((row) => row.id !== it.id),
                      }))
                    }
                    aria-label={tt.common.delete}
                    className="inline-flex min-h-[36px] items-center justify-center rounded border border-red-200 bg-white text-red-700 hover:bg-red-50 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'छूट राशि (₹)' : 'Discount (₹)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={quote.discountAmount}
                  onChange={(e) =>
                    setQuote({ ...quote, discountAmount: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'टैक्स % (वैकल्पिक GST)' : 'Tax % (optional GST)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={40}
                  step={0.5}
                  value={quote.taxPct}
                  onChange={(e) =>
                    setQuote({ ...quote, taxPct: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'भुगतान चरण' : 'Payment Milestones'}
                </label>
                <textarea
                  rows={2}
                  value={quote.paymentMilestones}
                  onChange={(e) => setQuote({ ...quote, paymentMilestones: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'क्या शामिल नहीं है (Exclusions)' : 'Exclusions'}
                </label>
                <textarea
                  rows={2}
                  value={quote.exclusions}
                  onChange={(e) => setQuote({ ...quote, exclusions: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'नियम व शर्तें' : 'Terms & Conditions'}
                </label>
                <textarea
                  rows={2}
                  value={quote.terms}
                  onChange={(e) => setQuote({ ...quote, terms: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#5F5D57]">
                  {lang === 'hi' ? 'हस्ताक्षरकर्ता नाम' : 'Signatory Name'}
                </label>
                <input
                  type="text"
                  value={quote.signatoryName}
                  onChange={(e) => setQuote({ ...quote, signatoryName: e.target.value })}
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Print-Ready Preview Sheet */}
        <div className="xl:col-span-6">
          <div className="print-sheet rounded-2xl border border-[#D8D3C8] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#1C1B18] pb-4">
              <div className="flex items-start gap-3">
                {quote.logoDataUrl && (
                  <img
                    src={quote.logoDataUrl}
                    alt={quote.businessName}
                    className="h-14 w-14 rounded-lg border border-[#E4E0D8] object-contain"
                  />
                )}
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1C1B18]">
                    {quote.businessName}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5F5D57]">{quote.businessContact}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-display text-sm font-bold uppercase tracking-wider text-[#1F4D3A]">
                  {dl === 'hi' ? 'कोटेशन / अनुमान' : 'QUOTATION / ESTIMATE'}
                </p>
                <p className="font-mono-num mt-1 text-xs text-[#1C1B18]">#{quote.quoteNumber}</p>
                <p className="font-mono-num text-[11px] text-[#5F5D57]">
                  {dl === 'hi' ? 'दिनांक:' : 'Date:'} {quote.issueDate}
                </p>
                <p className="font-mono-num text-[11px] text-[#5F5D57]">
                  {dl === 'hi' ? 'मान्य:' : 'Valid:'} {quote.validUntil}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 rounded-xl bg-[#FAF9F6] p-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-semibold text-[#5F5D57]">
                  {dl === 'hi' ? 'ग्राहक विवरण' : 'Prepared For'}
                </p>
                <p className="mt-1 font-semibold text-[#1C1B18]">{quote.clientName}</p>
                {quote.clientContact && <p className="text-[#5F5D57]">{quote.clientContact}</p>}
              </div>
              <div>
                <p className="font-semibold text-[#5F5D57]">
                  {dl === 'hi' ? 'प्रोजेक्ट स्थल व कार्य' : 'Site & Scope'}
                </p>
                {quote.projectLocation && (
                  <p className="mt-1 font-medium text-[#1C1B18]">{quote.projectLocation}</p>
                )}
                <p className="mt-0.5 text-[#5F5D57]">{quote.projectScope}</p>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#1C1B18] text-[#5F5D57]">
                    <th className="py-2 pr-2">#</th>
                    <th className="py-2 pr-2">{dl === 'hi' ? 'विवरण' : 'Description'}</th>
                    <th className="py-2 pr-2 text-right">{dl === 'hi' ? 'मात्रा' : 'Qty'}</th>
                    <th className="py-2 pr-2">{dl === 'hi' ? 'इकाई' : 'Unit'}</th>
                    <th className="py-2 pr-2 text-right">{dl === 'hi' ? 'दर' : 'Rate'}</th>
                    <th className="py-2 text-right">{dl === 'hi' ? 'राशि' : 'Amount'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E0D8]">
                  {quote.items.map((it, idx) => (
                    <tr key={it.id}>
                      <td className="font-mono-num py-2 pr-2 text-[#5F5D57]">{idx + 1}</td>
                      <td className="py-2 pr-2 font-medium text-[#1C1B18]">{it.description}</td>
                      <td className="font-mono-num py-2 pr-2 text-right">{it.quantity}</td>
                      <td className="py-2 pr-2 text-[#5F5D57]">{it.unit}</td>
                      <td className="font-mono-num py-2 pr-2 text-right">{formatINR(it.rate)}</td>
                      <td className="font-mono-num py-2 text-right font-semibold text-[#1C1B18]">
                        {formatINR(it.quantity * it.rate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex justify-end">
              <dl className="w-full max-w-xs space-y-1.5 border-t border-[#E4E0D8] pt-3 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#5F5D57]">{dl === 'hi' ? 'उप-योग' : 'Subtotal'}</dt>
                  <dd className="font-mono-num font-medium">{formatINR(subtotal)}</dd>
                </div>
                {quote.discountAmount > 0 && (
                  <div className="flex justify-between text-[#1F4D3A]">
                    <dt>{dl === 'hi' ? 'छूट' : 'Discount'}</dt>
                    <dd className="font-mono-num">-{formatINR(quote.discountAmount)}</dd>
                  </div>
                )}
                {quote.taxPct > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[#5F5D57]">
                      {dl === 'hi' ? 'टैक्स' : 'Tax'} ({quote.taxPct}%)
                    </dt>
                    <dd className="font-mono-num">{formatINR(taxAmount)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#1C1B18] pt-2 text-sm font-bold text-[#1C1B18]">
                  <dt>{dl === 'hi' ? 'कुल राशि (INR)' : 'Grand Total (INR)'}</dt>
                  <dd className="font-mono-num text-[#1F4D3A]">{formatINR(grandTotal)}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 space-y-3 border-t border-[#E4E0D8] pt-4 text-xs leading-relaxed">
              <div>
                <p className="font-semibold text-[#1C1B18]">
                  {dl === 'hi' ? 'भुगतान चरण:' : 'Payment Milestones:'}
                </p>
                <p className="text-[#5F5D57]">{quote.paymentMilestones}</p>
              </div>
              <div>
                <p className="font-semibold text-[#1C1B18]">
                  {dl === 'hi' ? 'क्या शामिल नहीं है (Exclusions):' : 'Exclusions:'}
                </p>
                <p className="text-[#5F5D57]">{quote.exclusions}</p>
              </div>
              <div>
                <p className="font-semibold text-[#1C1B18]">
                  {dl === 'hi' ? 'शर्तें:' : 'Terms & Conditions:'}
                </p>
                <p className="whitespace-pre-line text-[#5F5D57]">{quote.terms}</p>
              </div>
            </div>

            <div className="mt-8 flex items-end justify-between border-t border-dashed border-[#D8D3C8] pt-6 text-xs">
              <p className="text-[11px] text-[#5F5D57]">
                {dl === 'hi'
                  ? 'अनुमानित कोटेशन — अंतिम माप पर आधारित'
                  : 'Preliminary quotation subject to site verification'}
              </p>
              <div className="text-right">
                <div className="mb-1 h-8 w-36 border-b border-[#1C1B18]" />
                <p className="font-semibold text-[#1C1B18]">{quote.signatoryName}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
