import {
  ESTIMATOR_DISCLAIMER_EN,
  ESTIMATOR_DISCLAIMER_HI,
  getSubCategoryById,
  getWorkGroupMeta,
  type EstimatorPresetBundle,
  type QualityTier,
  type WorkGroupId,
} from '../data/costEstimatorCatalog';

export type CostCategory = 'material' | 'labor' | 'equipment' | 'transport' | 'other';

export interface SimpleWorkAnswers {
  rooms?: number;
  lengthFt?: number;
  widthFt?: number;
  useDimensions?: boolean;
  floors?: number;
  includeCeiling?: boolean;
  isRepaint?: boolean;
  puttyRequired?: boolean;
  removalRequired?: boolean;
  tileSizeType?: 'standard' | 'large' | 'premium_stone';
  bathrooms?: number;
  kitchenPlumbing?: boolean;
  isReplacement?: boolean;
  pointsCount?: number;
  fansCount?: number;
  lightsCount?: number;
  wiringType?: 'concealed' | 'surface';
  includeFoundation?: boolean;
  materialIncluded: boolean;
  laborIncluded: boolean;
}

export interface CostLineItem {
  id: string;
  workEntryId: string;
  groupId: WorkGroupId;
  subCategoryId: string;
  name: string;
  category: CostCategory;
  quantity: number;
  unit: string;
  unitRate: number;
  formulaNote: string;
  isCustomEdited?: boolean;
}

export interface ProjectWorkEntry {
  id: string;
  subCategoryId: string;
  groupId: WorkGroupId;
  quantity: number;
  quality: QualityTier;
  answers: SimpleWorkAnswers;
  useManualItems?: boolean;
}

export interface ProjectEstimate {
  id: string;
  title: string;
  customerName: string;
  location: string;
  isExample: boolean;
  discountPct: number;
  contingencyPct: number;
  taxPct: number;
  assumptionsNote: string;
  exclusionsNote: string;
  works: ProjectWorkEntry[];
  items: CostLineItem[];
  ratesUpdatedAt?: string;
  updatedAt: string;
}

export interface SavedCustomRate {
  id: string;
  label: string;
  category: CostCategory;
  unit: string;
  rate: number;
  updatedAt: string;
}

export interface WorkGroupSummary {
  groupId: WorkGroupId;
  total: number;
  material: number;
  labor: number;
  other: number;
}

export interface EstimateTotals {
  byCategory: Record<CostCategory, number>;
  byWorkGroup: WorkGroupSummary[];
  directSubtotal: number;
  discountAmount: number;
  taxableSubtotal: number;
  contingencyAmount: number;
  preTaxTotal: number;
  taxAmount: number;
  grandTotal: number;
  totalSqFtApprox: number;
  costPerSqFt: number;
  materialSharePct: number;
  laborSharePct: number;
  primaryUnitLabel: string;
  costPerPrimaryUnit: number;
}

export const ESTIMATES_STORAGE_KEY = 'bb_cost_estimates_v2';
export const CUSTOM_RATES_STORAGE_KEY = 'bb_cost_custom_rates_v2';

export function safePositiveNum(value: unknown, fallback = 0): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

export function roundRupee(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.round(value));
}

export function defaultAnswersForSubCategory(subCategoryId: string): SimpleWorkAnswers {
  const sub = getSubCategoryById(subCategoryId);
  return {
    rooms: sub.profile === 'painting' || sub.profile === 'electrical' || sub.profile === 'interiors' ? 2 : 1,
    lengthFt: 20,
    widthFt: 15,
    useDimensions: false,
    floors: 1,
    includeCeiling: sub.profile === 'painting',
    isRepaint: false,
    puttyRequired: sub.id === 'paint-interior' || sub.id === 'paint-emulsion',
    removalRequired: sub.id === 'floor-tile-replace',
    tileSizeType: sub.id === 'floor-marble' || sub.id === 'floor-granite' ? 'premium_stone' : 'standard',
    bathrooms: sub.defaultUnit === 'bathroom' ? sub.defaultAreaOrQty : 1,
    kitchenPlumbing: sub.id === 'plumb-complete',
    isReplacement: false,
    pointsCount: sub.defaultUnit === 'point' ? sub.defaultAreaOrQty : 24,
    fansCount: 4,
    lightsCount: 10,
    wiringType: 'concealed',
    includeFoundation: true,
    materialIncluded: !sub.isLabourOnlyDefault,
    laborIncluded: true,
  };
}

/**
 * Generates transparent, NaN-proof itemized costs from simple beginner answers.
 * All rates come from illustrative sample values unless edited by the user.
 */
export function buildLineItemsForWork(
  entry: ProjectWorkEntry,
  lang: 'hi' | 'en',
): CostLineItem[] {
  const sub = getSubCategoryById(entry.subCategoryId);
  const ans = entry.answers;
  const q = entry.quality;

  let baseQty = safePositiveNum(entry.quantity, sub.defaultAreaOrQty);
  if (ans.useDimensions) {
    const l = safePositiveNum(ans.lengthFt, 0);
    const w = safePositiveNum(ans.widthFt, 0);
    if (l > 0 && w > 0) baseQty = Math.round(l * w);
  }

  let effectiveQty = baseQty;
  let qtyMultiplierNote = `${baseQty} ${sub.defaultUnit}`;

  // Category-specific smart multipliers based on plain questions
  if (sub.profile === 'construction') {
    const floors = Math.max(1, Math.min(10, Math.round(safePositiveNum(ans.floors, 1))));
    if (sub.id === 'const-new-house' || sub.id === 'const-residential' || sub.id === 'const-commercial') {
      effectiveQty = baseQty * floors;
      qtyMultiplierNote = `${baseQty} sq ft × ${floors} ${floors === 1 ? 'floor' : 'floors'}`;
    }
  } else if (sub.profile === 'painting') {
    const ceilingFactor = ans.includeCeiling ? 1.2 : 1.0;
    const repaintFactor = ans.isRepaint ? 0.85 : 1.0;
    effectiveQty = Math.round(baseQty * ceilingFactor * repaintFactor);
    qtyMultiplierNote = `${baseQty} sq ft${ans.includeCeiling ? ' +20% ceiling' : ''}${ans.isRepaint ? ' (repaint)' : ''}`;
  } else if (sub.profile === 'flooring') {
    // Add 10% wastage for tiles/marble/granite
    if (sub.defaultUnit === 'sq ft') {
      effectiveQty = Math.round(baseQty * 1.1);
      qtyMultiplierNote = `${baseQty} sq ft + 10% wastage`;
    }
  }

  let matRate = safePositiveNum(sub.materialRates[q], 0);
  let labRate = safePositiveNum(sub.laborRates[q], 0);

  if (sub.profile === 'flooring' && ans.tileSizeType === 'large') {
    matRate = Math.round(matRate * 1.18);
    labRate = Math.round(labRate * 1.12);
  } else if (sub.profile === 'flooring' && ans.tileSizeType === 'premium_stone') {
    matRate = Math.round(matRate * 1.35);
    labRate = Math.round(labRate * 1.22);
  }

  if (sub.profile === 'construction' && ans.includeFoundation === false && sub.id.startsWith('const-')) {
    matRate = Math.round(matRate * 0.86);
    labRate = Math.round(labRate * 0.88);
  }

  if (sub.profile === 'electrical' && ans.wiringType === 'surface') {
    matRate = Math.round(matRate * 0.82);
    labRate = Math.round(labRate * 0.78);
  }

  const labelPrefix = lang === 'hi' ? sub.hi : sub.en;
  const items: CostLineItem[] = [];
  let directBaseSum = 0;

  if (ans.materialIncluded && matRate > 0 && effectiveQty > 0) {
    items.push({
      id: `${entry.id}-mat`,
      workEntryId: entry.id,
      groupId: sub.groupId,
      subCategoryId: sub.id,
      name: `${labelPrefix} — ${lang === 'hi' ? 'सामग्री (Material)' : 'Material'}`,
      category: 'material',
      quantity: effectiveQty,
      unit: sub.defaultUnit,
      unitRate: matRate,
      formulaNote: `${qtyMultiplierNote} × sample ₹${matRate}`,
    });
    directBaseSum += effectiveQty * matRate;
  }

  if (ans.laborIncluded && labRate > 0 && effectiveQty > 0) {
    items.push({
      id: `${entry.id}-lab`,
      workEntryId: entry.id,
      groupId: sub.groupId,
      subCategoryId: sub.id,
      name: `${labelPrefix} — ${lang === 'hi' ? 'लेबर / मजदूरी (Labour)' : 'Labour'}`,
      category: 'labor',
      quantity: effectiveQty,
      unit: sub.defaultUnit,
      unitRate: labRate,
      formulaNote: `${qtyMultiplierNote} × sample ₹${labRate}`,
    });
    directBaseSum += effectiveQty * labRate;
  }

  // Smart optional add-on questions
  if (sub.profile === 'painting' && ans.puttyRequired && sub.id !== 'paint-putty' && baseQty > 0) {
    const puttySub = getSubCategoryById('paint-putty');
    if (ans.materialIncluded) {
      const r = puttySub.materialRates[q];
      items.push({
        id: `${entry.id}-putty-mat`,
        workEntryId: entry.id,
        groupId: sub.groupId,
        subCategoryId: sub.id,
        name: lang === 'hi' ? 'वॉल पुट्टी व प्राइमर सामग्री' : 'Wall Putty Material (2 coats)',
        category: 'material',
        quantity: baseQty,
        unit: 'sq ft',
        unitRate: r,
        formulaNote: `${baseQty} sq ft × sample ₹${r}`,
      });
      directBaseSum += baseQty * r;
    }
    if (ans.laborIncluded) {
      const r = puttySub.laborRates[q];
      items.push({
        id: `${entry.id}-putty-lab`,
        workEntryId: entry.id,
        groupId: sub.groupId,
        subCategoryId: sub.id,
        name: lang === 'hi' ? 'वॉल पुट्टी घिसाई लेबर' : 'Wall Putty & Sanding Labour',
        category: 'labor',
        quantity: baseQty,
        unit: 'sq ft',
        unitRate: r,
        formulaNote: `${baseQty} sq ft × sample ₹${r}`,
      });
      directBaseSum += baseQty * r;
    }
  }

  if (sub.profile === 'flooring' && ans.removalRequired && sub.id !== 'floor-tile-replace' && baseQty > 0) {
    items.push({
      id: `${entry.id}-rem-lab`,
      workEntryId: entry.id,
      groupId: sub.groupId,
      subCategoryId: sub.id,
      name: lang === 'hi' ? 'पुरानी टाइल हटाना व मलबा' : 'Old Flooring Removal & Breaking',
      category: 'labor',
      quantity: baseQty,
      unit: 'sq ft',
      unitRate: 18,
      formulaNote: `${baseQty} sq ft × sample ₹18`,
    });
    directBaseSum += baseQty * 18;
  }

  if (sub.profile === 'plumbing' && ans.kitchenPlumbing && sub.id !== 'plumb-kitchen') {
    const kSub = getSubCategoryById('plumb-kitchen');
    if (ans.materialIncluded) {
      items.push({
        id: `${entry.id}-kp-mat`,
        workEntryId: entry.id,
        groupId: sub.groupId,
        subCategoryId: sub.id,
        name: lang === 'hi' ? 'किचन प्लंबिंग सामग्री' : 'Kitchen Plumbing Material',
        category: 'material',
        quantity: 1,
        unit: 'unit',
        unitRate: kSub.materialRates[q],
        formulaNote: `1 kitchen × sample ₹${kSub.materialRates[q]}`,
      });
      directBaseSum += kSub.materialRates[q];
    }
    if (ans.laborIncluded) {
      items.push({
        id: `${entry.id}-kp-lab`,
        workEntryId: entry.id,
        groupId: sub.groupId,
        subCategoryId: sub.id,
        name: lang === 'hi' ? 'किचन प्लंबिंग लेबर' : 'Kitchen Plumbing Labour',
        category: 'labor',
        quantity: 1,
        unit: 'unit',
        unitRate: kSub.laborRates[q],
        formulaNote: `1 kitchen × sample ₹${kSub.laborRates[q]}`,
      });
      directBaseSum += kSub.laborRates[q];
    }
  }

  if (sub.profile === 'electrical' && sub.id === 'elec-wiring') {
    const fans = Math.round(safePositiveNum(ans.fansCount, 0));
    const lights = Math.round(safePositiveNum(ans.lightsCount, 0));
    if (fans > 0) {
      const fSub = getSubCategoryById('elec-fans');
      const r = (ans.materialIncluded ? fSub.materialRates[q] : 0) + (ans.laborIncluded ? fSub.laborRates[q] : 0);
      if (r > 0) {
        items.push({
          id: `${entry.id}-fans`,
          workEntryId: entry.id,
          groupId: sub.groupId,
          subCategoryId: sub.id,
          name: lang === 'hi' ? 'पंखे (सप्लाई/फिटिंग)' : 'Ceiling Fans (Supply/Fit)',
          category: ans.materialIncluded ? 'material' : 'labor',
          quantity: fans,
          unit: 'unit',
          unitRate: r,
          formulaNote: `${fans} fans × sample ₹${r}`,
        });
        directBaseSum += fans * r;
      }
    }
    if (lights > 0) {
      const lSub = getSubCategoryById('elec-lights');
      const r = (ans.materialIncluded ? lSub.materialRates[q] : 0) + (ans.laborIncluded ? lSub.laborRates[q] : 0);
      if (r > 0) {
        items.push({
          id: `${entry.id}-lights`,
          workEntryId: entry.id,
          groupId: sub.groupId,
          subCategoryId: sub.id,
          name: lang === 'hi' ? 'लाइट्स (सप्लाई/फिटिंग)' : 'Lights (Supply/Fit)',
          category: ans.materialIncluded ? 'material' : 'labor',
          quantity: lights,
          unit: 'unit',
          unitRate: r,
          formulaNote: `${lights} lights × sample ₹${r}`,
        });
        directBaseSum += lights * r;
      }
    }
  }

  // Equipment, Transport & Other automatic allowances
  if (directBaseSum > 0) {
    const equipAmt = roundRupee(directBaseSum * sub.equipmentPct);
    const transAmt = roundRupee(directBaseSum * sub.transportPct);
    const otherAmt = roundRupee(directBaseSum * sub.otherPct);

    if (equipAmt > 0) {
      items.push({
        id: `${entry.id}-equip`,
        workEntryId: entry.id,
        groupId: sub.groupId,
        subCategoryId: sub.id,
        name: `${labelPrefix} — ${lang === 'hi' ? 'उपकरण व टूल्स' : 'Equipment & Tools'}`,
        category: 'equipment',
        quantity: 1,
        unit: 'lot',
        unitRate: equipAmt,
        formulaNote: `Auto ${(sub.equipmentPct * 100).toFixed(1)}% allowance`,
      });
    }
    if (transAmt > 0) {
      items.push({
        id: `${entry.id}-trans`,
        workEntryId: entry.id,
        groupId: sub.groupId,
        subCategoryId: sub.id,
        name: `${labelPrefix} — ${lang === 'hi' ? 'ढुलाई / ट्रांसपोर्ट' : 'Transport & Delivery'}`,
        category: 'transport',
        quantity: 1,
        unit: 'lot',
        unitRate: transAmt,
        formulaNote: `Auto ${(sub.transportPct * 100).toFixed(1)}% allowance`,
      });
    }
    if (otherAmt > 0) {
      items.push({
        id: `${entry.id}-other`,
        workEntryId: entry.id,
        groupId: sub.groupId,
        subCategoryId: sub.id,
        name: `${labelPrefix} — ${lang === 'hi' ? 'अन्य खर्च / सफाई' : 'Other / Site Cleanup'}`,
        category: 'other',
        quantity: 1,
        unit: 'lot',
        unitRate: otherAmt,
        formulaNote: `Auto ${(sub.otherPct * 100).toFixed(1)}% allowance`,
      });
    }
  }

  return items;
}

export function rebuildAllItems(est: ProjectEstimate, lang: 'hi' | 'en'): CostLineItem[] {
  const customKept = est.items.filter((it) => it.isCustomEdited);
  const autoItems: CostLineItem[] = [];
  for (const w of est.works) {
    if (w.useManualItems) {
      autoItems.push(...est.items.filter((it) => it.workEntryId === w.id && !it.isCustomEdited));
    } else {
      autoItems.push(...buildLineItemsForWork(w, lang));
    }
  }
  return [...autoItems, ...customKept];
}

export function computeEstimateTotals(est: ProjectEstimate): EstimateTotals {
  const byCategory: Record<CostCategory, number> = {
    material: 0,
    labor: 0,
    equipment: 0,
    transport: 0,
    other: 0,
  };

  const groupMap = new Map<WorkGroupId, WorkGroupSummary>();

  for (const item of est.items || []) {
    const qty = safePositiveNum(item.quantity, 0);
    const rate = safePositiveNum(item.unitRate, 0);
    const lineTotal = roundRupee(qty * rate);
    const cat: CostCategory =
      item.category && item.category in byCategory ? item.category : 'other';
    byCategory[cat] += lineTotal;

    const gId: WorkGroupId = item.groupId || 'construction';
    const existing = groupMap.get(gId) || {
      groupId: gId,
      total: 0,
      material: 0,
      labor: 0,
      other: 0,
    };
    existing.total += lineTotal;
    if (cat === 'material') existing.material += lineTotal;
    else if (cat === 'labor') existing.labor += lineTotal;
    else existing.other += lineTotal;
    groupMap.set(gId, existing);
  }

  const directSubtotal =
    byCategory.material +
    byCategory.labor +
    byCategory.equipment +
    byCategory.transport +
    byCategory.other;

  const discountPct = Math.min(100, safePositiveNum(est.discountPct, 0));
  const discountAmount = roundRupee((directSubtotal * discountPct) / 100);
  const taxableSubtotal = Math.max(0, directSubtotal - discountAmount);

  const contingencyPct = Math.min(100, safePositiveNum(est.contingencyPct, 0));
  const contingencyAmount = roundRupee((taxableSubtotal * contingencyPct) / 100);
  const preTaxTotal = taxableSubtotal + contingencyAmount;

  const taxPct = Math.min(100, safePositiveNum(est.taxPct, 0));
  const taxAmount = roundRupee((preTaxTotal * taxPct) / 100);
  const grandTotal = preTaxTotal + taxAmount;

  // Approximate total area across sq ft works
  let totalSqFtApprox = 0;
  for (const w of est.works || []) {
    const sub = getSubCategoryById(w.subCategoryId);
    if (sub.defaultUnit === 'sq ft') {
      const q = w.answers.useDimensions
        ? safePositiveNum(w.answers.lengthFt, 0) * safePositiveNum(w.answers.widthFt, 0)
        : safePositiveNum(w.quantity, 0);
      const mult =
        sub.profile === 'construction' &&
        (sub.id === 'const-new-house' || sub.id === 'const-residential' || sub.id === 'const-commercial')
          ? Math.max(1, Math.round(safePositiveNum(w.answers.floors, 1)))
          : 1;
      totalSqFtApprox += q * mult;
    }
  }

  const firstWork = est.works?.[0];
  const firstSub = firstWork ? getSubCategoryById(firstWork.subCategoryId) : null;
  const primaryQty = firstWork ? Math.max(0, safePositiveNum(firstWork.quantity, 0)) : 0;
  const primaryUnitLabel = firstSub ? firstSub.defaultUnit : 'sq ft';
  const costPerPrimaryUnit =
    est.works.length === 1 && primaryQty > 0
      ? roundRupee(grandTotal / primaryQty)
      : totalSqFtApprox > 0
        ? roundRupee(grandTotal / totalSqFtApprox)
        : 0;

  const matLabSum = byCategory.material + byCategory.labor;
  const materialSharePct = matLabSum > 0 ? Math.round((byCategory.material / matLabSum) * 1000) / 10 : 0;
  const laborSharePct = matLabSum > 0 ? Math.round((byCategory.labor / matLabSum) * 1000) / 10 : 0;

  return {
    byCategory,
    byWorkGroup: Array.from(groupMap.values()),
    directSubtotal,
    discountAmount,
    taxableSubtotal,
    contingencyAmount,
    preTaxTotal,
    taxAmount,
    grandTotal,
    totalSqFtApprox: Math.round(totalSqFtApprox),
    costPerSqFt: totalSqFtApprox > 0 ? roundRupee(grandTotal / totalSqFtApprox) : 0,
    materialSharePct,
    laborSharePct,
    primaryUnitLabel,
    costPerPrimaryUnit,
  };
}

export function createEstimateFromPreset(
  preset: EstimatorPresetBundle,
  lang: 'hi' | 'en',
): ProjectEstimate {
  const now = new Date().toISOString();
  const works: ProjectWorkEntry[] = preset.works.map((pw, idx) => {
    const sub = getSubCategoryById(pw.subCategoryId);
    const ans = defaultAnswersForSubCategory(pw.subCategoryId);
    if (pw.rooms !== undefined) ans.rooms = pw.rooms;
    if (pw.includeCeiling !== undefined) ans.includeCeiling = pw.includeCeiling;
    if (pw.puttyRequired !== undefined) ans.puttyRequired = pw.puttyRequired;
    if (pw.removalRequired !== undefined) ans.removalRequired = pw.removalRequired;
    if (pw.bathrooms !== undefined) ans.bathrooms = pw.bathrooms;
    if (pw.kitchenPlumbing !== undefined) ans.kitchenPlumbing = pw.kitchenPlumbing;
    if (pw.pointsCount !== undefined) ans.pointsCount = pw.pointsCount;
    return {
      id: `w-${preset.id}-${idx}-${Date.now()}`,
      subCategoryId: sub.id,
      groupId: sub.groupId,
      quantity: pw.quantity,
      quality: preset.quality,
      answers: ans,
    };
  });

  const est: ProjectEstimate = {
    id: `est-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: lang === 'hi' ? preset.hi : preset.en,
    customerName: '',
    location: preset.location,
    isExample: true,
    discountPct: 0,
    contingencyPct: 5,
    taxPct: 0,
    assumptionsNote:
      lang === 'hi'
        ? 'ये दरें केवल उदाहरण (Sample Rates) हैं। वास्तविक कीमत आपके शहर, ब्रांड और साइट की स्थिति पर निर्भर करेगी।'
        : 'Built-in rates are illustrative sample rates only. Confirm material brands, quantities, and site rates locally.',
    exclusionsNote:
      lang === 'hi'
        ? 'सरकारी अनुमति, नगर निगम शुल्क, प्लॉट खरीद और फर्निशिंग उपकरण शामिल नहीं हैं।'
        : 'Statutory approvals, municipal fees, land cost, and loose appliances are excluded.',
    works,
    items: [],
    updatedAt: now,
  };
  est.items = rebuildAllItems(est, lang);
  return est;
}

export function formatEstimateShareText(
  est: ProjectEstimate,
  totals: EstimateTotals,
  lang: 'hi' | 'en',
  formatINR: (n: number) => string,
): string {
  const workLines = est.works.map((w) => {
    const sub = getSubCategoryById(w.subCategoryId);
    return `• ${lang === 'hi' ? sub.hi : sub.en} (${w.quantity} ${sub.defaultUnit}, ${w.quality})`;
  });

  const lines = [
    lang === 'hi' ? '*M N CONSTRUCTION AND PAINT WORKS — प्रारंभिक खर्च अनुमान*' : '*M N CONSTRUCTION AND PAINT WORKS — Preliminary Cost Estimate*',
    est.title ? `${lang === 'hi' ? 'प्रोजेक्ट' : 'Project'}: ${est.title}` : '',
    est.customerName ? `${lang === 'hi' ? 'नाम' : 'Customer'}: ${est.customerName}` : '',
    est.location ? `${lang === 'hi' ? 'स्थान' : 'Location'}: ${est.location}` : '',
    '',
    lang === 'hi' ? '*चुने गए कार्य:*' : '*Selected Works:*',
    ...workLines,
    '',
    `${lang === 'hi' ? 'सामग्री (Material)' : 'Material'}: ${formatINR(totals.byCategory.material)}`,
    `${lang === 'hi' ? 'लेबर (Labour)' : 'Labour'}: ${formatINR(totals.byCategory.labor)}`,
    `${lang === 'hi' ? 'अन्य (उपकरण/ढुलाई)' : 'Other (Equip/Transport)'}: ${formatINR(
      totals.byCategory.equipment + totals.byCategory.transport + totals.byCategory.other,
    )}`,
    totals.discountAmount > 0
      ? `${lang === 'hi' ? 'छूट (Discount)' : 'Discount'}: -${formatINR(totals.discountAmount)}`
      : '',
    totals.contingencyAmount > 0
      ? `${lang === 'hi' ? 'आकस्मिक खर्च' : 'Contingency'} (${est.contingencyPct}%): ${formatINR(totals.contingencyAmount)}`
      : '',
    totals.taxAmount > 0
      ? `${lang === 'hi' ? 'टैक्स / GST' : 'Tax / GST'} (${est.taxPct}%): ${formatINR(totals.taxAmount)}`
      : '',
    `*${lang === 'hi' ? 'अनुमानित कुल खर्च' : 'Estimated Grand Total'}: ${formatINR(totals.grandTotal)}*`,
    totals.costPerSqFt > 0
      ? `${lang === 'hi' ? 'लगभग दर' : 'Approx Rate'}: ${formatINR(totals.costPerSqFt)} / sq ft`
      : '',
    '',
    `_${lang === 'hi' ? ESTIMATOR_DISCLAIMER_HI : ESTIMATOR_DISCLAIMER_EN}_`,
    '',
    lang === 'hi'
      ? 'नोट: PDF फ़ाइल स्वतः संलग्न नहीं होती। डाउनलोड किए गए PDF को इस चैट में मैनुअल अटैच करें।'
      : 'Note: PDF files are not auto-attached. Attach the downloaded PDF manually in this chat if needed.',
  ].filter((l) => l !== '');

  return lines.join('\n');
}

export function getGroupLabel(groupId: WorkGroupId, lang: 'hi' | 'en'): string {
  const m = getWorkGroupMeta(groupId);
  return lang === 'hi' ? m.hi : m.en;
}
