import type { Language } from '../types';

export interface Translations {
  langLabel: string;
  switchToLabel: string;
  nav: {
    home: string;
    services: string;
    portfolio: string;
    professionals: string;
    colorMixer: string;
    help: string;
    contact: string;
    bookAppointment: string;
    menuOpen: string;
    menuClose: string;
  };
  welcome: {
    badge: string;
    title: string;
    subtitle: string;
    note: string;
    continueBtn: string;
    skipBtn: string;
  };
  pwa: {
    installBtn: string;
    guideBtn: string;
    guideIosBtn: string;
    modalTitle: string;
    modalDesc: string;
    androidTitle: string;
    androidSteps: string[];
    iosTitle: string;
    iosSteps: string[];
    desktopTitle: string;
    desktopDesc: string;
    availabilityNote: string;
    doneBtn: string;
    offlineBanner: string;
  };
  home: {
    kicker: string;
    heroTitle: string;
    heroDesc: string;
    budgetNoteStrong: string;
    budgetNoteText: string;
    primaryCta: string;
    secondaryCta: string;
    colorMixerCta: string;
    highlights: Array<{ label: string; value: string }>;
    servicesTitle: string;
    servicesDesc: string;
    viewAllServices: string;
    customConsultLabel: string;
    howItWorksTitle: string;
    howItWorksDesc: string;
    steps: Array<{ num: string; title: string; body: string }>;
    portfolioPreviewTitle: string;
    portfolioPreviewDesc: string;
    viewPortfolioBtn: string;
    proPreviewTitle: string;
    proPreviewDesc: string;
    viewProsBtn: string;
    joinProBtn: string;
  };
  servicesPage: {
    title: string;
    subtitle: string;
    rangeTitle: string;
    rangeBody: string;
    customBoxTitle: string;
    customBoxBody: string;
    customBoxBtn: string;
    enquireServiceBtn: string;
  };
  portfolioPage: {
    title: string;
    subtitle: string;
    ownerGuideToggle: string;
    ownerGuideTitle: string;
    ownerGuideBody: string;
    filterAll: string;
    placeholderLabel: string;
    placeholderSub: string;
    stageLabels: {
      planning: string;
      in_progress: string;
      completed: string;
    };
    fields: {
      location: string;
      area: string;
      budget: string;
      timeline: string;
      materials: string;
      stage: string;
    };
    templateTag: string;
    enquireBtn: string;
    localPreviewTitle: string;
    localPreviewNote: string;
  };
  professionalsPage: {
    title: string;
    subtitle: string;
    tabDirectory: string;
    tabJoin: string;
    filterAllRoles: string;
    sampleNoticeTitle: string;
    sampleNoticeBody: string;
    selectedBarText: string;
    requestSelectedBtn: string;
    clearSelectedBtn: string;
    selectProBtn: string;
    selectedProBtn: string;
    experienceSuffix: string;
    areasLabel: string;
    contactDirectLabel: string;
    contactNotPublished: string;
    whatsappDirect: string;
    emailDirect: string;
    noResults: string;
    joinTitle: string;
    joinSubtitle: string;
    joinFields: {
      fullName: string;
      businessName: string;
      role: string;
      city: string;
      serviceAreas: string;
      experience: string;
      email: string;
      phone: string;
      summary: string;
      publishContactConsent: string;
      submitConsent: string;
    };
    joinSubmitBtn: string;
    joinErrors: {
      fullName: string;
      city: string;
      email: string;
      summary: string;
      consent: string;
    };
    joinReadyTitle: string;
    joinReadyDesc: string;
    joinStatus: string;
  };
  appointmentPage: {
    title: string;
    subtitle: string;
    scopeNoticeTitle: string;
    scopeNoticeBody: string;
    selectedProsTitle: string;
    removeProAria: string;
    fields: {
      name: string;
      namePlaceholder: string;
      preferredContact: string;
      contactOptions: {
        whatsapp: string;
        email: string;
        phone: string;
      };
      email: string;
      emailPlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      city: string;
      cityPlaceholder: string;
      state: string;
      services: string;
      customServiceLabel: string;
      customServicePlaceholder: string;
      budget: string;
      preferredDate: string;
      preferredTime: string;
      areaSqFt: string;
      areaPlaceholder: string;
      locationText: string;
      locationPlaceholder: string;
      openInMaps: string;
      description: string;
      descriptionPlaceholder: string;
      localPhotosTitle: string;
      localPhotosNotice: string;
      localPhotosAddBtn: string;
      removePhotoBtn: string;
      consentText: string;
    };
    submitBtn: string;
    errors: {
      name: string;
      email: string;
      phoneRequired: string;
      city: string;
      services: string;
      customService: string;
      date: string;
      area: string;
      description: string;
      consent: string;
      fileType: string;
    };
    confirmation: {
      statusLabel: string;
      statusValue: string;
      refLabel: string;
      headline: string;
      exactMessage: string;
      manualReminder: string;
      whatsappBtn: string;
      emailBtn: string;
      copyBtn: string;
      copiedBtn: string;
      newRequestBtn: string;
      attachPhotosNote: string;
      summaryLabels: {
        name: string;
        contact: string;
        location: string;
        services: string;
        budget: string;
        appointment: string;
        area: string;
        professionals: string;
        description: string;
      };
    };
  };
  colorMixer: {
    title: string;
    subtitle: string;
    previewTitle: string;
    contrastLabel: string;
    contrastGood: string;
    contrastLarge: string;
    contrastSubtle: string;
    wallSwatchTitle: string;
    accentSwatchTitle: string;
    disclaimerStrong: string;
    disclaimerBody: string;
    controlsTitle: string;
    resetBtn: string;
    wallLabel: string;
    accentLabel: string;
    floorLabel: string;
    floors: {
      kota: string;
      terrazzo: string;
      teak: string;
    };
    presetsTitle: string;
    saveTitle: string;
    saveDesc: string;
    savePlaceholder: string;
    saveBtn: string;
    savedNote: string;
    presets: Array<{ name: string; subtitle: string }>;
  };
  helpPage: {
    title: string;
    subtitle: string;
    quickInstallTitle: string;
    quickInstallDesc: string;
    deviceStepsTitle: string;
    faqsTitle: string;
    faqs: Array<{ q: string; a: string }>;
    supportBoxTitle: string;
    supportBoxDesc: string;
  };
  contactPage: {
    title: string;
    subtitle: string;
    directCardsTitle: string;
    whatsappTitle: string;
    whatsappDesc: string;
    whatsappBtn: string;
    emailTitle: string;
    emailDesc: string;
    emailBtn: string;
    instagramTitle: string;
    instagramDesc: string;
    instagramBtn: string;
    composerTitle: string;
    composerDesc: string;
    fields: {
      name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
      consent: string;
    };
    prepareBtn: string;
    readyNotice: string;
    errors: {
      name: string;
      email: string;
      subject: string;
      message: string;
      consent: string;
    };
  };
  legal: {
    privacyTitle: string;
    privacyUpdated: string;
    privacySections: Array<{ title: string; body: string }>;
    termsTitle: string;
    termsUpdated: string;
    termsSections: Array<{ title: string; body: string }>;
    notFoundTitle: string;
    notFoundDesc: string;
    backHomeBtn: string;
  };
  footer: {
    tagline: string;
    linksTitle: string;
    connectTitle: string;
    manualNote: string;
    whatsappLabel: string;
    emailLabel: string;
    instagramLabel: string;
    replayWelcome: string;
    copyright: string;
  };
  common: {
    sqFtUnit: string;
    copy: string;
    copied: string;
    emailAddressLabel: string;
    whatsappNumberDisplay: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  hi: {
    langLabel: 'भाषा',
    switchToLabel: 'English',
    nav: {
      home: 'होम',
      services: 'सेवाएँ',
      portfolio: 'पोर्टफोलियो',
      professionals: 'प्रोफेशनल्स',
      colorMixer: 'रंग मिक्सर',
      help: 'सहायता',
      contact: 'संपर्क',
      bookAppointment: 'अपॉइंटमेंट अनुरोध',
      menuOpen: 'मेनू खोलें',
      menuClose: 'मेनू बंद करें',
    },
    welcome: {
      badge: 'M N CONSTRUCTION AND PAINT WORKS इंडिया',
      title: 'आपके निर्माण और इंटीरियर प्रोजेक्ट की स्पष्ट शुरुआत',
      subtitle:
        'आर्किटेक्ट, इंजीनियर, कॉन्ट्रैक्टर, बिल्डर, पेंटर, वुडवर्क, इंटीरियर और लाइटिंग विशेषज्ञों के साथ जुड़ें — छोटे सुधार से लेकर बड़े निर्माण प्रोजेक्ट तक।',
      note: 'मुफ़्त और लिंक-आधारित सेवा: कोई पेड API या छुपा शुल्क नहीं। आप WhatsApp या ईमेल से सीधे संदेश भेज सकते हैं।',
      continueBtn: 'वेबसाइट देखें',
      skipBtn: 'छोड़ें (Skip)',
    },
    pwa: {
      installBtn: 'ऐप इंस्टॉल करें',
      guideBtn: 'इंस्टॉल गाइड',
      guideIosBtn: 'होम स्क्रीन पर जोड़ें',
      modalTitle: 'M N CONSTRUCTION AND PAINT WORKS को अपने फ़ोन या कंप्यूटर पर जोड़ें',
      modalDesc: 'मोबाइल, टैबलेट या लैपटॉप पर तेज़ एक्सेस के लिए इसे वेब ऐप (PWA) की तरह इंस्टॉल करें।',
      androidTitle: 'Android (Chrome या Edge ब्राउज़र)',
      androidSteps: [
        'ऊपर दाईं ओर ब्राउज़र मेनू (तीन बिंदु ⋮) पर टैप करें।',
        '"Install app" या "Add to Home screen" विकल्प चुनें।',
        'पुष्टि करें — M N CONSTRUCTION AND PAINT WORKS आपके होम स्क्रीन पर जुड़ जाएगा।',
      ],
      iosTitle: 'iPhone और iPad (Safari ब्राउज़र)',
      iosSteps: [
        'Safari टूलबार में नीचे या ऊपर "Share" आइकन (↑ वाला बॉक्स) दबाएँ।',
        'नीचे स्क्रॉल करके "Add to Home Screen" चुनें।',
        'ऊपर दाईं ओर "Add" पर टैप करें।',
      ],
      desktopTitle: 'लैपटॉप और डेस्कटॉप (Chrome / Edge)',
      desktopDesc:
        'एड्रेस बार के दाईं ओर दिखने वाले "Install" आइकन पर क्लिक करें, या ब्राउज़र बुकमार्क में सेव करें।',
      availabilityNote:
        'नोट: इंस्टॉल बटन ब्राउज़र और डिवाइस की क्षमता पर निर्भर करता है। यह ऐप Play Store या App Store के बजाय सीधे ब्राउज़र से इंस्टॉल होता है।',
      doneBtn: 'समझ गया',
      offlineBanner: 'ऑफ़लाइन मोड — सेव पेज उपलब्ध हैं; WhatsApp/ईमेल खोलने के लिए इंटरनेट आवश्यक है।',
    },
    home: {
      kicker: 'छोटे काम से टर्नकी प्रोजेक्ट तक · निःशुल्क लिंक-आधारित संपर्क',
      heroTitle: 'निर्माण और इंटीरियर के हर काम के लिए भरोसेमंद विशेषज्ञों से अपॉइंटमेंट अनुरोध करें',
      heroDesc:
        'आर्किटेक्चर, इंजीनियरिंग, सिविल कंस्ट्रक्शन, रेनोवेशन, प्रीमियम पेंटिंग, पॉलिशिंग, कस्टम फर्नीचर, वुडवर्क, संपूर्ण इंटीरियर और लाइटिंग डिज़ाइन के लिए एक स्पष्ट और सरल मंच।',
      budgetNoteStrong: 'लचीला बजट और पारदर्शी कार्य-दायरा:',
      budgetNoteText:
        'M N CONSTRUCTION AND PAINT WORKS ₹1 लाख से कम की मरम्मत/पेंटिंग से लेकर ₹5 करोड़ से ऊपर के टर्नकी प्रोजेक्ट तक पूछताछ स्वीकार करता है। अंतिम बजट, सामग्री और कार्य-दायरा चर्चा व साइट समीक्षा के बाद ही तय किया जाता है।',
      primaryCta: 'अपॉइंटमेंट अनुरोध करें',
      secondaryCta: 'प्रोफेशनल्स देखें',
      colorMixerCta: 'फ्री रंग मिक्सर आज़माएँ',
      highlights: [
        { label: 'प्रोजेक्ट बजट दायरा', value: 'लचीला (चर्चा के अनुसार)' },
        { label: 'प्रमुख सेवा श्रेणियाँ', value: '24+ विशेषज्ञताएँ' },
        { label: 'संपर्क मॉडल', value: 'WhatsApp व ईमेल लिंक' },
        { label: 'ब्राउज़र टूल', value: '7 फ्री टूल + PWA' },
      ],
      servicesTitle: 'हमारी सेवाएँ और कार्य क्षेत्र',
      servicesDesc:
        'नए निर्माण से लेकर उच्च-स्तरीय इंटीरियर और फिनिशिंग तक। यदि आपका काम सूची में नहीं है, तो आप कस्टम परामर्श का अनुरोध कर सकते हैं।',
      viewAllServices: 'सभी सेवाएँ देखें',
      customConsultLabel: 'कोई अन्य काम है? कस्टम परामर्श चुनें',
      howItWorksTitle: 'यह निःशुल्क लिंक-आधारित प्रक्रिया कैसे काम करती है',
      howItWorksDesc: 'कोई लॉगिन झंझट नहीं, कोई स्वचालित मैसेज स्पैम नहीं — पूरा नियंत्रण आपके हाथ में।',
      steps: [
        {
          num: '01',
          title: 'सेवा और विवरण भरें',
          body: 'अपना शहर, क्षेत्रफल (sq ft), अनुमानित बजट श्रेणी, पसंदीदा साइट विज़िट समय और काम का विवरण चुनें।',
        },
        {
          num: '02',
          title: 'तैयार संदेश की जांच करें',
          body: 'फ़ॉर्म सबमिट करने पर एक रेफ़रंस नंबर बनता है और स्थिति "अपॉइंटमेंट अनुरोधित; पुष्टि प्रतीक्षित" दिखती है।',
        },
        {
          num: '03',
          title: 'WhatsApp या ईमेल से स्वयं भेजें',
          body: 'बटन दबाने पर आपका WhatsApp या ईमेल ऐप तैयार संदेश के साथ खुलेगा। कृपया समीक्षा कर स्वयं Send दबाएँ।',
        },
      ],
      portfolioPreviewTitle: 'कार्य पोर्टफोलियो ढांचा',
      portfolioPreviewDesc:
        'हम कभी भी स्टॉक या नकली तस्वीरों को अपना वास्तविक काम नहीं बताते। यहाँ प्रोजेक्ट कार्ड दिखाए गए हैं जहाँ मालिक द्वारा वास्तविक काम की फ़ोटो जोड़ी जाएँगी।',
      viewPortfolioBtn: 'पोर्टफोलियो देखें',
      proPreviewTitle: 'निर्माण एवं इंटीरियर प्रोफेशनल्स',
      proPreviewDesc:
        'आर्किटेक्ट, इंजीनियर, कॉन्ट्रैक्टर, बिल्डर, इंटीरियर डिज़ाइनर, फर्नीचर/वुडवर्क, पेंटर, पॉलिश कारीगर और लाइटिंग विशेषज्ञ चुनें — या स्वयं जुड़ने का अनुरोध भेजें।',
      viewProsBtn: 'प्रोफेशनल्स सूची देखें',
      joinProBtn: 'प्रोफेशनल के रूप में जुड़ें',
    },
    servicesPage: {
      title: 'निर्माण एवं इंटीरियर सेवाएँ',
      subtitle:
        'M N CONSTRUCTION AND PAINT WORKS के माध्यम से आप आवासीय, विला और व्यावसायिक परियोजनाओं के लिए निम्नलिखित सेवाओं का अपॉइंटमेंट अनुरोध कर सकते हैं।',
      rangeTitle: 'लचीला प्रोजेक्ट बजट दायरा',
      rangeBody:
        'हम छोटे रेनोवेशन/फिनिशिंग कार्य से लेकर बड़े आवासीय व व्यावसायिक टर्नकी प्रोजेक्ट तक पूछताछ स्वीकार करते हैं। अंतिम बजट, समय-सीमा और कार्य-दायरा प्रारंभिक चर्चा, ड्राइंग और साइट समीक्षा के बाद ही पक्का किया जाता है।',
      customBoxTitle: 'क्या आपका काम सूची में नहीं है?',
      customBoxBody:
        'यदि आपको किसी विशेष संरचनात्मक कार्य, हेरिटेज मरम्मत, या मिश्रित सेवा के लिए परामर्श चाहिए, तो आप अपॉइंटमेंट फ़ॉर्म में "अन्य / कस्टम परामर्श" चुनकर विवरण लिख सकते हैं।',
      customBoxBtn: 'कस्टम परामर्श अनुरोध करें',
      enquireServiceBtn: 'इस सेवा के लिए अपॉइंटमेंट अनुरोध',
    },
    portfolioPage: {
      title: 'कार्य पोर्टफोलियो',
      subtitle:
        'कंस्ट्रक्शन, पेंटिंग, पॉलिश, फर्नीचर, वुड इंटीरियर्स, रेनोवेशन, आर्किटेक्चर, इंजीनियरिंग और लाइटिंग प्रोजेक्ट संरचना।',
      ownerGuideToggle: 'वेबसाइट मालिक के लिए: वास्तविक फ़ोटो कैसे जोड़ें',
      ownerGuideTitle: 'वास्तविक प्रोजेक्ट फ़ोटो जोड़ने के निर्देश',
      ownerGuideBody:
        'नकली या स्टॉक फ़ोटो का उपयोग न करने की नीति के तहत, ये प्रोजेक्ट स्लॉट खाली रखे गए हैं। प्रकाशित करने से पहले अपनी वास्तविक साइट फ़ोटो को कोड के `public/portfolio/` फ़ोल्डर में रखें और `src/data/siteData.ts` में उनके पथ व विवरण अपडेट करें।',
      filterAll: 'सभी श्रेणियाँ',
      placeholderLabel: 'अपनी वास्तविक काम की फोटो जोड़ें / Add real project photos',
      placeholderSub:
        'यहाँ अभी कोई वास्तविक प्रोजेक्ट फ़ोटो अपलोड नहीं की गई है। हम किसी भी स्टॉक या नमूना चित्र को अपना काम नहीं बताते।',
      stageLabels: {
        planning: 'योजना चरण',
        in_progress: 'कार्य प्रगति पर',
        completed: 'पूर्ण कार्य ढांचा',
      },
      fields: {
        location: 'स्थान',
        area: 'क्षेत्रफल',
        budget: 'बजट दायरा',
        timeline: 'अनुमानित समय',
        materials: 'सामग्री व फिनिश विवरण',
        stage: 'प्रोजेक्ट चरण',
      },
      templateTag: 'पोर्टफोलियो टेम्पलेट (मालिक द्वारा वास्तविक विवरण और फ़ोटो जोड़ना शेष)',
      enquireBtn: 'इस कार्य के लिए अपॉइंटमेंट अनुरोध करें',
      localPreviewTitle: 'स्थानीय ब्राउज़र प्रीव्यू नोट',
      localPreviewNote:
        'यह वेबसाइट लिंक-आधारित मुफ़्त संस्करण है। विज़िटर्स द्वारा अपॉइंटमेंट फ़ॉर्म में चुनी गई फ़ोटो सर्वर पर अपलोड नहीं होतीं — कृपया उन्हें WhatsApp या ईमेल में मैन्युअल संलग्न करें।',
    },
    professionalsPage: {
      title: 'प्रोफेशनल्स निर्देशिका और जुड़ने का फ़ॉर्म',
      subtitle:
        'एक या एक से अधिक प्रोफेशनल्स चुनकर एक साथ अपॉइंटमेंट अनुरोध तैयार करें, या प्रोफेशनल के रूप में जुड़ने के लिए अपनी जानकारी भेजें।',
      tabDirectory: 'प्रोफेशनल्स देखें',
      tabJoin: 'प्रोफेशनल के रूप में जुड़ें',
      filterAllRoles: 'सभी भूमिकाएँ',
      sampleNoticeTitle: 'निर्देशिका और संपर्क सूचना:',
      sampleNoticeBody:
        'नीचे दी गई लिस्टिंग संरचनात्मक नमूने (templates) हैं — कोई नकली रेटिंग, नकली समीक्षा या नकली वेरिफिकेशन बैज नहीं दिखाया जाता। संपर्क लिंक केवल उन्हीं प्रोफेशनल्स के लिए दिखते हैं जिन्होंने उन्हें प्रकाशित करने की सहमति दी है। यह वेबसाइट लिंक-आधारित है: संदेश स्वचालित नहीं भेजे जाते, न ही यहाँ कोई निजी चैट या ऑनलाइन अकाउंट लॉगिन है।',
      selectedBarText: 'चयनित प्रोफेशनल्स:',
      requestSelectedBtn: 'चयनित के साथ अपॉइंटमेंट अनुरोध करें',
      clearSelectedBtn: 'चयन हटाएँ',
      selectProBtn: 'परामर्श के लिए चुनें',
      selectedProBtn: 'चयनित ✓',
      experienceSuffix: 'वर्ष अनुभव',
      areasLabel: 'सेवा क्षेत्र:',
      contactDirectLabel: 'प्रकाशित सीधा संपर्क:',
      contactNotPublished: 'सीधा संपर्क लिंक प्रकाशित नहीं है — कृपया ऊपर अपॉइंटमेंट फ़ॉर्म से अनुरोध तैयार करें।',
      whatsappDirect: 'WhatsApp खोलें',
      emailDirect: 'ईमेल लिखें',
      noResults: 'इस श्रेणी में कोई प्रोफेशनल सूचीबद्ध नहीं मिला।',
      joinTitle: 'M N CONSTRUCTION AND PAINT WORKS पर प्रोफेशनल के रूप में जुड़ें',
      joinSubtitle:
        'यदि आप आर्किटेक्ट, इंजीनियर, कॉन्ट्रैक्टर, बिल्डर, इंटीरियर डिज़ाइनर, फर्नीचर/वुडवर्क, पेंटर, पॉलिश कारीगर या लाइटिंग विशेषज्ञ हैं, तो नीचे अपना विवरण भरकर WhatsApp या ईमेल के ज़रिए जुड़ने का अनुरोध भेजें।',
      joinFields: {
        fullName: 'पूरा नाम *',
        businessName: 'फ़र्म / कार्य का नाम (वैकल्पिक)',
        role: 'मुख्य भूमिका / कार्य क्षेत्र *',
        city: 'मुख्य शहर *',
        serviceAreas: 'अन्य सेवा क्षेत्र (जैसे: जयपुर, उदयपुर)',
        experience: 'अनुभव (वर्षों में)',
        email: 'ईमेल पता *',
        phone: 'WhatsApp / फ़ोन नंबर (वैकल्पिक)',
        summary: 'आपके प्रमुख कार्य और अनुभव का विवरण *',
        publishContactConsent: 'सूचीबद्ध होने पर मैं अपना WhatsApp/ईमेल लिंक प्रोफ़ाइल पर दिखाने की अनुमति देता/देती हूँ।',
        submitConsent: 'मैं अपने इस विवरण को WhatsApp या ईमेल संदेश में तैयार करने की सहमति देता/देती हूँ।',
      },
      joinSubmitBtn: 'जॉइनिंग अनुरोध तैयार करें',
      joinErrors: {
        fullName: 'कृपया अपना पूरा नाम लिखें।',
        city: 'कृपया अपना मुख्य शहर लिखें।',
        email: 'कृपया एक मान्य ईमेल पता लिखें।',
        summary: 'कृपया अपने काम का संक्षिप्त विवरण (कम से कम 15 अक्षर) लिखें।',
        consent: 'संदेश तैयार करने के लिए कृपया सहमति बॉक्स चुनें।',
      },
      joinReadyTitle: 'प्रोफेशनल जुड़ने का अनुरोध तैयार है',
      joinReadyDesc:
        'WhatsApp या ईमेल ऐप आपका तैयार विवरण दिखाएगा। कृपया समीक्षा करें और स्वयं Send दबाएँ। आप अपनी कार्य फ़ोटो भी उसी चैट/ईमेल में मैन्युअल जोड़ सकते हैं।',
      joinStatus: 'अनुरोध तैयार — भेजना और समीक्षा प्रतीक्षित है',
    },
    appointmentPage: {
      title: 'अपॉइंटमेंट और प्रोजेक्ट पूछताछ अनुरोध',
      subtitle:
        'अपनी आवश्यकता, क्षेत्रफल (sq ft), लचीला बजट और पसंदीदा समय भरें। सबमिट करने के बाद आप इसे WhatsApp या ईमेल द्वारा स्वयं भेज सकेंगे।',
      scopeNoticeTitle: 'स्पष्ट प्रक्रिया सूचना',
      scopeNoticeBody:
        'सबमिट करने भर से साइट विज़िट या अपॉइंटमेंट अपने आप पक्का नहीं होता। अंतिम बजट व कार्य-दायरा चर्चा व समीक्षा के बाद ही तय किया जाता है।',
      selectedProsTitle: 'चयनित प्रोफेशनल्स (संदेश में शामिल):',
      removeProAria: 'प्रोफेशनल हटाएँ',
      fields: {
        name: 'आपका नाम *',
        namePlaceholder: 'जैसे: राजेश शर्मा',
        preferredContact: 'संपर्क का पसंदीदा माध्यम *',
        contactOptions: {
          whatsapp: 'WhatsApp',
          email: 'ईमेल (Email)',
          phone: 'फ़ोन कॉल',
        },
        email: 'ईमेल पता *',
        emailPlaceholder: 'name@example.com',
        phone: 'फ़ोन / WhatsApp नंबर (फ़ोन माध्यम चुनने पर आवश्यक)',
        phonePlaceholder: '+91 98XXXXXXXX',
        city: 'शहर *',
        cityPlaceholder: 'जैसे: मुंबई, जयपुर, बेंगलुरु, दिल्ली',
        state: 'राज्य *',
        services: 'आवश्यक सेवाएँ चुनें *',
        customServiceLabel: 'अन्य / कस्टम काम का विवरण *',
        customServicePlaceholder: 'बताएँ कि आपको कौन सा विशेष काम या परामर्श चाहिए...',
        budget: 'अनुमानित प्रोजेक्ट बजट *',
        preferredDate: 'पसंदीदा अपॉइंटमेंट तारीख *',
        preferredTime: 'पसंदीदा समय स्लॉट *',
        areaSqFt: 'अनुमानित क्षेत्रफल (sq ft) *',
        areaPlaceholder: 'जैसे: 3200',
        locationText: 'साइट का इलाका / स्थान (वैकल्पिक)',
        locationPlaceholder: 'जैसे: इंदिरानगर / मानसरोवर / बांद्रा वेस्ट',
        openInMaps: 'Google Maps में स्थान खोलें (मुफ़्त लिंक)',
        description: 'प्रोजेक्ट का संक्षिप्त विवरण *',
        descriptionPlaceholder:
          'प्लॉट/प्रॉपर्टी का प्रकार, मंजिलें, ज़रूरी कमरे, पेंट/वुडवर्क या रेनोवेशन की मुख्य बातें लिखें...',
        localPhotosTitle: 'रेफ़रंस फ़ोटो प्रीव्यू (वैकल्पिक — केवल स्थानीय प्रीव्यू)',
        localPhotosNotice:
          'ध्यान दें: इस निःशुल्क लिंक-आधारित वेबसाइट में चुनी गई फ़ोटो सर्वर पर अपलोड या सेव नहीं होतीं। WhatsApp या ईमेल खुलने पर कृपया इन फ़ोटो को चैट/ईमेल में मैन्युअल संलग्न (attach) करें।',
        localPhotosAddBtn: 'डिवाइस से फ़ोटो चुनें (JPG, PNG, WebP)',
        removePhotoBtn: 'हटाएँ',
        consentText:
          'मैं सहमत हूँ कि मेरा नाम, संपर्क विवरण और प्रोजेक्ट जानकारी WhatsApp या ईमेल लिंक संदेश में शामिल की जाए ताकि मैं उसे स्वयं भेज सकूँ। *',
      },
      submitBtn: 'अपॉइंटमेंट अनुरोध तैयार करें',
      errors: {
        name: 'कृपया कम से कम 2 अक्षरों का मान्य नाम दर्ज करें।',
        email: 'कृपया मान्य ईमेल पता दर्ज करें।',
        phoneRequired: 'आपने फ़ोन कॉल चुना है — कृपया अपना मान्य फ़ोन नंबर दर्ज करें।',
        city: 'कृपया शहर का नाम दर्ज करें।',
        services: 'कृपया कम से कम एक सेवा चुनें।',
        customService: 'चूँकि आपने "अन्य / कस्टम परामर्श" चुना है, कृपया कार्य का संक्षिप्त विवरण लिखें।',
        date: 'कृपया अपनी पसंदीदा अपॉइंटमेंट तारीख चुनें।',
        area: 'कृपया वर्ग फुट (sq ft) में अनुमानित क्षेत्रफल दर्ज करें।',
        description: 'कृपया कम से कम 15 अक्षरों में प्रोजेक्ट का संक्षिप्त विवरण लिखें।',
        consent: 'संदेश तैयार करने के लिए कृपया सहमति चेकबॉक्स चुनें।',
        fileType: 'केवल JPG, PNG या WebP फ़ोटो (अधिकतम 5 MB) ही स्थानीय प्रीव्यू के लिए चुनी जा सकती हैं।',
      },
      confirmation: {
        statusLabel: 'स्थिति',
        statusValue: 'अपॉइंटमेंट का अनुरोध किया गया है; पुष्टि प्रतीक्षित है',
        refLabel: 'संदर्भ संख्या (Reference ID)',
        headline: 'आपका अपॉइंटमेंट अनुरोध तैयार है',
        exactMessage:
          'धन्यवाद! आपका अनुरोध तैयार है। कृपया इसे WhatsApp या ईमेल से भेजें। अनुरोध मिलने के बाद हम जल्द आपसे संपर्क करेंगे।',
        manualReminder:
          'WhatsApp या ईमेल ऐप आपका तैयार संदेश दिखाएगा। कृपया विवरण जांचें और स्वयं भेजें (Send) दबाएँ — बटन दबाने भर से संदेश अपने आप नहीं जाता।',
        whatsappBtn: 'WhatsApp में जारी रखें',
        emailBtn: 'ईमेल से जारी रखें',
        copyBtn: 'विवरण कॉपी करें',
        copiedBtn: 'कॉपी हो गया ✓',
        newRequestBtn: 'नया अनुरोध लिखें',
        attachPhotosNote:
          'आपने स्थानीय प्रीव्यू के लिए फ़ोटो चुनी हैं। कृपया WhatsApp या ईमेल में संदेश भेजते समय उन्हें अपने फ़ोन/कंप्यूटर से संलग्न (Attach) करना न भूलें।',
        summaryLabels: {
          name: 'ग्राहक',
          contact: 'पसंदीदा संपर्क',
          location: 'स्थान',
          services: 'आवश्यक सेवाएँ',
          budget: 'अनुमानित बजट',
          appointment: 'पसंदीदा समय',
          area: 'क्षेत्रफल',
          professionals: 'चयनित प्रोफेशनल्स',
          description: 'विवरण',
        },
      },
    },
    colorMixer: {
      title: 'निःशुल्क रूम रंग मिक्सर (Color Mixer)',
      subtitle:
        'बिना किसी API या फ़ोटो अपलोड के अपने ब्राउज़र में दीवार और एक्सेंट रंगों का संयोजन आज़माएँ।',
      previewTitle: 'लाइव रूम एलिवेशन प्रीव्यू',
      contrastLabel: 'दीवार/एक्सेंट कंट्रास्ट:',
      contrastGood: 'संतुलित स्पष्ट कंट्रास्ट',
      contrastLarge: 'मध्यम कंट्रास्ट',
      contrastSubtle: 'हल्का सूक्ष्म कंट्रास्ट',
      wallSwatchTitle: 'मुख्य दीवार का रंग',
      accentSwatchTitle: 'एक्सेंट वॉल / कुशन रंग',
      disclaimerStrong: 'पेंट स्वैच महत्वपूर्ण सूचना:',
      disclaimerBody:
        'फ़ोन, टैबलेट और लैपटॉप की स्क्रीन पर दिखने वाले रंग ब्राइटनेस और कमरे की रोशनी के अनुसार वास्तविक पेंट से अलग हो सकते हैं। पेंट खरीदने से पहले अपनी वास्तविक प्लास्टर की हुई दीवार पर भौतिक पेंट सैंपल (फिज़िकल स्वैच) ज़रूर जांचें।',
      controlsTitle: 'रंग और फ़र्श नियंत्रण',
      resetBtn: 'रीसेट',
      wallLabel: 'दीवार का बेस रंग (HEX)',
      accentLabel: 'एक्सेंट दीवार का रंग (HEX)',
      floorLabel: 'फ़र्श का प्रकार',
      floors: {
        kota: 'कोटा स्टोन',
        terrazzo: 'टेराज़ो',
        teak: 'सागौन (टीक) वुड',
      },
      presetsTitle: 'भारतीय घरों के लिए तैयार पैलेट',
      saveTitle: 'ब्राउज़र में पैलेट सेव करें',
      saveDesc: 'सेव किए गए रंग केवल आपके ब्राउज़र की लोकल स्टोरेज में रहते हैं, किसी सर्वर पर नहीं जाते।',
      savePlaceholder: 'जैसे: ड्रॉइंग रूम दक्षिण दीवार',
      saveBtn: 'सेव करें',
      savedNote: 'पैलेट आपके ब्राउज़र में सुरक्षित रूप से सेव हो गया है।',
      presets: [
        { name: 'वार्म लाइम और टेराकोटा', subtitle: 'पारंपरिक आंगन जैसी गर्माहट' },
        { name: 'कोटा स्टोन और म्यूटेड सेज', subtitle: 'शांत व हवादार लिविंग रूम' },
        { name: 'धौलपुर सैंडस्टोन व इंडिगो', subtitle: 'हेरिटेज क्राफ्ट एक्सेंट' },
        { name: 'मॉनसून आइवरी और टीक', subtitle: 'उजला व प्राकृतिक स्टूडियो टोन' },
      ],
    },
    helpPage: {
      title: 'सहायता और अक्सर पूछे जाने वाले प्रश्न (FAQ)',
      subtitle:
        'ग्राहकों, मकान मालिकों, आर्किटेक्ट्स, कॉन्ट्रैक्टर्स और बिल्डरों के लिए सरल हिंदी-अंग्रेज़ी मार्गदर्शिका।',
      quickInstallTitle: 'M N CONSTRUCTION AND PAINT WORKS को ऐप की तरह इंस्टॉल करें',
      quickInstallDesc:
        'आप बिना किसी ऐप स्टोर के सीधे Chrome, Edge या Safari से इसे अपने होम स्क्रीन या डेस्कटॉप पर जोड़ सकते हैं।',
      deviceStepsTitle: 'डिवाइस के अनुसार इंस्टॉल करने के तरीके',
      faqsTitle: 'सामान्य प्रश्न (FAQs)',
      faqs: [
        {
          q: '1. अपॉइंटमेंट अनुरोध कैसे भेजें और इसकी पुष्टि कैसे होती है?',
          a: '"अपॉइंटमेंट अनुरोध" पेज पर नाम, शहर, सेवाएँ, क्षेत्रफल (sq ft), अपनी सुविधा के अनुसार बजट श्रेणी और पसंदीदा तारीख/समय भरें। सबमिट करने के बाद WhatsApp या ईमेल बटन दबाएँ। ध्यान रखें कि ऐप अपने आप मैसेज नहीं भेजता — आपको खुलने वाले ऐप में Send दबाना होगा। अंतिम समय व बजट चर्चा के बाद तय होता है।',
        },
        {
          q: '2. क्या मेरी चुनी हुई फ़ोटो वेबसाइट पर अपलोड होती हैं?',
          a: 'लॉग-इन होने और Supabase सेटअप चालू होने पर फ़ाइलें निजी (private) बकेट में सुरक्षित होती हैं; बिना लॉग-इन के केवल स्थानीय ब्राउज़र प्रीव्यू बनता है और आप उन्हें WhatsApp या ईमेल में मैन्युअल संलग्न कर सकते हैं।',
        },
        {
          q: '3. M N CONSTRUCTION AND PAINT WORKS किस बजट सीमा के प्रोजेक्ट स्वीकार करता है?',
          a: 'M N CONSTRUCTION AND PAINT WORKS ₹1 लाख से कम के मरम्मत/पेंटिंग/वुडवर्क कार्य से लेकर ₹5 करोड़ से ऊपर के निर्माण व इंटीरियर प्रोजेक्ट की पूछताछ स्वीकार करता है। अंतिम लागत और कार्य-दायरा चर्चा व साइट समीक्षा के बाद तय होता है।',
        },
        {
          q: '4. प्रोफेशनल्स से संपर्क या जुड़ना कैसे काम करता है?',
          a: '"प्रोफेशनल्स" पेज पर आप एक या अधिक विशेषज्ञ चुनकर एक साझा अपॉइंटमेंट अनुरोध बना सकते हैं। जिन प्रोफेशनल्स ने अपना संपर्क लिंक सार्वजनिक करने की सहमति दी है, उनके कार्ड पर WhatsApp/ईमेल लिंक दिखते हैं। नए विशेषज्ञ "प्रोफेशनल के रूप में जुड़ें" फ़ॉर्म से अपना विवरण WhatsApp/ईमेल द्वारा भेज सकते हैं।',
        },
        {
          q: '5. वेबसाइट बंद करने के बाद क्या मेरी जानकारी सेव रहती है?',
          a: 'आपकी भाषा पसंद और रंग मिक्सर में सेव पैलेट आपके अपने ब्राउज़र में रहते हैं। अपॉइंटमेंट फ़ॉर्म का डेटा किसी सर्वर डेटाबेस में सेव नहीं होता — इसलिए कृपया WhatsApp या ईमेल से भेज दें या "विवरण कॉपी करें" बटन से सुरक्षित रख लें।',
        },
      ],
      supportBoxTitle: 'सीधी सहायता या पूछताछ के लिए संपर्क करें',
      supportBoxDesc:
        'यदि आपको फ़ॉर्म भरने या किसी प्रोजेक्ट के संबंध में बात करनी है, तो सीधे WhatsApp या ईमेल लिंक का उपयोग करें।',
    },
    contactPage: {
      title: 'संपर्क करें (Contact Us)',
      subtitle:
        'सीधे WhatsApp, ईमेल या Instagram के माध्यम से जुड़ें। नीचे दिया फ़ॉर्म आपका संदेश तैयार करके आपके ऐप में खोलता है — कोई स्वचालित ईमेल नहीं भेजा जाता।',
      directCardsTitle: 'सीधे संपर्क विकल्प',
      whatsappTitle: 'WhatsApp सहायता',
      whatsappDesc: 'तैयार संदेश के साथ +91 9821742695 पर चैट खोलें। खोलने के बाद समीक्षा कर Send दबाएँ।',
      whatsappBtn: 'WhatsApp पर लिखें',
      emailTitle: 'ईमेल (Email)',
      emailDesc: 'अपना ईमेल ऐप mnabi98217@gmail.com के लिए खोलें या पता कॉपी करें।',
      emailBtn: 'ईमेल ऐप खोलें',
      instagramTitle: 'Instagram',
      instagramDesc: 'अपडेट और संवाद के लिए आधिकारिक Instagram पेज देखें।',
      instagramBtn: 'Instagram खोलें',
      composerTitle: 'संदेश तैयार करें (लिंक-आधारित)',
      composerDesc:
        'अपना नाम, विषय और संदेश भरें — फिर आप इसे एक क्लिक में WhatsApp या ईमेल में खोलकर स्वयं भेज सकते हैं।',
      fields: {
        name: 'आपका नाम *',
        email: 'आपका ईमेल *',
        phone: 'फ़ोन नंबर (वैकल्पिक)',
        subject: 'विषय *',
        message: 'आपका संदेश *',
        consent: 'मैं सहमत हूँ कि यह विवरण मेरे चुने हुए WhatsApp या ईमेल ऐप में संदेश के रूप में तैयार किया जाए। *',
      },
      prepareBtn: 'संदेश लिंक तैयार करें',
      readyNotice:
        'आपका संदेश तैयार है! नीचे WhatsApp या ईमेल पर टैप करें — ऐप खुलने पर विवरण जांचें और स्वयं भेजें (Send) दबाएँ।',
      errors: {
        name: 'कृपया अपना नाम लिखें।',
        email: 'कृपया मान्य ईमेल पता लिखें।',
        subject: 'कृपया संदेश का विषय लिखें।',
        message: 'कृपया कम से कम 12 अक्षरों का संदेश लिखें।',
        consent: 'कृपया सहमति चेकबॉक्स चुनें।',
      },
    },
    legal: {
      privacyTitle: 'गोपनीयता नीति (Privacy Policy)',
      privacyUpdated: 'अद्यतन: सत्यापित स्थानीय कॉन्ट्रैक्टिंग और सुरक्षित पूछताछ नीति',
      privacySections: [
        {
          title: '1. ग्राहक सहमति और फ़ोन नंबर की गोपनीयता',
          body: 'पूछताछ फ़ॉर्म में भरा गया आपका नाम, फ़ोन नंबर और काम का विवरण केवल आपकी स्पष्ट सहमति के बाद लिया जाता है। आपके फ़ोन नंबर वेबसाइट पर कभी भी सार्वजनिक रूप से नहीं दिखाए जाते — इन्हें केवल अधिकृत मालिक/एडमिन (Supabase Auth + RLS सुरक्षा के तहत) आपके काम और कोटेशन के लिए देख सकते हैं।',
        },
        {
          title: '2. सुरक्षित स्टोरेज और केवल मालिक के लिए CSV एक्सपोर्ट',
          body: 'Supabase कॉन्फ़िगर होने पर ग्राहक पूछताछ निजी डेटाबेस में सुरक्षित रहती है। केवल अधिकृत मालिक ही सुरक्षित एडमिन मोड से CSV बैकअप डाउनलोड कर सकते हैं। यदि Supabase उपलब्ध न हो, तो विवरण केवल आपके ब्राउज़र से WhatsApp या ईमेल लिंक बनाने के लिए उपयोग होता है।',
        },
        {
          title: '3. काम की फ़ोटो और निजी फ़ाइलें',
          body: 'साइन-इन उपयोगकर्ता या मालिक द्वारा जोड़ी गई काम की फ़ोटो निजी स्टोरेज बकेट (private-enquiries) में रखी जाती हैं और केवल सीमित समय के सुरक्षित लिंक (signed URL) से दिखती हैं। बिना साइन-इन चुनी गई फ़ोटो केवल आपके डिवाइस में प्रीव्यू के रूप में रहती हैं।',
        },
        {
          title: '4. बाहरी ऐप्स (WhatsApp, ईमेल, Instagram, Maps)',
          body: 'जब आप WhatsApp, फ़ोन कॉल (`tel:`), ईमेल, Instagram या Google Maps लिंक खोलते हैं, तो संबंधित सेवा की गोपनीयता नीति लागू होती है।',
        },
      ],
      termsTitle: 'सेवा की शर्तें (Terms of Use)',
      termsUpdated: 'स्पष्ट, ईमानदार व पारदर्शी शर्तें',
      termsSections: [
        {
          title: '1. सेवा दायरा व तकनीकी अस्वीकरण',
          body: 'M N CONSTRUCTION AND PAINT WORKS केवल सत्यापित स्थानीय कॉन्ट्रैक्टिंग सेवाएँ प्रदान करता है — जैसे पेंटिंग और फिनिशिंग, ड्यूको/PU पॉलिश, फर्नीचर और कारपेंटरी, इंटीरियर फर्निशिंग और सामान्य मरम्मत कार्य। स्ट्रक्चरल इंजीनियरिंग, भूकंपीय विश्लेषण, RCC डिज़ाइन या इलेक्ट्रिकल इंजीनियरिंग का कोई विज्ञापन या दावा नहीं किया जाता जब तक योग्य विशेषज्ञ व वैध दस्तावेज़ उपलब्ध न हों।',
        },
        {
          title: '2. पूछताछ और लिखित कोटेशन',
          body: 'वेबसाइट पर पूछताछ भेजना कोई पक्का अनुबंध या स्वतः स्वीकृत बुकिंग नहीं है। अंतिम दर, सामग्री, समय-सीमा और भुगतान नियम साइट निरीक्षण व लिखित कोटेशन की सहमति के बाद ही लागू होते हैं।',
        },
        {
          title: '3. गैलरी फ़ोटो, समीक्षाएँ और रंग मिक्सर',
          body: 'गैलरी में "उदाहरण फ़ोटो (Reference)" और "सत्यापित पूरा कार्य" स्पष्ट रूप से अलग-अलग चिह्नित किए जाते हैं। वेबसाइट पर कोई नकली ग्राहक समीक्षा नहीं दिखाई जाती। रंग मिक्सर के डिजिटल रंग वास्तविक दीवार व रोशनी से भिन्न हो सकते हैं।',
        },
      ],
      notFoundTitle: 'पेज नहीं मिला',
      notFoundDesc: 'क्षमा करें, आपके द्वारा खोजा गया पेज उपलब्ध नहीं है।',
      backHomeBtn: 'होम पेज पर लौटें',
    },
    footer: {
      tagline:
        'पेंटिंग, ड्यूको/PU पॉलिश, फर्नीचर, कारपेंटरी, इंटीरियर फर्निशिंग और मरम्मत कार्य के लिए विश्वसनीय स्थानीय कॉन्ट्रैक्टिंग वेबसाइट।',
      linksTitle: 'मुख्य लिंक',
      connectTitle: 'सीधा संपर्क',
      manualNote: 'प्रत्येक बटन संबंधित ऐप खोलता है ताकि आप स्वयं जांचकर संदेश भेजें या कॉल करें।',
      whatsappLabel: 'WhatsApp: +91 98217 42695',
      emailLabel: 'ईमेल: mnabi98217@gmail.com',
      instagramLabel: 'Instagram (@mcontractactor)',
      replayWelcome: 'स्वागत एनीमेशन फिर देखें',
      copyright: '© 2026 M N CONSTRUCTION AND PAINT WORKS. पारदर्शी स्थानीय कॉन्ट्रैक्टिंग वेबसाइट।',
    },
    common: {
      sqFtUnit: 'sq ft',
      copy: 'कॉपी करें',
      copied: 'कॉपी हो गया',
      emailAddressLabel: 'ईमेल पता:',
      whatsappNumberDisplay: '+91 98217 42695',
    },
  },
  en: {
    langLabel: 'Language',
    switchToLabel: 'हिंदी',
    nav: {
      home: 'Home',
      services: 'Services',
      portfolio: 'Portfolio',
      professionals: 'Professionals',
      colorMixer: 'Color Mixer',
      help: 'Help',
      contact: 'Contact',
      bookAppointment: 'Request Appointment',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
    },
    welcome: {
      badge: 'M N CONSTRUCTION AND PAINT WORKS India',
      title: 'Plan your construction and interior project clearly',
      subtitle:
        'Connect with architects, engineers, contractors, builders, painters, polishers, woodwork, interiors, and lighting professionals — from targeted upgrades to turnkey builds.',
      note: 'Free link-based platform: no paid APIs or hidden fees. Review and send your enquiry directly via WhatsApp or email.',
      continueBtn: 'Explore Website',
      skipBtn: 'Skip',
    },
    pwa: {
      installBtn: 'Install App',
      guideBtn: 'Install Guide',
      guideIosBtn: 'Add to Home Screen',
      modalTitle: 'Install M N CONSTRUCTION AND PAINT WORKS on Your Device',
      modalDesc: 'Add M N CONSTRUCTION AND PAINT WORKS as a web app (PWA) for quick access on phone, tablet, or desktop.',
      androidTitle: 'Android (Chrome / Edge)',
      androidSteps: [
        'Tap the browser menu (three dots ⋮) at the top right.',
        'Select "Install app" or "Add to Home screen".',
        'Confirm to add M N CONSTRUCTION AND PAINT WORKS to your home screen.',
      ],
      iosTitle: 'iPhone & iPad (Safari)',
      iosSteps: [
        'Tap the Share icon (box with upward arrow) in Safari.',
        'Scroll down and tap "Add to Home Screen".',
        'Tap "Add" in the top right corner.',
      ],
      desktopTitle: 'Laptop & Desktop (Chrome / Edge)',
      desktopDesc:
        'Click the install icon on the right side of the browser address bar when available, or save a bookmark.',
      availabilityNote:
        'Note: Installation availability depends on your browser and device. M N CONSTRUCTION AND PAINT WORKS installs directly from the web without an app store.',
      doneBtn: 'Done',
      offlineBanner: 'Offline mode — cached pages work locally; network is needed to open WhatsApp or email links.',
    },
    home: {
      kicker: 'Flexible Project Budgets · Free Link-Based Contact',
      heroTitle: 'Request appointments with construction, architecture, and interior specialists',
      heroDesc:
        'A clear bilingual platform for architecture, engineering, building, contracting, renovation, painting, polishing, custom furniture, woodwork, full interiors, and lighting.',
      budgetNoteStrong: 'Transparent scope & flexible budget note:',
      budgetNoteText:
        'M N CONSTRUCTION AND PAINT WORKS welcomes enquiries from compact renovations and finishing work under ₹1 Lakh to turnkey builds above ₹5 Crore. Final budget and scope are confirmed strictly after discussion and site review.',
      primaryCta: 'Request Appointment',
      secondaryCta: 'Browse Professionals',
      colorMixerCta: 'Try Free Color Mixer',
      highlights: [
        { label: 'Project Budget Range', value: 'Flexible (On Review)' },
        { label: 'Core Disciplines', value: '24+ Services' },
        { label: 'Contact Flow', value: 'WhatsApp & Email Links' },
        { label: 'Built-in Tools', value: '7 Free Tools + PWA' },
      ],
      servicesTitle: 'Construction & Interior Services',
      servicesDesc:
        'From ground-up building and structural engineering to bespoke furniture, polishing, and lighting. Unlisted work? Request a custom consultation.',
      viewAllServices: 'View All Services',
      customConsultLabel: 'Work not listed? Request custom consultation',
      howItWorksTitle: 'How This Free Link-Based Process Works',
      howItWorksDesc: 'No account barriers, no automated spam — you review every message before sending.',
      steps: [
        {
          num: '01',
          title: 'Fill Your Project Details',
          body: 'Share your city, state, area in sq ft, flexible budget band, needed services, and preferred site-visit time.',
        },
        {
          num: '02',
          title: 'Review Your Request Summary',
          body: 'Submitting generates a reference number with status "Appointment requested; confirmation pending".',
        },
        {
          num: '03',
          title: 'Send Manually in WhatsApp or Email',
          body: 'Tap Continue in WhatsApp or Email to open your app with the message ready. Review it and tap Send yourself.',
        },
      ],
      portfolioPreviewTitle: 'Work Portfolio Structure',
      portfolioPreviewDesc:
        'We never label stock or sample images as real M N CONSTRUCTION AND PAINT WORKS projects. Project slots below clearly reserve space for the owner’s verified work photos.',
      viewPortfolioBtn: 'Open Portfolio',
      proPreviewTitle: 'Professionals & Craft Specialists',
      proPreviewDesc:
        'Select one or more architects, engineers, contractors, builders, interior designers, carpenters, painters, polishers, or lighting specialists — or apply to join.',
      viewProsBtn: 'Browse Professionals',
      joinProBtn: 'Join as a Professional',
    },
    servicesPage: {
      title: 'Services & Project Scope',
      subtitle:
        'Explore our full range of architectural, structural, construction, finishing, woodwork, and lighting services across Indian cities.',
      rangeTitle: 'Flexible Project Budgets',
      rangeBody:
        'We welcome project enquiries across budgets — from targeted painting, woodwork, and renovation jobs to large residential and commercial turnkey construction. Final budget, materials, and scope are confirmed strictly after discussion and site review.',
      customBoxTitle: 'Need work that is not listed here?',
      customBoxBody:
        'Choose "Other / Custom Consultation" inside the appointment form to describe specialized civil work, heritage restoration, or combined requirements.',
      customBoxBtn: 'Request Custom Consultation',
      enquireServiceBtn: 'Request Appointment for This Service',
    },
    portfolioPage: {
      title: 'Work Portfolio',
      subtitle:
        'Project showcase structured across construction, painting, polish, furniture, wood interiors, renovation, architecture, engineering, and lighting.',
      ownerGuideToggle: 'Owner Guide: How to Add Real Project Photos',
      ownerGuideTitle: 'Instructions for Adding Real Project Photos',
      ownerGuideBody:
        'To avoid ever misrepresenting stock or AI images as real completed work, these project cards start with empty photo frames. Before publishing, place real project photos into `public/portfolio/` and add their image paths and verified project details in `src/data/siteData.ts`.',
      filterAll: 'All Categories',
      placeholderLabel: 'अपनी वास्तविक काम की फोटो जोड़ें / Add real project photos',
      placeholderSub:
        'No real project photos have been added here yet. We never display stock visuals as completed M N CONSTRUCTION AND PAINT WORKS work.',
      stageLabels: {
        planning: 'Planning',
        in_progress: 'In Progress',
        completed: 'Completed Frame',
      },
      fields: {
        location: 'Location',
        area: 'Area',
        budget: 'Budget Range',
        timeline: 'Timeline',
        materials: 'Materials & Finishes',
        stage: 'Stage',
      },
      templateTag: 'Portfolio structure template (awaiting owner real photos & project details)',
      enquireBtn: 'Request Appointment for Similar Work',
      localPreviewTitle: 'Local-Only Image Note',
      localPreviewNote:
        'This free link-based version does not upload files to a server. If you select reference photos in the appointment form, please attach them manually inside WhatsApp or email.',
    },
    professionalsPage: {
      title: 'Professionals Directory & Join Form',
      subtitle:
        'Select one or more professionals to include in a joint appointment request, or apply to be listed via WhatsApp or email.',
      tabDirectory: 'Browse Professionals',
      tabJoin: 'Join as a Professional',
      filterAllRoles: 'All Roles',
      sampleNoticeTitle: 'Honest Directory Notice:',
      sampleNoticeBody:
        'Entries below are structured directory templates with zero fake reviews, zero star ratings, and zero fabricated verification badges. Direct WhatsApp/email links appear only when a professional has chosen to publish them. There is no live chat, no automatic routing, and no private account workspace in this free link-only app.',
      selectedBarText: 'Selected professionals:',
      requestSelectedBtn: 'Request Appointment with Selected',
      clearSelectedBtn: 'Clear Selection',
      selectProBtn: 'Select for Consultation',
      selectedProBtn: 'Selected ✓',
      experienceSuffix: 'yrs experience',
      areasLabel: 'Service areas:',
      contactDirectLabel: 'Published direct links:',
      contactNotPublished: 'Direct contact links not published — include them in an appointment request above.',
      whatsappDirect: 'WhatsApp',
      emailDirect: 'Email',
      noResults: 'No professionals listed under this role filter.',
      joinTitle: 'Join M N CONSTRUCTION AND PAINT WORKS as a Professional',
      joinSubtitle:
        'Architects, civil/structural engineers, contractors, builders, interior designers, furniture/woodwork pros, painters, polish workers, and lighting professionals can prepare a joining request below.',
      joinFields: {
        fullName: 'Full Name *',
        businessName: 'Studio / Firm Name (optional)',
        role: 'Primary Trade / Role *',
        city: 'Base City *',
        serviceAreas: 'Service Areas (e.g., Bengaluru, Mysuru)',
        experience: 'Years of Experience',
        email: 'Email Address *',
        phone: 'Phone / WhatsApp Number (optional)',
        summary: 'Work Experience & Portfolio Summary *',
        publishContactConsent: 'If listed, allow my published WhatsApp or email link to appear on my profile.',
        submitConsent: 'I consent to placing these details into a prefilled WhatsApp or email message that I will send manually.',
      },
      joinSubmitBtn: 'Prepare Joining Request',
      joinErrors: {
        fullName: 'Please enter your full name.',
        city: 'Please enter your base city.',
        email: 'Please enter a valid email address.',
        summary: 'Please describe your work experience (at least 15 characters).',
        consent: 'Please confirm consent before preparing the message.',
      },
      joinReadyTitle: 'Joining Request Ready to Send',
      joinReadyDesc:
        'WhatsApp or your email app will open with your application ready. Please review it and press Send. You can manually attach portfolio photos directly in the app.',
      joinStatus: 'Request prepared — manual send & review pending',
    },
    appointmentPage: {
      title: 'Book an Appointment / Project Request',
      subtitle:
        'Share your project type, area (sq ft), flexible budget band, and preferred date/time. Submitting prepares your request for manual WhatsApp or email sending.',
      scopeNoticeTitle: 'How Requests Work',
      scopeNoticeBody:
        'Submitting a request does not auto-confirm a site visit or send automated WhatsApp messages. Final budget and scope are confirmed strictly after discussion and review.',
      selectedProsTitle: 'Included Professionals:',
      removeProAria: 'Remove professional',
      fields: {
        name: 'Your Name *',
        namePlaceholder: 'e.g. Rajesh Sharma',
        preferredContact: 'Preferred Contact Method *',
        contactOptions: {
          whatsapp: 'WhatsApp',
          email: 'Email',
          phone: 'Phone Call',
        },
        email: 'Email Address *',
        emailPlaceholder: 'name@example.com',
        phone: 'Phone / WhatsApp Number (required if Phone Call selected)',
        phonePlaceholder: '+91 98XXXXXXXX',
        city: 'City *',
        cityPlaceholder: 'e.g. Mumbai, Jaipur, Bengaluru, Delhi NCR',
        state: 'State *',
        services: 'Services Needed *',
        customServiceLabel: 'Describe Other / Custom Consultation *',
        customServicePlaceholder: 'Describe specialized work or custom consultation needs...',
        budget: 'Approximate Budget *',
        preferredDate: 'Preferred Appointment Date *',
        preferredTime: 'Preferred Time Slot *',
        areaSqFt: 'Approximate Area (sq ft) *',
        areaPlaceholder: 'e.g. 3200',
        locationText: 'Site Area / Locality (optional)',
        locationPlaceholder: 'e.g. Indiranagar / Bandra West / Mansarovar',
        openInMaps: 'Open location in Google Maps (free link)',
        description: 'Short Project Description *',
        descriptionPlaceholder:
          'Share property type, number of floors, rooms, or renovation/painting/woodwork priorities...',
        localPhotosTitle: 'Reference Photos (Optional — Local Preview Only)',
        localPhotosNotice:
          'Important: Selected images are previewed only in your browser and are NOT uploaded or saved anywhere. Please attach these images manually inside WhatsApp or email when sending.',
        localPhotosAddBtn: 'Select Images from Device (JPG, PNG, WebP)',
        removePhotoBtn: 'Remove',
        consentText:
          'I consent to placing my name, contact details, and project summary into a prefilled WhatsApp or email message that I will send myself. *',
      },
      submitBtn: 'Prepare Appointment Request',
      errors: {
        name: 'Please enter your name (at least 2 characters).',
        email: 'Please enter a valid email address.',
        phoneRequired: 'You selected Phone Call — please provide your phone number.',
        city: 'Please enter your city.',
        services: 'Please select at least one service.',
        customService: 'Since you selected Other / Custom Consultation, please describe your requirement.',
        date: 'Please select a preferred appointment date.',
        area: 'Please enter an approximate area in square feet.',
        description: 'Please enter a short project description (at least 15 characters).',
        consent: 'Please confirm the consent checkbox before preparing your message.',
        fileType: 'Only JPG, PNG, or WebP images up to 5 MB each can be previewed locally.',
      },
      confirmation: {
        statusLabel: 'Status',
        statusValue: 'Appointment requested; confirmation pending',
        refLabel: 'Reference Number',
        headline: 'Your Appointment Request Is Ready',
        exactMessage:
          'Thank you! Your request is ready. Please send it through WhatsApp or email. We’ll contact you shortly after we receive it.',
        manualReminder:
          'WhatsApp/email will open with your message ready. Please review it and press Send — clicking the button does not transmit anything automatically.',
        whatsappBtn: 'Continue in WhatsApp',
        emailBtn: 'Continue by email',
        copyBtn: 'Copy details',
        copiedBtn: 'Copied ✓',
        newRequestBtn: 'Create Another Request',
        attachPhotosNote:
          'You selected local reference photos. Remember to attach them manually inside WhatsApp or your email app before pressing Send.',
        summaryLabels: {
          name: 'Customer',
          contact: 'Preferred Contact',
          location: 'Location',
          services: 'Services',
          budget: 'Approximate Budget',
          appointment: 'Preferred Slot',
          area: 'Area',
          professionals: 'Selected Professionals',
          description: 'Description',
        },
      },
    },
    colorMixer: {
      title: 'Free Room Color Mixer',
      subtitle:
        'Test wall and accent paint combinations locally in your browser with zero external APIs or uploads.',
      previewTitle: 'Live Room Elevation Preview',
      contrastLabel: 'Wall/Accent Contrast:',
      contrastGood: 'Balanced Strong Contrast',
      contrastLarge: 'Moderate Contrast',
      contrastSubtle: 'Subtle Contrast',
      wallSwatchTitle: 'Wall / Base Color',
      accentSwatchTitle: 'Accent Wall & Soft Furnishings',
      disclaimerStrong: 'Paint swatch disclaimer:',
      disclaimerBody:
        'Screen colors differ across phones, tablets, and laptops depending on display calibration and room lighting. Always inspect a physical paint swatch on your plastered wall before purchasing paint.',
      controlsTitle: 'Color & Flooring Controls',
      resetBtn: 'Reset',
      wallLabel: 'Wall / Base Color (HEX)',
      accentLabel: 'Accent Color (HEX)',
      floorLabel: 'Flooring Material Tone',
      floors: {
        kota: 'Kota Stone',
        terrazzo: 'Terrazzo',
        teak: 'Warm Teak',
      },
      presetsTitle: 'Indian Home Preset Palettes',
      saveTitle: 'Save Palette in Browser',
      saveDesc: 'Saved palettes stay strictly in local browser storage and are never uploaded.',
      savePlaceholder: 'e.g. Living Room South Wall',
      saveBtn: 'Save',
      savedNote: 'Palette saved locally in your browser.',
      presets: [
        { name: 'Warm Lime & Terracotta', subtitle: 'Traditional courtyard warmth' },
        { name: 'Kota Stone & Muted Sage', subtitle: 'Calm climate-responsive living' },
        { name: 'Dholpur Sandstone & Indigo', subtitle: 'Heritage craft accent' },
        { name: 'Monsoon Ivory & Teak', subtitle: 'Bright neutral studio' },
      ],
    },
    helpPage: {
      title: 'Help & Frequently Asked Questions',
      subtitle:
        'Friendly bilingual guide for homeowners, customers, architects, engineers, contractors, and builders.',
      quickInstallTitle: 'Install M N CONSTRUCTION AND PAINT WORKS on Phone, Tablet, or Computer',
      quickInstallDesc:
        'M N CONSTRUCTION AND PAINT WORKS works as an installable Progressive Web App directly from your browser with no app-store download required.',
      deviceStepsTitle: 'Installation Steps by Device',
      faqsTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: '1. How do appointment requests work?',
          a: 'Fill out the Appointment Request form with your name, city, services, area (sq ft), flexible budget band, and preferred date/time. Submitting creates a summary with status "Appointment requested; confirmation pending" and lets you open WhatsApp or email with the message ready. You must tap Send yourself.',
        },
        {
          q: '2. Are my selected reference photos uploaded or saved?',
          a: 'When signed in with Supabase configured, files are stored securely in a private bucket accessible only to you and approved admins. Otherwise, files stay strictly in local browser preview for manual attachment inside WhatsApp or email.',
        },
        {
          q: '3. What project budgets does M N CONSTRUCTION AND PAINT WORKS handle?',
          a: 'We welcome enquiries across flexible budgets — from targeted work under ₹1 Lakh to turnkey construction above ₹5 Crore. Final budget and project scope are confirmed only after discussion and technical review.',
        },
        {
          q: '4. How do customers connect with professionals or join as one?',
          a: 'On the Professionals page, customers can pick one or more listed trades to include in a consultation request, or open published WhatsApp/email links directly. Tradespeople can use the "Join as a Professional" form to send their details via WhatsApp or email.',
        },
        {
          q: '5. Is any data kept if I close the browser?',
          a: 'Only your Hindi/English language choice, welcome screen preference, and Color Mixer palettes remain in local browser storage. Appointment details are not saved on a server, so please send via WhatsApp/email or use "Copy details".',
        },
      ],
      supportBoxTitle: 'Need Direct Assistance?',
      supportBoxDesc:
        'Reach out directly using WhatsApp or email below. Each link opens your app with a starter message ready to review and send.',
    },
    contactPage: {
      title: 'Contact Us',
      subtitle:
        'Connect directly via WhatsApp, email, or Instagram. The composer below prepares a message link for your app — no automatic emails are sent.',
      directCardsTitle: 'Direct Contact Links',
      whatsappTitle: 'WhatsApp Support',
      whatsappDesc: 'Opens chat with +91 9821742695 and a starter message ready to review and send.',
      whatsappBtn: 'Open WhatsApp',
      emailTitle: 'Email',
      emailDesc: 'Opens your email client addressed to mnabi98217@gmail.com (or copy the address).',
      emailBtn: 'Open Email App',
      instagramTitle: 'Instagram',
      instagramDesc: 'Visit our official Instagram profile for updates and messaging.',
      instagramBtn: 'Open Instagram',
      composerTitle: 'Prepare a Message Link',
      composerDesc:
        'Write your enquiry below, then open it directly in WhatsApp or your email app to review and press Send.',
      fields: {
        name: 'Your Name *',
        email: 'Your Email *',
        phone: 'Phone (optional)',
        subject: 'Subject *',
        message: 'Message *',
        consent: 'I consent to placing these details into a WhatsApp or email link that I will send manually. *',
      },
      prepareBtn: 'Prepare Message Links',
      readyNotice:
        'Your message is ready! Tap WhatsApp or Email below — review the prefilled text and press Send.',
      errors: {
        name: 'Please enter your name.',
        email: 'Please enter a valid email address.',
        subject: 'Please enter a subject.',
        message: 'Please write a message of at least 12 characters.',
        consent: 'Please confirm consent before preparing the message.',
      },
    },
    legal: {
      privacyTitle: 'Privacy Policy',
      privacyUpdated: 'Updated: Verified Local Contracting & Lead Privacy Policy',
      privacySections: [
        {
          title: '1. Customer Consent & Phone Number Privacy',
          body: 'We collect your name, phone number, and project details strictly with your explicit consent inside the enquiry form. Customer phone numbers are never displayed publicly on the website — they are accessible only to the authorized owner/admin (protected by Supabase Auth and Row Level Security) for responding to your enquiry and preparing quotations.',
        },
        {
          title: '2. Secure Lead Storage & Owner-Only CSV Export',
          body: 'When Supabase is configured, enquiries are stored securely in a private database protected by RLS policies. Only authenticated, approved owners can export lead records as CSV backups (with formula-injection protection). Without Supabase, form details stay in your browser only to prepare manual WhatsApp or email links.',
        },
        {
          title: '3. Work Photos & Private Storage',
          body: 'Site photos uploaded by signed-in customers or the owner are stored in a private bucket (`private-enquiries`) and accessed strictly through short-lived signed URLs. Images chosen by signed-out visitors remain strictly as local browser previews until attached manually in WhatsApp or email.',
        },
        {
          title: '4. External Apps (WhatsApp, Email, Phone, Maps)',
          body: 'Clicking WhatsApp, phone call (`tel:`), email, Instagram, or Google Maps links opens those respective apps under their own privacy policies.',
        },
      ],
      termsTitle: 'Terms of Use',
      termsUpdated: 'Plain-Language, Honest Terms',
      termsSections: [
        {
          title: '1. Service Scope & Technical Disclaimer',
          body: 'M N CONSTRUCTION AND PAINT WORKS advertises only verified local contracting services: painting & finishing, Duco/PU polishing, furniture & carpentry, interior furnishing, and practical repair/maintenance work. We do not advertise structural engineering, seismic analysis, RCC design, electrical engineering, or licensed technical work unless qualified professionals and valid credentials are documented.',
        },
        {
          title: '2. Enquiries & Written Quotations',
          body: 'Submitting an enquiry does not create a binding contract or auto-confirmed site visit. Final pricing, materials, timelines, and payment terms apply only after site inspection and agreement on a written quotation.',
        },
        {
          title: '3. Gallery Labeling, Reviews & Color Mixer',
          body: 'Illustrative reference images are clearly distinguished from owner-verified completed work. No fake testimonials or invented ratings are published. Digital colors shown in the Color Mixer vary across screens and must be verified with physical paint samples.',
        },
      ],
      notFoundTitle: 'Page Not Found',
      notFoundDesc: 'The page you requested could not be found.',
      backHomeBtn: 'Return to Home',
    },
    footer: {
      tagline:
        'Trustworthy local contracting for painting, Duco/PU polishing, furniture, carpentry, interior furnishing, and repair work.',
      linksTitle: 'Navigation',
      connectTitle: 'Direct Links',
      manualNote: 'Each button opens your chosen app so you can review and send messages or call directly.',
      whatsappLabel: 'WhatsApp: +91 98217 42695',
      emailLabel: 'Email: mnabi98217@gmail.com',
      instagramLabel: 'Instagram (@mcontractactor)',
      replayWelcome: 'Replay Welcome Animation',
      copyright: '© 2026 M N CONSTRUCTION AND PAINT WORKS. Transparent local contracting website.',
    },
    common: {
      sqFtUnit: 'sq ft',
      copy: 'Copy',
      copied: 'Copied',
      emailAddressLabel: 'Email address:',
      whatsappNumberDisplay: '+91 98217 42695',
    },
  },
};
