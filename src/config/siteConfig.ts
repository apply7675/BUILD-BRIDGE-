import type {
  AppointmentStatus,
  PortfolioCategory,
  ServiceId,
  UserType,
} from '../types';

export const SITE_CONTACT = {
  brandName: 'BuildBridge',
  ownerEmail: 'mnabi98217@gmail.com',
  // Centralized official BuildBridge WhatsApp number (+91 98217 42695)
  whatsappDigits: '919821742695',
  whatsappDisplay: '+91 98217 42695',
  instagramUrl: 'https://www.instagram.com/mcontractactor/',
  whatsappPrefillDefaultHi:
    'नमस्ते BuildBridge, मुझे अपने निर्माण या इंटीरियर प्रोजेक्ट के बारे में चर्चा करनी है।',
  whatsappPrefillDefaultEn:
    'Hi BuildBridge, I would like to discuss my construction or interior project.',
  getWhatsAppSimpleHref(lang: 'hi' | 'en', customDigits?: string): string {
    const digits = (customDigits || this.whatsappDigits).replace(/[^\d]/g, '');
    const msg =
      lang === 'hi'
        ? this.whatsappPrefillDefaultHi
        : this.whatsappPrefillDefaultEn;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  },
  getWhatsAppCustomHref(message: string, customDigits?: string): string {
    const digits = (customDigits || this.whatsappDigits).replace(/[^\d]/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  },
  getMailtoSimpleHref(lang: 'hi' | 'en', customEmail?: string): string {
    const email = customEmail || this.ownerEmail;
    const subject =
      lang === 'hi'
        ? 'निर्माण प्रोजेक्ट पूछताछ — BuildBridge'
        : 'Construction Project Enquiry — BuildBridge';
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
    hi: 'पेंटिंग सेवाएँ',
    en: 'Painting',
    descHi: 'इंटीरियर इमल्शन, वेदरप्रूफ एक्सटीरियर कोटिंग और रिपेंटिंग कार्य।',
    descEn: 'Interior emulsion, weatherproof exterior coatings, and full repainting.',
  },
  {
    id: 'wall_finishing',
    hi: 'वॉल फिनिशिंग व टेक्सचर',
    en: 'Wall Finishing',
    descHi: 'पुट्टी, लाइम प्लास्टर, टेक्सचर पेंट, विनियर व डेकोरेटिव वॉल पैनलिंग।',
    descEn: 'Putty prep, lime plaster, mineral textures, veneer, and accent wall paneling.',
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
    hi: 'नमस्ते! BuildBridge में आपका स्वागत है। कृपया अपना शहर, आवश्यक सेवा, अनुमानित क्षेत्रफल (sq ft) और साइट विज़िट की पसंदीदा तारीख साझा करें। हमारी टीम समीक्षा के बाद जल्द संपर्क करेगी।',
    en: 'Welcome to BuildBridge! Please share your city, service required, approx. area (sq ft), and preferred site-visit date. Our team will review and get back to you manually.',
  },
  away: {
    hi: 'धन्यवाद! अभी हमारे कार्य-समय से बाहर है। आपका संदेश हमें मिल गया है — हम अगले कार्य दिवस सुबह 10:00 AM से जवाब देंगे।',
    en: 'Thank you for reaching BuildBridge! We are currently outside working hours and will reply manually from 10:00 AM on the next business day.',
  },
  quickReplies: [
    {
      shortcut: '/welcome',
      titleHi: 'स्वागत संदेश',
      titleEn: 'Welcome Reply',
      hi: 'नमस्ते! BuildBridge से जुड़ने के लिए धन्यवाद। कृपया अपनी प्रोजेक्ट लोकेशन, बजट दायरा और कार्य का संक्षिप्त विवरण भेजें।',
      en: 'Hello! Thank you for contacting BuildBridge. Please share your project location, budget range, and a brief scope summary.',
    },
    {
      shortcut: '/sitevisit',
      titleHi: 'साइट विज़िट पुष्टि',
      titleEn: 'Site Visit Confirmation',
      hi: 'आपके साइट विज़िट अनुरोध की समीक्षा की जा रही है। कृपया पूरा साइट पता / Google Maps लिंक और साइट पर उपलब्ध संपर्क व्यक्ति का नाम साझा करें।',
      en: 'Your site visit request is under review. Please confirm the full site address / Google Maps link and the on-site contact name.',
    },
    {
      shortcut: '/quote',
      titleHi: 'कोटेशन प्रक्रिया',
      titleEn: 'Quotation Process',
      hi: 'सटीक कोटेशन तैयार करने के लिए हमें कमरे/फ्लोर का माप, सामग्री की प्राथमिकता (स्टैंडर्ड/प्रीमियम) और कार्यस्थल की फ़ोटो चाहिए।',
      en: 'To prepare an accurate quotation, please share room/floor dimensions, material grade preference, and current site photos.',
    },
    {
      shortcut: '/documents',
      titleHi: 'फ़ोटो और ड्रॉइंग मांगें',
      titleEn: 'Request Photos & Drawings',
      hi: 'कृपया मौजूदा साइट/कमरे की स्पष्ट फ़ोटो, फ़्लोर प्लान (यदि हो) या किसी रेफ़रंस डिज़ाइन की तस्वीर इसी चैट में संलग्न (attach) करें।',
      en: 'Please attach clear photos of your current site/rooms, floor plan (if available), or reference designs right here in this chat.',
    },
    {
      shortcut: '/followup',
      titleHi: 'फ़ॉलो-अप संदेश',
      titleEn: 'Gentle Follow-Up',
      hi: 'नमस्ते! आपके BuildBridge प्रोजेक्ट अनुरोध के संदर्भ में पूछना था कि क्या आपने भेजी गई जानकारी देख ली है? किसी भी सवाल के लिए यहीं उत्तर दें।',
      en: 'Hello! Checking in regarding your BuildBridge enquiry — please let us know if you had a chance to review the details or would like to schedule a call.',
    },
  ],
};
