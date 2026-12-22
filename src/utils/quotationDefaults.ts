import type { PaymentMilestone, QuotationDocument } from '../types/quotation';

export function getStandardPaymentMilestones(docLang: 'en' | 'hi' = 'en'): PaymentMilestone[] {
  if (docLang === 'hi') {
    return [
      {
        id: 'pm-std-advance',
        label: 'अग्रिम भुगतान (Advance Payment)',
        percent: 25,
        dueNote: 'कार्य प्रारंभ होने से पहले कुल कोटेशन राशि का 25% अग्रिम भुगतान आवश्यक है।',
      },
      {
        id: 'pm-std-during',
        label: 'कार्य के दौरान भुगतान (During Work)',
        percent: 50,
        dueNote: 'कार्य की प्रगति के दौरान तय चरण के अनुसार कुल कोटेशन राशि का 50% भुगतान देय होगा।',
      },
      {
        id: 'pm-std-completion',
        label: 'कार्य पूर्ण होने पर (Upon Completion)',
        percent: 25,
        dueNote: 'शेष 25% भुगतान कार्य के सफलतापूर्वक पूर्ण होने के बाद देय होगा।',
      },
    ];
  }

  return [
    {
      id: 'pm-std-advance',
      label: 'Advance Payment',
      percent: 25,
      dueNote: '25% of the total quotation amount must be paid in advance before commencement of work.',
    },
    {
      id: 'pm-std-during',
      label: 'During Work',
      percent: 50,
      dueNote: '50% of the total quotation amount must be paid during the progress of work, as per the agreed work stage.',
    },
    {
      id: 'pm-std-completion',
      label: 'Upon Completion',
      percent: 25,
      dueNote: 'The remaining 25% must be paid after successful completion of the work.',
    },
  ];
}

export function getStandardTermsClauses(docLang: 'en' | 'hi' = 'en'): string[] {
  if (docLang === 'hi') {
    return [
      'कार्य दायरा और विनिर्देश (Work Scope & Specifications): सभी कार्य इस कोटेशन और आपसी सहमति से तय विनिर्देशों एवं माप के अनुसार ही किए जाएँगे।',
      'सामग्री की गुणवत्ता और ब्रांड (Material Quality & Brands): उपयोग की जाने वाली सामग्री, ग्रेड और ब्रांड कार्य प्रारंभ होने से पहले लिखित सहमति से तय किए जाएँगे।',
      'कार्य प्रारंभ और अनुमानित समय (Commencement & Timeline): कार्य प्रारंभ तिथि और अनुमानित पूर्णता समय अग्रिम भुगतान तथा साइट उपलब्धता पर निर्भर करेगा।',
      'अतिरिक्त कार्य और शुल्क (Additional Work): कोटेशन से बाहर का कोई भी अतिरिक्त कार्य दोनों पक्षों की लिखित स्वीकृति के बाद अलग से चार्ज किया जाएगा।',
      'ग्राहक द्वारा बदलाव (Customer Changes): कार्य के दौरान ग्राहक द्वारा डिज़ाइन, मात्रा या सामग्री में बदलाव अनुरोध करने पर लागत और समय-सीमा संशोधित हो सकती है।',
      'साइट पहुँच और सहयोग (Site Accessibility): ग्राहक द्वारा पानी, बिजली, सुरक्षित सामग्री भंडारण और कार्यस्थल पर निर्बाध पहुँच उपलब्ध कराई जाएगी।',
      'भुगतान में देरी (Payment Delays): तय चरण के भुगतान में देरी होने पर आगे का कार्य रोका जा सकता है और पूर्णता समय तदनुसार बढ़ जाएगा।',
      'रद्दीकरण और रिफंड (Cancellation & Refund): रद्दीकरण की स्थिति में पूर्ण हो चुके कार्य और खरीदी गई सामग्री का मूल्य काटने के बाद ही शेष राशि पर विचार किया जाएगा।',
      'अंतिम निरीक्षण और हैंडओवर (Final Inspection & Handover): कार्य पूर्ण होने पर दोनों पक्षों द्वारा संयुक्त निरीक्षण कर हैंडओवर पूरा किया जाएगा।',
      'वारंटी (Warranty): जब तक यहाँ ठेकेदार/सेवा प्रदाता द्वारा लिखित रूप में अलग से निर्दिष्ट न किया जाए, कोई स्वचालित वारंटी शामिल नहीं मानी जाएगी।',
      'कर और GST (Taxes & GST): GST या अन्य लागू सरकारी कर (यदि लागू हो) कोटेशन में अलग से दर्शाए अनुसार देय होंगे।',
    ];
  }

  return [
    'Work Scope & Specifications: All work will be executed strictly as per this quotation, mutually agreed measurements, and approved specifications.',
    'Material Quality & Brands: Material grades, finishes, and preferred brands must be confirmed in writing before procurement and execution.',
    'Work Commencement & Completion Time: Mobilization begins after receipt of advance payment and site readiness. Completion timeline is an estimate subject to weather, approvals, and site conditions.',
    'Additional Work & Extra Charges: Any item or work outside the stated scope will require mutual approval and will be billed separately at agreed rates.',
    'Changes Requested by Customer: Modifications to design, quantities, colours, or materials during execution may affect both final cost and estimated schedule.',
    'Site Accessibility & Client Cooperation: Client will ensure uninterrupted site access, basic water/electricity supply, and safe space for material storage during work.',
    'Payment Delays: Delay in releasing stage-wise payments beyond the agreed due date may pause ongoing work and extend the completion schedule accordingly.',
    'Cancellation & Refund Conditions: In case of cancellation after commencement, the value of completed work, labour mobilized, and non-returnable materials ordered will be deducted before any refund adjustment.',
    'Final Inspection & Handover: Upon completion, a joint site inspection will be carried out to verify agreed scope prior to formal handover and final settlement.',
    'Warranty (Wherever Applicable): No warranty is claimed or implied unless expressly specified in writing here by the contractor/service provider (enter exact duration & coverage if applicable).',
    'Taxes & GST: Applicable GST or statutory taxes are charged only where enabled and displayed separately in the quotation summary.',
  ];
}

export function buildTwoStageSchedule(
  advancePct: number,
  docLang: 'en' | 'hi' = 'en',
): PaymentMilestone[] {
  const adv = Math.max(0, Math.min(100, Math.round(advancePct * 100) / 100));
  const rem = Math.max(0, Math.round((100 - adv) * 100) / 100);
  if (docLang === 'hi') {
    return [
      ...(adv > 0
        ? [
            {
              id: 'pm-2s-adv',
              label: 'अग्रिम भुगतान (Advance Payment)',
              percent: adv,
              dueNote: `कार्य प्रारंभ होने से पहले कुल कोटेशन राशि का ${adv}% अग्रिम भुगतान देय।`,
            },
          ]
        : []),
      ...(rem > 0
        ? [
            {
              id: 'pm-2s-final',
              label: 'अंतिम भुगतान (Upon Completion)',
              percent: rem,
              dueNote: `शेष ${rem}% भुगतान कार्य पूर्ण होने और हैंडओवर पर देय।`,
            },
          ]
        : []),
    ];
  }
  return [
    ...(adv > 0
      ? [
          {
            id: 'pm-2s-adv',
            label: 'Advance Payment',
            percent: adv,
            dueNote: `${adv}% of the total quotation amount payable before commencement of work.`,
          },
        ]
      : []),
    ...(rem > 0
      ? [
          {
            id: 'pm-2s-final',
            label: 'Upon Completion',
            percent: rem,
            dueNote: `Remaining ${rem}% payable upon successful completion and handover.`,
          },
        ]
      : []),
  ];
}

export function buildThreeStageSchedule(
  advancePct: number,
  midPct: number,
  docLang: 'en' | 'hi' = 'en',
): PaymentMilestone[] {
  const adv = Math.max(0, Math.min(100, Math.round(advancePct * 100) / 100));
  const mid = Math.max(0, Math.min(100 - adv, Math.round(midPct * 100) / 100));
  const fin = Math.max(0, Math.round((100 - adv - mid) * 100) / 100);

  if (docLang === 'hi') {
    return [
      ...(adv > 0
        ? [
            {
              id: 'pm-3s-adv',
              label: 'अग्रिम भुगतान (Advance Payment)',
              percent: adv,
              dueNote: `कार्य प्रारंभ होने से पहले कुल राशि का ${adv}% अग्रिम देय।`,
            },
          ]
        : []),
      ...(mid > 0
        ? [
            {
              id: 'pm-3s-mid',
              label: 'कार्य के दौरान भुगतान (Mid-Work)',
              percent: mid,
              dueNote: `तय कार्य प्रगति चरण पर कुल राशि का ${mid}% देय।`,
            },
          ]
        : []),
      ...(fin > 0
        ? [
            {
              id: 'pm-3s-fin',
              label: 'कार्य पूर्ण होने पर (Upon Completion)',
              percent: fin,
              dueNote: `शेष ${fin}% भुगतान कार्य के सफलतापूर्वक पूर्ण होने पर देय।`,
            },
          ]
        : []),
    ];
  }

  return [
    ...(adv > 0
      ? [
          {
            id: 'pm-3s-adv',
            label: 'Advance Payment',
            percent: adv,
            dueNote: `${adv}% of the total quotation amount payable before commencement of work.`,
          },
        ]
      : []),
    ...(mid > 0
      ? [
          {
            id: 'pm-3s-mid',
            label: 'During Work',
            percent: mid,
            dueNote: `${mid}% payable during work progress as per agreed milestone.`,
          },
        ]
      : []),
    ...(fin > 0
      ? [
          {
            id: 'pm-3s-fin',
            label: 'Upon Completion',
            percent: fin,
            dueNote: `Remaining ${fin}% payable after successful completion of work.`,
          },
        ]
      : []),
  ];
}

export interface PaymentScheduleValidation {
  totalPct: number;
  remainingPct: number;
  isValid: boolean;
  exceedsMax: boolean;
}

export function validatePaymentScheduleTotal(
  schedule: PaymentMilestone[],
): PaymentScheduleValidation {
  const rawTotal = schedule.reduce((sum, pm) => sum + (Number(pm.percent) || 0), 0);
  const totalPct = Math.round(rawTotal * 100) / 100;
  const remainingPct = Math.round((100 - totalPct) * 100) / 100;
  const exceedsMax = totalPct > 100.01;
  const isValid = schedule.length > 0 && Math.abs(totalPct - 100) < 0.01;
  return { totalPct, remainingPct, isValid, exceedsMax };
}

export interface ComputedMilestoneAmount {
  id: string;
  label: string;
  percent: number;
  dueNote: string;
  amount: number;
}

/**
 * Dynamically computes milestone rupee amounts from the final grand total.
 * When milestone percentages total 100%, adjusts the last milestone by any
 * rounding rupee difference so the sum equals Math.round(grandTotal) exactly.
 */
export function computeMilestoneAmounts(
  grandTotal: number,
  schedule: PaymentMilestone[],
): { items: ComputedMilestoneAmount[]; sumAmount: number; balanceUnallocated: number } {
  const roundedTotal = Math.round(Math.max(0, Number(grandTotal) || 0));
  const validation = validatePaymentScheduleTotal(schedule);

  if (schedule.length === 0) {
    return { items: [], sumAmount: 0, balanceUnallocated: roundedTotal };
  }

  let running = 0;
  const items: ComputedMilestoneAmount[] = schedule.map((pm, idx) => {
    const pct = Math.max(0, Number(pm.percent) || 0);
    const isLast = idx === schedule.length - 1;
    let amt = Math.round((roundedTotal * pct) / 100);
    if (isLast && validation.isValid) {
      amt = Math.max(0, roundedTotal - running);
    }
    running += amt;
    return {
      id: pm.id,
      label: pm.label,
      percent: pct,
      dueNote: pm.dueNote,
      amount: amt,
    };
  });

  return {
    items,
    sumAmount: running,
    balanceUnallocated: roundedTotal - running,
  };
}

/**
 * Guarantees every loaded/cloned quotation has valid default payment terms
 * and standard editable clauses without overwriting user edits.
 */
export function ensureMandatoryTerms(doc: QuotationDocument): QuotationDocument {
  const lang = doc.docLang === 'hi' ? 'hi' : 'en';
  const hasSchedule = Array.isArray(doc.paymentSchedule) && doc.paymentSchedule.length > 0;
  const hasTerms = Array.isArray(doc.terms) && doc.terms.length > 0;

  return {
    ...doc,
    paymentSchedule: hasSchedule ? doc.paymentSchedule : getStandardPaymentMilestones(lang),
    terms: hasTerms ? doc.terms : getStandardTermsClauses(lang),
  };
}
