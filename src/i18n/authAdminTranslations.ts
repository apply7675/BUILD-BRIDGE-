import type { Language } from '../types';

export interface AuthAdminTranslations {
  nav: {
    signIn: string;
    myAccount: string;
    adminPanel: string;
    signOut: string;
  };
  setupBanner: {
    title: string;
    body: string;
    adminLockedTitle: string;
    adminLockedBody: string;
  };
  authPage: {
    title: string;
    subtitle: string;
    tabs: {
      signIn: string;
      signUp: string;
      reset: string;
    };
    fields: {
      fullName: string;
      businessName: string;
      email: string;
      password: string;
      userType: string;
      city: string;
      state: string;
      phoneOptional: string;
      servicesOffered: string;
      serviceAreas: string;
      experienceYears: string;
      languagesSpoken: string;
      bio: string;
      publishDirectoryOptIn: string;
      showPhonePublicOptIn: string;
      showEmailPublicOptIn: string;
      privacyCustomerNote: string;
    };
    submitSignIn: string;
    submitSignUp: string;
    submitReset: string;
    resetSuccess: string;
    signUpSuccessConfirmEmail: string;
    signUpSuccessLoggedIn: string;
    signInSuccess: string;
    neverPasswordNote: string;
    errors: {
      name: string;
      email: string;
      password: string;
      city: string;
      proServices: string;
      authFailed: string;
    };
  };
  directoryExtras: {
    searchPlaceholder: string;
    filterSpecializationPlaceholder: string;
    filterServiceLabel: string;
    filterCityPlaceholder: string;
    filterExperienceLabel: string;
    filterLanguageLabel: string;
    filterAvailabilityLabel: string;
    allOption: string;
    expAny: string;
    exp3: string;
    exp5: string;
    exp10: string;
    badges: {
      new_profile: string;
      not_yet_verified: string;
      verified: string;
      featured: string;
    };
    tabBriefs: string;
    briefsTitle: string;
    briefsSubtitle: string;
    briefsEmpty: string;
    reportBtn: string;
    reportModalTitle: string;
    reportReasonLabel: string;
    reportDetailsLabel: string;
    reportSubmitBtn: string;
    reportSuccess: string;
    reportCancelBtn: string;
    languagesLabel: string;
    availabilityLabel: string;
    reviewsHeading: string;
    noReviewsYet: string;
    liveProfilesBadge: string;
    demoFallbackNotice: string;
  };
  dashboard: {
    titleCustomer: string;
    titlePro: string;
    subtitle: string;
    notSignedInTitle: string;
    notSignedInBody: string;
    goToAuthBtn: string;
    adminLinkBanner: string;
    openAdminBtn: string;
    tabs: {
      profile: string;
      requests: string;
      portfolio: string;
      account: string;
    };
    profileSaved: string;
    saveProfileBtn: string;
    visibilitySectionTitle: string;
    publishToggleLabel: string;
    showPhoneToggleLabel: string;
    showEmailToggleLabel: string;
    unpublishHelp: string;
    privateDetailsTitle: string;
    privateDetailsNote: string;
    homeAddressLabel: string;
    credentialsLabel: string;
    uploadPrivateDocLabel: string;
    privateDocsUploaded: string;
    customerRequestsTitle: string;
    proAssignedTitle: string;
    noRequestsYet: string;
    shareContactToggle: string;
    publicBriefToggle: string;
    publicBriefExplain: string;
    reviewSectionTitle: string;
    reviewEligibleNote: string;
    reviewRatingLabel: string;
    reviewCommentLabel: string;
    submitReviewBtn: string;
    reviewSubmitted: string;
    proPortfolioTitle: string;
    addPortfolioBtn: string;
    portfolioTitleHi: string;
    portfolioTitleEn: string;
    portfolioCategory: string;
    portfolioDescHi: string;
    portfolioDescEn: string;
    portfolioPublishToggle: string;
    portfolioSaved: string;
    deleteRequestTitle: string;
    deleteRequestBody: string;
    deleteRequestBtn: string;
    deleteRequestedNotice: string;
    signOutBtn: string;
  };
  admin: {
    title: string;
    subtitle: string;
    accessDeniedTitle: string;
    accessDeniedBody: string;
    allowedEmailsNote: string;
    tabs: {
      overview: string;
      appointments: string;
      profiles: string;
      portfolio: string;
      moderation: string;
      content: string;
      audit: string;
    };
    stats: {
      appointments: string;
      profiles: string;
      portfolio: string;
      openReports: string;
    };
    appointments: {
      statusLabel: string;
      adminNotesLabel: string;
      saveStatusBtn: string;
      archiveBtn: string;
      restoreBtn: string;
      deleteBtn: string;
      confirmDelete: string;
      privateImagesTitle: string;
      publishToPortfolioBtn: string;
      noItems: string;
    };
    profiles: {
      verificationLabel: string;
      featuredLabel: string;
      publishedLabel: string;
      privateCredsTitle: string;
      noCreds: string;
      archiveBtn: string;
      restoreBtn: string;
      deleteBtn: string;
      confirmDelete: string;
    };
    portfolio: {
      createTitle: string;
      publishToggle: string;
      featuredToggle: string;
      archiveBtn: string;
      restoreBtn: string;
      deleteBtn: string;
      confirmDelete: string;
      saveBtn: string;
    };
    moderation: {
      reportsTitle: string;
      reviewsTitle: string;
      resolveBtn: string;
      dismissBtn: string;
      approveReviewBtn: string;
      hideReviewBtn: string;
      removeReviewBtn: string;
      confirmDeleteReview: string;
    };
    content: {
      brandAndContactTitle: string;
      brandNameLabel: string;
      logoUrlLabel: string;
      iconUrlLabel: string;
      whatsappLabel: string;
      emailLabel: string;
      instagramLabel: string;
      footerHiLabel: string;
      footerEnLabel: string;
      publicNoticeTitle: string;
      showNoticeLabel: string;
      noticeHiLabel: string;
      noticeEnLabel: string;
      textOverridesTitle: string;
      heroTitleHiLabel: string;
      heroTitleEnLabel: string;
      heroDescHiLabel: string;
      heroDescEnLabel: string;
      saveContentBtn: string;
      savedSuccess: string;
    };
    audit: {
      title: string;
      empty: string;
    };
  };
}

export const AUTH_ADMIN_TRANSLATIONS: Record<Language, AuthAdminTranslations> = {
  hi: {
    nav: {
      signIn: 'साइन इन / जुड़ें',
      myAccount: 'मेरा खाता',
      adminPanel: 'एडमिन पैनल',
      signOut: 'साइन आउट',
    },
    setupBanner: {
      title: 'Supabase कॉन्फ़िगरेशन आवश्यक (डेमो / लिंक-आधारित मोड सक्रिय)',
      body: 'अभी Supabase URL और Anon Key सेट नहीं हैं। इसलिए नया खाता बनाना, लॉगिन, खोज योग्य लाइव निर्देशिका, अपॉइंटमेंट डेटाबेस स्टोरेज और सुरक्षित एडमिन पैनल सक्रिय नहीं हैं — नीचे डेमो टेम्पलेट व लिंक-आधारित संपर्क दिखाया जा रहा है।',
      adminLockedTitle: 'सुरक्षित एडमिन पैनल लॉक है (Supabase आवश्यक)',
      adminLockedBody:
        'Supabase Auth और Row Level Security कॉन्फ़िगर किए बिना एडमिन पैनल नहीं खोला जा सकता। हम बिना वास्तविक डेटाबेस सुरक्षा के नकली एडमिन एक्सेस नहीं दिखाते। सेटअप के लिए README देखें।',
    },
    authPage: {
      title: 'M N CONSTRUCTION AND PAINT WORKS खाता — साइन इन या नया पंजीकरण',
      subtitle:
        'ग्राहक, आर्किटेक्ट, इंजीनियर, कॉन्ट्रैक्टर, बिल्डर, पेंटर, पॉलिश, वुडवर्क, फर्नीचर, इंटीरियर और लाइटिंग विशेषज्ञ यहाँ अपना सुरक्षित खाता बना सकते हैं।',
      tabs: {
        signIn: 'साइन इन (Login)',
        signUp: 'नया खाता बनाएँ (Sign Up)',
        reset: 'पासवर्ड रीसेट',
      },
      fields: {
        fullName: 'पूरा नाम *',
        businessName: 'फ़र्म / स्टूडियो का नाम (वैकल्पिक)',
        email: 'ईमेल पता *',
        password: 'पासवर्ड (कम से कम 6 अक्षर) *',
        userType: 'आपकी भूमिका / श्रेणी *',
        city: 'शहर *',
        state: 'राज्य *',
        phoneOptional: 'फ़ोन / WhatsApp नंबर (वैकल्पिक — डिफ़ॉल्ट रूप से निजी)',
        servicesOffered: 'प्रदान की जाने वाली सेवाएँ *',
        serviceAreas: 'सेवा क्षेत्र (कॉमा से अलग लिखें, जैसे: जयपुर, उदयपुर)',
        experienceYears: 'अनुभव (वर्षों में)',
        languagesSpoken: 'बोली जाने वाली भाषाएँ',
        bio: 'संक्षिप्त परिचय व कार्य शैली',
        publishDirectoryOptIn:
          'मैं अपनी प्रोफ़ाइल को सार्वजनिक M N CONSTRUCTION AND PAINT WORKS प्रोफेशनल्स निर्देशिका में प्रकाशित करने की सहमति देता/देती हूँ। (चुने बिना प्रोफ़ाइल छिपी रहेगी)',
        showPhonePublicOptIn:
          'प्रकाशन के बाद मेरा फ़ोन/WhatsApp नंबर सार्वजनिक प्रोफ़ाइल पर दिखाएँ (वैकल्पिक)',
        showEmailPublicOptIn:
          'प्रकाशन के बाद मेरा ईमेल सार्वजनिक प्रोफ़ाइल पर दिखाएँ (वैकल्पिक)',
        privacyCustomerNote:
          'ग्राहक गोपनीयता: आपका नाम, फ़ोन, ईमेल और प्रोजेक्ट विवरण डिफ़ॉल्ट रूप से पूरी तरह निजी रहते हैं और आपको कभी भी प्रोफेशनल्स निर्देशिका में नहीं जोड़ा जाता।',
      },
      submitSignIn: 'साइन इन करें',
      submitSignUp: 'खाता बनाएँ',
      submitReset: 'पासवर्ड रीसेट ईमेल भेजें',
      resetSuccess:
        'यदि यह ईमेल पंजीकृत है, तो पासवर्ड रीसेट लिंक भेजा गया है। कृपया अपना इनबॉक्स देखें।',
      signUpSuccessConfirmEmail:
        'खाता पंजीकृत हो गया है! कृपया साइन इन करने से पहले अपने ईमेल पर आए पुष्टि लिंक (Verify Email) को खोलें।',
      signUpSuccessLoggedIn: 'आपका खाता सफलतापूर्वक बन गया है और प्रोफ़ाइल सेव हो गई है!',
      signInSuccess: 'सफलतापूर्वक साइन इन हो गया।',
      neverPasswordNote:
        'सुरक्षा नियम: WhatsApp या ईमेल लिंक के माध्यम से कभी भी अपना पासवर्ड, OTP या निजी दस्तावेज़ न भेजें।',
      errors: {
        name: 'कृपया कम से कम 2 अक्षरों का पूरा नाम लिखें।',
        email: 'कृपया मान्य ईमेल पता दर्ज करें।',
        password: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
        city: 'कृपया अपना शहर दर्ज करें।',
        proServices: 'प्रोफेशनल पंजीकरण के लिए कृपया कम से कम एक सेवा चुनें।',
        authFailed: 'प्रमाणीकरण असफल रहा। कृपया विवरण जांचें या ईमेल सत्यापन पूरा करें।',
      },
    },
    directoryExtras: {
      searchPlaceholder: 'नाम, शहर या विशेषज्ञता खोजें...',
      filterSpecializationPlaceholder: 'विशेषज्ञता फ़िल्टर (जैसे: 3D, RCC, PU)',
      filterServiceLabel: 'सेवा फ़िल्टर',
      filterCityPlaceholder: 'शहर / राज्य या क्षेत्र',
      filterExperienceLabel: 'न्यूनतम अनुभव',
      filterLanguageLabel: 'भाषा',
      filterAvailabilityLabel: 'उपलब्धता',
      allOption: 'सभी',
      expAny: 'कोई भी अनुभव',
      exp3: '3+ वर्ष',
      exp5: '5+ वर्ष',
      exp10: '10+ वर्ष',
      badges: {
        new_profile: 'नई प्रोफ़ाइल',
        not_yet_verified: 'अभी सत्यापित नहीं',
        verified: 'सत्यापित (Admin Reviewed)',
        featured: 'प्रमुख (Featured)',
      },
      tabBriefs: 'ग्राहक प्रोजेक्ट ब्रीफ़',
      briefsTitle: 'सहमति से प्रकाशित सीमित ग्राहक प्रोजेक्ट ब्रीफ़',
      briefsSubtitle:
        'यहाँ केवल वे ही प्रोजेक्ट विवरण दिखते हैं जिन्हें ग्राहकों ने स्वयं प्रकाशित करने की सहमति दी है — नाम, फ़ोन, ईमेल और सटीक पता हमेशा छिपे रहते हैं।',
      briefsEmpty: 'अभी कोई सार्वजनिक प्रोजेक्ट ब्रीफ़ प्रकाशित नहीं है।',
      reportBtn: 'प्रोफ़ाइल रिपोर्ट करें',
      reportModalTitle: 'प्रोफ़ाइल / सामग्री की रिपोर्ट करें',
      reportReasonLabel: 'रिपोर्ट का कारण *',
      reportDetailsLabel: 'अतिरिक्त विवरण',
      reportSubmitBtn: 'रिपोर्ट सबमिट करें',
      reportSuccess: 'रिपोर्ट सुरक्षित रूप से एडमिन समीक्षा के लिए दर्ज हो गई है।',
      reportCancelBtn: 'रद्द करें',
      languagesLabel: 'भाषाएँ:',
      availabilityLabel: 'उपलब्धता:',
      reviewsHeading: 'पुष्ट प्रोजेक्ट समीक्षाएँ',
      noReviewsYet: 'अभी कोई स्वीकृत समीक्षा उपलब्ध नहीं है।',
      liveProfilesBadge: 'लाइव डेटाबेस प्रोफ़ाइल्स',
      demoFallbackNotice:
        'Supabase कॉन्फ़िगर न होने के कारण केवल संरचनात्मक डेमो सूचियाँ दिख रही हैं — कोई डेटा सेव या लाइव खोजा नहीं जा रहा।',
    },
    dashboard: {
      titleCustomer: 'ग्राहक डैशबोर्ड',
      titlePro: 'प्रोफेशनल डैशबोर्ड',
      subtitle: 'अपनी प्रोफ़ाइल, दृश्यता, अपॉइंटमेंट अनुरोध और खाता नियंत्रण यहाँ प्रबंधित करें।',
      notSignedInTitle: 'अपने डैशबोर्ड तक पहुँचने के लिए साइन इन करें',
      notSignedInBody:
        'अपनी प्रोफ़ाइल अपडेट करने, अपॉइंटमेंट स्थिति देखने या गोपनीयता नियंत्रित करने के लिए कृपया साइन इन करें।',
      goToAuthBtn: 'साइन इन / नया खाता पेज खोलें',
      adminLinkBanner: 'आप एक स्वीकृत एडमिन खाते से साइन इन हैं।',
      openAdminBtn: 'सुरक्षित एडमिन पैनल खोलें',
      tabs: {
        profile: 'मेरी प्रोफ़ाइल व दृश्यता',
        requests: 'मेरे अपॉइंटमेंट / पूछताछ',
        portfolio: 'मेरा पोर्टफोलियो',
        account: 'खाता व सुरक्षा',
      },
      profileSaved: 'प्रोफ़ाइल और दृश्यता सेटिंग्स सफलतापूर्वक सेव हो गईं।',
      saveProfileBtn: 'प्रोफ़ाइल सेव करें',
      visibilitySectionTitle: 'सार्वजनिक प्रकाशन और संपर्क गोपनीयता नियंत्रण',
      publishToggleLabel: 'सार्वजनिक प्रोफेशनल्स निर्देशिका में मेरी प्रोफ़ाइल दिखाएँ',
      showPhoneToggleLabel: 'मेरा फ़ोन/WhatsApp नंबर सार्वजनिक प्रोफ़ाइल पर दिखाएँ',
      showEmailToggleLabel: 'मेरा ईमेल सार्वजनिक प्रोफ़ाइल पर दिखाएँ',
      unpublishHelp:
        'आप किसी भी समय प्रकाशन या संपर्क नंबर छिपा सकते हैं। घर का सटीक पता और निजी प्रमाणपत्र कभी सार्वजनिक नहीं होते।',
      privateDetailsTitle: 'निजी पहचान / प्रमाणपत्र विवरण (केवल एडमिन समीक्षा हेतु)',
      privateDetailsNote:
        'यहाँ दी गई जानकारी और अपलोड किए गए दस्तावेज़ सार्वजनिक पोर्टफोलियो या निर्देशिका में कभी नहीं दिखते — केवल स्वीकृत एडमिन सत्यापन के लिए देख सकते हैं।',
      homeAddressLabel: 'निजी पता (सार्वजनिक रूप से हमेशा छिपा)',
      credentialsLabel: 'पंजीकरण संख्या / प्रमाणपत्र विवरण (केवल एडमिन समीक्षा)',
      uploadPrivateDocLabel: 'निजी पहचान / प्रमाणपत्र दस्तावेज़ जोड़ें (निजी बकेट)',
      privateDocsUploaded: 'अपलोड किए गए निजी दस्तावेज़:',
      customerRequestsTitle: 'मेरे अपॉइंटमेंट अनुरोध',
      proAssignedTitle: 'आपको सौंपे गए ग्राहक पूछताछ अनुरोध',
      noRequestsYet: 'अभी कोई अनुरोध उपलब्ध नहीं है।',
      shareContactToggle: 'सौंपे गए प्रोफेशनल्स को मेरा ईमेल व फ़ोन दिखाएँ',
      publicBriefToggle: 'सीमित प्रोजेक्ट ब्रीफ़ सार्वजनिक करें (नाम/संपर्क के बिना)',
      publicBriefExplain:
        'चालू करने पर केवल शहर, राज्य, सेवाएँ, क्षेत्रफल, बजट दायरा और विवरण दिखेंगे — आपका नाम, फ़ोन, ईमेल और सटीक पता हमेशा निजी रहेंगे।',
      reviewSectionTitle: 'पुष्ट / पूर्ण प्रोजेक्ट पर समीक्षा लिखें',
      reviewEligibleNote: 'समीक्षा केवल तभी लिखी जा सकती है जब एडमिन द्वारा अपॉइंटमेंट Confirmed या Completed किया गया हो।',
      reviewRatingLabel: 'रेटिंग (1–5)',
      reviewCommentLabel: 'आपका अनुभव',
      submitReviewBtn: 'समीक्षा सबमिट करें',
      reviewSubmitted: 'आपकी समीक्षा एडमिन मॉडरेशन के लिए भेज दी गई है।',
      proPortfolioTitle: 'प्रोफ़ाइल पोर्टफोलियो प्रोजेक्ट प्रबंधित करें',
      addPortfolioBtn: 'नया पोर्टफोलियो प्रोजेक्ट जोड़ें',
      portfolioTitleHi: 'शीर्षक (हिंदी)',
      portfolioTitleEn: 'शीर्षक (English)',
      portfolioCategory: 'श्रेणी',
      portfolioDescHi: 'विवरण (हिंदी)',
      portfolioDescEn: 'विवरण (English)',
      portfolioPublishToggle: 'प्रकाशित करें',
      portfolioSaved: 'पोर्टफोलियो प्रोजेक्ट सेव हो गया।',
      deleteRequestTitle: 'खाता या प्रोफ़ाइल हटाने का अनुरोध',
      deleteRequestBody:
        'यदि आप अपनी प्रोफ़ाइल हटाना या बंद करना चाहते हैं, तो नीचे अनुरोध दर्ज करें। आपकी प्रोफ़ाइल तुरंत निर्देशिका से छिपा दी जाएगी और एडमिन समीक्षा हेतु चिन्हित होगी।',
      deleteRequestBtn: 'प्रोफ़ाइल छिपाएँ और हटाने का अनुरोध दर्ज करें',
      deleteRequestedNotice: 'हटाने का अनुरोध दर्ज कर लिया गया है और प्रोफ़ाइल छिपा दी गई है।',
      signOutBtn: 'साइन आउट करें',
    },
    admin: {
      title: 'M N CONSTRUCTION AND PAINT WORKS सुरक्षित एडमिन पैनल',
      subtitle:
        'केवल सत्यापित एडमिन ईमेल (applygov9@gmail.com और mnabi98217@gmail.com) द्वारा नियंत्रित। सभी परिवर्तन ऑडिट लॉग में दर्ज होते हैं।',
      accessDeniedTitle: 'एडमिन अनुमति अस्वीकृत (Access Denied)',
      accessDeniedBody:
        'यह पैनल केवल डेटाबेस में स्वीकृत दो एडमिन खातों के लिए सुरक्षित है। साधारण ग्राहक या प्रोफेशनल खाते यहाँ प्रवेश नहीं कर सकते।',
      allowedEmailsNote: 'अनुमत एडमिन ईमेल: applygov9@gmail.com, mnabi98217@gmail.com',
      tabs: {
        overview: 'सारांश',
        appointments: 'अपॉइंटमेंट',
        profiles: 'प्रोफ़ाइल व सत्यापन',
        portfolio: 'पोर्टफोलियो',
        moderation: 'रिपोर्ट व समीक्षाएँ',
        content: 'वेबसाइट टेक्स्ट व सेटिंग्स',
        audit: 'ऑडिट लॉग',
      },
      stats: {
        appointments: 'कुल अपॉइंटमेंट',
        profiles: 'कुल प्रोफ़ाइल',
        portfolio: 'पोर्टफोलियो प्रविष्टियाँ',
        openReports: 'खुली रिपोर्ट',
      },
      appointments: {
        statusLabel: 'स्थिति अपडेट करें',
        adminNotesLabel: 'एडमिन आंतरिक नोट्स',
        saveStatusBtn: 'स्थिति सेव करें',
        archiveBtn: 'आर्काइव करें',
        restoreBtn: 'पुनर्स्थापित करें',
        deleteBtn: 'स्थायी रूप से हटाएँ',
        confirmDelete: 'क्या आप वाकई इस अपॉइंटमेंट को स्थायी रूप से हटाना चाहते हैं? पहले आर्काइव करना सुरक्षित विकल्प है।',
        privateImagesTitle: 'ग्राहक द्वारा अपलोड निजी फ़ोटो (तब तक निजी जब तक एडमिन पोर्टफोलियो में न जोड़ें)',
        publishToPortfolioBtn: 'पोर्टफोलियो में ड्राफ़्ट के रूप में जोड़ें',
        noItems: 'कोई अपॉइंटमेंट अनुरोध नहीं मिला।',
      },
      profiles: {
        verificationLabel: 'सत्यापन स्थिति',
        featuredLabel: 'Featured सूची',
        publishedLabel: 'सार्वजनिक प्रकाशित',
        privateCredsTitle: 'निजी प्रमाणपत्र / दस्तावेज़ (केवल एडमिन)',
        noCreds: 'कोई निजी प्रमाणपत्र दर्ज नहीं।',
        archiveBtn: 'आर्काइव',
        restoreBtn: 'पुनर्स्थापित',
        deleteBtn: 'स्थायी हटाएँ',
        confirmDelete: 'क्या आप वाकई इस प्रोफ़ाइल को स्थायी रूप से हटाना चाहते हैं?',
      },
      portfolio: {
        createTitle: 'नया पोर्टफोलियो प्रोजेक्ट जोड़ें',
        publishToggle: 'सार्वजनिक प्रकाशित',
        featuredToggle: 'प्रमुख (Featured)',
        archiveBtn: 'आर्काइव',
        restoreBtn: 'पुनर्स्थापित',
        deleteBtn: 'स्थायी हटाएँ',
        confirmDelete: 'क्या आप वाकई इस पोर्टफोलियो प्रविष्टि को स्थायी रूप से हटाना चाहते हैं?',
        saveBtn: 'प्रोजेक्ट सेव करें',
      },
      moderation: {
        reportsTitle: 'उपयोगकर्ता रिपोर्ट कतार',
        reviewsTitle: 'समीक्षा मॉडरेशन',
        resolveBtn: 'सुलझाएँ (Resolve)',
        dismissBtn: 'ख़ारिज करें (Dismiss)',
        approveReviewBtn: 'स्वीकृत करें',
        hideReviewBtn: 'छिपाएँ',
        removeReviewBtn: 'हटाएँ',
        confirmDeleteReview: 'क्या आप वाकई यह समीक्षा हटाना चाहते हैं?',
      },
      content: {
        brandAndContactTitle: 'ब्रांड, लोगो, संपर्क लिंक और फ़ुटर',
        brandNameLabel: 'ब्रांड नाम',
        logoUrlLabel: 'कस्टम लोगो URL (खाली रहने पर SVG लोगो दिखेगा)',
        iconUrlLabel: 'ऐप आइकन URL',
        whatsappLabel: 'WhatsApp नंबर (अंकों में, जैसे 919821742695)',
        emailLabel: 'ईमेल पता',
        instagramLabel: 'Instagram लिंक',
        footerHiLabel: 'फ़ुटर विवरण (हिंदी)',
        footerEnLabel: 'फ़ुटर विवरण (English)',
        publicNoticeTitle: 'सार्वजनिक सूचना बैनर (Public Notice)',
        showNoticeLabel: 'होम पेज पर सार्वजनिक सूचना दिखाएँ',
        noticeHiLabel: 'सूचना संदेश (हिंदी)',
        noticeEnLabel: 'सूचना संदेश (English)',
        textOverridesTitle: 'मुख्य वेबसाइट टेक्स्ट और हिंदी/अंग्रेज़ी अनुवाद अपडेट',
        heroTitleHiLabel: 'होम मुख्य शीर्षक (हिंदी)',
        heroTitleEnLabel: 'होम मुख्य शीर्षक (English)',
        heroDescHiLabel: 'होम उप-विवरण (हिंदी)',
        heroDescEnLabel: 'होम उप-विवरण (English)',
        saveContentBtn: 'वेबसाइट सेटिंग्स सेव करें',
        savedSuccess: 'वेबसाइट सेटिंग्स और ऑडिट लॉग सफलतापूर्वक अपडेट हो गए।',
      },
      audit: {
        title: 'एडमिन परिवर्तन ऑडिट लॉग',
        empty: 'अभी कोई ऑडिट प्रविष्टि नहीं है।',
      },
    },
  },
  en: {
    nav: {
      signIn: 'Sign In / Join',
      myAccount: 'My Account',
      adminPanel: 'Admin Panel',
      signOut: 'Sign Out',
    },
    setupBanner: {
      title: 'Supabase Setup Required (Demo & Link-Only Mode Active)',
      body: 'Supabase URL and Anon Key are not configured yet. Account registration, sign-in, live directory search, appointment database storage, and the secure admin panel are disabled until configured — sample templates and link-only contact remain active below.',
      adminLockedTitle: 'Admin Panel Locked (Supabase Configuration Required)',
      adminLockedBody:
        'The admin panel cannot be unlocked without live Supabase Authentication and Row Level Security. We never simulate fake admin protection without a real database. Follow the README guide to configure Supabase.',
    },
    authPage: {
      title: 'M N CONSTRUCTION AND PAINT WORKS Account — Sign In or Register',
      subtitle:
        'Customers, architects, engineers, contractors, builders, painters, polishers, woodwork, furniture, interior, and lighting professionals can create an account below.',
      tabs: {
        signIn: 'Sign In',
        signUp: 'Create Account',
        reset: 'Reset Password',
      },
      fields: {
        fullName: 'Full Name *',
        businessName: 'Business / Studio Name (optional)',
        email: 'Email Address *',
        password: 'Password (min 6 characters) *',
        userType: 'Account / User Type *',
        city: 'City *',
        state: 'State *',
        phoneOptional: 'Phone / WhatsApp Number (optional — kept private by default)',
        servicesOffered: 'Services Offered *',
        serviceAreas: 'Service Areas (comma-separated, e.g., Bengaluru, Mysuru)',
        experienceYears: 'Experience (years)',
        languagesSpoken: 'Languages Spoken',
        bio: 'Short Biography & Work Approach',
        publishDirectoryOptIn:
          'I agree to publish my profile in the public M N CONSTRUCTION AND PAINT WORKS Professionals Directory. (Remains hidden unless checked)',
        showPhonePublicOptIn:
          'Show my phone/WhatsApp link publicly once published (optional)',
        showEmailPublicOptIn:
          'Show my email address publicly once published (optional)',
        privacyCustomerNote:
          'Customer Privacy: Your name, phone, email, and project details stay strictly private by default, and customers are never listed in the professional directory.',
      },
      submitSignIn: 'Sign In',
      submitSignUp: 'Create Account',
      submitReset: 'Send Password Reset Email',
      resetSuccess:
        'If an account exists for that email, a password reset link has been sent. Please check your inbox.',
      signUpSuccessConfirmEmail:
        'Account registered! Please open the verification link sent to your email before signing in.',
      signUpSuccessLoggedIn: 'Account created and profile saved successfully!',
      signInSuccess: 'Signed in successfully.',
      neverPasswordNote:
        'Security note: Never enter passwords, OTPs, or private identity documents into WhatsApp or email links.',
      errors: {
        name: 'Please enter your full name (at least 2 characters).',
        email: 'Please enter a valid email address.',
        password: 'Password must be at least 6 characters long.',
        city: 'Please enter your city.',
        proServices: 'Please select at least one service offered for a professional profile.',
        authFailed: 'Authentication failed. Please check your credentials or verify your email first.',
      },
    },
    directoryExtras: {
      searchPlaceholder: 'Search name, city, or specialization...',
      filterSpecializationPlaceholder: 'Filter specialization (e.g., 3D, RCC, PU)',
      filterServiceLabel: 'Service Filter',
      filterCityPlaceholder: 'City / state or area',
      filterExperienceLabel: 'Min Experience',
      filterLanguageLabel: 'Language',
      filterAvailabilityLabel: 'Availability',
      allOption: 'All',
      expAny: 'Any experience',
      exp3: '3+ years',
      exp5: '5+ years',
      exp10: '10+ years',
      badges: {
        new_profile: 'New profile',
        not_yet_verified: 'Not yet verified',
        verified: 'Verified (Admin Reviewed)',
        featured: 'Featured',
      },
      tabBriefs: 'Customer Project Briefs',
      briefsTitle: 'Opt-In Limited Customer Project Briefs',
      briefsSubtitle:
        'Only non-personal project summaries explicitly published by customers appear here — names, phone numbers, emails, and exact addresses stay strictly hidden.',
      briefsEmpty: 'No public customer project briefs are currently listed.',
      reportBtn: 'Report Profile',
      reportModalTitle: 'Report Profile or Listing',
      reportReasonLabel: 'Reason *',
      reportDetailsLabel: 'Details',
      reportSubmitBtn: 'Submit Report',
      reportSuccess: 'Report submitted for admin moderation review.',
      reportCancelBtn: 'Cancel',
      languagesLabel: 'Languages:',
      availabilityLabel: 'Availability:',
      reviewsHeading: 'Confirmed Project Reviews',
      noReviewsYet: 'No approved reviews yet.',
      liveProfilesBadge: 'Live Directory Profiles',
      demoFallbackNotice:
        'Showing structural demo templates because Supabase is not configured yet — profiles are not saved or live-searchable yet.',
    },
    dashboard: {
      titleCustomer: 'Customer Dashboard',
      titlePro: 'Professional Dashboard',
      subtitle: 'Manage your profile, visibility controls, appointment requests, and account settings.',
      notSignedInTitle: 'Sign In to Access Your Dashboard',
      notSignedInBody:
        'Please sign in to edit your profile, control public visibility, or track your appointment requests.',
      goToAuthBtn: 'Go to Sign In / Register',
      adminLinkBanner: 'You are signed in with an approved administrator account.',
      openAdminBtn: 'Open Private Admin Panel',
      tabs: {
        profile: 'Profile & Visibility',
        requests: 'Appointments & Enquiries',
        portfolio: 'Portfolio Projects',
        account: 'Account & Deletion',
      },
      profileSaved: 'Profile and privacy settings saved successfully.',
      saveProfileBtn: 'Save Profile Changes',
      visibilitySectionTitle: 'Directory Publication & Contact Privacy Controls',
      publishToggleLabel: 'Publish my profile in the public Professionals Directory',
      showPhoneToggleLabel: 'Show my phone/WhatsApp number publicly on my profile',
      showEmailToggleLabel: 'Show my email address publicly on my profile',
      unpublishHelp:
        'You can unpublish your profile or hide your contact details at any time. Exact home addresses and private documents are never shown publicly.',
      privateDetailsTitle: 'Private Credentials & Documents (Admin Review Only)',
      privateDetailsNote:
        'Details and files entered here are stored strictly for private admin verification and are never visible on public pages or portfolio galleries.',
      homeAddressLabel: 'Private Home / Office Address (never public)',
      credentialsLabel: 'Certifications / Registration Details (admin review only)',
      uploadPrivateDocLabel: 'Upload Private Credential / ID Document (Private Bucket)',
      privateDocsUploaded: 'Uploaded private documents:',
      customerRequestsTitle: 'My Appointment Requests',
      proAssignedTitle: 'Enquiries Explicitly Assigned to You',
      noRequestsYet: 'No enquiries found yet.',
      shareContactToggle: 'Share my email & phone with assigned professionals',
      publicBriefToggle: 'Publish limited project brief (no contact details)',
      publicBriefExplain:
        'When enabled, only city, state, services, area, budget band, and description are shown — your name, phone, email, and exact address remain strictly private.',
      reviewSectionTitle: 'Write a Review for a Confirmed / Completed Appointment',
      reviewEligibleNote:
        'Reviews are unlocked only once an admin marks your appointment Confirmed or Completed.',
      reviewRatingLabel: 'Rating (1–5)',
      reviewCommentLabel: 'Review Comment',
      submitReviewBtn: 'Submit Review',
      reviewSubmitted: 'Review submitted for admin moderation.',
      proPortfolioTitle: 'Manage Your Portfolio Projects',
      addPortfolioBtn: 'Add Portfolio Project',
      portfolioTitleHi: 'Project Title (Hindi)',
      portfolioTitleEn: 'Project Title (English)',
      portfolioCategory: 'Category',
      portfolioDescHi: 'Description (Hindi)',
      portfolioDescEn: 'Description (English)',
      portfolioPublishToggle: 'Publish project',
      portfolioSaved: 'Portfolio project saved.',
      deleteRequestTitle: 'Account & Profile Deletion Request',
      deleteRequestBody:
        'Need to remove your profile? Submitting a request immediately hides your public directory listing and flags your account for administrator deletion.',
      deleteRequestBtn: 'Hide Profile & Request Deletion',
      deleteRequestedNotice: 'Deletion requested and public profile hidden.',
      signOutBtn: 'Sign Out',
    },
    admin: {
      title: 'M N CONSTRUCTION AND PAINT WORKS Private Admin Panel',
      subtitle:
        'Restricted strictly to verified administrator accounts (applygov9@gmail.com and mnabi98217@gmail.com). Important actions are audit logged.',
      accessDeniedTitle: 'Administrator Access Required',
      accessDeniedBody:
        'Only authenticated, email-verified accounts matching the protected database admin allowlist can open or modify admin resources.',
      allowedEmailsNote: 'Approved admin accounts: applygov9@gmail.com, mnabi98217@gmail.com',
      tabs: {
        overview: 'Overview',
        appointments: 'Appointments',
        profiles: 'Profiles & Verification',
        portfolio: 'Portfolio',
        moderation: 'Reports & Reviews',
        content: 'Site Text & Settings',
        audit: 'Audit Log',
      },
      stats: {
        appointments: 'Total Appointments',
        profiles: 'Registered Profiles',
        portfolio: 'Portfolio Entries',
        openReports: 'Open Reports',
      },
      appointments: {
        statusLabel: 'Update Status',
        adminNotesLabel: 'Internal Admin Notes',
        saveStatusBtn: 'Save Status',
        archiveBtn: 'Archive',
        restoreBtn: 'Restore',
        deleteBtn: 'Delete Permanently',
        confirmDelete:
          'Permanently delete this appointment? Archiving first is recommended so records can still be restored.',
        privateImagesTitle: 'Private Uploaded Enquiry Images (kept private unless published to portfolio)',
        publishToPortfolioBtn: 'Create Portfolio Draft From Enquiry',
        noItems: 'No appointments found.',
      },
      profiles: {
        verificationLabel: 'Verification Status',
        featuredLabel: 'Featured Listing',
        publishedLabel: 'Public Directory Published',
        privateCredsTitle: 'Private Credentials / Documents (Admin Only)',
        noCreds: 'No private credentials submitted.',
        archiveBtn: 'Archive',
        restoreBtn: 'Restore',
        deleteBtn: 'Delete Permanently',
        confirmDelete: 'Permanently delete this profile record?',
      },
      portfolio: {
        createTitle: 'Add Portfolio Project',
        publishToggle: 'Published',
        featuredToggle: 'Featured',
        archiveBtn: 'Archive',
        restoreBtn: 'Restore',
        deleteBtn: 'Delete Permanently',
        confirmDelete: 'Permanently delete this portfolio project?',
        saveBtn: 'Save Project',
      },
      moderation: {
        reportsTitle: 'Submitted Reports',
        reviewsTitle: 'Review Moderation',
        resolveBtn: 'Resolve',
        dismissBtn: 'Dismiss',
        approveReviewBtn: 'Approve',
        hideReviewBtn: 'Hide',
        removeReviewBtn: 'Remove',
        confirmDeleteReview: 'Permanently delete this review?',
      },
      content: {
        brandAndContactTitle: 'Brand, Logo, Contact Links & Footer',
        brandNameLabel: 'Brand Name',
        logoUrlLabel: 'Custom Logo URL (leave blank for built-in SVG logo)',
        iconUrlLabel: 'App Icon URL',
        whatsappLabel: 'WhatsApp Digits (e.g., 919821742695)',
        emailLabel: 'Owner Email',
        instagramLabel: 'Instagram URL',
        footerHiLabel: 'Footer Tagline (Hindi)',
        footerEnLabel: 'Footer Tagline (English)',
        publicNoticeTitle: 'Public Site Notice Banner',
        showNoticeLabel: 'Show public notice banner on Home page',
        noticeHiLabel: 'Notice Message (Hindi)',
        noticeEnLabel: 'Notice Message (English)',
        textOverridesTitle: 'Website Text & Hindi/English Translation Overrides',
        heroTitleHiLabel: 'Home Hero Headline (Hindi)',
        heroTitleEnLabel: 'Home Hero Headline (English)',
        heroDescHiLabel: 'Home Hero Description (Hindi)',
        heroDescEnLabel: 'Home Hero Description (English)',
        saveContentBtn: 'Save Site Settings',
        savedSuccess: 'Site settings updated and recorded in the audit log.',
      },
      audit: {
        title: 'Admin Audit Trail',
        empty: 'No admin audit logs recorded yet.',
      },
    },
  },
};
