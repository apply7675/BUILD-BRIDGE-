export type QuotationDocType =
  | 'QUOTATION'
  | 'ESTIMATE'
  | 'PROFORMA INVOICE'
  | 'TAX INVOICE'
  | 'PAYMENT RECEIPT'
  | 'WORK ORDER'
  | 'WORK COMPLETION CERTIFICATE'
  | 'BOQ'
  | 'MEASUREMENT SHEET'
  | 'MATERIAL REQUISITION'
  | 'DELIVERY CHALLAN'
  | 'PAYMENT SCHEDULE'
  | 'WORK AGREEMENT'
  | 'SITE INSPECTION REPORT'
  | 'MATERIAL COST REPORT';

export type TemplateVisualStyle =
  | 'classic-contractor'
  | 'modern-corporate'
  | 'premium-gold'
  | 'simple-estimate'
  | 'elegant-blue'
  | 'professional-green';

export type TemplateCategory =
  | 'contractor'
  | 'painting'
  | 'interior'
  | 'construction'
  | 'invoice'
  | 'estimate';

export type TaxMode = 'none' | 'exclusive' | 'inclusive';
export type TaxSplit = 'cgst_sgst' | 'igst';
export type SignatureMode = 'blank' | 'typed' | 'drawn' | 'uploaded';
export type DocumentLifecycleStatus = 'SAMPLE' | 'DRAFT' | 'FINAL';

export interface QuotationTemplateDef {
  id: string;
  name: string;
  nameHi: string;
  category: TemplateCategory;
  docType: QuotationDocType;
  visualStyle: TemplateVisualStyle;
  description: string;
  descriptionHi: string;
  primaryColor: string;
  accentColor: string;
  headerBg: string;
  headerText: string;
  tableHeaderBg: string;
  tableHeaderText: string;
  surfaceBg: string;
  borderColor: string;
  tagline?: string;
}

export interface QuotationLineItem {
  id: string;
  description: string;
  specification: string;
  unit: string;
  quantity: number;
  rate: number;
  discountPct: number;
  gstPct: number;
  workType?: 'material' | 'labour' | 'combined' | 'design';
}

export interface QuotationSection {
  id: string;
  title: string;
  subtitle?: string;
  locationNote?: string;
  items: QuotationLineItem[];
  pageBreakBefore?: boolean;
}

export interface PaymentMilestone {
  id: string;
  label: string;
  percent: number;
  dueNote: string;
}

export interface SignatureBlock {
  mode: SignatureMode;
  typedName: string;
  designation: string;
  date: string;
  imageDataUrl: string;
}

export type LogoMode = 'custom' | 'buildbridge' | 'none';
export type LogoPosition = 'left' | 'center' | 'right';
export type AdvanceMode = 'percent' | 'fixed';
export type PaymentPlanPreset = 'two_stage' | 'three_stage' | 'custom';

export interface QuotationDocument {
  id: string;
  title: string;
  status: DocumentLifecycleStatus;
  templateId: string;
  docType: QuotationDocType;
  docLang: 'en' | 'hi';
  isReadOnlySample?: boolean;
  updatedAt: string;

  // Theme overrides
  customPrimaryColor?: string;
  customAccentColor?: string;
  fontFamily: 'sans' | 'serif' | 'mono';
  fontScale: 'compact' | 'normal' | 'large';
  showSpecColumn: boolean;
  showDiscountColumn: boolean;
  showGstColumn: boolean;
  showSummaryPage: boolean;
  includePageNumbers: boolean;
  pageMarginMm: number;

  // Optional custom logo preferences
  logoMode?: LogoMode;
  showBothLogos?: boolean;
  logoPosition?: LogoPosition;
  logoSizePx?: number;

  // Company details
  companyName: string;
  proprietorName: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  companyWebsite: string;
  companyGstin: string;
  companyPan: string;
  bankDetails: string;
  logoDataUrl: string;
  stampDataUrl: string;

  // Client & Project details
  clientName: string;
  clientCompany: string;
  billingAddress: string;
  siteAddress: string;
  clientPhone: string;
  clientEmail: string;
  clientGstin: string;

  // Document Meta
  quoteNumber: string;
  referenceNumber: string;
  issueDate: string;
  validUntil: string;
  projectName: string;
  subject: string;
  workLocation: string;
  buildingOrFloor: string;
  areaLabel: string;
  projectDuration: string;
  preparedBy: string;

  // Multi-section / Multi-page items
  sections: QuotationSection[];

  // Totals & Optional Indian Tax
  globalDiscountAmount: number;
  additionalCharges: number;
  additionalChargesLabel: string;
  taxMode: TaxMode;
  taxSplit: TaxSplit;
  defaultGstPct: number;

  // Flexible Advance Payment & UPI Details
  advanceMode?: AdvanceMode;
  advancePercent?: number;
  advanceFixedAmount?: number;
  amountReceived?: number;
  paymentPlanPreset?: PaymentPlanPreset;
  upiId?: string;
  upiPayeeName?: string;
  upiNote?: string;
  upiInstructions?: string;
  upiQrUploadDataUrl?: string;
  useCustomUploadedQr?: boolean;

  // Payment terms & Conditions
  paymentSchedule: PaymentMilestone[];
  terms: string[];
  notes: string;

  // Dual independent signatures
  clientSignature: SignatureBlock;
  authorisedSignature: SignatureBlock;
}

export interface ComputedSectionTotals {
  sectionId: string;
  rawSubtotal: number;
  afterLineDiscount: number;
  lineTaxTotal: number;
  sectionTotal: number;
}

export interface ComputedDocumentTotals {
  sections: ComputedSectionTotals[];
  rawSubtotal: number;
  lineDiscountTotal: number;
  globalDiscountAmount: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  taxTotal: number;
  additionalCharges: number;
  grandTotal: number;
}

export function computeQuotationTotals(doc: QuotationDocument): ComputedDocumentTotals {
  let rawSubtotal = 0;
  let lineDiscountTotal = 0;
  let lineTaxTotalAccum = 0;

  const sectionResults: ComputedSectionTotals[] = doc.sections.map((sec) => {
    let secRaw = 0;
    let secDisc = 0;
    let secTax = 0;
    for (const item of sec.items) {
      const qty = Math.max(0, Number(item.quantity) || 0);
      const rate = Math.max(0, Number(item.rate) || 0);
      const discPct = Math.min(100, Math.max(0, Number(item.discountPct) || 0));
      const gstPct = Math.min(40, Math.max(0, Number(item.gstPct ?? doc.defaultGstPct) || 0));
      const gross = qty * rate;
      const disc = gross * (discPct / 100);
      const net = Math.max(0, gross - disc);
      secRaw += gross;
      secDisc += disc;
      if (doc.taxMode === 'exclusive') {
        secTax += net * (gstPct / 100);
      } else if (doc.taxMode === 'inclusive') {
        secTax += net - net / (1 + gstPct / 100);
      }
    }
    rawSubtotal += secRaw;
    lineDiscountTotal += secDisc;
    lineTaxTotalAccum += secTax;
    const afterDisc = Math.max(0, secRaw - secDisc);
    return {
      sectionId: sec.id,
      rawSubtotal: secRaw,
      afterLineDiscount: afterDisc,
      lineTaxTotal: secTax,
      sectionTotal: afterDisc,
    };
  });

  const afterLineDiscounts = Math.max(0, rawSubtotal - lineDiscountTotal);
  const globalDisc = Math.max(0, Number(doc.globalDiscountAmount) || 0);
  const baseAfterDiscounts = Math.max(0, afterLineDiscounts - globalDisc);
  const addCharges = Math.max(0, Number(doc.additionalCharges) || 0);

  let taxableValue = baseAfterDiscounts;
  let taxTotal = 0;

  if (doc.taxMode === 'exclusive') {
    const scale = afterLineDiscounts > 0 ? baseAfterDiscounts / afterLineDiscounts : 0;
    taxTotal = lineTaxTotalAccum * scale;
    taxableValue = baseAfterDiscounts;
  } else if (doc.taxMode === 'inclusive') {
    const scale = afterLineDiscounts > 0 ? baseAfterDiscounts / afterLineDiscounts : 0;
    taxTotal = lineTaxTotalAccum * scale;
    taxableValue = Math.max(0, baseAfterDiscounts - taxTotal);
  }

  const grandTotal =
    doc.taxMode === 'exclusive'
      ? taxableValue + taxTotal + addCharges
      : baseAfterDiscounts + addCharges;

  const cgstAmount = doc.taxSplit === 'cgst_sgst' ? taxTotal / 2 : 0;
  const sgstAmount = doc.taxSplit === 'cgst_sgst' ? taxTotal / 2 : 0;
  const igstAmount = doc.taxSplit === 'igst' ? taxTotal : 0;

  return {
    sections: sectionResults,
    rawSubtotal,
    lineDiscountTotal,
    globalDiscountAmount: globalDisc,
    taxableValue,
    cgstAmount,
    sgstAmount,
    igstAmount,
    taxTotal,
    additionalCharges: addCharges,
    grandTotal,
  };
}
