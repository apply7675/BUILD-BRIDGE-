import QRCode from 'qrcode';
import type { QuotationDocument } from '../types/quotation';

export const SAVED_UPI_STORAGE_KEY = 'bb_saved_upi_defaults_v1';
export const SAVED_LOGO_STORAGE_KEY = 'bb_saved_default_logo_v1';

export interface SavedUpiDefaults {
  upiId: string;
  upiPayeeName: string;
  upiNote: string;
  upiInstructions: string;
  upiQrUploadDataUrl?: string;
}

export interface UpiValidationResult {
  isValid: boolean;
  normalized: string;
  error?: string;
}

const PLACEHOLDER_VPAS = new Set([
  'yourbusiness@upi',
  'example@upi',
  'business@upi',
  'name@upi',
  'yourname@upi',
  'test@upi',
]);

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/;

export function validateUpiId(raw: string | undefined | null): UpiValidationResult {
  const normalized = (raw || '').trim();
  if (!normalized) {
    return { isValid: false, normalized: '', error: 'Enter a valid UPI ID (e.g. name@okicici).' };
  }
  if (PLACEHOLDER_VPAS.has(normalized.toLowerCase())) {
    return {
      isValid: false,
      normalized,
      error: 'Replace the example placeholder with your real UPI ID.',
    };
  }
  if (/\s/.test(normalized) || !UPI_REGEX.test(normalized)) {
    return {
      isValid: false,
      normalized,
      error: 'Invalid UPI ID format. Use username@bankhandle without spaces.',
    };
  }
  return { isValid: true, normalized };
}

export interface BuildUpiUriParams {
  upiId: string;
  payeeName: string;
  amount: number;
  quoteNumber: string;
  note?: string;
}

/**
 * Generates a standard NPCI UPI payment URI with properly URL-encoded parameters.
 * Returns null if the UPI ID is invalid or amount is not positive.
 */
export function buildUpiUri(params: BuildUpiUriParams): string | null {
  const validation = validateUpiId(params.upiId);
  if (!validation.isValid) return null;

  const cleanAmount = Math.round((Number(params.amount) || 0) * 100) / 100;
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) return null;

  const payee = (params.payeeName || '').trim() || 'M N CONSTRUCTION AND PAINT WORKS';
  const noteParts = [params.note?.trim(), params.quoteNumber?.trim()]
    .filter(Boolean)
    .join(' - ');
  const txNote = (noteParts || 'Quotation Advance').slice(0, 80);

  const query = [
    `pa=${encodeURIComponent(validation.normalized)}`,
    `pn=${encodeURIComponent(payee)}`,
    `am=${encodeURIComponent(cleanAmount.toFixed(2))}`,
    `cu=INR`,
    `tn=${encodeURIComponent(txNote)}`,
  ].join('&');

  return `upi://pay?${query}`;
}

export async function generateUpiQrDataUrl(upiUri: string, width = 320): Promise<string> {
  if (!upiUri || !upiUri.startsWith('upi://pay?')) {
    throw new Error('Cannot generate QR code without a valid UPI payment URI.');
  }
  return QRCode.toDataURL(upiUri, {
    width,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0B3D2E',
      light: '#FFFFFF',
    },
  });
}

export interface AdvanceCalculationResult {
  grandTotal: number;
  advanceMode: 'percent' | 'fixed';
  advancePayable: number;
  advanceEffectivePct: number;
  amountReceived: number;
  remainingAfterAdvance: number;
  remainingAfterReceived: number;
  exceedsGrandTotal: boolean;
}

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

/**
 * Computes exact, decimal-safe custom advance payment & remaining balance.
 */
export function computeAdvanceSummary(
  grandTotal: number,
  doc: Pick<
    QuotationDocument,
    'advanceMode' | 'advancePercent' | 'advanceFixedAmount' | 'amountReceived' | 'paymentSchedule'
  >,
): AdvanceCalculationResult {
  const safeTotal = Math.max(0, roundCurrency(Number(grandTotal) || 0));
  const mode: 'percent' | 'fixed' = doc.advanceMode === 'fixed' ? 'fixed' : 'percent';

  let rawAdvance = 0;
  if (mode === 'fixed') {
    rawAdvance = Math.max(0, Number(doc.advanceFixedAmount) || 0);
  } else {
    const fallbackPct = doc.paymentSchedule?.[0]?.percent ?? 25;
    const pct = Math.max(0, Math.min(100, Number(doc.advancePercent ?? fallbackPct) || 0));
    rawAdvance = (safeTotal * pct) / 100;
  }

  const exceedsGrandTotal = mode === 'fixed' && rawAdvance > safeTotal + 0.01;
  const clampedAdvance = Math.min(safeTotal, roundCurrency(rawAdvance));
  const effectivePct = safeTotal > 0 ? roundCurrency((clampedAdvance / safeTotal) * 100) : 0;

  const amountReceived = Math.max(0, Math.min(safeTotal, roundCurrency(Number(doc.amountReceived) || 0)));
  const remainingAfterAdvance = Math.max(0, roundCurrency(safeTotal - clampedAdvance));
  const remainingAfterReceived = Math.max(0, roundCurrency(safeTotal - amountReceived));

  return {
    grandTotal: safeTotal,
    advanceMode: mode,
    advancePayable: clampedAdvance,
    advanceEffectivePct: effectivePct,
    amountReceived,
    remainingAfterAdvance,
    remainingAfterReceived,
    exceedsGrandTotal,
  };
}

export interface MobileValidationResult {
  isValid: boolean;
  digits: string;
  waNumber: string;
  error?: string;
}

export function validateIndianMobile(raw: string | undefined | null): MobileValidationResult {
  const stripped = (raw || '').replace(/[\s()-]/g, '').replace(/^\+/, '');
  if (!stripped) {
    return {
      isValid: false,
      digits: '',
      waNumber: '',
      error: 'Enter customer 10-digit mobile number to open WhatsApp directly.',
    };
  }
  let ten = stripped;
  if (ten.startsWith('91') && ten.length === 12) {
    ten = ten.slice(2);
  } else if (ten.startsWith('0') && ten.length === 11) {
    ten = ten.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(ten)) {
    return {
      isValid: false,
      digits: stripped,
      waNumber: '',
      error: 'Invalid Indian mobile number. Enter 10 digits starting with 6–9.',
    };
  }
  return {
    isValid: true,
    digits: ten,
    waNumber: `91${ten}`,
  };
}

const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const ALLOWED_IMAGE_EXT = /\.(png|jpe?g|webp)$/i;
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export function validateUploadedImageFile(file: File): { valid: boolean; error?: string } {
  const typeOk = file.type ? ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase()) : false;
  const extOk = ALLOWED_IMAGE_EXT.test(file.name || '');
  if (!typeOk && !extOk) {
    return { valid: false, error: 'Only PNG, JPG, JPEG, or WebP images are supported.' };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'Selected file appears empty.' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: 'Image must be 2 MB or smaller.' };
  }
  return { valid: true };
}

export function formatWhatsAppQuotationMessage(params: {
  doc: QuotationDocument;
  grandTotal: number;
  advancePayable: number;
  remainingBalance: number;
  upiUri: string | null;
  siteUrl: string;
  includePdfNote?: boolean;
  formatAmount: (v: number) => string;
}): string {
  const { doc, grandTotal, advancePayable, remainingBalance, upiUri, siteUrl, formatAmount } = params;
  const validUpi = validateUpiId(doc.upiId);
  const lines: string[] = [
    `Namaste ${doc.clientName || 'Sir/Madam'},`,
    '',
    `Please find the quotation details from *${doc.companyName || 'M N CONSTRUCTION AND PAINT WORKS'}*:`,
    `• Quotation No.: ${doc.quoteNumber || '—'}`,
    ...(doc.projectName ? [`• Project: ${doc.projectName}`] : []),
    `• Total Quotation Amount: ${formatAmount(grandTotal)}`,
    ...(advancePayable > 0
      ? [`• Advance Payable: ${formatAmount(advancePayable)}`]
      : [`• Advance Payable: ₹0 (No advance set)`]),
    `• Remaining Balance: ${formatAmount(remainingBalance)}`,
  ];

  if (validUpi.isValid && advancePayable > 0) {
    lines.push('');
    lines.push(`*UPI Payment Details:*`);
    lines.push(`• UPI ID: ${validUpi.normalized}`);
    if (doc.upiPayeeName?.trim()) {
      lines.push(`• Beneficiary: ${doc.upiPayeeName.trim()}`);
    }
    if (upiUri) {
      lines.push(`• UPI Pay Link: ${upiUri}`);
    }
    lines.push(`_(Please verify beneficiary name before making payment. Payment confirmation is issued separately after verification.)_`);
  }

  if (params.includePdfNote !== false) {
    lines.push('');
    lines.push(`Note: Download the PDF from M N CONSTRUCTION AND PAINT WORKS and attach it manually in this chat if not shared directly.`);
  }

  if (siteUrl) {
    lines.push('');
    lines.push(`Website: ${siteUrl}`);
  }

  return lines.join('\n');
}

export function loadSavedUpiDefaults(): SavedUpiDefaults | null {
  try {
    const raw = localStorage.getItem(SAVED_UPI_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedUpiDefaults;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function saveUpiDefaults(defaults: SavedUpiDefaults): void {
  try {
    localStorage.setItem(SAVED_UPI_STORAGE_KEY, JSON.stringify(defaults));
  } catch {
    // ignore quota errors
  }
}

export function clearSavedUpiDefaults(): void {
  try {
    localStorage.removeItem(SAVED_UPI_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadSavedDefaultLogo(): string {
  try {
    return localStorage.getItem(SAVED_LOGO_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveDefaultLogo(dataUrl: string): void {
  try {
    if (dataUrl) {
      localStorage.setItem(SAVED_LOGO_STORAGE_KEY, dataUrl);
    } else {
      localStorage.removeItem(SAVED_LOGO_STORAGE_KEY);
    }
  } catch {
    // ignore quota errors
  }
}
