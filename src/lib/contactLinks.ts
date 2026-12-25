import {
  ALL_SERVICES,
  PROFESSIONAL_ROLE_LIST,
  SITE_CONTACT,
  TIME_SLOTS,
} from '../config/siteConfig';
import type {
  AppointmentRequestData,
  Language,
  ProfessionalJoinRequestData,
} from '../types';

export function generateReferenceId(prefix = 'MN'): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${y}${m}${d}-${rand}`;
}

export function formatServicesList(
  serviceIds: AppointmentRequestData['services'],
  customNote: string,
  lang: Language,
): string {
  const labels = serviceIds.map((id) => {
    const found = ALL_SERVICES.find((s) => s.id === id);
    return found ? found[lang] : id;
  });
  if (serviceIds.includes('other') && customNote.trim()) {
    labels.push(
      lang === 'hi'
        ? `कस्टम विवरण: ${customNote.trim().slice(0, 80)}`
        : `Custom: ${customNote.trim().slice(0, 80)}`,
    );
  }
  return labels.join(', ');
}

export function formatTimeSlotLabel(slotId: string, lang: Language): string {
  const found = TIME_SLOTS.find((s) => s.id === slotId);
  return found ? found[lang] : slotId;
}

export function buildAppointmentWhatsAppUrl(
  data: AppointmentRequestData,
  lang: Language,
  customDigits?: string,
): string {
  const digits = (customDigits || SITE_CONTACT.whatsappDigits).replace(/[^\d]/g, '');
  const servicesStr = formatServicesList(data.services, data.customServiceNote, lang);
  const slotStr = formatTimeSlotLabel(data.preferredTimeSlot, lang);
  const addLine = (label: string, val?: string | number | null) => {
    const clean = val === undefined || val === null ? '' : String(val).trim();
    return clean ? `${label}: ${clean}` : null;
  };

  const uploadedList = data.uploadedAttachments || [];
  const fileSummary =
    uploadedList.length > 0
      ? uploadedList
          .slice(0, 5)
          .map((f) => (f.signedUrl ? `${f.name} (${f.signedUrl})` : f.name))
          .join('; ')
      : data.localImageCount > 0
        ? lang === 'hi'
          ? `${data.localImageCount} फ़ाइल (कृपया इस चैट में मैन्युअल अटैच करें)`
          : `${data.localImageCount} file(s) — will attach manually`
        : '';

  const locationParts = [
    data.locationText,
    data.city,
    data.state,
    data.country,
    data.pincode ? `PIN ${data.pincode}` : '',
  ]
    .map((p) => (p || '').trim())
    .filter(Boolean)
    .join(', ');

  const lines =
    lang === 'hi'
      ? [
          `नमस्ते M N CONSTRUCTION AND PAINT WORKS, प्रोजेक्ट पूछताछ (${data.referenceNumber}):`,
          addLine('नाम', data.customerName),
          addLine('फ़ोन/WhatsApp', data.whatsappNumber || data.phone),
          addLine('ईमेल', data.email),
          addLine('साइट स्थान', locationParts),
          addLine('Google Maps', data.mapsLink),
          addLine('प्रॉपर्टी प्रकार', data.propertyType),
          addLine('सेवाएँ', servicesStr),
          addLine('प्लॉट/बिल्ट-अप एरिया', [data.plotArea ? `Plot ${data.plotArea}` : '', data.areaSqFt ? `${data.areaSqFt} sq ft` : ''].filter(Boolean).join(' | ')),
          addLine('मंजिलें', data.floors),
          addLine('अनुमानित बजट', data.budgetRange),
          addLine('साइट विज़िट अनुरोध', data.preferredDate ? `${data.preferredDate} (${slotStr}) — पुष्टि प्रतीक्षित` : ''),
          addLine('शुरू करने की समय-सीमा', data.expectedStartDate),
          addLine('प्राथमिकता', data.urgency),
          addLine('सामग्री पसंद', data.materialPreferences),
          addLine('फ़ाइलें/फ़ोटो', fileSummary),
          addLine('विवरण', data.description.trim().slice(0, 220)),
          addLine('विशेष नोट', data.specialNotes),
        ]
      : [
          `Hello M N CONSTRUCTION AND PAINT WORKS, Project Enquiry (${data.referenceNumber}):`,
          addLine('Name', data.customerName),
          addLine('Phone/WhatsApp', data.whatsappNumber || data.phone),
          addLine('Email', data.email),
          addLine('Site Location', locationParts),
          addLine('Google Maps', data.mapsLink),
          addLine('Property Type', data.propertyType),
          addLine('Services', servicesStr),
          addLine('Area', [data.plotArea ? `Plot ${data.plotArea}` : '', data.areaSqFt ? `${data.areaSqFt} sq ft` : ''].filter(Boolean).join(' | ')),
          addLine('Floors', data.floors),
          addLine('Budget Range', data.budgetRange),
          addLine('Site Visit Request', data.preferredDate ? `${data.preferredDate} (${slotStr}) — confirmation pending` : ''),
          addLine('Expected Start', data.expectedStartDate),
          addLine('Urgency', data.urgency),
          addLine('Material Pref.', data.materialPreferences),
          addLine('Attachments', fileSummary),
          addLine('Summary', data.description.trim().slice(0, 220)),
          addLine('Notes', data.specialNotes),
        ];

  const text = lines.filter((l): l is string => Boolean(l)).join('\n');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildAppointmentMailtoUrl(
  data: AppointmentRequestData,
  lang: Language,
  customEmail?: string,
): string {
  const recipient = customEmail || SITE_CONTACT.ownerEmail;
  const servicesStr = formatServicesList(data.services, data.customServiceNote, lang);
  const slotStr = formatTimeSlotLabel(data.preferredTimeSlot, lang);

  const subject =
    lang === 'hi'
      ? `M N CONSTRUCTION AND PAINT WORKS अपॉइंटमेंट अनुरोध ${data.referenceNumber} — ${data.city}`
      : `M N CONSTRUCTION AND PAINT WORKS Appointment Request ${data.referenceNumber} — ${data.city}`;

  const lines =
    lang === 'hi'
      ? [
          `संदर्भ संख्या: ${data.referenceNumber}`,
          `स्थिति: नया अनुरोध (पुष्टि प्रतीक्षित)`,
          `ग्राहक का नाम: ${data.customerName}`,
          `पसंदीदा संपर्क माध्यम: ${data.preferredContact}`,
          `ईमेल: ${data.email}`,
          data.phone ? `फ़ोन / WhatsApp: ${data.phone}` : null,
          `शहर व राज्य: ${data.city}, ${data.state}`,
          data.locationText ? `साइट स्थान: ${data.locationText}` : null,
          `अनुमानित क्षेत्रफल: ${data.areaSqFt} sq ft`,
          `अनुमानित बजट: ${data.budgetRange}`,
          `पसंदीदा तारीख व समय: ${data.preferredDate} — ${slotStr}`,
          `आवश्यक सेवाएँ: ${servicesStr}`,
          data.selectedProfessionalNames.length > 0
            ? `चयनित प्रोफेशनल्स: ${data.selectedProfessionalNames.join(', ')}`
            : null,
          data.localImageCount > 0
            ? `नोट: मैंने ${data.localImageCount} फ़ोटो चुनी हैं।`
            : null,
          '',
          'प्रोजेक्ट विवरण:',
          data.description.trim(),
        ]
      : [
          `Reference Number: ${data.referenceNumber}`,
          `Status: New request (confirmation pending)`,
          `Customer Name: ${data.customerName}`,
          `Preferred Contact Method: ${data.preferredContact}`,
          `Email: ${data.email}`,
          data.phone ? `Phone / WhatsApp: ${data.phone}` : null,
          `City & State: ${data.city}, ${data.state}`,
          data.locationText ? `Site Area / Locality: ${data.locationText}` : null,
          `Approximate Area: ${data.areaSqFt} sq ft`,
          `Approximate Budget: ${data.budgetRange}`,
          `Preferred Date & Time: ${data.preferredDate} — ${slotStr}`,
          `Services Needed: ${servicesStr}`,
          data.selectedProfessionalNames.length > 0
            ? `Selected Professionals: ${data.selectedProfessionalNames.join(', ')}`
            : null,
          data.localImageCount > 0
            ? `Note: I have ${data.localImageCount} reference photo(s) to attach manually.`
            : null,
          '',
          'Project Description:',
          data.description.trim(),
        ];

  const body = lines.filter((l): l is string => l !== null).join('\n');
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildAppointmentCopyText(
  data: AppointmentRequestData,
  lang: Language,
): string {
  const servicesStr = formatServicesList(data.services, data.customServiceNote, lang);
  const slotStr = formatTimeSlotLabel(data.preferredTimeSlot, lang);
  return [
    `${lang === 'hi' ? 'संदर्भ संख्या' : 'Reference'}: ${data.referenceNumber}`,
    `${lang === 'hi' ? 'नाम' : 'Name'}: ${data.customerName}`,
    `${lang === 'hi' ? 'संपर्क' : 'Preferred Contact'}: ${data.preferredContact} | ${data.email}${data.phone ? ` | ${data.phone}` : ''}`,
    `${lang === 'hi' ? 'स्थान' : 'Location'}: ${data.city}, ${data.state}${data.locationText ? ` (${data.locationText})` : ''}`,
    `${lang === 'hi' ? 'क्षेत्रफल' : 'Area'}: ${data.areaSqFt} sq ft`,
    `${lang === 'hi' ? 'बजट' : 'Budget'}: ${data.budgetRange}`,
    `${lang === 'hi' ? 'अपॉइंटमेंट समय' : 'Preferred Slot'}: ${data.preferredDate} (${slotStr})`,
    `${lang === 'hi' ? 'सेवाएँ' : 'Services'}: ${servicesStr}`,
    data.selectedProfessionalNames.length > 0
      ? `${lang === 'hi' ? 'प्रोफेशनल्स' : 'Professionals'}: ${data.selectedProfessionalNames.join(', ')}`
      : null,
    '',
    `${lang === 'hi' ? 'विवरण' : 'Description'}:`,
    data.description,
  ]
    .filter((l): l is string => l !== null)
    .join('\n');
}

export function buildJoinProfessionalWhatsAppUrl(
  data: ProfessionalJoinRequestData,
  lang: Language,
  customDigits?: string,
): string {
  const digits = (customDigits || SITE_CONTACT.whatsappDigits).replace(/[^\d]/g, '');
  const roleObj = PROFESSIONAL_ROLE_LIST.find((r) => r.id === data.role);
  const roleLabel = roleObj ? roleObj[lang] : data.role;
  const shortSummary = data.portfolioSummary.trim().slice(0, 140);

  const text =
    lang === 'hi'
      ? [
          `नमस्ते M N CONSTRUCTION AND PAINT WORKS, प्रोफेशनल के रूप में जुड़ने का अनुरोध (${data.referenceNumber}):`,
          `नाम: ${data.fullName}${data.businessName ? ` (${data.businessName})` : ''}`,
          `भूमिका: ${roleLabel}`,
          `शहर व क्षेत्र: ${data.city}${data.serviceAreas ? ` | ${data.serviceAreas}` : ''}`,
          data.yearsExperience ? `अनुभव: ${data.yearsExperience} वर्ष` : null,
          `संपर्क लिंक प्रकाशन सहमति: ${data.publishContactConsent ? 'हाँ' : 'नहीं'}`,
          `विवरण: ${shortSummary}`,
        ]
          .filter(Boolean)
          .join('\n')
      : [
          `Hi M N CONSTRUCTION AND PAINT WORKS, Join as a Professional Request (${data.referenceNumber}):`,
          `Name: ${data.fullName}${data.businessName ? ` (${data.businessName})` : ''}`,
          `Role: ${roleLabel}`,
          `Base City / Areas: ${data.city}${data.serviceAreas ? ` | ${data.serviceAreas}` : ''}`,
          data.yearsExperience ? `Experience: ${data.yearsExperience} years` : null,
          `Publish Contact Consent: ${data.publishContactConsent ? 'Yes' : 'No'}`,
          `Summary: ${shortSummary}`,
        ]
          .filter(Boolean)
          .join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildJoinProfessionalMailtoUrl(
  data: ProfessionalJoinRequestData,
  lang: Language,
  customEmail?: string,
): string {
  const recipient = customEmail || SITE_CONTACT.ownerEmail;
  const roleObj = PROFESSIONAL_ROLE_LIST.find((r) => r.id === data.role);
  const roleLabel = roleObj ? roleObj[lang] : data.role;
  const subject =
    lang === 'hi'
      ? `M N CONSTRUCTION AND PAINT WORKS प्रोफेशनल जॉइनिंग अनुरोध ${data.referenceNumber} — ${roleLabel}`
      : `M N CONSTRUCTION AND PAINT WORKS Professional Join Request ${data.referenceNumber} — ${roleLabel}`;

  const body =
    lang === 'hi'
      ? [
          `संदर्भ संख्या: ${data.referenceNumber}`,
          `पूरा नाम: ${data.fullName}`,
          data.businessName ? `फ़र्म का नाम: ${data.businessName}` : null,
          `भूमिका: ${roleLabel}`,
          `मुख्य शहर: ${data.city}`,
          data.serviceAreas ? `सेवा क्षेत्र: ${data.serviceAreas}` : null,
          data.yearsExperience ? `अनुभव: ${data.yearsExperience} वर्ष` : null,
          `ईमेल: ${data.email}`,
          data.phone ? `फ़ोन / WhatsApp: ${data.phone}` : null,
          `प्रोफ़ाइल पर संपर्क लिंक दिखाने की अनुमति: ${data.publishContactConsent ? 'हाँ' : 'नहीं'}`,
          '',
          'कार्य विवरण:',
          data.portfolioSummary.trim(),
        ]
          .filter((l): l is string => l !== null)
          .join('\n')
      : [
          `Reference Number: ${data.referenceNumber}`,
          `Full Name: ${data.fullName}`,
          data.businessName ? `Studio / Firm: ${data.businessName}` : null,
          `Primary Role: ${roleLabel}`,
          `Base City: ${data.city}`,
          data.serviceAreas ? `Service Areas: ${data.serviceAreas}` : null,
          data.yearsExperience ? `Experience: ${data.yearsExperience} years` : null,
          `Email: ${data.email}`,
          data.phone ? `Phone / WhatsApp: ${data.phone}` : null,
          `Consent to publish contact links: ${data.publishContactConsent ? 'Yes' : 'No'}`,
          '',
          'Work & Portfolio Summary:',
          data.portfolioSummary.trim(),
        ]
          .filter((l): l is string => l !== null)
          .join('\n');

  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildContactWhatsAppUrl(params: {
  name: string;
  subject: string;
  message: string;
  lang: Language;
  customDigits?: string;
}): string {
  const digits = (params.customDigits || SITE_CONTACT.whatsappDigits).replace(/[^\d]/g, '');
  const shortMsg = params.message.trim().slice(0, 180);
  const text =
    params.lang === 'hi'
      ? `नमस्ते M N CONSTRUCTION AND PAINT WORKS,\nनाम: ${params.name}\nविषय: ${params.subject}\nसंदेश: ${shortMsg}`
      : `Hello M N CONSTRUCTION AND PAINT WORKS,\nName: ${params.name}\nSubject: ${params.subject}\nMessage: ${shortMsg}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildContactMailtoUrl(params: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  lang: Language;
  customEmail?: string;
}): string {
  const recipient = params.customEmail || SITE_CONTACT.ownerEmail;
  const lines =
    params.lang === 'hi'
      ? [
          `नाम: ${params.name}`,
          `ईमेल: ${params.email}`,
          params.phone ? `फ़ोन: ${params.phone}` : null,
          '',
          params.message.trim(),
        ]
      : [
          `Name: ${params.name}`,
          `Email: ${params.email}`,
          params.phone ? `Phone: ${params.phone}` : null,
          '',
          params.message.trim(),
        ];
  return `mailto:${recipient}?subject=${encodeURIComponent(params.subject)}&body=${encodeURIComponent(lines.filter((l): l is string => l !== null).join('\n'))}`;
}

export function buildGoogleMapsSearchLink(
  locationText: string,
  city?: string,
  state?: string,
): string {
  const query = [locationText, city, state, 'India']
    .map((p) => (p || '').trim())
    .filter(Boolean)
    .join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
