import type {
  AppointmentStatus,
  PortfolioCategory,
  ServiceId,
  UserType,
} from '../types';

/**
 * Centralized brand and contact configuration.
 * Note: "M N CONSTRUCTION AND PAINT WORKS" is the customer-facing brand name.
 * Legal billing/tender identity is kept separate and configurable below.
 */
export const BUSINESS_NAME = 'M N CONSTRUCTION AND PAINT WORKS';
export const BUSINESS_SHORT_NAME = 'M N CONSTRUCTION';
export const BUSINESS_TAGLINE = 'Quality Work. Trusted Craftsmanship.';
export const BUSINESS_TAGLINE_HI = 'गुणवत्तापूर्ण कार्य। विश्वसनीय कारीगरी।';

// Separate legal/document identity (editable; do not mix with unverified claims)
export const LEGAL_DOCUMENT_IDENTITY = {
  firmName: 'MOHD NAVI PAINTS WORKS',
  proprietor: 'MOHD NAVI',
  noteHi:
    'बिल, कोटेशन और आधिकारिक दस्तावेज़ों पर कानूनी फर्म का नाम "MOHD NAVI PAINTS WORKS" (प्रोप्राइटर: MOHD NAVI) अलग से उपयोग किया जा सकता है। "M N CONSTRUCTION AND PAINT WORKS" ग्राहक-संपर्क ब्रांड नाम है।',
  noteEn:
    '"M N CONSTRUCTION AND PAINT WORKS" is the customer-facing brand name. Official billing/document identity can be kept separately as "MOHD NAVI PAINTS WORKS" (Proprietor: MOHD NAVI) unless updated with verified registration records.',
} as const;

// Configurable contact numbers & location (existing owner-confirmed defaults; editable in Admin settings)
export const BUSINESS_WHATSAPP_NUMBER = '919821742695';
export const BUSINESS_PHONE_NUMBER = '+919821742695';
export const BUSINESS_PHONE_DISPLAY = '+91 98217 42695';
export const BUSINESS_EMAIL = 'mnabi98217@gmail.com';
export const BUSINESS_ADDRESS =
  'Azad Nagar, Pakbara, Moradabad, Uttar Pradesh 244102, India';
export const BUSINESS_ADDRESS_HI =
  'आज़ाद नगर, पाकबड़ा, मुरादाबाद, उत्तर प्रदेश 244102, भारत';
export const BUSINESS_SERVICE_AREA =
  'Moradabad, Pakbara, Amroha, Rampur & nearby areas (Uttar Pradesh)';
export const BUSINESS_SERVICE_AREA_HI =
  'मुरादाबाद, पाकबड़ा, अमरोहा, रामपुर एवं आसपास के क्षेत्र (उत्तर प्रदेश)';
export const BUSINESS_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  BUSINESS_ADDRESS,
)}`;

// Social links — keep unconfirmed URLs empty (never invent social profiles)
export const SOCIAL_LINKS = {
  facebookUrl: '',
  instagramUrl: 'https://www.instagram.com/mcontractactor/',
  whatsappUrl: `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello, I would like to enquire about services from M N CONSTRUCTION AND PAINT WORKS.',
  )}`,
} as const;

export function normalizePhoneE164(raw?: string, fallback?: string): string {
  const candidates = [raw, fallback, BUSINESS_PHONE_NUMBER];
  for (const cand of candidates) {
    if (!cand) continue;
    const digitsOnly = cand.replace(/[^\d]/g, '');
    if (!digitsOnly) continue;
    // Standard 10-digit Indian mobile number
    if (digitsOnly.length === 10 && /^[6-9]/.test(digitsOnly)) {
      return `+91${digitsOnly}`;
    }
    // 11-digit Indian number with leading 0
    if (digitsOnly.length === 11 && digitsOnly.startsWith('0') && /^[6-9]/.test(digitsOnly[1])) {
      return `+91${digitsOnly.slice(1)}`;
    }
    // 12-digit Indian number starting with 91
    if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
      return `+${digitsOnly}`;
    }
    // Valid international phone length (7–15 digits)
    if (digitsOnly.length >= 7 && digitsOnly.length <= 15) {
      return cand.trim().startsWith('+') ? `+${digitsOnly}` : `+${digitsOnly}`;
    }
  }
  return BUSINESS_PHONE_NUMBER;
}

export function formatPhoneDisplay(raw?: string, fallback?: string): string {
  const e164 = normalizePhoneE164(raw, fallback);
  const digits = e164.replace(/[^\d]/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return e164;
}

export const SITE_CONTACT = {
  brandName: BUSINESS_NAME,
  brandShortName: BUSINESS_SHORT_NAME,
  tagline: BUSINESS_TAGLINE,
  taglineHi: BUSINESS_TAGLINE_HI,
  ownerEmail: BUSINESS_EMAIL,
  whatsappDigits: BUSINESS_WHATSAPP_NUMBER,
  whatsappDisplay: BUSINESS_PHONE_DISPLAY,
  phoneHref: `tel:${BUSINESS_PHONE_NUMBER}`,
  addressEn: BUSINESS_ADDRESS,
  addressHi: BUSINESS_ADDRESS_HI,
  serviceAreaEn: BUSINESS_SERVICE_AREA,
  serviceAreaHi: BUSINESS_SERVICE_AREA_HI,
  mapsUrl: BUSINESS_MAPS_URL,
  facebookUrl: SOCIAL_LINKS.facebookUrl,
  instagramUrl: SOCIAL_LINKS.instagramUrl,
  whatsappPrefillDefaultHi:
    'Hello, I would like to enquire about services from M N CONSTRUCTION AND PAINT WORKS.',
  whatsappPrefillDefaultEn:
    'Hello, I would like to enquire about services from M N CONSTRUCTION AND PAINT WORKS.',
  getWhatsAppSimpleHref(_lang: 'hi' | 'en', customDigits?: string): string {
    const digits = (customDigits || this.whatsappDigits).replace(/[^\d]/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(this.whatsappPrefillDefaultEn)}`;
  },
  getWhatsAppCustomHref(message: string, customDigits?: string): string {
    const digits = (customDigits || this.whatsappDigits).replace(/[^\d]/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  },
  getTelHref(customPhone?: string, fallbackWhatsappDigits?: string): string {
    return `tel:${normalizePhoneE164(customPhone, fallbackWhatsappDigits)}`;
  },
  getMailtoSimpleHref(lang: 'hi' | 'en', customEmail?: string): string {
    const email = customEmail || this.ownerEmail;
    const subject =
      lang === 'hi'
        ? `प्रोजेक्ट पूछताछ — ${BUSINESS_NAME}`
        : `Project Enquiry — ${BUSINESS_NAME}`;
    return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  },
} as const;

export const PROJECT_BUDGET_OPTIONS: Array<{
  id: string;
  hi: string;
  en: string;
}> = [
  { id: 'under_1l', hi: '₹1 लाख से कम', en: 'Under ₹1 Lakh' },
  { id: '1l_to_5l', hi: '₹1 लाख – ₹5 लाख', en: '₹1 Lakh – ₹5 Lakh' },
  { id: '5l_to_10l', hi: '₹5 लाख – ₹10 लाख', en: '₹5 Lakh – ₹10 Lakh' },
  { id: '10l_to_25l', hi: '₹10 लाख – ₹25 लाख', en: '₹10 Lakh – ₹25 Lakh' },
  { id: '25l_to_50l', hi: '₹25 लाख – ₹50 लाख', en: '₹25 Lakh – ₹50 Lakh' },
  { id: '50l_to_1cr', hi: '₹50 लाख – ₹1 करोड़', en: '₹50 Lakh – ₹1 Crore' },
  { id: '1cr_to_5cr', hi: '₹1 करोड़ – ₹5 करोड़', en: '₹1 Crore – ₹5 Crore' },
  { id: 'above_5cr', hi: '₹5 करोड़ से अधिक', en: 'Above ₹5 Crore' },
  { id: 'custom', hi: 'कस्टम बजट (चर्चा के बाद तय)', en: 'Custom Budget (decide after review)' },
  { id: 'not_decided', hi: 'अभी तय नहीं हुआ', en: 'Not decided yet' },
];

export const PROPERTY_TYPES: Array<{ id: string; hi: string; en: string }> = [
  { id: 'apartment', hi: 'अपार्टमेंट / फ्लैट', en: 'Apartment / Flat' },
  { id: 'independent_house', hi: 'स्वतंत्र घर / कोठी / विला', en: 'Independent House / Villa' },
  { id: 'plot', hi: 'खाली प्लॉट (नया निर्माण)', en: 'Vacant Plot (New Build)' },
  { id: 'office', hi: 'ऑफिस / कार्यस्थल', en: 'Office / Workspace' },
  { id: 'retail', hi: 'शोरूम / दुकान / कमर्शियल स्पेस', en: 'Showroom / Retail Space' },
  { id: 'hospitality', hi: 'होटल / कैफ़े / रेस्टोरेंट', en: 'Hospitality / Cafe / Restaurant' },
  { id: 'industrial', hi: 'गोदाम / औद्योगिक भवन', en: 'Warehouse / Industrial' },
  { id: 'other', hi: 'अन्य प्रॉपर्टी प्रकार', en: 'Other Property Type' },
];

export const URGENCY_OPTIONS: Array<{ id: string; hi: string; en: string }> = [
  { id: 'urgent', hi: 'तुरंत (1–2 सप्ताह में शुरू)', en: 'Urgent (within 1–2 weeks)' },
  { id: 'this_month', hi: 'इसी महीने योजना', en: 'Within this month' },
  { id: 'next_3_months', hi: 'अगले 1–3 महीने', en: 'Next 1–3 months' },
  { id: 'planning', hi: 'अभी केवल योजना / बजट समझना', en: 'Early planning / exploring budget' },
];

export const ALL_SERVICES: Array<{
  id: ServiceId;
  hi: string;
  en: string;
  descHi: string;
  descEn: string;
}> = [
  {
    id: 'architecture',
    hi: 'आर्किटेक्चर डिज़ाइन',
    en: 'Architecture',
    descHi: 'लेआउट प्लान, 3D एलिवेशन, वर्किंग ड्रॉइंग और साइट ओरिएंटेशन।',
    descEn: 'Site planning, architectural concepts, working drawings, and elevations.',
  },
  {
    id: 'structural_engineering',
    hi: 'स्ट्रक्चरल इंजीनियरिंग',
    en: 'Structural Engineering',
    descHi: 'भूकंप-रोधी RCC स्ट्रक्चरल विश्लेषण, नींव और बार बेंडिंग शेड्यूल।',
    descEn: 'Seismic RCC analysis, foundation design, load checks, and bar-bending schedules.',
  },
  {
    id: 'engineering',
    hi: 'सिविल इंजीनियरिंग',
    en: 'Civil Engineering',
    descHi: 'साइट सर्वे, लेवलिंग, कंक्रीट गुणवत्ता जांच और तकनीकी सुपरविज़न।',
    descEn: 'Site surveying, leveling, concrete quality supervision, and technical oversight.',
  },
  {
    id: 'construction',
    hi: 'आवासीय निर्माण (Residential)',
    en: 'Residential Construction',
    descHi: 'नए घर, डुप्लेक्स या विला का शुरू से अंत तक निर्माण।',
    descEn: 'End-to-end independent home, duplex, or villa construction.',
  },
  {
    id: 'commercial_construction',
    hi: 'कमर्शियल निर्माण',
    en: 'Commercial Construction',
    descHi: 'ऑफिस, शोरूम, क्लिनिक और व्यावसायिक भवन निर्माण कार्य।',
    descEn: 'Offices, retail showrooms, clinics, and commercial building construction.',
  },
  {
    id: 'building',
    hi: 'बिल्डिंग निर्माण व सिविल वर्क',
    en: 'Building Contractors',
    descHi: 'सिविल वर्क, ईंट-चिनाई, प्लास्टर और बहु-मंजिला ढांचा कार्य।',
    descEn: 'Core civil works, masonry, plastering, and multi-storey structural execution.',
  },
  {
    id: 'contracting',
    hi: 'कॉन्ट्रैक्टिंग / ठेकेदारी',
    en: 'Turnkey Contracting',
    descHi: 'टर्नकी या लेबर-मटेरियल मॉडल में अनुबंध प्रबंधन और साइट समन्वय।',
    descEn: 'Turnkey or item-rate contracting, site coordination, and milestone supervision.',
  },
  {
    id: 'renovation',
    hi: 'नवीनीकरण / रेनोवेशन',
    en: 'Renovation',
    descHi: 'मौजूदा घर, फ्लैट या ऑफिस की संरचनात्मक मरम्मत और आधुनिकीकरण।',
    descEn: 'Structural remodeling, restoration, and upgrading of existing homes or offices.',
  },
  {
    id: 'interiors',
    hi: 'फुल होम व कमर्शियल इंटीरियर',
    en: 'Interior Design',
    descHi: 'पूरे घर, अपार्टमेंट, शोरूम या ऑफिस का समग्र इंटीरियर डिज़ाइन।',
    descEn: 'Complete residential and commercial interior layout, finishes, and execution.',
  },
  {
    id: 'exterior_design',
    hi: 'एक्सटीरियर व फसाड डिज़ाइन',
    en: 'Exterior Design',
    descHi: 'बाहरी एलिवेशन, पत्थर क्लैडिंग, गेट, रेलिंग और बालकनी डिज़ाइन।',
    descEn: 'Facade elevation, stone cladding, pergolas, gates, and balcony upgrades.',
  },
  {
    id: 'painting',
    hi: 'इंटीरियर पेंटिंग',
    en: 'Interior Painting',
    descHi: 'कमरे की दीवारों व छत पर पुट्टी, प्राइमर, इमल्शन, ड्यूको और स्मूथ फिनिश पेंटिंग।',
    descEn: 'Interior wall and ceiling painting with putty prep, primer, emulsion, and clean finishes.',
  },
  {
    id: 'exterior_painting',
    hi: 'एक्सटीरियर पेंटिंग',
    en: 'Exterior Painting',
    descHi: 'बाहरी दीवारों के लिए धूप-बारिश रोधी वेदर कोट, क्रैक-फिलिंग और टिकाऊ पेंटिंग।',
    descEn: 'Weather-resistant exterior wall coatings, crack sealing, and long-lasting outdoor painting.',
  },
  {
    id: 'commercial_painting',
    hi: 'कमर्शियल व स्कूल पेंटिंग',
    en: 'Commercial and School Painting',
    descHi: 'स्कूल, कॉलेज, शोरूम, क्लिनिक और कमर्शियल भवनों की समयबद्ध पेंटिंग व रिपेंटिंग।',
    descEn: 'Scheduled painting and repainting for schools, shops, showrooms, and commercial spaces.',
  },
  {
    id: 'residential_office_painting',
    hi: 'रेज़िडेंशियल व ऑफिस पेंटिंग',
    en: 'Residential and Office Painting',
    descHi: 'घर, फ्लैट, कोठी और ऑफिस कार्यस्थल के लिए स्वच्छ व व्यवस्थित पेंटिंग सेवाएँ।',
    descEn: 'Clean, organized painting services for independent homes, flats, and office workspaces.',
  },
  {
    id: 'wall_finishing',
    hi: 'वॉल टेक्सचर और डेकोरेटिव पेंटिंग',
    en: 'Wall Texture and Decorative Painting',
    descHi: 'पुट्टी, लाइमवॉश, रॉयल टेक्सचर, स्टेंसिल व डेकोरेटिव एक्सेंट वॉल पेंटिंग।',
    descEn: 'Decorative wall textures, limewash, accent walls, and smooth putty surface finishing.',
  },
  {
    id: 'polishing',
    hi: 'वुड व स्टोन पॉलिशिंग',
    en: 'Polishing',
    descHi: 'लकड़ी पर PU/मेलामाइन पॉलिश और मार्बल/ग्रेनाइट डायमंड पॉलिशिंग।',
    descEn: 'Wood PU/melamine polishing, marble honing, and natural stone finishing.',
  },
  {
    id: 'waterproofing',
    hi: 'वाटरप्रूफिंग व सीपेज मरम्मत',
    en: 'Waterproofing',
    descHi: 'छत, बाथरूम, बालकनी और बेसमेंट सीपेज रोकथाम उपचार।',
    descEn: 'Terrace, bathroom, balcony, and basement seepage prevention treatments.',
  },
  {
    id: 'plumbing',
    hi: 'प्लंबिंग व सैनिटरी कार्य',
    en: 'Plumbing',
    descHi: 'पाइपलाइन लेआउट, बाथरूम फिटिंग, ड्रेनेज और ओवरहेड टैंक सेटअप।',
    descEn: 'Piping layout, sanitaryware fitting, drainage, and pressure tank systems.',
  },
  {
    id: 'electrical',
    hi: 'इलेक्ट्रिकल वायरिंग व पैनल',
    en: 'Electrical Work',
    descHi: 'कंसील्ड वायरिंग, DB पैनल, अर्थिंग, स्विचगियर और लोड संतुलन।',
    descEn: 'Concealed wiring, DB panels, earthing, switchgear, and circuit planning.',
  },
  {
    id: 'furniture',
    hi: 'कस्टम फर्नीचर निर्माण',
    en: 'Furniture',
    descHi: 'जगह के अनुसार सोफा, बेड, डाइनिंग, ऑफिस डेस्क और स्टोरेज यूनिट।',
    descEn: 'Bespoke beds, dining sets, office desks, seating, and tailored storage.',
  },
  {
    id: 'woodwork',
    hi: 'वुडवर्क व आर्किटेक्चरल कारपेंटरी',
    en: 'Woodwork',
    descHi: 'वार्डरोब, मुख्य दरवाज़े, CNC पैनलिंग, वुडन पार्टिशन और सीलिंग कार्य।',
    descEn: 'Wardrobes, carved main doors, fluted paneling, partitions, and fine carpentry.',
  },
  {
    id: 'modular_kitchen',
    hi: 'मॉड्यूलर किचन',
    en: 'Modular Kitchens',
    descHi: 'BWP प्लाईवुड, HDHMR, सॉफ्ट-क्लोज़ हार्डवेयर और किचन काउंटरटॉप।',
    descEn: 'BWP plywood/HDHMR modular kitchens, hardware fit-outs, and stone counters.',
  },
  {
    id: 'lighting',
    hi: 'लाइटिंग डिज़ाइन व इंस्टॉलेशन',
    en: 'Lighting',
    descHi: 'कोव, मैग्नेटिक ट्रैक, टास्क, फसाड और आर्किटेक्चरल लाइटिंग सेटअप।',
    descEn: 'Architectural, ambient, cove, track, and facade lighting planning & setup.',
  },
  {
    id: 'flooring',
    hi: 'फ्लोरिंग व टाइलिंग',
    en: 'Flooring',
    descHi: 'इटैलियन मार्बल, विट्रिफाइड टाइल, कोटा स्टोन, ग्रेनाइट व वुडन फ्लोरिंग।',
    descEn: 'Italian marble, vitrified tiles, Kota stone, granite, and engineered wood floors.',
  },
  {
    id: 'landscaping',
    hi: 'लैंडस्केपिंग व आउटडोर विकास',
    en: 'Landscaping',
    descHi: 'टेरेस गार्डन, लॉन, पाथवे, परगोला और आउटडोर सीटिंग व्यवस्था।',
    descEn: 'Terrace gardens, stone pathways, pergolas, planters, and outdoor courtyards.',
  },
  {
    id: 'project_management',
    hi: 'प्रोजेक्ट मैनेजमेंट व सुपरविज़न',
    en: 'Project Management',
    descHi: 'समय-सीमा ट्रैकिंग, वेंडर समन्वय, BOQ और गुणवत्ता निरीक्षण।',
    descEn: 'Timeline control, vendor coordination, BOQ checks, and milestone QA.',
  },
  {
    id: 'consultancy',
    hi: 'कंस्ट्रक्शन कंसल्टेंसी',
    en: 'Construction Consultancy',
    descHi: 'लागत समीक्षा, सामग्री चयन, ड्रॉइंग जांच और निष्पक्ष तकनीकी सलाह।',
    descEn: 'Cost reviews, material specs, drawing audits, and practical technical guidance.',
  },
  {
    id: 'maintenance',
    hi: 'बिल्डिंग मेंटेनेंस व मरम्मत',
    en: 'Building Maintenance',
    descHi: 'नियमित मरम्मत, पॉलिश रिफ्रेश, लीकेज सुधार और वार्षिक रखरखाव।',
    descEn: 'Scheduled repairs, polish refresh, leak fixes, and property upkeep.',
  },
  {
    id: 'other',
    hi: 'अन्य / कस्टम परामर्श',
    en: 'Other / Custom Consultation',
    descHi: 'ऊपर सूची में न शामिल कोई विशेष निर्माण या इंटीरियर आवश्यकता।',
    descEn: 'Any specialized construction or interior requirement not listed above.',
  },
];

/**
 * Publicly advertised M N CONSTRUCTION AND PAINT WORKS services ONLY (10 core services).
 * Strictly excludes structural engineering, architectural design, seismic analysis,
 * RCC design, electrical contracting, or licensed technical work unless separately verified.
 */
export const VERIFIED_PUBLIC_SERVICES: Array<{
  id: ServiceId;
  hi: string;
  en: string;
  descHi: string;
  descEn: string;
}> = [
  {
    id: 'painting',
    hi: 'इंटीरियर पेंटिंग',
    en: 'Interior Painting',
    descHi: 'घर व ऑफिस की भीतरी दीवारों व छत के लिए पुट्टी, प्राइमर, इमल्शन, रॉयल फिनिश और साफ़-सुथरा काम।',
    descEn: 'House painting services in Moradabad — putty prep, primer, matte/silk emulsion, and neat ceiling & wall finishes.',
  },
  {
    id: 'exterior_painting',
    hi: 'एक्सटीरियर पेंटिंग',
    en: 'Exterior Painting',
    descHi: 'धूप, बारिश व नमी से बचाव के लिए वेदर-कोट एक्सटीरियर पेंट, दरार भराई और बाहरी ग्रिल/गेट पर इनेमल फिनिश।',
    descEn: 'Durable weatherproof exterior painting, hairline crack filling, and enamel work for gates, frames, and balconies.',
  },
  {
    id: 'wall_finishing',
    hi: 'वॉल टेक्सचर और डेकोरेटिव पेंटिंग',
    en: 'Wall Texture and Decorative Painting',
    descHi: 'टीवी व बेड की दीवारों पर आधुनिक टेक्सचर, लाइमवॉश, मैटेलिक इफ़ेक्ट और स्मूथ पुट्टी फिनिशिंग।',
    descEn: 'Feature accent walls with mineral textures, limewash, decorative finishes, and smooth wall putty preparation.',
  },
  {
    id: 'waterproofing',
    hi: 'वाटरप्रूफिंग और सरफ़ेस ट्रीटमेंट',
    en: 'Waterproofing and Surface Treatment',
    descHi: 'पेंटिंग से पहले सीलन रोकथाम, डैम्प-प्रूफ प्राइमर, छत की कोटिंग और दीवार की सतह का उपचार।',
    descEn: 'Surface treatment against wall dampness, seepage patches, terrace coating prep, and crack sealing prior to painting.',
  },
  {
    id: 'furniture',
    hi: 'फर्नीचर वर्क (ड्यूको, PU व पॉलिश सहित)',
    en: 'Furniture Work',
    descHi: 'नाप के अनुसार बेड, वार्डरोब, डेस्क व कैबिनेट निर्माण — साथ में ड्यूको (Duco), PU और वुड पॉलिश फिनिशिंग।',
    descEn: 'Custom beds, desks, wardrobes, and cabinets crafted to room size, including Duco, PU, and wood polish finishes.',
  },
  {
    id: 'woodwork',
    hi: 'कारपेंटरी और फर्नीचर मरम्मत',
    en: 'Carpentry and Furniture Repair',
    descHi: 'दरवाज़ों, चौखट, अलमारी, कब्ज़े, लॉक, दराज़ चैनल व पुराने लकड़ी के फर्नीचर की मरम्मत और रिपॉलिश।',
    descEn: 'Practical carpentry, door alignment, hinge/lock replacement, drawer channel fixes, and wood furniture repair.',
  },
  {
    id: 'renovation',
    hi: 'रेनोवेशन और मरम्मत (नॉन-स्ट्रक्चरल)',
    en: 'Renovation and Repair',
    descHi: 'मौजूदा कमरों का नवीनीकरण, प्लास्टर टच-अप, सतह सुधार और बिना स्ट्रक्चरल बदलाव के आधुनिक अपग्रेड।',
    descEn: 'Non-structural renovation services — plaster touch-ups, surface leveling, repaint/repolish refreshes, and room upgrades.',
  },
  {
    id: 'maintenance',
    hi: 'बिल्डिंग मेंटेनेंस',
    en: 'Building Maintenance',
    descHi: 'आवासीय व कमर्शियल परिसरों में टच-अप पेंट, दरवाज़ा/फर्नीचर फिटिंग सुधार और नियमित रखरखाव सेवाएँ।',
    descEn: 'Routine building maintenance, touch-up painting, hardware adjustments, damp-spot repair, and upkeep support.',
  },
  {
    id: 'commercial_painting',
    hi: 'कमर्शियल और स्कूल पेंटिंग',
    en: 'Commercial and School Painting',
    descHi: 'स्कूल, कॉलेज, दुकान, शोरूम और संस्थानों में बड़े स्तर का व्यवस्थित व समयबद्ध पेंटिंग कार्य।',
    descEn: 'Commercial painting contractor for schools, institutions, showrooms, shops, and retail properties with planned schedules.',
  },
  {
    id: 'residential_office_painting',
    hi: 'रेज़िडेंशियल और ऑफिस पेंटिंग',
    en: 'Residential and Office Painting',
    descHi: 'नए या पुराने घर, अपार्टमेंट, कोठी व ऑफिस कार्यस्थलों की स्वच्छ और कम व्यवधान वाली पेंटिंग।',
    descEn: 'Residential and office painting services delivered cleanly with covered floors, dust control, and transparent quotations.',
  },
];

export const VERIFIED_SERVICE_ID_SET = new Set<ServiceId>(
  VERIFIED_PUBLIC_SERVICES.map((s) => s.id),
);

export const NON_OFFERED_TECHNICAL_NOTICE = {
  hi: 'स्पष्ट सूचना: M N CONSTRUCTION AND PAINT WORKS वर्तमान में स्ट्रक्चरल इंजीनियरिंग, आर्किटेक्चरल डिज़ाइन, भूकंपीय विश्लेषण (seismic analysis), RCC डिज़ाइन, इलेक्ट्रिकल कॉन्ट्रैक्टिंग या किसी लाइसेंसधारी तकनीकी सेवा का विज्ञापन नहीं करता, जब तक योग्य प्रमाणित विशेषज्ञ और वैध दस्तावेज़ उपलब्ध न हों।',
  en: 'Transparency notice: M N CONSTRUCTION AND PAINT WORKS does not currently advertise or offer structural engineering, architectural design, seismic analysis, RCC design, electrical contracting, or licensed technical services unless separately verified with qualified credentials.',
};

export const PORTFOLIO_CATEGORY_LIST: Array<{
  id: PortfolioCategory;
  hi: string;
  en: string;
}> = [
  { id: 'construction', hi: 'कंस्ट्रक्शन', en: 'Construction' },
  { id: 'architecture', hi: 'आर्किटेक्चर', en: 'Architecture' },
  { id: 'wood_interiors', hi: 'वुड इंटीरियर्स व दरवाज़े', en: 'Wood Interiors & Doors' },
  { id: 'furniture', hi: 'फर्नीचर व वार्डरोब', en: 'Furniture & Wardrobes' },
  { id: 'polish', hi: 'पॉलिश व विनियर', en: 'Polish & Veneer' },
  { id: 'painting', hi: 'पेंटिंग', en: 'Painting' },
  { id: 'renovation', hi: 'रेनोवेशन', en: 'Renovation' },
  { id: 'engineering', hi: 'इंजीनियरिंग', en: 'Engineering' },
  { id: 'lighting', hi: 'लाइटिंग', en: 'Lighting' },
];

export const USER_TYPE_LIST: Array<{
  id: UserType;
  hi: string;
  en: string;
  isProfessional: boolean;
}> = [
  { id: 'customer', hi: 'ग्राहक / मकान मालिक', en: 'Customer / Homeowner', isProfessional: false },
  { id: 'architect', hi: 'आर्किटेक्ट', en: 'Architect', isProfessional: true },
  {
    id: 'engineer',
    hi: 'सिविल / स्ट्रक्चरल / इलेक्ट्रिकल इंजीनियर',
    en: 'Civil / Structural / Electrical Engineer',
    isProfessional: true,
  },
  { id: 'contractor', hi: 'कॉन्ट्रैक्टर / ठेकेदार', en: 'Contractor', isProfessional: true },
  { id: 'builder', hi: 'बिल्डर', en: 'Builder', isProfessional: true },
  { id: 'skilled_worker', hi: 'कुशल कारीगर / तकनीशियन', en: 'Skilled Worker', isProfessional: true },
  { id: 'interior_designer', hi: 'इंटीरियर डिज़ाइनर', en: 'Interior Designer', isProfessional: true },
  {
    id: 'painter_polish',
    hi: 'पेंटर या पॉलिश विशेषज्ञ',
    en: 'Painter or Polish Professional',
    isProfessional: true,
  },
  {
    id: 'furniture_carpenter',
    hi: 'फर्नीचर निर्माता / कारपेंटर',
    en: 'Furniture Maker or Carpenter',
    isProfessional: true,
  },
  { id: 'woodwork', hi: 'वुडवर्क विशेषज्ञ', en: 'Woodwork Professional', isProfessional: true },
  { id: 'lighting', hi: 'लाइटिंग विशेषज्ञ', en: 'Lighting Professional', isProfessional: true },
  {
    id: 'other_specialist',
    hi: 'अन्य निर्माण / होम-इम्प्रूवमेंट विशेषज्ञ',
    en: 'Other Construction / Home-Improvement Specialist',
    isProfessional: true,
  },
];

export const PROFESSIONAL_ROLE_LIST = USER_TYPE_LIST.filter((u) => u.isProfessional);

export const SPOKEN_LANGUAGES_LIST: Array<{ id: string; hi: string; en: string }> = [
  { id: 'Hindi', hi: 'हिंदी', en: 'Hindi' },
  { id: 'English', hi: 'अंग्रेज़ी', en: 'English' },
  { id: 'Marathi', hi: 'मराठी', en: 'Marathi' },
  { id: 'Gujarati', hi: 'गुजराती', en: 'Gujarati' },
  { id: 'Kannada', hi: 'कन्नड़', en: 'Kannada' },
  { id: 'Tamil', hi: 'तमिल', en: 'Tamil' },
  { id: 'Telugu', hi: 'तेलुगु', en: 'Telugu' },
  { id: 'Punjabi', hi: 'पंजाबी', en: 'Punjabi' },
  { id: 'Rajasthani', hi: 'राजस्थानी', en: 'Rajasthani' },
  { id: 'Bengali', hi: 'बंगाली', en: 'Bengali' },
];

export const AVAILABILITY_OPTIONS: Array<{ id: string; hi: string; en: string }> = [
  { id: '', hi: 'उपलब्धता न दिखाएँ', en: 'Do not display availability' },
  { id: 'Available Now', hi: 'अभी उपलब्ध', en: 'Available Now' },
  { id: 'Booking Next Month', hi: 'अगले महीने बुकिंग', en: 'Booking Next Month' },
  { id: 'Waitlist', hi: 'प्रतीक्षा सूची (Waitlist)', en: 'Waitlist' },
];

export const APPOINTMENT_STATUSES: Array<{
  id: AppointmentStatus;
  hi: string;
  en: string;
}> = [
  { id: 'New', hi: 'नया अनुरोध (New)', en: 'New' },
  { id: 'Contact Pending', hi: 'संपर्क प्रतीक्षित (Contact Pending)', en: 'Contact Pending' },
  { id: 'Contacted', hi: 'संपर्क किया गया (Contacted)', en: 'Contacted' },
  { id: 'Under Review', hi: 'समीक्षा में (Under Review)', en: 'Under Review' },
  { id: 'Appointment Proposed', hi: 'समय प्रस्तावित (Proposed)', en: 'Appointment Proposed' },
  { id: 'Site Visit Requested', hi: 'साइट विज़िट अनुरोधित (Site Visit Req.)', en: 'Site Visit Requested' },
  { id: 'Site Visit Confirmed', hi: 'साइट विज़िट पुष्ट (Visit Confirmed)', en: 'Site Visit Confirmed' },
  { id: 'Site Visit Completed', hi: 'साइट विज़िट पूर्ण (Visit Completed)', en: 'Site Visit Completed' },
  { id: 'Quotation Preparation', hi: 'कोटेशन तैयार हो रहा है', en: 'Quotation Preparation' },
  { id: 'Quotation Sent', hi: 'कोटेशन भेजा गया', en: 'Quotation Sent' },
  { id: 'Negotiation', hi: 'चर्चा / बातचीत में', en: 'Negotiation' },
  { id: 'Confirmed', hi: 'पुष्ट अपॉइंटमेंट (Confirmed)', en: 'Confirmed' },
  { id: 'Completed', hi: 'पूर्ण (Completed)', en: 'Completed' },
  { id: 'Project Won', hi: 'प्रोजेक्ट स्वीकृत (Won)', en: 'Project Won' },
  { id: 'Project Lost', hi: 'प्रोजेक्ट नहीं हुआ (Lost)', en: 'Project Lost' },
  { id: 'Closed', hi: 'बंद (Closed)', en: 'Closed' },
  { id: 'Cancelled', hi: 'रद्द (Cancelled)', en: 'Cancelled' },
];

export const INDIAN_STATES_LIST: Array<{ hi: string; en: string }> = [
  { hi: 'दिल्ली / एनसीआर', en: 'Delhi / NCR' },
  { hi: 'महाराष्ट्र', en: 'Maharashtra' },
  { hi: 'कर्नाटक', en: 'Karnataka' },
  { hi: 'उत्तर प्रदेश', en: 'Uttar Pradesh' },
  { hi: 'राजस्थान', en: 'Rajasthan' },
  { hi: 'गुजरात', en: 'Gujarat' },
  { hi: 'तेलंगाना', en: 'Telangana' },
  { hi: 'तमिलनाडु', en: 'Tamil Nadu' },
  { hi: 'हरियाणा', en: 'Haryana' },
  { hi: 'पंजाब / चंडीगढ़', en: 'Punjab / Chandigarh' },
  { hi: 'उत्तराखंड', en: 'Uttarakhand' },
  { hi: 'हिमाचल प्रदेश', en: 'Himachal Pradesh' },
  { hi: 'केरल', en: 'Kerala' },
  { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
  { hi: 'पश्चिम बंगाल', en: 'West Bengal' },
  { hi: 'अन्य राज्य', en: 'Other Indian State' },
];

export const TIME_SLOTS: Array<{ id: string; hi: string; en: string }> = [
  { id: 'morning', hi: 'सुबह (10:00 AM – 1:00 PM)', en: 'Morning (10:00 AM – 1:00 PM)' },
  { id: 'afternoon', hi: 'दोपहर (2:00 PM – 5:00 PM)', en: 'Afternoon (2:00 PM – 5:00 PM)' },
  { id: 'evening', hi: 'शाम (5:00 PM – 7:30 PM)', en: 'Evening (5:00 PM – 7:30 PM)' },
  { id: 'flexible', hi: 'समय लचीला है / कॉल पर तय करें', en: 'Flexible / Decide on call' },
];

export const UPLOAD_PREVIEW_LIMITS = {
  maxCount: 8,
  maxBytesEach: 8 * 1024 * 1024,
  accept: 'image/jpeg,image/png,image/webp,application/pdf',
};

export const WHATSAPP_BUSINESS_GUIDE = {
  greeting: {
    hi: 'नमस्ते! M N CONSTRUCTION AND PAINT WORKS में आपका स्वागत है। कृपया अपना शहर/क्षेत्र, आवश्यक सेवा, अनुमानित क्षेत्रफल (sq ft) और साइट विज़िट की पसंदीदा तारीख साझा करें।',
    en: 'Welcome to M N CONSTRUCTION AND PAINT WORKS! Please share your location, service required, approx. area (sq ft), and preferred site-visit date. Our team will respond personally.',
  },
  away: {
    hi: 'धन्यवाद! अभी हमारे कार्य-समय से बाहर है। आपका संदेश मिल गया है — हम अगले कार्य दिवस सुबह संपर्क करेंगे।',
    en: 'Thank you for contacting M N CONSTRUCTION AND PAINT WORKS! We are currently outside working hours and will reply on the next business day.',
  },
  quickReplies: [
    {
      shortcut: '/welcome',
      titleHi: 'स्वागत संदेश',
      titleEn: 'Welcome Reply',
      hi: 'नमस्ते! M N CONSTRUCTION AND PAINT WORKS से जुड़ने के लिए धन्यवाद। कृपया अपनी लोकेशन, कार्य विवरण और बजट दायरा भेजें।',
      en: 'Hello! Thank you for contacting M N CONSTRUCTION AND PAINT WORKS. Please share your project location, work scope, and preferred timeline.',
    },
    {
      shortcut: '/sitevisit',
      titleHi: 'साइट विज़िट पुष्टि',
      titleEn: 'Site Visit Confirmation',
      hi: 'आपके साइट विज़िट अनुरोध की समीक्षा की जा रही है। कृपया पूरा साइट पता / Google Maps लिंक और संपर्क व्यक्ति का नाम साझा करें।',
      en: 'Your site visit request is under review. Please confirm the full site address / Google Maps link and the on-site contact name.',
    },
    {
      shortcut: '/quote',
      titleHi: 'कोटेशन प्रक्रिया',
      titleEn: 'Quotation Process',
      hi: 'सटीक कोटेशन तैयार करने के लिए हमें कमरे/दीवार का माप, सामग्री की प्राथमिकता (पेंट/ड्यूको/PU/पॉलिश) और कार्यस्थल की फ़ोटो चाहिए।',
      en: 'To prepare an accurate quotation, please share room/wall dimensions, material grade preference, and current site photos.',
    },
    {
      shortcut: '/documents',
      titleHi: 'फ़ोटो और ड्रॉइंग मांगें',
      titleEn: 'Request Photos & Drawings',
      hi: 'कृपया मौजूदा साइट/कमरे की स्पष्ट फ़ोटो या किसी रेफ़रंस डिज़ाइन की तस्वीर इसी चैट में संलग्न (attach) करें।',
      en: 'Please attach clear photos of your current site/rooms or reference designs right here in this chat.',
    },
    {
      shortcut: '/followup',
      titleHi: 'फ़ॉलो-अप संदेश',
      titleEn: 'Gentle Follow-Up',
      hi: 'नमस्ते! आपके M N CONSTRUCTION AND PAINT WORKS प्रोजेक्ट अनुरोध के संदर्भ में पूछना था कि क्या आपने भेजी गई जानकारी देख ली है?',
      en: 'Hello! Checking in regarding your M N CONSTRUCTION AND PAINT WORKS enquiry — please let us know if you would like to schedule a call or site visit.',
    },
  ],
};
