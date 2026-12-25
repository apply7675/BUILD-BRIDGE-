import type { PortfolioWorkItem, ProfessionalListing } from '../types';

export const PORTFOLIO_ITEMS: PortfolioWorkItem[] = [
  {
    id: 'port-villa-elevation',
    category: 'construction',
    title: {
      hi: 'स्टोन-क्लैड विला एलिवेशन व परगोला निर्माण',
      en: 'Stone-Clad Villa Elevation & Pergola Work',
    },
    serviceLabel: {
      hi: 'कंस्ट्रक्शन व एक्सटीरियर डिज़ाइन',
      en: 'Construction & Exterior Design',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'साइट समीक्षा व कोटेशन पर आधारित',
      en: 'Confirmed after site review & quote',
    },
    timeline: {
      hi: 'कार्य-दायरे के अनुसार',
      en: 'Depends on final scope',
    },
    stage: 'completed',
    description: {
      hi: 'प्राकृतिक पत्थर की चिनाई/क्लैडिंग, बालकनी ओवरहैंग और टिम्बर परगोला रैफ़्टर्स के साथ टिकाऊ आवासीय एलिवेशन।',
      en: 'Residential facade combining dressed natural stone masonry, recessed balcony framing, and timber pergola rafters.',
    },
    materialsNote: {
      hi: 'प्राकृतिक स्टोन क्लैडिंग, टिम्बर रैफ़्टर्स व वेदरप्रूफ फिनिश।',
      en: 'Natural stone cladding, timber rafters, and weather-resistant exterior treatment.',
    },
    photos: [
      {
        id: 'img-villa-elev',
        url: '/portfolio/villa-stone-elevation.jpg',
        caption: {
          hi: 'पत्थर क्लैडिंग व बालकनी एलिवेशन दृश्य',
          en: 'Stone-clad villa elevation & pergola view',
        },
        alt: {
          hi: 'प्राकृतिक पत्थर की दीवार और लकड़ी के परगोला वाला आवासीय विला',
          en: 'Stone-clad residential villa exterior with balcony and pergola rafters',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-villa-overhang',
    category: 'architecture',
    title: {
      hi: 'हेरिटेज स्टोन फसाड व टिम्बर रूफ ओवरहैंग',
      en: 'Stone Facade & Timber-Bracketed Roof Overhang',
    },
    serviceLabel: {
      hi: 'आर्किटेक्चर डिज़ाइन',
      en: 'Architecture',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'डिज़ाइन व सामग्री के अनुसार',
      en: 'Based on design & materials',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'छत के लिए ठोस लकड़ी के ब्रैकेट ओवरहैंग और पत्थर की दीवार का क्लासिक आर्किटेक्चरल संयोजन।',
      en: 'Detailed eaves joinery with solid timber brackets anchoring a sloped overhang against a stone masonry facade.',
    },
    materialsNote: {
      hi: 'सीज़न्ड टिम्बर ब्रैकेट्स और ड्रेस्ड स्टोन।',
      en: 'Seasoned timber brackets and dressed natural stone.',
    },
    photos: [
      {
        id: 'img-villa-overhang',
        url: '/portfolio/villa-timber-overhang.jpg',
        caption: {
          hi: 'टिम्बर ब्रैकेट्स व स्टोन कॉर्नर डिटेल',
          en: 'Timber-bracketed roof overhang detail',
        },
        alt: {
          hi: 'पत्थर की दीवार पर लकड़ी के ब्रैकेट के साथ छत का ओवरहैंग',
          en: 'Stone facade with timber-bracketed roof overhang detail',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-office-wood',
    category: 'lighting',
    title: {
      hi: 'वुड-पैनल्ड एग्ज़ीक्यूटिव ऑफिस व ट्रैक लाइटिंग',
      en: 'Wood-Paneled Executive Office & Track Lighting',
    },
    serviceLabel: {
      hi: 'वुड इंटीरियर्स व लाइटिंग',
      en: 'Wood Interiors & Lighting',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'साइट माप व फिनिश के अनुसार',
      en: 'Based on area & finish grade',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'गर्म विनियर वॉल पैनलिंग, फ़ॉल्स सीलिंग समन्वय और फोकस्ड आर्किटेक्चरल ट्रैक लाइटिंग के साथ आधुनिक केबिन।',
      en: 'Executive workspace pairing warm veneer wall paneling with clean ceiling alignment and directional track lighting.',
    },
    materialsNote: {
      hi: 'नेचुरल वुड विनियर, मैट PU फिनिश और वॉर्म ट्रैक लाइटिंग।',
      en: 'Natural wood veneer, matte PU polish, and warm architectural track lighting.',
    },
    photos: [
      {
        id: 'img-office-wood',
        url: '/portfolio/office-wood-panel.jpg',
        caption: {
          hi: 'एग्ज़ीक्यूटिव ऑफिस पैनलिंग व लाइटिंग',
          en: 'Wood-paneled office with track lighting',
        },
        alt: {
          hi: 'लकड़ी की दीवार पैनलिंग और ट्रैक लाइट के साथ एग्ज़ीक्यूटिव ऑफिस',
          en: 'Executive warm wood-paneled office interior with track lighting',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-door-cnc-gold',
    category: 'wood_interiors',
    title: {
      hi: 'व्हाइट व गोल्ड सर्कुलर CNC मेन डोर',
      en: 'White & Gold Circular CNC-Carved Main Door',
    },
    serviceLabel: {
      hi: 'वुडवर्क व पॉलिशिंग',
      en: 'Woodwork & Finishing',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'डोर साइज व कार्विंग अनुसार',
      en: 'Sized per door & carving detail',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'हाई-प्रिसिजन CNC ज्यामितीय नक्काशी, ड्यूको/PU व्हाइट फिनिश और गोल्डन एक्सेंट ग्रूव्स के साथ प्रीमियम प्रवेश द्वार।',
      en: 'Statement entrance door featuring precision circular CNC carving, smooth white PU finish, and gold inlay accents.',
    },
    materialsNote: {
      hi: 'CNC कार्व्ड शटर, व्हाइट ड्यूको/PU और गोल्डन एक्सेंट कोट।',
      en: 'CNC-carved solid core shutter with white PU coating and metallic gold accent.',
    },
    photos: [
      {
        id: 'img-door-cnc',
        url: '/portfolio/door-white-gold-cnc.jpg',
        caption: {
          hi: 'व्हाइट व गोल्ड CNC मेन डोर फिनिश',
          en: 'White & gold circular CNC main door',
        },
        alt: {
          hi: 'सफेद और सुनहरे रंग की गोलाकार नक्काशी वाला मुख्य दरवाज़ा',
          en: 'White and gold circular CNC-carved luxury main door',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-door-walnut-fluted',
    category: 'polish',
    title: {
      hi: 'फ्लूटेड वॉलनट विनियर डबल डोर व पॉलिश',
      en: 'Fluted Walnut Veneer Double Door & Polish',
    },
    serviceLabel: {
      hi: 'पॉलिशिंग व वुडवर्क',
      en: 'Polishing & Woodwork',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'डोर माप व पॉलिश ग्रेड अनुसार',
      en: 'Per door size & polish grade',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'वर्टिकल ग्रूव्ड वॉलनट विनियर सतह पर साफ़ और संतुलित वुड पॉलिश फिनिश।',
      en: 'Clean vertical fluting on rich walnut-toned veneer finished with a smooth protective wood polish.',
    },
    materialsNote: {
      hi: 'वॉलनट विनियर, सटीक फ्लूटेड ग्रूव्स और सैटन पॉलिश।',
      en: 'Walnut veneer, vertical fluted grooves, and satin wood polish.',
    },
    photos: [
      {
        id: 'img-door-walnut',
        url: '/portfolio/door-walnut-fluted.jpg',
        caption: {
          hi: 'वॉलनट फ्लूटेड डबल डोर क्लोज़-अप',
          en: 'Vertical fluted walnut double door',
        },
        alt: {
          hi: 'लंबवत ग्रूव और वॉलनट पॉलिश वाला डबल दरवाज़ा',
          en: 'Vertical walnut fluted double-door close-up finish',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-villa-living',
    category: 'renovation',
    title: {
      hi: 'आर्चेड विंडो लिविंग रूम व टिम्बर रूफ',
      en: 'Arched-Window Living Room & Exposed Timber Roof',
    },
    serviceLabel: {
      hi: 'नवीनीकरण व इंटीरियर',
      en: 'Renovation & Interiors',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'साइट समीक्षा पर आधारित',
      en: 'Confirmed after site review',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'प्राकृतिक पत्थर की दीवार, मेहराबदार खिड़कियों और लकड़ी की छत वाले पारंपरिक-आधुनिक लिविंग रूम का दृश्य।',
      en: 'Warm living space combining exposed timber rafters, natural stone masonry, and arched window openings.',
    },
    materialsNote: {
      hi: 'ड्रेस्ड स्टोन, टिम्बर रैफ़्टर्स व नेचुरल फ़र्श टोन।',
      en: 'Dressed stone walls, exposed timber rafters, and natural stone flooring.',
    },
    photos: [
      {
        id: 'img-villa-living',
        url: '/portfolio/villa-arched-living.jpg',
        caption: {
          hi: 'मेहराबदार खिड़कियाँ व टिम्बर रूफ लिविंग स्पेस',
          en: 'Arched-window heritage living room',
        },
        alt: {
          hi: 'मेहराबदार खिड़की, पत्थर की दीवार और लकड़ी की छत वाला लिविंग रूम',
          en: 'Arched-window living room with exposed timber rafters and stone wall',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-stone-corridor',
    category: 'engineering',
    title: {
      hi: 'डबल-हाइट स्टोन कॉरिडोर व स्काईलाइट सीढ़ी',
      en: 'Double-Height Stone Corridor & Skylight Staircase',
    },
    serviceLabel: {
      hi: 'सिविल इंजीनियरिंग व निर्माण',
      en: 'Civil Engineering & Build',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'स्ट्रक्चरल ड्रॉइंग के अनुसार',
      en: 'Per structural drawing & scope',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'प्राकृतिक रोशनी के लिए स्काईलाइट ओपनिंग और मजबूत पत्थर की ऊँची दीवारों वाला सीढ़ी गलियारा।',
      en: 'Structurally balanced double-height stair corridor bringing daylight deep inside thick stone walls.',
    },
    materialsNote: {
      hi: 'स्टोन वॉल, RCC सीढ़ी स्लैब और डे-लाइट स्काईलाइट।',
      en: 'Stone masonry walls, RCC staircase, and daylight skylight opening.',
    },
    photos: [
      {
        id: 'img-stone-corridor',
        url: '/portfolio/villa-stone-corridor.jpg',
        caption: {
          hi: 'डबल-हाइट स्टोन कॉरिडोर',
          en: 'Double-height stone corridor & stair',
        },
        alt: {
          hi: 'ऊँची पत्थर की दीवारों और स्काईलाइट सीढ़ी वाला गलियारा',
          en: 'Stone-walled double-height corridor and skylight staircase',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-door-medallion',
    category: 'painting',
    title: {
      hi: 'नेवी, व्हाइट व गोल्ड मेडलियन डोर फिनिश',
      en: 'White, Navy & Gold Medallion Door Finish',
    },
    serviceLabel: {
      hi: 'पेंटिंग व डेकोरेटिव फिनिश',
      en: 'Painting & Decorative Finish',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'डिज़ाइन व कोट संख्या अनुसार',
      en: 'Per design & coating layers',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'संतुलित व्हाइट-नेवी कॉन्ट्रास्ट और गोल्डन लाइन वर्क के साथ सजावटी डोर पैनल फिनिशिंग।',
      en: 'Precision decorative painting featuring crisp white/navy panel contrast and delicate gold medallion detailing.',
    },
    materialsNote: {
      hi: 'मल्टी-कोट PU पेंट व मेटैलिक गोल्ड एक्सेंट।',
      en: 'Multi-coat PU paint system with metallic gold detailing.',
    },
    photos: [
      {
        id: 'img-door-medallion',
        url: '/portfolio/door-medallion-detail.jpg',
        caption: {
          hi: 'सफेद, नेवी व गोल्डन पैनल डिटेल',
          en: 'White, navy & gold medallion detail',
        },
        alt: {
          hi: 'सफेद, नेवी ब्लू और सुनहरे मेडलियन डिज़ाइन वाला दरवाज़ा पैनल',
          en: 'White, navy, and gold medallion painted door panel detail',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-salon-fluted',
    category: 'furniture',
    title: {
      hi: 'कस्टम फ्लूटेड रिसेप्शन व वर्कस्टेशन यूनिट',
      en: 'Custom Fluted Reception & Workstation Counters',
    },
    serviceLabel: {
      hi: 'कस्टम फर्नीचर व कमर्शियल इंटीरियर',
      en: 'Custom Furniture & Commercial',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'इकाई संख्या व सामग्री अनुसार',
      en: 'Per unit count & finish',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'व्यावसायिक स्थान के लिए कस्टम मिंट-ब्लू ग्लॉस फ्लूटेड काउंटर और सुव्यवस्थित स्टोरेज निर्माण।',
      en: 'Built-to-measure fluted commercial counters with clean gloss laminate/PU finish and integrated workspace storage.',
    },
    materialsNote: {
      hi: 'HDHMR/प्लाईवुड, फ्लूटेड मोल्डिंग और ग्लॉस फिनिश।',
      en: 'HDHMR/plywood carcass, fluted front profiles, and gloss coating.',
    },
    photos: [
      {
        id: 'img-salon-fluted',
        url: '/portfolio/salon-fluted-stations.jpg',
        caption: {
          hi: 'कस्टम फ्लूटेड वर्कस्टेशन काउंटर',
          en: 'Fluted mint-blue gloss workstations',
        },
        alt: {
          hi: 'कस्टम मिंट-ब्लू फ्लूटेड रिसेप्शन और वर्कस्टेशन फर्नीचर',
          en: 'Custom fluted mint-blue gloss reception and salon workstations',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-partition-slats',
    category: 'wood_interiors',
    title: {
      hi: 'वुडन स्लेटेड पार्टिशन स्क्रीन व डिस्प्ले निश',
      en: 'Wooden Slatted Partition Screen with Display Niches',
    },
    serviceLabel: {
      hi: 'वुड इंटीरियर्स',
      en: 'Wood Interiors',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'लंबाई व ऊँचाई के अनुसार',
      en: 'Based on dimensions & finish',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'हल्की रोशनी व हवा को पास होने देते हुए कमरे को बांटने वाली वुडन लौवर्स और सफेद डिस्प्ले बॉक्स स्क्रीन।',
      en: 'Architectural room divider balancing visual privacy and airflow using vertical wood slats and crisp display niches.',
    },
    materialsNote: {
      hi: 'वुडन बैटन, लैमिनेट/ड्यूको निश बॉक्स।',
      en: 'Timber slats with matte white recessed display boxes.',
    },
    photos: [
      {
        id: 'img-partition-slats',
        url: '/portfolio/partition-wooden-slats.jpg',
        caption: {
          hi: 'स्लेटेड वुडन पार्टिशन स्क्रीन',
          en: 'Slatted timber divider with niches',
        },
        alt: {
          hi: 'सफेद डिस्प्ले बॉक्स वाली लकड़ी की स्लेटेड पार्टिशन दीवार',
          en: 'Wooden slatted partition screen with white display niches',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-wardrobe-indigo',
    category: 'furniture',
    title: {
      hi: 'कस्टम मॉड्यूलर वार्डरोब कारपेंटरी (प्रगति पर)',
      en: 'Custom Modular Wardrobe Carcass (Workshop Progress)',
    },
    serviceLabel: {
      hi: 'वुडवर्क व मॉड्यूलर फर्नीचर',
      en: 'Furniture & Wardrobes',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'वर्ग फुट माप के अनुसार',
      en: 'Quoted per sq ft & hardware',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'in_progress',
    description: {
      hi: 'इन-प्रोग्रेस इंडिगो/चारकोल मॉड्यूलर वार्डरोब निर्माण और कैबिनेट फिट-आउट का वास्तविक कार्यशाला दृश्य।',
      en: 'In-progress view of custom modular indigo and charcoal wardrobe cabinetry prepared for soft-close hardware fit-out.',
    },
    materialsNote: {
      hi: 'BWP/MR प्लाईवुड, मैट लैमिनेट व सॉफ्ट-क्लोज़ फिटिंग।',
      en: 'Plywood carcass with matte indigo laminate finish and modular compartments.',
    },
    photos: [
      {
        id: 'img-wardrobe-indigo',
        url: '/portfolio/wardrobe-modular-indigo.jpg',
        caption: {
          hi: 'वार्डरोब निर्माण प्रक्रिया दृश्य',
          en: 'Modular wardrobe build in progress',
        },
        alt: {
          hi: 'कार्यशाला में बन रही नीली व चारकोल मॉड्यूलर अलमारी',
          en: 'Custom indigo and charcoal modular wardrobe carcass in progress',
        },
        stageLabel: 'progress',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-veneer-charcoal',
    category: 'polish',
    title: {
      hi: 'चारकोल वुड-ग्रेन विनियर फिनिश सैंपल',
      en: 'Dark Charcoal Veneer Wood-Grain Finish Board',
    },
    serviceLabel: {
      hi: 'पॉलिशिंग व सामग्री चयन',
      en: 'Polish & Veneer',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'सतह क्षेत्रफल के अनुसार',
      en: 'Quoted per sq ft applied',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'फीचर वॉल, दरवाज़ों और प्रीमियम कैबिनेटरी के लिए गहरे चारकोल वुड-ग्रेन विनियर पॉलिश का सैंपल बोर्ड।',
      en: 'Sample finish board demonstrating deep charcoal wood-grain staining for feature paneling and architectural doors.',
    },
    materialsNote: {
      hi: 'प्राकृतिक विनियर, चारकोल स्टेन और मैट प्रोटेक्टिव कोट।',
      en: 'Natural timber veneer, charcoal wood stain, and matte protective topcoat.',
    },
    photos: [
      {
        id: 'img-veneer-charcoal',
        url: '/portfolio/veneer-charcoal-finish.jpg',
        caption: {
          hi: 'चारकोल विनियर फिनिश सैंपल',
          en: 'Charcoal veneer sample finish',
        },
        alt: {
          hi: 'गहरे चारकोल वुड ग्रेन विनियर पॉलिश का सैंपल बोर्ड',
          en: 'Dark charcoal veneer wood-grain finish sample board',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-door-carved-teak',
    category: 'wood_interiors',
    title: {
      hi: 'नेचुरल कार्व्ड सॉलिड-वुड मुख्य द्वार पैनल',
      en: 'Natural Carved Solid-Wood Main Door Panel',
    },
    serviceLabel: {
      hi: 'वुडवर्क व नक्काशी',
      en: 'Woodwork & Carving',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'लकड़ी प्रजाति व कार्विंग अनुसार',
      en: 'Based on timber & carving depth',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'मुख्य प्रवेश या पूजा कक्ष के लिए बारीक पारंपरिक नक्काशी के साथ प्राकृतिक ठोस लकड़ी का पैनल।',
      en: 'Solid-wood door leaf featuring classic hand-inspired relief carving suited for main entrances or prayer rooms.',
    },
    materialsNote: {
      hi: 'ठोस लकड़ी (सागौन विकल्प उपलब्ध) और प्राकृतिक सीलर।',
      en: 'Solid timber shutter ready for clear natural sealer or satin polish.',
    },
    photos: [
      {
        id: 'img-door-teak',
        url: '/portfolio/door-carved-teak.jpg',
        caption: {
          hi: 'नक्काशीदार ठोस लकड़ी पैनल',
          en: 'Carved solid-wood door panel',
        },
        alt: {
          hi: 'प्राकृतिक ठोस लकड़ी पर की गई नक्काशीदार मुख्य द्वार पैनल',
          en: 'Natural carved solid-wood main or temple door panel',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-office-desk',
    category: 'wood_interiors',
    title: {
      hi: 'विनियर वॉल पैनल व एग्ज़ीक्यूटिव डेस्क सेटअप',
      en: 'Warm Veneer Wall Panel & Executive Desk Detail',
    },
    serviceLabel: {
      hi: 'वुड इंटीरियर्स व फर्नीचर',
      en: 'Wood Interiors & Furniture',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'कक्ष आकार के अनुसार',
      en: 'Quoted per room dimensions',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'संतुलित वुड-ग्रेन तालमेल के साथ ऑफिस दीवार पैनलिंग और कस्टम वर्क डेस्क डिटेलिंग।',
      en: 'Coordinated wood-grain wall cladding matched to a bespoke executive worktable finish.',
    },
    materialsNote: {
      hi: 'मैच्ड विनियर शीट्स व क्लियर PU पॉलिश।',
      en: 'Grain-matched veneer sheets with clear PU protection.',
    },
    photos: [
      {
        id: 'img-office-desk',
        url: '/portfolio/office-veneer-desk.jpg',
        caption: {
          hi: 'वुड-ग्रेन पैनल व डेस्क डिटेल',
          en: 'Veneer wall & executive desk detail',
        },
        alt: {
          hi: 'वुड-ग्रेन फिनिश दीवार पैनल और एग्ज़ीक्यूटिव डेस्क',
          en: 'Warm wood-grain finished wall panel and executive desk detail',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-staircase-foyer',
    category: 'renovation',
    title: {
      hi: 'टेराकोटा-टाइल आर्चेड सीढ़ी फ़ॉयर',
      en: 'Terracotta-Tiled Arched Staircase Foyer',
    },
    serviceLabel: {
      hi: 'रेनोवेशन व फ्लोरिंग',
      en: 'Renovation & Flooring',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'टाइल व क्षेत्रफल अनुसार',
      en: 'Based on tile spec & area',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'गर्म टेराकोटा फ्लोरिंग और मेहराबदार ओपनिंग के साथ आकर्षक आवासीय सीढ़ी प्रवेश क्षेत्र।',
      en: 'Warm earthy entrance foyer combining terracotta tile flooring with sculpted archway geometry.',
    },
    materialsNote: {
      hi: 'टेराकोटा टाइल्स, लाइम/इमल्शन फिनिश।',
      en: 'Terracotta floor tiles paired with soft neutral wall plaster.',
    },
    photos: [
      {
        id: 'img-stair-foyer',
        url: '/portfolio/staircase-terracotta-foyer.jpg',
        caption: {
          hi: 'टेराकोटा आर्चेड फ़ॉयर',
          en: 'Terracotta-tiled arched foyer',
        },
        alt: {
          hi: 'टेराकोटा टाइल्स और मेहराबदार डिज़ाइन वाला सीढ़ी फ़ॉयर',
          en: 'Terracotta-tiled arched staircase foyer',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-door-dark-plank',
    category: 'polish',
    title: {
      hi: 'डार्क प्लैंक सॉलिड-वुड डोर व मैट हार्डवेयर',
      en: 'Solid Dark-Wood Plank Door with Matte Handle',
    },
    serviceLabel: {
      hi: 'पॉलिशिंग व दरवाज़े',
      en: 'Polish & Doors',
    },
    city: { hi: 'उपलब्ध संदर्भ कार्य', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'हार्डवेयर व फिनिश अनुसार',
      en: 'Based on hardware & finish',
    },
    timeline: {
      hi: 'समीक्षा के बाद तय',
      en: 'Confirmed after review',
    },
    stage: 'completed',
    description: {
      hi: 'साफ़ प्लैंक पैटर्न, गहरा वुड पॉलिश शेड और आधुनिक मैट हैंडल फिटिंग वाला इंटीरियर/मुख्य द्वार।',
      en: 'Minimal dark plank door finished with deep matte wood stain and contemporary hardware.',
    },
    materialsNote: {
      hi: 'सॉलिड वुड प्लैंक, डार्क स्टेन व मैट हैंडल।',
      en: 'Solid timber planks, dark wood stain, and matte-black handle set.',
    },
    photos: [
      {
        id: 'img-door-dark',
        url: '/portfolio/door-dark-plank.jpg',
        caption: {
          hi: 'डार्क प्लैंक डोर व हैंडल डिटेल',
          en: 'Dark-wood plank door with matte handle',
        },
        alt: {
          hi: 'गहरे भूरे रंग का ठोस लकड़ी का दरवाज़ा और मैट हैंडल',
          en: 'Solid dark-wood plank door with matte hardware handle',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-interior-living',
    category: 'wood_interiors',
    title: {
      hi: 'आधुनिक भारतीय लिविंग रूम इंटीरियर',
      en: 'Modern Indian Living Room Interior Concept',
    },
    serviceLabel: {
      hi: 'इंटीरियर डिज़ाइन (कमरे की अंदरूनी सजावट)',
      en: 'Interior Design',
    },
    city: { hi: 'संदर्भ डिज़ाइन झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'साइट समीक्षा व कोटेशन पर आधारित',
      en: 'Confirmed after site review & quote',
    },
    timeline: { hi: 'कार्य-दायरे के अनुसार', en: 'Depends on final scope' },
    stage: 'completed',
    description: {
      hi: 'क्रीम दीवारें, फॉरेस्ट ग्रीन कुशन, सागौन स्लैट टीवी यूनिट और वार्म कोव सीलिंग लाइटिंग के साथ आरामदायक और सुंदर लिविंग रूम सजावट।',
      en: 'Warm cream walls, forest green upholstery, slatted teak TV panel, and recessed cove lighting for a calm modern Indian living room.',
    },
    materialsNote: {
      hi: 'सागौन विनियर पैनल, मैट इमल्शन पेंट व प्रोफाइल LED लाइटिंग।',
      en: 'Teak veneer paneling, matte interior emulsion, and warm LED cove profiles.',
    },
    photos: [
      {
        id: 'img-ref-interior-living',
        url: '/services/interior-design.jpg',
        caption: {
          hi: 'लिविंग रूम इंटीरियर और कोव लाइटिंग संदर्भ',
          en: 'Modern living room interior reference view',
        },
        alt: {
          hi: 'आधुनिक भारतीय लिविंग रूम की अंदरूनी सजावट',
          en: 'Modern Indian living room interior design reference',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-exterior-villa',
    category: 'architecture',
    title: {
      hi: 'आधुनिक विला एक्सटीरियर एलिवेशन व गेट डिज़ाइन',
      en: 'Contemporary Villa Exterior & Gate Elevation',
    },
    serviceLabel: {
      hi: 'एक्सटीरियर डिज़ाइन (बाहरी लुक)',
      en: 'Exterior Design',
    },
    city: { hi: 'संदर्भ डिज़ाइन झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'डिज़ाइन व सामग्री के अनुसार',
      en: 'Based on design & materials',
    },
    timeline: { hi: 'समीक्षा के बाद तय', en: 'Confirmed after review' },
    stage: 'completed',
    description: {
      hi: 'प्राकृतिक पत्थर क्लैडिंग, लकड़ी की सीलिंग सॉफिट, ग्लास बालकनी और आधुनिक काले गेट के साथ आकर्षक बाहरी एलिवेशन।',
      en: 'Balanced villa facade combining stone cladding, warm wood soffits, glass balconies, and a clean steel entrance gate.',
    },
    materialsNote: {
      hi: 'एक्सटीरियर स्टोन, WPC/वुड सॉफिट, टफन्ड ग्लास व वेदरकोट पेंट।',
      en: 'Stone cladding, WPC/timber soffits, toughened glass, and weatherproof paint.',
    },
    photos: [
      {
        id: 'img-ref-exterior-villa',
        url: '/services/exterior-design.jpg',
        caption: {
          hi: 'बाहरी एलिवेशन और बालकनी डिज़ाइन झलक',
          en: 'Villa exterior elevation reference',
        },
        alt: {
          hi: 'आधुनिक भारतीय घर का बाहरी एलिवेशन और गेट',
          en: 'Contemporary Indian villa exterior elevation',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-home-renovation',
    category: 'renovation',
    title: {
      hi: 'घर रेनोवेशन: प्लास्टर, टाइल्स व चौखट अपग्रेड',
      en: 'Home Renovation: Plaster, Tiling & Door Frame Upgrade',
    },
    serviceLabel: {
      hi: 'रेनोवेशन (पुराने घर को नया बनाना)',
      en: 'Renovation',
    },
    city: { hi: 'संदर्भ कार्य झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'मरम्मत कार्य के अनुसार',
      en: 'Depends on repair scope',
    },
    timeline: { hi: 'साइट जांच के बाद तय', en: 'Confirmed after inspection' },
    stage: 'in_progress',
    description: {
      hi: 'पुराने कमरे को नया रूप देने के लिए ताज़ा प्लास्टर, नई फ़्लोर टाइल्स और लकड़ी के दरवाज़े की चौखट लगाने का प्रगति दृश्य।',
      en: 'Mid-upgrade renovation reference illustrating fresh plastering, newly laid vitrified tiles, and timber door frame installation.',
    },
    materialsNote: {
      hi: 'सीमेंट प्लास्टर, विट्रिफाइड टाइल व सीज़न्ड वुड चौखट।',
      en: 'Cement plaster, vitrified flooring tiles, and seasoned timber frame.',
    },
    photos: [
      {
        id: 'img-ref-home-renovation',
        url: '/services/renovation.jpg',
        caption: {
          hi: 'रेनोवेशन कार्य प्रगति संदर्भ',
          en: 'Renovation work-in-progress reference',
        },
        alt: {
          hi: 'पुराने घर के रेनोवेशन का प्रगति दृश्य',
          en: 'Home renovation transition work in progress',
        },
        stageLabel: 'progress',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-painting-works',
    category: 'painting',
    title: {
      hi: 'इंटीरियर पेंटिंग: सेज ग्रीन इमल्शन फ़िनिश',
      en: 'Interior Painting: Sage Green Emulsion Finish',
    },
    serviceLabel: {
      hi: 'पेंटिंग वर्क्स (रंग-रोगन)',
      en: 'Painting Works',
    },
    city: { hi: 'संदर्भ कार्य झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'वर्ग फुट व पेंट ग्रेड के अनुसार',
      en: 'Based on sq ft & paint grade',
    },
    timeline: { hi: 'कमरे व कोट के अनुसार', en: 'Depends on rooms & coats' },
    stage: 'in_progress',
    description: {
      hi: 'फ़र्श व फर्नीचर को सुरक्षित ढंककर रोलर से साफ-सुथरा इमल्शन पेंट करने का वास्तविक कार्य दृश्य।',
      en: 'Clean interior roller application using calm sage green emulsion with protected flooring and smooth putty preparation.',
    },
    materialsNote: {
      hi: '2 कोट पुट्टी, प्राइमर व लो-VOC इंटीरियर इमल्शन।',
      en: 'Two coats of wall putty, primer, and low-VOC interior emulsion.',
    },
    photos: [
      {
        id: 'img-ref-painting-works',
        url: '/services/painting.jpg',
        caption: {
          hi: 'रोलर से दीवार पेंटिंग संदर्भ',
          en: 'Sage green interior wall painting reference',
        },
        alt: {
          hi: 'पेंटर दीवार पर हरा पेंट रोलर से लगाते हुए',
          en: 'Painter rolling sage green emulsion paint on wall',
        },
        stageLabel: 'progress',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-turnkey-site',
    category: 'construction',
    title: {
      hi: 'टर्नकी निर्माण व इंजीनियरिंग साइट सुपरविज़न',
      en: 'Turnkey Site Contracting & Blueprint Supervision',
    },
    serviceLabel: {
      hi: 'टर्नकी कॉन्ट्रैक्टिंग व सिविल वर्क',
      en: 'Turnkey Contracting',
    },
    city: { hi: 'संदर्भ कार्य झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'BOQ व ड्रॉइंग के अनुसार',
      en: 'Based on BOQ & drawings',
    },
    timeline: { hi: 'मंज़िल व दायरे के अनुसार', en: 'Depends on floors & scope' },
    stage: 'in_progress',
    description: {
      hi: 'सुरक्षा हेलमेट और वर्किंग ड्रॉइंग के साथ आवासीय साइट पर संरचनात्मक कार्य और गुणवत्ता जांच।',
      en: 'Organized residential construction site supervision with blueprints, safety gear, and milestone quality checks.',
    },
    materialsNote: {
      hi: 'RCC फ्रेम, TMT स्टील, ईंट-चिनाई व साइट QA लॉग।',
      en: 'RCC frame, TMT steel, masonry, and documented QA checks.',
    },
    photos: [
      {
        id: 'img-ref-turnkey-site',
        url: '/services/turnkey-contracting.jpg',
        caption: {
          hi: 'निर्माण साइट निरीक्षण संदर्भ',
          en: 'Turnkey construction supervision reference',
        },
        alt: {
          hi: 'इंजीनियर व आर्किटेक्ट निर्माण साइट पर नक्शा देखते हुए',
          en: 'Architect and engineer reviewing blueprints at site',
        },
        stageLabel: 'progress',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-texture-wall',
    category: 'polish',
    title: {
      hi: 'वॉल फिनिशिंग: लाइमवॉश व टेक्सचर प्लास्टर',
      en: 'Decorative Limewash & Texture Plaster Finish',
    },
    serviceLabel: {
      hi: 'वॉल फिनिशिंग व टेक्सचर',
      en: 'Wall Finishing',
    },
    city: { hi: 'संदर्भ कार्य झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'टेक्सचर डिज़ाइन व वर्ग फुट अनुसार',
      en: 'Based on texture & sq ft',
    },
    timeline: { hi: 'सूखने के समय सहित', en: 'Includes curing time' },
    stage: 'in_progress',
    description: {
      hi: 'स्टील ट्रॉवेल से दीवार पर हाथ से बनाए गए नरम लाइमवॉश और मिनरल टेक्सचर का करीबी दृश्य।',
      en: 'Hand-troweled decorative mineral plaster and limewash accent finish adding subtle depth to interior walls.',
    },
    materialsNote: {
      hi: 'मिनरल लाइम प्लास्टर, प्राइमर व प्रोटेक्टिव वैक्स/सीलर।',
      en: 'Mineral lime plaster, primer coat, and matte protective sealer.',
    },
    photos: [
      {
        id: 'img-ref-texture-wall',
        url: '/services/wall-finishing.jpg',
        caption: {
          hi: 'लाइमवॉश टेक्सचर वॉल संदर्भ',
          en: 'Troweled limewash texture reference',
        },
        alt: {
          hi: 'स्टील ट्रॉवेल से दीवार पर टेक्सचर प्लास्टर लगाना',
          en: 'Applying decorative limewash plaster with stainless steel trowel',
        },
        stageLabel: 'progress',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-modular-kitchen',
    category: 'furniture',
    title: {
      hi: 'ग्रीन व वुडन मॉड्यूलर किचन सेटअप',
      en: 'Forest Green & Wood Modular Kitchen',
    },
    serviceLabel: {
      hi: 'मॉड्यूलर किचन (आधुनिक रसोई)',
      en: 'Modular Kitchens',
    },
    city: { hi: 'संदर्भ डिज़ाइन झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'किचन आकार व हार्डवेयर के अनुसार',
      en: 'Based on layout & hardware',
    },
    timeline: { hi: 'डिज़ाइन पुष्टि के बाद तय', en: 'Confirmed after approval' },
    stage: 'completed',
    description: {
      hi: 'क्वार्ट्ज काउंटरटॉप, अंडर-कैबिनेट वार्म LED, चिमनी और पर्याप्त स्टोरेज के साथ भारतीय परिवारों के लिए अनुकूल L-शेप मॉड्यूलर किचन।',
      en: 'Practical L-shape Indian modular kitchen pairing green upper cabinets, warm wood-grain base units, quartz counter, and under-cabinet LEDs.',
    },
    materialsNote: {
      hi: 'BWP प्लाईवुड/HDHMR, क्वार्ट्ज टॉप व सॉफ्ट-क्लोज़ फिटिंग।',
      en: 'BWP plywood/HDHMR carcass, quartz countertop, and soft-close channels.',
    },
    photos: [
      {
        id: 'img-ref-modular-kitchen',
        url: '/services/modular-kitchen.jpg',
        caption: {
          hi: 'आधुनिक मॉड्यूलर किचन संदर्भ',
          en: 'Modern Indian modular kitchen reference',
        },
        alt: {
          hi: 'हरा और लकड़ी फिनिश वाला आधुनिक मॉड्यूलर किचन',
          en: 'Modern Indian modular kitchen in green and warm wood',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-flooring-tiles',
    category: 'renovation',
    title: {
      hi: 'लार्ज-फॉर्मेट विट्रिफाइड फ़्लोरिंग व टाइल फिटिंग',
      en: 'Large-Format Vitrified Tile Flooring Installation',
    },
    serviceLabel: {
      hi: 'फ़्लोरिंग व टाइलिंग',
      en: 'Flooring & Tiling',
    },
    city: { hi: 'संदर्भ कार्य झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'टाइल पसंद व वर्ग फुट अनुसार',
      en: 'Based on tile grade & sq ft',
    },
    timeline: { hi: 'एरिया के अनुसार तय', en: 'Depends on floor area' },
    stage: 'in_progress',
    description: {
      hi: 'लेवलिंग स्पेसर और नॉच्ड ट्रॉवेल के साथ बेज मार्बल-लुक विट्रिफाइड टाइल बिछाने का सटीक कार्य दृश्य।',
      en: 'Precision tile installation using notched adhesive trowel, leveling clips, and large-format beige vitrified tiles.',
    },
    materialsNote: {
      hi: 'विट्रिफाइड टाइल, टाइल एडहेसिव, स्पेसर व एपॉक्सी ग्राउट।',
      en: 'Vitrified tiles, polymer adhesive, spacers, and epoxy grout.',
    },
    photos: [
      {
        id: 'img-ref-flooring-tiles',
        url: '/services/flooring-tiles.jpg',
        caption: {
          hi: 'टाइल बिछाने का संदर्भ दृश्य',
          en: 'Vitrified tile laying reference',
        },
        alt: {
          hi: 'कारीगर फ़र्श पर बड़ी मार्बल लुक टाइल लगाते हुए',
          en: 'Tile mason installing large-format beige floor tiles',
        },
        stageLabel: 'progress',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-plumbing-bath',
    category: 'engineering',
    title: {
      hi: 'आधुनिक बाथरूम प्लंबिंग व कंसील्ड शॉवर फिटिंग',
      en: 'Modern Bathroom Plumbing & Concealed Shower Setup',
    },
    serviceLabel: {
      hi: 'प्लंबिंग व सैनिटरी कार्य',
      en: 'Plumbing & Sanitary',
    },
    city: { hi: 'संदर्भ डिज़ाइन झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'फिटिंग ब्रांड व पाइपलाइन अनुसार',
      en: 'Based on fixtures & piping',
    },
    timeline: { hi: 'साइट समीक्षा के बाद तय', en: 'Confirmed after review' },
    stage: 'completed',
    description: {
      hi: 'वॉल-हंग कंसील्ड रेन शॉवर, क्रोम मिक्सर, वॉशबेसिन और स्टोन वॉल टाइल्स के साथ साफ-सुथरा आधुनिक बाथरूम सेटअप।',
      en: 'Clean modern bathroom plumbing execution with concealed wall-hung mixer, rain shower head, basin vanity, and tidy drainage.',
    },
    materialsNote: {
      hi: 'CPVC/SWR पाइप, कंसील्ड डाइवर्टर व क्रोम सैनिटरीवेयर।',
      en: 'CPVC/SWR piping, concealed diverter, and chrome sanitaryware.',
    },
    photos: [
      {
        id: 'img-ref-plumbing-bath',
        url: '/services/plumbing.jpg',
        caption: {
          hi: 'बाथरूम प्लंबिंग व शॉवर फिटिंग संदर्भ',
          en: 'Modern bathroom plumbing reference',
        },
        alt: {
          hi: 'आधुनिक बाथरूम में शॉवर और वॉशबेसिन की फिटिंग',
          en: 'Modern bathroom with concealed chrome shower and basin',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-electrical',
    category: 'lighting',
    title: {
      hi: 'मॉड्यूलर स्विच बोर्ड, कंसील्ड वायरिंग व सीलिंग लाइट्स',
      en: 'Modular Switchgear, Concealed Wiring & LED Setup',
    },
    serviceLabel: {
      hi: 'इलेक्ट्रिकल व लाइटिंग कार्य',
      en: 'Electrical & Lighting',
    },
    city: { hi: 'संदर्भ कार्य झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'पॉइंट्स व वायर ग्रेड अनुसार',
      en: 'Based on points & wire grade',
    },
    timeline: { hi: 'कमरे व लोड अनुसार', en: 'Depends on rooms & load' },
    stage: 'in_progress',
    description: {
      hi: 'सुरक्षा ग्लव्स और साफ-सुथरी लेबल्ड वायरिंग के साथ मॉड्यूलर स्विच व सीलिंग LED स्पॉटलाइट इंस्टॉलेशन।',
      en: 'Safe concealed electrical box wiring, modular switch plate fitting, and recessed ceiling LED spotlights in a living room.',
    },
    materialsNote: {
      hi: 'FRLS कॉपर वायर, MCB/RCCB पैनल व मॉड्यूलर स्विच।',
      en: 'FRLS copper cables, MCB/RCCB protection, and modular plates.',
    },
    photos: [
      {
        id: 'img-ref-electrical',
        url: '/services/electrical.jpg',
        caption: {
          hi: 'इलेक्ट्रिकल वायरिंग व स्विच फिटिंग संदर्भ',
          en: 'Electrician fitting modular switches reference',
        },
        alt: {
          hi: 'इलेक्ट्रीशियन दीवार पर मॉड्यूलर स्विच बोर्ड लगाते हुए',
          en: 'Electrician installing modular switches and wiring',
        },
        stageLabel: 'progress',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-waterproofing',
    category: 'engineering',
    title: {
      hi: 'छत (टेरेस) सीलन रोकथाम व वाटरप्रूफ कोटिंग',
      en: 'Terrace Roof Waterproofing & Elastomeric Coating',
    },
    serviceLabel: {
      hi: 'वाटरप्रूफिंग (सीलन इलाज)',
      en: 'Waterproofing',
    },
    city: { hi: 'संदर्भ कार्य झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'छत क्षेत्रफल व सिस्टम अनुसार',
      en: 'Based on area & coating system',
    },
    timeline: { hi: 'सफाई व सूखने सहित', en: 'Includes cleaning & curing' },
    stage: 'in_progress',
    description: {
      hi: 'बारिश में छत टपकने और दीवारों की सीलन रोकने के लिए दरार भराई और सफेद इलास्टोमेरिक वाटरप्रूफ परत लगाने का दृश्य।',
      en: 'Seamless white elastomeric roof coating rolled over prepared concrete terrace to block seepage and reduce rooftop heat.',
    },
    materialsNote: {
      hi: 'क्रैक फिलर, वाटरप्रूफ प्राइमर व 2-कोट इलास्टोमेरिक मेंब्रेन।',
      en: 'Crack filler, primer, and two-coat elastomeric waterproof membrane.',
    },
    photos: [
      {
        id: 'img-ref-waterproofing',
        url: '/services/waterproofing.jpg',
        caption: {
          hi: 'छत वाटरप्रूफिंग कोटिंग संदर्भ',
          en: 'Terrace waterproofing coating reference',
        },
        alt: {
          hi: 'छत पर सफेद वाटरप्रूफ कोटिंग रोलर से लगाई जा रही है',
          en: 'Worker applying white waterproof membrane on terrace roof',
        },
        stageLabel: 'progress',
      },
    ],
    isTemplateEntry: false,
  },
  {
    id: 'port-ref-landscaping',
    category: 'architecture',
    title: {
      hi: 'विला आंगन लैंडस्केपिंग, लॉन व परगोला सिटिंग',
      en: 'Villa Courtyard Landscaping, Stone Path & Pergola',
    },
    serviceLabel: {
      hi: 'लैंडस्केपिंग व आउटडोर गार्डन',
      en: 'Landscaping',
    },
    city: { hi: 'संदर्भ डिज़ाइन झलक', en: 'Curated Reference' },
    state: { hi: 'भारत', en: 'India' },
    budgetRange: {
      hi: 'गार्डन क्षेत्रफल व पौधों अनुसार',
      en: 'Based on area & planting scope',
    },
    timeline: { hi: 'समीक्षा के बाद तय', en: 'Confirmed after review' },
    stage: 'completed',
    description: {
      hi: 'स्टोन स्टेपिंग पाथवे, हरी घास, लकड़ी के परगोला बेंच और शाम की बोलार्ड लाइटिंग के साथ शांत आउटडोर गार्डन।',
      en: 'Serene courtyard garden pairing stone stepping pavers, lawn, tropical planters, timber pergola bench, and evening bollards.',
    },
    materialsNote: {
      hi: 'प्राकृतिक स्टोन पेवर्स, सीज़न्ड टिम्बर परगोला व आउटडोर LED।',
      en: 'Natural stone pavers, seasoned wood pergola, and weatherproof bollards.',
    },
    photos: [
      {
        id: 'img-ref-landscaping',
        url: '/services/landscaping.jpg',
        caption: {
          hi: 'गार्डन व आउटडोर परगोला संदर्भ',
          en: 'Courtyard landscaping and pergola reference',
        },
        alt: {
          hi: 'हरियाली और लकड़ी के परगोला वाला आधुनिक घर का बगीचा',
          en: 'Modern villa courtyard garden with stone path and pergola',
        },
        stageLabel: 'after',
      },
    ],
    isTemplateEntry: false,
  },
];

export const PROFESSIONAL_LISTINGS: ProfessionalListing[] = [
  {
    id: 'pro-owner-lead',
    name: {
      hi: 'M N CONSTRUCTION AND PAINT WORKS मुख्य परामर्श एवं कॉन्ट्रैक्टिंग डेस्क',
      en: 'M N CONSTRUCTION AND PAINT WORKS Lead Contracting & Advisory Desk',
    },
    role: 'contractor',
    city: { hi: 'अखिल भारतीय / प्रमुख शहर', en: 'Pan-India / Major Cities' },
    state: { hi: 'भारत', en: 'India' },
    serviceAreas: [
      { hi: 'दिल्ली एनसीआर', en: 'Delhi NCR' },
      { hi: 'मुंबई व पुणे', en: 'Mumbai & Pune' },
      { hi: 'जयपुर', en: 'Jaipur' },
      { hi: 'बेंगलुरु', en: 'Bengaluru' },
    ],
    yearsExperience: 10,
    bio: {
      hi: 'निर्माण, रेनोवेशन, पेंटिंग, पॉलिशिंग, वुडवर्क, फर्नीचर और संपूर्ण इंटीरियर प्रोजेक्ट्स के लिए प्रारंभिक चर्चा, साइट विज़िट समन्वय और कोटेशन मार्गदर्शन।',
      en: 'Primary point of contact for construction, renovation, painting, polishing, woodwork, furniture, and turnkey interior discussions across flexible budgets.',
    },
    specialties: [
      { hi: 'कंस्ट्रक्शन व कॉन्ट्रैक्टिंग', en: 'Construction & Contracting' },
      { hi: 'पेंटिंग, पॉलिश व वुडवर्क', en: 'Painting, Polish & Woodwork' },
      { hi: 'संपूर्ण इंटीरियर', en: 'Full Interiors' },
    ],
    servicesOffered: ['construction', 'contracting', 'renovation', 'painting', 'polishing', 'woodwork', 'interiors'],
    languages: ['Hindi', 'English'],
    availability: 'Available Now',
    verificationStatus: 'not_yet_verified',
    isFeatured: true,
    showContactLinks: true,
    publicWhatsapp: '919821742695',
    publicEmail: 'mnabi98217@gmail.com',
    isTemplateListing: false,
  },
  {
    id: 'pro-tpl-arch',
    name: {
      hi: 'आर्किटेक्चर डिज़ाइन प्रैक्टिस (नमूना सूची)',
      en: 'Architectural Design Practice (Template Listing)',
    },
    role: 'architect',
    city: { hi: 'बेंगलुरु', en: 'Bengaluru' },
    state: { hi: 'कर्नाटक', en: 'Karnataka' },
    serviceAreas: [
      { hi: 'बेंगलुरु', en: 'Bengaluru' },
      { hi: 'मैसूर', en: 'Mysuru' },
    ],
    yearsExperience: 9,
    bio: {
      hi: 'आवासीय और व्यावसायिक इमारतों के लिए वास्तु प्लानिंग, 3D एलिवेशन और कार्यशील ड्रॉइंग हेतु नमूना प्रोफ़ाइल स्लॉट।',
      en: 'Template profile slot representing architectural planning, passive climate design, and GFC drawing practices.',
    },
    specialties: [
      { hi: 'आवासीय आर्किटेक्चर', en: 'Residential Architecture' },
      { hi: '3D एलिवेशन व लेआउट', en: '3D Elevation & Planning' },
    ],
    servicesOffered: ['architecture', 'interiors'],
    languages: ['English', 'Hindi', 'Kannada'],
    availability: '',
    verificationStatus: 'not_yet_verified',
    isFeatured: false,
    showContactLinks: false,
    isTemplateListing: true,
  },
  {
    id: 'pro-tpl-eng',
    name: {
      hi: 'सिविल एवं स्ट्रक्चरल इंजीनियरिंग (नमूना सूची)',
      en: 'Civil & Structural Engineering Studio (Template Listing)',
    },
    role: 'engineer',
    city: { hi: 'पुणे', en: 'Pune' },
    state: { hi: 'महाराष्ट्र', en: 'Maharashtra' },
    serviceAreas: [
      { hi: 'पुणे', en: 'Pune' },
      { hi: 'मुंबई', en: 'Mumbai' },
    ],
    yearsExperience: 12,
    bio: {
      hi: 'RCC फ्रेम डिज़ाइन, स्ट्रक्चरल ऑडिट, और साइट सुपरविज़न विशेषज्ञता के लिए निर्देशिका नमूना।',
      en: 'Directory template slot for RCC structural analysis, structural stability audits, and site supervision.',
    },
    specialties: [
      { hi: 'RCC स्ट्रक्चरल डिज़ाइन', en: 'RCC Structural Design' },
      { hi: 'साइट गुणवत्ता जांच', en: 'Site Quality Inspection' },
    ],
    servicesOffered: ['engineering', 'building'],
    languages: ['Marathi', 'Hindi', 'English'],
    availability: '',
    verificationStatus: 'not_yet_verified',
    isFeatured: false,
    showContactLinks: false,
    isTemplateListing: true,
  },
  {
    id: 'pro-tpl-builder',
    name: {
      hi: 'टर्नकी बिल्डर समूह (नमूना सूची)',
      en: 'Turnkey Building Partner (Template Listing)',
    },
    role: 'builder',
    city: { hi: 'दिल्ली / एनसीआर', en: 'Delhi / NCR' },
    state: { hi: 'दिल्ली / एनसीआर', en: 'Delhi / NCR' },
    serviceAreas: [
      { hi: 'दिल्ली', en: 'Delhi' },
      { hi: 'गुरुग्राम', en: 'Gurugram' },
      { hi: 'नोएडा', en: 'Noida' },
    ],
    yearsExperience: 14,
    bio: {
      hi: 'नए स्वतंत्र बंगले और प्लॉट निर्माण के लिए टर्नकी बिल्डर प्रोफ़ाइल का संरचनात्मक नमूना।',
      en: 'Structured template slot for turnkey independent home and multi-floor plot construction builders.',
    },
    specialties: [
      { hi: 'टर्नकी प्लॉट निर्माण', en: 'Turnkey Plot Construction' },
      { hi: 'सिविल व MEP कार्य', en: 'Civil & MEP Execution' },
    ],
    servicesOffered: ['construction', 'building', 'contracting'],
    languages: ['Hindi', 'English', 'Punjabi'],
    availability: '',
    verificationStatus: 'not_yet_verified',
    isFeatured: false,
    showContactLinks: false,
    isTemplateListing: true,
  },
  {
    id: 'pro-tpl-interior',
    name: {
      hi: 'इंटीरियर डिज़ाइन स्टूडियो (नमूना सूची)',
      en: 'Interior Design Studio (Template Listing)',
    },
    role: 'interior_designer',
    city: { hi: 'मुंबई', en: 'Mumbai' },
    state: { hi: 'महाराष्ट्र', en: 'Maharashtra' },
    serviceAreas: [
      { hi: 'मुंबई', en: 'Mumbai' },
      { hi: 'ठाणे', en: 'Thane' },
    ],
    yearsExperience: 8,
    bio: {
      hi: 'पूरे घर व व्यावसायिक स्थान के स्पेस प्लानिंग, मटेरियल सेलेक्शन और कलर स्कीम हेतु नमूना स्लॉट।',
      en: 'Template slot for full-home and commercial interior layout, finishes, and material specification.',
    },
    specialties: [
      { hi: 'स्पेस प्लानिंग', en: 'Space Planning' },
      { hi: 'मटेरियल व थीम समन्वय', en: 'Material & Finish Coordination' },
    ],
    servicesOffered: ['interiors', 'lighting', 'furniture'],
    languages: ['Hindi', 'English', 'Marathi', 'Gujarati'],
    availability: '',
    verificationStatus: 'not_yet_verified',
    isFeatured: false,
    showContactLinks: false,
    isTemplateListing: true,
  },
  {
    id: 'pro-tpl-wood',
    name: {
      hi: 'कस्टम फर्नीचर व वुडवर्क टीम (नमूना सूची)',
      en: 'Custom Furniture & Woodwork Craft (Template Listing)',
    },
    role: 'furniture_carpenter',
    city: { hi: 'जयपुर', en: 'Jaipur' },
    state: { hi: 'राजस्थान', en: 'Rajasthan' },
    serviceAreas: [
      { hi: 'जयपुर', en: 'Jaipur' },
      { hi: 'उदयपुर', en: 'Udaipur' },
    ],
    yearsExperience: 11,
    bio: {
      hi: 'सागौन वुडवर्क, वार्डरोब, मॉड्यूलर किचन, दरवाज़े और कस्टम फर्नीचर निर्माण के लिए नमूना प्रोफ़ाइल।',
      en: 'Template listing for teak carpentry, custom furniture fabrication, modular kitchens, and wardrobes.',
    },
    specialties: [
      { hi: 'कस्टम फर्नीचर', en: 'Custom Furniture' },
      { hi: 'वुडवर्क कारपेंटरी', en: 'Architectural Woodwork' },
    ],
    servicesOffered: ['furniture', 'woodwork'],
    languages: ['Hindi', 'Rajasthani'],
    availability: '',
    verificationStatus: 'not_yet_verified',
    isFeatured: false,
    showContactLinks: false,
    isTemplateListing: true,
  },
  {
    id: 'pro-tpl-painter',
    name: {
      hi: 'प्रीमियम पेंटिंग व पॉलिश टीम (नमूना सूची)',
      en: 'Fine Painting & Polish Specialists (Template Listing)',
    },
    role: 'painter_polish',
    city: { hi: 'हैदराबाद', en: 'Hyderabad' },
    state: { hi: 'तेलंगाना', en: 'Telangana' },
    serviceAreas: [
      { hi: 'हैदराबाद', en: 'Hyderabad' },
      { hi: 'सिकंदराबाद', en: 'Secunderabad' },
    ],
    yearsExperience: 10,
    bio: {
      hi: 'इंटीरियर इमल्शन, टेक्सचर वॉल, लाइम प्लास्टर, PU पॉलिश और वेदरप्रूफ एक्सटीरियर पेंटिंग हेतु नमूना स्लॉट।',
      en: 'Template slot for smooth putty finishing, textured walls, lime plaster, PU polishing, and exterior paint systems.',
    },
    specialties: [
      { hi: 'लाइम व टेक्सचर पेंट', en: 'Lime & Texture Paint' },
      { hi: 'PU व मार्बल पॉलिश', en: 'PU & Marble Polish' },
    ],
    servicesOffered: ['painting', 'polishing'],
    languages: ['Hindi', 'Telugu', 'English'],
    availability: '',
    verificationStatus: 'not_yet_verified',
    isFeatured: false,
    showContactLinks: false,
    isTemplateListing: true,
  },
  {
    id: 'pro-tpl-lighting',
    name: {
      hi: 'आर्किटेक्चरल लाइटिंग विशेषज्ञ (नमूना सूची)',
      en: 'Architectural Lighting Specialist (Template Listing)',
    },
    role: 'lighting',
    city: { hi: 'चंडीगढ़', en: 'Chandigarh' },
    state: { hi: 'पंजाब / चंडीगढ़', en: 'Punjab / Chandigarh' },
    serviceAreas: [
      { hi: 'चंडीगढ़', en: 'Chandigarh' },
      { hi: 'मोहाली', en: 'Mohali' },
    ],
    yearsExperience: 7,
    bio: {
      hi: 'कोव लाइटिंग, मैग्नेटिक ट्रैक सिस्टम, झूमर स्थापना और फसाड लाइटिंग डिज़ाइन हेतु नमूना स्लॉट।',
      en: 'Template profile for recessed cove layouts, track lighting, interior zoning, and outdoor facade illumination.',
    },
    specialties: [
      { hi: 'कोव व ट्रैक लाइटिंग', en: 'Cove & Track Lighting' },
      { hi: 'फसाड व लैंडस्केप लाइटिंग', en: 'Facade Illumination' },
    ],
    servicesOffered: ['lighting'],
    languages: ['Hindi', 'Punjabi', 'English'],
    availability: '',
    verificationStatus: 'not_yet_verified',
    isFeatured: false,
    showContactLinks: false,
    isTemplateListing: true,
  },
];
