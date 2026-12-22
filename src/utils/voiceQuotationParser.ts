// Local, zero-API natural language parser for Hindi, English & Hinglish quotation entry
// Works directly with browser-native Web Speech API output or typed descriptions.

export interface ParsedQuotationIntent {
  clientName?: string;
  projectLocation?: string;
  advancePercent?: number;
  gstPercent?: number;
  item?: {
    description: string;
    quantity: number;
    unit: string;
    rate: number;
  };
  rawText: string;
  matchedFields: string[];
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startSpeechRecognition(options: {
  lang: 'hi-IN' | 'en-IN';
  onResult: (transcript: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}): (() => void) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    options.onError(
      options.lang === 'hi-IN'
        ? 'इस ब्राउज़र में वॉइस टाइपिंग उपलब्ध नहीं है। कृपया कीबोर्ड से लिखें।'
        : 'Voice input is not supported in this browser. Please type your details below.',
    );
    options.onEnd();
    return null;
  }

  try {
    const rec = new Ctor();
    rec.lang = options.lang;
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event: SpeechRecognitionEventLike) => {
      const text = event.results?.[0]?.[0]?.transcript || '';
      if (text) options.onResult(text);
    };
    rec.onerror = () => {
      options.onError(
        options.lang === 'hi-IN'
          ? 'माइक्रोफ़ोन एक्सेस या इंटरनेट उपलब्ध नहीं मिला।'
          : 'Microphone access denied or unavailable.',
      );
      options.onEnd();
    };
    rec.onend = () => options.onEnd();
    rec.start();
    return () => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    };
  } catch {
    options.onError(
      options.lang === 'hi-IN'
        ? 'वॉइस रिकग्निशन शुरू नहीं हो सकी।'
        : 'Could not start voice recognition.',
    );
    options.onEnd();
    return null;
  }
}

interface SpeechRecognitionEventLike {
  results?: ArrayLike<ArrayLike<{ transcript?: string }>>;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: unknown) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const UNIT_PATTERNS: Array<{ regex: RegExp; unit: string }> = [
  { regex: /\b(sq\.?\s*ft|sqft|square\s*feet|square\s*foot|वर्ग\s*फुट|स़्क्वायर\s*फीट)\b/i, unit: 'Sq.ft' },
  { regex: /\b(sq\.?\s*m|sqm|square\s*met(?:er|re)s?)\b/i, unit: 'Sq.m' },
  { regex: /\b(rft|running\s*feet|running\s*foot)\b/i, unit: 'Rft' },
  { regex: /\b(ltr|litre|liters?|लीटर)\b/i, unit: 'Ltr' },
  { regex: /\b(kg|kilograms?|किलो)\b/i, unit: 'Kg' },
  { regex: /\b(bags?|बैग)\b/i, unit: 'Bag' },
  { regex: /\b(points?|पॉइंट)\b/i, unit: 'Point' },
  { regex: /\b(pieces?|pcs|nos?|units?|पीस|नग)\b/i, unit: 'Pcs' },
  { regex: /\b(days?|दिन)\b/i, unit: 'Days' },
  { regex: /\b(ft|feet|foot|फीट|फुट)\b/i, unit: 'ft' },
];

export function parseNaturalQuotationText(input: string): ParsedQuotationIntent {
  const rawText = input.trim();
  const matchedFields: string[] = [];
  const result: ParsedQuotationIntent = { rawText, matchedFields };
  if (!rawText) return result;

  // Client name (English / Hinglish / Hindi patterns)
  const clientPatterns = [
    /(?:client(?:\s*ka)?\s*(?:naam|name)|customer(?:\s*name)?|party(?:\s*name)?|ग्राहक(?:\s*का)?\s*नाम)\s*(?:is|hai|:|-)?\s*([A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F\s.&]{1,40}?)(?:\s+(?:hai|he|हैं|है|,|project|city|location|ka|mein|in|at|$))/i,
    /(?:for|to)\s+([A-Z][A-Za-z\s.&]{2,35})(?:,|\.|\s+in\s+|\s+at\s+|$)/,
  ];
  for (const pat of clientPatterns) {
    const m = rawText.match(pat);
    if (m?.[1]) {
      result.clientName = m[1].trim().replace(/[,.]$/, '');
      matchedFields.push('clientName');
      break;
    }
  }

  // City / Location
  const locPatterns = [
    /(?:project|site|location|city|शहर|जगह)\s*(?:is|in|at|mein|में|:|-)?\s*([A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F\s-]{2,32}?)(?:\s+(?:mein|me|में|hai|है|,|and|aur|\d|$))/i,
    /\b(?:in|at)\s+([A-Z][A-Za-z\s-]{2,25})(?:,|\.|\s+for|\s+\d|$)/,
  ];
  for (const pat of locPatterns) {
    const m = rawText.match(pat);
    if (m?.[1]) {
      const candidate = m[1].trim().replace(/[,.]$/, '');
      if (candidate.length >= 2 && !/^(is|the|a|hai|mein)$/i.test(candidate)) {
        result.projectLocation = candidate;
        matchedFields.push('projectLocation');
        break;
      }
    }
  }

  // Advance percent
  const advMatch = rawText.match(
    /(\d{1,3})\s*(?:%|percent|प्रतिशत)\s*(?:advance|एडवांस|अग्रिम)|(?:advance|एडवांस|अग्रिम)\s*(?:of|:)?\s*(\d{1,3})\s*(?:%|percent|प्रतिशत)?/i,
  );
  if (advMatch) {
    const pct = Number(advMatch[1] || advMatch[2]);
    if (pct > 0 && pct <= 100) {
      result.advancePercent = pct;
      matchedFields.push('advancePercent');
    }
  }

  // Optional GST percent
  const gstMatch = rawText.match(/(?:gst|tax|टैक्स)\s*(?:@|at|of|:)?\s*(\d{1,2})\s*(?:%|percent)?/i);
  if (gstMatch) {
    const g = Number(gstMatch[1]);
    if (g >= 0 && g <= 28) {
      result.gstPercent = g;
      matchedFields.push('gstPercent');
    }
  }

  // Rate in INR
  const rateMatch = rawText.match(
    /(?:rate|दर|@|price)\s*(?:is|of|:|₹|rs\.?|rupees?|rupaye)?\s*([\d,]+(?:\.\d+)?)\s*(?:₹|rs\.?|rupees?|rupaye|रुपये)?|([\d,]+(?:\.\d+)?)\s*(?:₹|rs\.?|rupees?|rupaye|रुपये)(?:\s*(?:per|each|\/))?/i,
  );
  const parsedRate = rateMatch ? Number((rateMatch[1] || rateMatch[2] || '').replace(/,/g, '')) : 0;

  // Quantity + Unit
  let qty = 0;
  let unit = 'Sq.ft';
  for (const up of UNIT_PATTERNS) {
    const qm = rawText.match(new RegExp(`([\\d,]+(?:\\.\\d+)?)\\s*${up.regex.source}`, 'i'));
    if (qm?.[1]) {
      qty = Number(qm[1].replace(/,/g, ''));
      unit = up.unit;
      break;
    }
  }

  // Work description inference
  const workKeywords: Array<{ regex: RegExp; label: string }> = [
    { regex: /texture\s*paint|टेक्सचर/i, label: 'Wall Texture Paint Work' },
    { regex: /interior\s*paint|painting|पेंटिंग|पेंट|paint/i, label: 'Painting Work' },
    { regex: /false\s*ceiling|सीलिंग/i, label: 'False Ceiling Work' },
    { regex: /furniture|फर्नीचर/i, label: 'Furniture Work' },
    { regex: /woodwork|carpentry|वुडवर्क|लकड़ी/i, label: 'Woodwork & Carpentry' },
    { regex: /modular\s*kitchen|किचन/i, label: 'Modular Kitchen Work' },
    { regex: /flooring|tiles?|टाइल|फ़्लोरिंग/i, label: 'Flooring & Tiling Work' },
    { regex: /electrical|wiring|इलेक्ट्रिकल|बिजली/i, label: 'Electrical Work' },
    { regex: /plumbing|प्लंबिंग|नल/i, label: 'Plumbing Work' },
    { regex: /waterproof|वॉटरप्रूफिंग|सीलन/i, label: 'Waterproofing Work' },
    { regex: /renovation|रेनोवेशन|मरम्मत/i, label: 'Renovation Work' },
    { regex: /civil|construction|निर्माण/i, label: 'Civil Construction Work' },
  ];
  let desc = '';
  for (const wk of workKeywords) {
    if (wk.regex.test(rawText)) {
      desc = wk.label;
      break;
    }
  }

  if (qty > 0 || parsedRate > 0) {
    result.item = {
      description: desc || rawText.slice(0, 60),
      quantity: qty > 0 ? qty : 1,
      unit,
      rate: parsedRate > 0 ? parsedRate : 0,
    };
    matchedFields.push('item');
  }

  return result;
}
