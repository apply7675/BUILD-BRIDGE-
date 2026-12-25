export type ReviewerRole = 'client' | 'contractor' | 'labour' | 'builder';

export interface CommunityReview {
  id: string;
  name: string;
  role: ReviewerRole;
  roleLabelHi: string;
  roleLabelEn: string;
  cityHi: string;
  cityEn: string;
  rating: number;
  projectHi: string;
  projectEn: string;
  commentHi: string;
  commentEn: string;
  isIllustrativeSample: true;
}

/**
 * Bilingual illustrative showcase testimonials representing Indian clients,
 * contractors, skilled labourers/craftsmen, and builders.
 * Clearly labeled as illustrative sample reviews in the UI.
 */
export const COMMUNITY_REVIEWS: CommunityReview[] = [
  {
    id: 'rev-client-1',
    name: 'Rajesh Sharma',
    role: 'client',
    roleLabelHi: 'ग्राहक / मकान मालिक',
    roleLabelEn: 'Homeowner / Client',
    cityHi: 'जयपुर, राजस्थान',
    cityEn: 'Jaipur, Rajasthan',
    rating: 5,
    projectHi: '2BHK पेंटिंग व फॉल्स सीलिंग',
    projectEn: '2BHK Painting & False Ceiling',
    commentHi:
      'मुझे निर्माण का ज़्यादा ज्ञान नहीं था, लेकिन M N CONSTRUCTION AND PAINT WORKS के सिंपल कॉस्ट एस्टीमेटर से सिर्फ कमरे और क्षेत्रफल डालते ही शुरुआती बजट समझ आ गया। ठेकेदार से बात करना बहुत आसान हुआ।',
    commentEn:
      'I had no background in construction math, yet Simple Mode gave me a clear starting budget just by entering rooms and area. Comparing contractor discussions became far easier.',
    isIllustrativeSample: true,
  },
  {
    id: 'rev-client-2',
    name: 'Priya Verma',
    role: 'client',
    roleLabelHi: 'ग्राहक / मकान मालिक',
    roleLabelEn: 'Homeowner / Client',
    cityHi: 'लखनऊ, उत्तर प्रदेश',
    cityEn: 'Lucknow, Uttar Pradesh',
    rating: 5,
    projectHi: 'मॉड्यूलर किचन व बाथरूम रेनोवेशन',
    projectEn: 'Modular Kitchen & Bath Renovation',
    commentHi:
      'हिंदी में सरल भाषा और साफ कोटेशन PDF की वजह से पूरा परिवार घर बैठे खर्च देख पाया। अलग-अलग चरणों का भुगतान शेड्यूल और नियम बहुत स्पष्ट लगे।',
    commentEn:
      'Simple Hindi labels and the clean A4 quotation PDF helped our entire family review costs together. The milestone payment breakdown felt transparent and stress-free.',
    isIllustrativeSample: true,
  },
  {
    id: 'rev-contractor-1',
    name: 'Mohd Navi',
    role: 'contractor',
    roleLabelHi: 'पेंटिंग व पॉलिशिंग ठेकेदार',
    roleLabelEn: 'Painting & Polishing Contractor',
    cityHi: 'मुरादाबाद, उत्तर प्रदेश',
    cityEn: 'Moradabad, Uttar Pradesh',
    rating: 5,
    projectHi: 'स्कूल पेंटिंग व PU पॉलिश कार्य',
    projectEn: 'School Painting & PU Polish Work',
    commentHi:
      'पहले हाथ से कोटेशन लिखने में समय लगता था और जोड़ में गलती का डर रहता था। अब अपना लोगो, कस्टम एडवांस और UPI QR लगाकर सीधे WhatsApp से साफ़ PDF ग्राहक को भेज देता हूँ।',
    commentEn:
      'Writing quotations by hand used to take hours and risked calculation mistakes. Now I add my logo, custom advance terms, and UPI QR to send crisp PDFs via WhatsApp in minutes.',
    isIllustrativeSample: true,
  },
  {
    id: 'rev-contractor-2',
    name: 'Suresh Yadav',
    role: 'contractor',
    roleLabelHi: 'सिविल व टाइल्स ठेकेदार',
    roleLabelEn: 'Civil & Tiling Contractor',
    cityHi: 'इंदौर, मध्य प्रदेश',
    cityEn: 'Indore, Madhya Pradesh',
    rating: 4,
    projectHi: 'फ़्लोरिंग, बाथरूम टाइल्स व प्लास्टर',
    projectEn: 'Flooring, Bath Tiles & Plaster',
    commentHi:
      'एडवांस्ड मोड में अपनी स्थानीय मज़दूरी व मटेरियल दरें सेव हो जाती हैं। इससे हर नए ग्राहक को बिना बार-बार हिसाब लगाए तुरंत सटीक अनुमान दे पाता हूँ।',
    commentEn:
      'Saving my own local material and labour rates in Advanced Mode lets me prepare consistent starting estimates for new clients without redoing math every time.',
    isIllustrativeSample: true,
  },
  {
    id: 'rev-labour-1',
    name: 'Ramesh Kumar',
    role: 'labour',
    roleLabelHi: 'राजमिस्त्री / कारीगर',
    roleLabelEn: 'Mason / Skilled Craftsman',
    cityHi: 'पटना, बिहार',
    cityEn: 'Patna, Bihar',
    rating: 5,
    projectHi: 'ईंट चिनाई व प्लास्टर कार्य',
    projectEn: 'Brickwork & Plastering',
    commentHi:
      'मटेरियल और मज़दूरी (लेबर) का खर्च अलग-अलग दिखने से ग्राहक के साथ गलतफ़हमी नहीं होती। हमें अपने काम का साफ़ हिसाब और समय पर भुगतान तय करने में मदद मिलती है।',
    commentEn:
      'Showing material and labour separately avoids confusion with homeowners. It makes agreeing on daily or sq ft labour scope fair and straightforward.',
    isIllustrativeSample: true,
  },
  {
    id: 'rev-labour-2',
    name: 'Imran Ansari',
    role: 'labour',
    roleLabelHi: 'पेंटर व वुड पॉलिश कारीगर',
    roleLabelEn: 'Painter & Wood Polish Artisan',
    cityHi: 'बरेली, उत्तर प्रदेश',
    cityEn: 'Bareilly, Uttar Pradesh',
    rating: 5,
    projectHi: 'इंटीरियर इमल्शन व दरवाजा पॉलिश',
    projectEn: 'Interior Emulsion & Door Polish',
    commentHi:
      'कलर मिक्सर और हिंदी में लिखे स्टेप्स से अनपढ़ या कम पढ़े-लिखे साथी कारीगरों को भी काम आसानी से समझ में आ जाता है। मोबाइल पर बिना किसी फीस के चलता है।',
    commentEn:
      'The visual icons, Color Mixer, and plain Hindi instructions make it easy for every craftsman on our team to follow project scope on a basic smartphone for free.',
    isIllustrativeSample: true,
  },
  {
    id: 'rev-builder-1',
    name: 'Vikram Patel',
    role: 'builder',
    roleLabelHi: 'बिल्डर व डेवलपर',
    roleLabelEn: 'Builder & Developer',
    cityHi: 'अहमदाबाद, गुजरात',
    cityEn: 'Ahmedabad, Gujarat',
    rating: 5,
    projectHi: 'रेज़िडेंशियल डुप्लेक्स व प्लॉट निर्माण',
    projectEn: 'Residential Duplex & Turnkey Build',
    commentHi:
      'एक ही प्रोजेक्ट में नींव, वायरिंग, प्लंबिंग और इंटीरियर जोड़कर अलग-अलग श्रेणी का खर्च निकालना हमारे प्री-सेल्स बजटिंग के लिए बहुत उपयोगी साबित हुआ।',
    commentEn:
      'Combining foundation, electrical, plumbing, and interior scopes with separate category totals in one estimate has streamlined our early client budgeting discussions.',
    isIllustrativeSample: true,
  },
  {
    id: 'rev-builder-2',
    name: 'Anil Deshmukh',
    role: 'builder',
    roleLabelHi: 'कमर्शियल बिल्डर',
    roleLabelEn: 'Commercial Builder',
    cityHi: 'पुणे, महाराष्ट्र',
    cityEn: 'Pune, Maharashtra',
    rating: 4,
    projectHi: 'शोरूम व ऑफ़िस फिट-आउट',
    projectEn: 'Showroom & Office Fit-Out',
    commentHi:
      'दो अलग-अलग क्वालिटी (स्टैंडर्ड बनाम प्रीमियम) के अनुमानों की साइड-बाय-साइड तुलना क्लाइंट को निर्णय लेने में मदद करती है। साफ डिस्क्लेमर से भरोसेमंद छवि बनती है।',
    commentEn:
      'Side-by-side comparison between Standard and Premium estimates helps commercial clients make faster budget decisions while keeping preliminary disclaimers crystal clear.',
    isIllustrativeSample: true,
  },
];
