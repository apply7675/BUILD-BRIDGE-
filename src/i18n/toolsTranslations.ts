import type { Language, ToolkitTabId } from '../types';

export interface ToolCardMeta {
  id: Exclude<ToolkitTabId, 'hub'>;
  number: string;
  title: string;
  shortDesc: string;
  audience: string;
  howToSteps: string[];
  assumptions: string[];
}

export interface ToolsTranslation {
  navLabel: string;
  hubKicker: string;
  hubTitle: string;
  hubSubtitle: string;
  privacyNoticeTitle: string;
  privacyNoticeBody: string;
  backToHub: string;
  howToTitle: string;
  assumptionsTitle: string;
  common: {
    reset: string;
    loadExample: string;
    exportJson: string;
    exportCsv: string;
    importJson: string;
    printPdf: string;
    copyText: string;
    copied: string;
    clear: string;
    undo: string;
    redo: string;
    duplicate: string;
    delete: string;
    addRow: string;
    saveRates: string;
    ratesSaved: string;
    invalidImport: string;
    localOnlyNote: string;
    sqFt: string;
    sqM: string;
    ft: string;
    meters: string;
    openTool: string;
  };
  tools: ToolCardMeta[];
}

export const TOOLS_TRANSLATIONS: Record<Language, ToolsTranslation> = {
  hi: {
    navLabel: 'फ्री टूल्स',
    hubKicker: 'निःशुल्क कार्य टूल्स · बिना API व बिना शुल्क',
    hubTitle: 'M N CONSTRUCTION AND PAINT WORKS प्रोफेशनल टूलकिट',
    hubSubtitle:
      'ग्राहकों, आर्किटेक्ट, इंजीनियर, बिल्डर, कॉन्ट्रैक्टर, इंटीरियर विशेषज्ञ और कारीगरों के लिए 7 ब्राउज़र-आधारित प्लानिंग और डॉक्यूमेंट टूल्स। सभी गणनाएँ आपके डिवाइस पर चलती हैं।',
    privacyNoticeTitle: 'ब्राउज़र डेटा और गोपनीयता सूचना',
    privacyNoticeBody:
      'आपकी एंट्री और कस्टम रेट केवल इसी ब्राउज़र की लोकल मेमोरी (localStorage) में सहेजे जाते हैं—ये दूसरे डिवाइस पर सिंक नहीं होते और ब्राउज़र डेटा साफ़ करने पर हट सकते हैं। कृपया यहाँ संवेदनशील पासवर्ड या निजी दस्तावेज़ न रखें, और महत्वपूर्ण काम JSON/CSV/PDF के रूप में डाउनलोड कर लें।',
    backToHub: 'सभी टूल्स देखें',
    howToTitle: 'उपयोग कैसे करें',
    assumptionsTitle: 'मान्यताएँ और सीमाएँ',
    common: {
      reset: 'रीसेट करें',
      loadExample: 'उदाहरण लोड करें',
      exportJson: 'JSON डाउनलोड',
      exportCsv: 'CSV डाउनलोड',
      importJson: 'JSON इम्पोर्ट',
      printPdf: 'प्रिंट / PDF सहेजें',
      copyText: 'टेक्स्ट कॉपी करें',
      copied: 'कॉपी हो गया',
      clear: 'साफ़ करें',
      undo: 'पूर्ववत (Undo)',
      redo: 'दोहराएँ (Redo)',
      duplicate: 'कॉपी बनाएँ',
      delete: 'हटाएँ',
      addRow: 'आइटम जोड़ें',
      saveRates: 'मेरी रेट सेव करें',
      ratesSaved: 'रेट इस ब्राउज़र में सहेजी गईं',
      invalidImport: 'अमान्य JSON फ़ाइल—कृपया सही टूल फ़ाइल चुनें।',
      localOnlyNote: 'केवल इस ब्राउज़र में सहेजा गया',
      sqFt: 'वर्ग फुट (sq ft)',
      sqM: 'वर्ग मीटर (sq m)',
      ft: 'फुट (ft)',
      meters: 'मीटर (m)',
      openTool: 'टूल खोलें',
    },
    tools: [
      {
        id: 'estimator',
        number: '01',
        title: 'प्रोजेक्ट कॉस्ट एस्टीमेटर',
        shortDesc:
          'निर्माण, रिनोवेशन, पेंटिंग, पॉलिशिंग, टाइलिंग, प्लंबिंग, इलेक्ट्रिकल और फर्नीचर का मटेरियल, लेबर, ट्रांसपोर्ट और टैक्स सहित INR अनुमान।',
        audience: 'ग्राहक, कॉन्ट्रैक्टर, बिल्डर, इंटीरियर टीम',
        howToSteps: [
          'कोई सैंपल प्रोजेक्ट चुनें या नया एस्टीमेट बनाएँ।',
          'लोकेशन, क्षेत्रफल (sq ft / sq m), अवधि और आइटम-वार मात्रा व अपनी स्थानीय दरें दर्ज करें।',
          'मटेरियल, लेबर, उपकरण, ट्रांसपोर्ट, टैक्स और आकस्मिक खर्च (contingency) का कुल योग देखें।',
          'दो एस्टीमेट की तुलना करें या JSON / CSV / PDF के रूप में सहेजें।',
        ],
        assumptions: [
          'सैंपल दरें केवल उदाहरण हैं—ये किसी भी शहर की वास्तविक या वर्तमान बाज़ार दर नहीं हैं।',
          'अंतिम कार्य शुरू करने से पहले योग्य इंजीनियर, आर्किटेक्ट या कॉन्ट्रैक्टर से साइट जांच और कोटेशन अवश्य लें।',
        ],
      },
      {
        id: 'quotation',
        number: '02',
        title: 'कोटेशन / एस्टीमेट बिल्डर',
        shortDesc:
          'प्रोफेशनल हेडर, लोगो प्रिव्यू, आइटम टेबल, टैक्स, छूट, भुगतान चरण, शर्तें और हस्ताक्षर ब्लॉक के साथ प्रिंट-रेडी हिंदी/अंग्रेज़ी कोटेशन।',
        audience: 'बिल्डर, कॉन्ट्रैक्टर, पेंटर, बढ़ई, आर्किटेक्ट, डिज़ाइनर',
        howToSteps: [
          'अपने काम की श्रेणी का टेम्पलेट चुनें और दस्तावेज़ की भाषा (हिंदी या अंग्रेज़ी) सेट करें।',
          'व्यवसाय का नाम, लोगो (केवल लोकल प्रिव्यू), ग्राहक विवरण, आइटम, टैक्स और शर्तें भरें।',
          'लाइव प्रिंट प्रिव्यू जांचें और “प्रिंट / PDF सहेजें” या टेक्स्ट कॉपी से मैन्युअल साझा करें।',
        ],
        assumptions: [
          'यह टूल कोटेशन ईमेल या WhatsApp पर अपने आप नहीं भेजता; डाउनलोड या कॉपी करने के बाद आपको स्वयं साझा करना होगा।',
          'ब्राउज़र के “Save as PDF” विकल्प से बिना किसी पेड API के साफ PDF बनती है।',
        ],
      },
      {
        id: 'calculators',
        number: '03',
        title: 'मात्रा कैलकुलेटर (Quantity)',
        shortDesc:
          'कमरों/दीवारों का क्षेत्रफल, पेंट/प्राइमर, टाइल्स, कंक्रीट, ईंट-मोर्टार, प्लास्टर, प्लाईवुड/लेमिनेट, लाइटिंग और इलेक्ट्रिकल-प्लंबिंग गाइड।',
        audience: 'ग्राहक, साइट सुपरवाइज़र, कॉन्ट्रैक्टर, बढ़ई, पेंटर',
        howToSteps: [
          'ऊपर से आवश्यक कैलकुलेटर चुनें और “उदाहरण लोड करें” से फ़ॉर्मूला समझें।',
          'लंबाई, चौड़ाई, ऊँचाई (ft या m में) और दरवाजे-खिड़की कटौती दर्ज करें।',
          'अतिरिक्त वेस्टेज %, मिक्स अनुपात या कवरेज दर अपनी साइट के अनुसार बदलें।',
        ],
        assumptions: [
          'सभी परिणाम प्रारंभिक योजना के लिए हैं—स्टैंडर्ड मानकों और साइट की स्थिति (दीवार की मोटाई, सीलन, मोटा प्लास्टर) से वास्तविक खपत बदल सकती है।',
          'इलेक्ट्रिकल लोड, वायरिंग या स्ट्रक्चरल कंक्रीट ग्रेड के लिए लाइसेंस प्राप्त इंजीनियर की स्वीकृति अनिवार्य है।',
        ],
      },
      {
        id: 'floorplan2d',
        number: '04',
        title: '2D फ़्लोर प्लान मेकर',
        shortDesc:
          'आयत कमरों, दीवारों, दरवाजों, खिड़कियों और फर्नीचर ब्लॉक के साथ स्नैप ग्रिड पर त्वरित कॉन्सेप्ट प्लान बनाएँ और PNG/SVG में डाउनलोड करें।',
        audience: 'होमओनर, आर्किटेक्ट, इंटीरियर प्लानर, कॉन्ट्रैक्टर',
        howToSteps: [
          'स्टार्टर टेम्पलेट चुनें या नए कमरे, दरवाज़े, खिड़कियाँ और फर्नीचर जोड़ें।',
          'किसी भी तत्व को खींचकर रखें या चुनकर चौड़ाई, लंबाई, लेबल और घुमाव (rotate) बदलें।',
          'PNG, SVG या JSON के रूप में डाउनलोड करें या प्रिंट करें।',
        ],
        assumptions: [
          'यह केवल एक “कॉन्सेप्ट प्लान—निर्माण ड्राइंग नहीं” (Concept plan—not a construction drawing) है।',
          'यह नगर निगम स्वीकृति, कॉलम-बीम स्ट्रक्चर या कोड अनुपालन की पुष्टि नहीं करता।',
        ],
      },
      {
        id: 'preview3d',
        number: '05',
        title: 'सरल 3D कमरा / भवन प्रिव्यू',
        shortDesc:
          'कमरे के आयाम, दीवार व फ़र्श के रंग और सामान्य फर्नीचर (सोफा, बेड, टेबल, अलमारी) को 3D में घुमाकर देखें और PNG स्क्रीनशॉट लें।',
        audience: 'होमओनर, पेंट/इंटीरियर क्लाइंट, डिज़ाइनर',
        howToSteps: [
          'कमरे की लंबाई, चौड़ाई, ऊँचाई और दीवार/फ़र्श का रंग चुनें।',
          'सोफा, बेड, डाइनिंग टेबल या अलमारी को ऑन/ऑफ़ करके स्पेस समझें।',
          'माउस या टच से 3D व्यू घुमाएँ, प्रीसेट एंगल चुनें और “PNG स्क्रीनशॉट” सहेजें।',
        ],
        assumptions: [
          'यह ब्राउज़र WebGL आधारित सरल दृश्य अवधारणा (concept visual) है—यह स्ट्रक्चरल 3D मॉडल या स्वीकृत प्लान नहीं है।',
          'इस निःशुल्क टूल में पूर्ण CAD/BIM/GLB एक्सपोर्ट उपलब्ध नहीं है; केवल PNG स्क्रीनशॉट उपलब्ध है।',
        ],
      },
      {
        id: 'designboard',
        number: '06',
        title: 'इमेज / डिज़ाइन बोर्ड',
        shortDesc:
          'अपने डिवाइस से फ़ोटो चुनकर मूडबोर्ड सजाएँ—रंग स्वैच, नोट्स, लेबल, रोटेशन और क्रॉप फिट के साथ PNG बोर्ड डाउनलोड करें।',
        audience: 'ग्राहक, इंटीरियर डिज़ाइनर, पेंट/फर्नीचर सलाहकार',
        howToSteps: [
          '“डिवाइस से फ़ोटो चुनें” पर क्लिक कर कमरे या रेफरेंस की तस्वीरें जोड़ें।',
          'प्रत्येक कार्ड पर लेबल, नोट्स, रोटेशन (90°) और रंग स्वैच जोड़ें।',
          'पूर्ण डिज़ाइन बोर्ड को PNG के रूप में डाउनलोड करें या प्रिंट करें।',
        ],
        assumptions: [
          'आपकी चुनी गई तस्वीरें केवल आपके वर्तमान ब्राउज़र सत्र में रहती हैं—वे किसी सर्वर पर अपलोड या AI से जनरेट नहीं होतीं।',
          'ब्राउज़र पेज रीलोड करने पर लोकल फ़ोटो चयन दोबारा जोड़ना पड़ सकता है।',
        ],
      },
      {
        id: 'planner',
        number: '07',
        title: 'प्रोजेक्ट चेकलिस्ट और कार्य योजना',
        shortDesc:
          'साइट विज़िट, ग्राहक आवश्यकताएँ, मटेरियल चयन, कार्य चरण/माइलस्टोन और हैंडओवर स्नैग लिस्ट के लिए पुनः उपयोग होने वाली चेकलिस्ट।',
        audience: 'सभी ग्राहक, साइट इंजीनियर, कॉन्ट्रैक्टर, सुपरवाइज़र',
        howToSteps: [
          'ऊपर से 5 में से कोई एक चेकलिस्ट चुनें।',
          'आइटम टिक करें, तारीख, जिम्मेदार व्यक्ति और साइट नोट्स जोड़ें या नए कार्य जोड़ें।',
          'प्रिंट / PDF सहेजें या JSON / CSV फ़ाइल डाउनलोड करें।',
        ],
        assumptions: [
          'चेकलिस्ट टेम्पलेट मार्गदर्शन के लिए हैं—अपने प्रोजेक्ट अनुबंध और स्थानीय सुरक्षा नियमों के अनुसार आइटम जोड़ें।',
        ],
      },
    ],
  },
  en: {
    navLabel: 'Free Tools',
    hubKicker: 'Free Work Tools · Zero Paid APIs',
    hubTitle: 'M N CONSTRUCTION AND PAINT WORKS Professional Toolkit',
    hubSubtitle:
      '7 browser-based planning and document tools for customers, architects, engineers, builders, contractors, interior specialists, and skilled workers. Everything runs locally on your device.',
    privacyNoticeTitle: 'Browser Draft & Privacy Notice',
    privacyNoticeBody:
      'Drafts and custom unit rates are saved only in this browser (localStorage)—they do not sync across devices and can be cleared if browser storage is reset. Avoid storing sensitive personal documents here, and download JSON/CSV/PDF backups of important work.',
    backToHub: 'All Free Tools',
    howToTitle: 'How to use',
    assumptionsTitle: 'Assumptions & limitations',
    common: {
      reset: 'Reset',
      loadExample: 'Load example',
      exportJson: 'Export JSON',
      exportCsv: 'Export CSV',
      importJson: 'Import JSON',
      printPdf: 'Print / Save PDF',
      copyText: 'Copy text',
      copied: 'Copied',
      clear: 'Clear',
      undo: 'Undo',
      redo: 'Redo',
      duplicate: 'Duplicate',
      delete: 'Delete',
      addRow: 'Add item',
      saveRates: 'Save my rates',
      ratesSaved: 'Rates saved in this browser',
      invalidImport: 'Invalid JSON file—please select a matching tool export file.',
      localOnlyNote: 'Saved locally in this browser only',
      sqFt: 'sq ft',
      sqM: 'sq m',
      ft: 'ft',
      meters: 'm',
      openTool: 'Open tool',
    },
    tools: [
      {
        id: 'estimator',
        number: '01',
        title: 'Project Cost Estimator',
        shortDesc:
          'Editable INR cost builder covering new construction, renovation, painting, polishing, flooring, tiling, plumbing, electrical, lighting, and interiors.',
        audience: 'Customers, Contractors, Builders, Interior Teams',
        howToSteps: [
          'Start from a blank estimate or load one of the clearly marked example projects.',
          'Set location, area (sq ft / sq m), duration, line-item quantities, and your own custom unit rates.',
          'Review subtotals across Material, Labor, Equipment, Transport, Optional Taxes, and Contingency.',
          'Duplicate and compare two estimates side-by-side or export as JSON, CSV, or PDF.',
        ],
        assumptions: [
          'Sample presets are examples only—not a market quote or current rate for any city.',
          'All totals are preliminary estimates and must be reviewed with a qualified professional before starting work.',
        ],
      },
      {
        id: 'quotation',
        number: '02',
        title: 'Quotation / Estimate Builder',
        shortDesc:
          'Generate print-ready Hindi or English quotations with business header, local logo preview, itemized table, tax/discount, milestones, terms, and signature block.',
        audience: 'Builders, Contractors, Painters, Carpenters, Architects, Designers',
        howToSteps: [
          'Pick one of 8 trade templates and choose your output document language (Hindi or English).',
          'Fill business details, optional logo preview, client info, itemized quantities, taxes, and exclusions.',
          'Verify the live preview sheet and use Print / Save PDF or Copy Text to share manually.',
        ],
        assumptions: [
          'M N CONSTRUCTION AND PAINT WORKS does not email or send quotations automatically—you download or copy and share them manually.',
          'Browser Print -> Save as PDF produces a clean A4 document with zero paid PDF APIs.',
        ],
      },
      {
        id: 'calculators',
        number: '03',
        title: 'Quantity Calculators',
        shortDesc:
          'Guided calculators with visible formulas for room/wall area, paint & primer, tiles, concrete, bricks & mortar, plaster, woodwork, lighting, and planning checklists.',
        audience: 'Homeowners, Site Supervisors, Contractors, Carpenters, Painters',
        howToSteps: [
          'Select any calculator tab and click Load Example to inspect how inputs map to formulas.',
          'Enter room/wall dimensions in feet or meters plus door/window deductions.',
          'Adjust wastage %, mix ratio, or coverage assumptions to match your site.',
        ],
        assumptions: [
          'Outputs are approximate planning aids—real site consumption varies with surface flatness, joint thickness, and breakage.',
          'Electrical load, wiring sizing, and structural concrete grades are NOT engineering approvals; consult a licensed engineer.',
        ],
      },
      {
        id: 'floorplan2d',
        number: '04',
        title: '2D Floor Plan Maker',
        shortDesc:
          'Interactive snap-grid SVG floor plan tool for rooms, walls, doors, windows, and furniture blocks with live area readouts and PNG/SVG/JSON export.',
        audience: 'Homeowners, Architects, Interior Planners, Contractors',
        howToSteps: [
          'Load a starter layout or add rooms, walls, doors, windows, and furniture blocks.',
          'Drag items on the grid or edit exact dimensions, labels, and rotation in the inspector.',
          'Download PNG, SVG, JSON, or print a clean concept sheet.',
        ],
        assumptions: [
          'Every canvas and export is labeled “Concept plan—not a construction drawing”.',
          'Does not verify municipal setbacks, structural load paths, or building-code compliance.',
        ],
      },
      {
        id: 'preview3d',
        number: '05',
        title: 'Simple 3D Room / Building Preview',
        shortDesc:
          'Interactive Three.js visualizer to test room dimensions, wall/floor colors, roof toggle, and composite furniture placement with PNG screenshot export.',
        audience: 'Homeowners, Paint & Interior Clients, Designers',
        howToSteps: [
          'Adjust room length, width, height, and wall/floor finishes.',
          'Toggle simple furniture blocks (sofa, bed, dining table, wardrobe) to gauge clearance.',
          'Drag/pinch to orbit, use camera angle presets, and download a PNG screenshot.',
        ],
        assumptions: [
          'Visual concept only—NOT a structural CAD/BIM model or permit drawing.',
          'Full CAD/BIM/GLB export is not supported in this free browser preview; PNG screenshot export is provided.',
        ],
      },
      {
        id: 'designboard',
        number: '06',
        title: 'Image / Design Board',
        shortDesc:
          'Select photos from your device to build an annotated moodboard with color swatches, labels, rotation, crop mode, and PNG download.',
        audience: 'Customers, Interior Designers, Paint & Furniture Consultants',
        howToSteps: [
          'Click “Select device photos” to pick local images for your room or finishes.',
          'Add card notes, color chips, rotate 90°, or toggle cover/contain framing.',
          'Export the combined board as a PNG image or print it directly.',
        ],
        assumptions: [
          'Selected photos stay purely in local browser memory—they are never uploaded online or AI-generated.',
          'Refreshing the browser tab clears temporary local image selections unless you download the PNG board.',
        ],
      },
      {
        id: 'planner',
        number: '07',
        title: 'Project Checklist & Work Planner',
        shortDesc:
          '5 reusable bilingual checklists covering site visit, client requirements, material selection, work stages & milestones, and handover snag list.',
        audience: 'All Customers, Site Engineers, Contractors, Supervisors',
        howToSteps: [
          'Switch between the 5 lifecycle checklist stages.',
          'Check off tasks, assign dates/owners/notes, reorder or add custom items.',
          'Print / Save PDF or export JSON / CSV backups.',
        ],
        assumptions: [
          'Default checklists are practical starting templates—adapt items to match your contract and local site rules.',
        ],
      },
    ],
  },
};
