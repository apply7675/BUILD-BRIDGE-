export type Language = 'hi' | 'en';

export type UserType =
  | 'customer'
  | 'architect'
  | 'engineer'
  | 'contractor'
  | 'builder'
  | 'skilled_worker'
  | 'interior_designer'
  | 'painter_polish'
  | 'furniture_carpenter'
  | 'woodwork'
  | 'lighting'
  | 'other_specialist';

export type VerificationStatus = 'new_profile' | 'not_yet_verified' | 'verified';

export type AppointmentStatus =
  | 'New'
  | 'Contact Pending'
  | 'Contacted'
  | 'Under Review'
  | 'Appointment Proposed'
  | 'Site Visit Requested'
  | 'Site Visit Confirmed'
  | 'Site Visit Completed'
  | 'Quotation Preparation'
  | 'Quotation Sent'
  | 'Negotiation'
  | 'Confirmed'
  | 'Completed'
  | 'Project Won'
  | 'Project Lost'
  | 'Closed'
  | 'Cancelled';

export type PortfolioCategory =
  | 'construction'
  | 'painting'
  | 'polish'
  | 'furniture'
  | 'wood_interiors'
  | 'renovation'
  | 'architecture'
  | 'engineering'
  | 'lighting';

export type ServiceId =
  | 'architecture'
  | 'structural_engineering'
  | 'engineering'
  | 'construction'
  | 'commercial_construction'
  | 'building'
  | 'contracting'
  | 'renovation'
  | 'interiors'
  | 'exterior_design'
  | 'painting'
  | 'exterior_painting'
  | 'commercial_painting'
  | 'residential_office_painting'
  | 'wall_finishing'
  | 'polishing'
  | 'waterproofing'
  | 'plumbing'
  | 'electrical'
  | 'furniture'
  | 'woodwork'
  | 'modular_kitchen'
  | 'lighting'
  | 'flooring'
  | 'landscaping'
  | 'project_management'
  | 'consultancy'
  | 'maintenance'
  | 'other';

export type ProjectStage = 'planning' | 'in_progress' | 'completed';

export type PreferredContactMethod = 'whatsapp' | 'email' | 'phone';

export interface LocalizedText {
  hi: string;
  en: string;
}

export interface ProfileRecord {
  id: string;
  full_name: string;
  business_name: string;
  user_type: UserType;
  specializations: string[];
  services_offered: string[];
  experience_years: number;
  city: string;
  state: string;
  service_areas: string[];
  languages: string[];
  bio: string;
  availability: string;
  is_published: boolean;
  show_phone_public: boolean;
  show_email_public: boolean;
  public_phone: string | null;
  public_email: string | null;
  verification_status: VerificationStatus;
  is_featured: boolean;
  is_archived: boolean;
  deletion_requested_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfilePrivateDetails {
  profile_id: string;
  account_email: string;
  phone: string;
  private_home_address: string;
  private_credentials: string;
  private_document_paths: string[];
  updated_at: string;
}

export interface PortfolioImageItem {
  url: string;
  caption_hi: string;
  caption_en: string;
  stage_label: 'before' | 'progress' | 'after';
}

export interface DbPortfolioProject {
  id: string;
  owner_profile_id: string | null;
  category: PortfolioCategory;
  title_hi: string;
  title_en: string;
  description_hi: string;
  description_en: string;
  city_hi: string;
  city_en: string;
  state_hi: string;
  state_en: string;
  area_sqft: number | null;
  budget_range_hi: string;
  budget_range_en: string;
  timeline_hi: string;
  timeline_en: string;
  materials_hi: string;
  materials_en: string;
  stage: ProjectStage;
  images: PortfolioImageItem[];
  is_published: boolean;
  is_featured: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface PortfolioPhoto {
  id: string;
  url: string;
  caption: LocalizedText;
  alt: LocalizedText;
  stageLabel: 'before' | 'progress' | 'after';
}

export interface PortfolioWorkItem {
  id: string;
  category: PortfolioCategory;
  title: LocalizedText;
  serviceLabel: LocalizedText;
  city: LocalizedText;
  state: LocalizedText;
  areaSqFt?: number;
  budgetRange: LocalizedText;
  timeline: LocalizedText;
  stage: ProjectStage;
  description: LocalizedText;
  materialsNote: LocalizedText;
  photos: PortfolioPhoto[];
  isTemplateEntry: boolean;
  /** True when the photo is an illustrative reference rather than owner-verified completed work */
  isIllustrativeReference?: boolean;
}

export interface ProfessionalListing {
  id: string;
  name: LocalizedText;
  role: Exclude<UserType, 'customer'>;
  city: LocalizedText;
  state: LocalizedText;
  serviceAreas: LocalizedText[];
  yearsExperience: number;
  bio: LocalizedText;
  specialties: LocalizedText[];
  servicesOffered: string[];
  languages: string[];
  availability: string;
  verificationStatus: VerificationStatus;
  isFeatured: boolean;
  showContactLinks: boolean;
  publicWhatsapp?: string;
  publicEmail?: string;
  isTemplateListing: boolean;
}

export interface DbAppointmentRecord {
  id: string;
  reference_number: string;
  customer_id: string | null;
  customer_name: string;
  preferred_contact: PreferredContactMethod;
  customer_email: string;
  customer_phone: string;
  city: string;
  state: string;
  location_text: string;
  services: string[];
  custom_service_note: string;
  budget_range: string;
  preferred_date: string;
  preferred_time_slot: string;
  area_sqft: number;
  description: string;
  assigned_professional_ids: string[];
  share_contact_with_assigned: boolean;
  is_public_brief: boolean;
  private_image_paths: string[];
  status: AppointmentStatus;
  is_archived: boolean;
  admin_notes: string;
  customer_consent?: boolean;
  consent_recorded_at?: string | null;
  follow_up_status?: 'pending' | 'called' | 'whatsapp_sent' | 'site_visit_pending' | 'done';
  quotation_status?: 'not_started' | 'draft' | 'sent' | 'approved' | 'declined';
  owner_work_photos?: string[];
  record_kind?: 'enquiry' | 'job';
  created_at: string;
  updated_at: string;
}

export interface PublicProjectBrief {
  id: string;
  reference_number: string;
  city: string;
  state: string;
  services: string[];
  budget_range: string;
  area_sqft: number;
  description: string;
  created_at: string;
}

export interface DbReviewRecord {
  id: string;
  customer_id: string;
  professional_id: string;
  appointment_id: string;
  reviewer_display_name: string;
  rating: number;
  comment: string;
  moderation_status: 'pending' | 'approved' | 'hidden' | 'removed';
  created_at: string;
}

export interface DbReportRecord {
  id: string;
  reporter_id: string | null;
  target_type: 'profile' | 'portfolio' | 'review';
  target_id: string;
  target_label: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  admin_note: string;
  created_at: string;
}

export interface SiteSettingsRecord {
  id: string;
  brand_name: string;
  logo_url: string;
  icon_url: string;
  whatsapp_digits: string;
  business_phone?: string;
  owner_email: string;
  instagram_url: string;
  facebook_url?: string;
  business_address?: string;
  service_areas?: string;
  legal_document_firm?: string;
  legal_document_proprietor?: string;
  footer_tagline_hi: string;
  footer_tagline_en: string;
  public_notice_hi: string;
  public_notice_en: string;
  show_public_notice: boolean;
  text_overrides: {
    hi?: Record<string, string>;
    en?: Record<string, string>;
  };
  services_overrides: Array<{
    id: ServiceId;
    hi: string;
    en: string;
    descHi: string;
    descEn: string;
  }>;
  color_presets: Array<{
    nameHi: string;
    nameEn: string;
    subtitleHi: string;
    subtitleEn: string;
    wallHex: string;
    accentHex: string;
    trimHex: string;
    floorTone: 'kota' | 'terrazzo' | 'teak';
  }>;
  faqs_overrides: Array<{
    qHi: string;
    qEn: string;
    aHi: string;
    aEn: string;
  }>;
  updated_at: string;
  updated_by: string;
}

export interface AdminAuditLog {
  id: string;
  admin_email: string;
  action: string;
  target_type: string;
  target_id: string;
  details: string;
  created_at: string;
}

export interface UploadedAttachmentRef {
  name: string;
  sizeBytes: number;
  mimeType: string;
  storagePath?: string;
  signedUrl?: string;
}

export interface AppointmentRequestData {
  referenceNumber: string;
  customerName: string;
  preferredContact: PreferredContactMethod;
  email: string;
  phone: string;
  whatsappNumber?: string;
  preferredLanguage?: Language;
  country?: string;
  city: string;
  state: string;
  pincode?: string;
  mapsLink?: string;
  propertyType?: string;
  plotArea?: string;
  builtUpArea?: string;
  floors?: string;
  services: ServiceId[];
  customServiceNote: string;
  budgetRange: string;
  preferredDate: string;
  preferredTimeSlot: string;
  expectedStartDate?: string;
  expectedCompletion?: string;
  urgency?: string;
  flexibleSchedule?: boolean;
  areaSqFt: string;
  locationText: string;
  description: string;
  materialPreferences?: string;
  specialNotes?: string;
  selectedProfessionalIds: string[];
  selectedProfessionalNames: string[];
  localImageCount: number;
  uploadedAttachments?: UploadedAttachmentRef[];
  consentGiven: boolean;
  createdAt: string;
}

export interface ProfessionalJoinRequestData {
  referenceNumber: string;
  fullName: string;
  businessName: string;
  role: Exclude<UserType, 'customer'>;
  city: string;
  serviceAreas: string;
  yearsExperience: string;
  email: string;
  phone: string;
  portfolioSummary: string;
  publishContactConsent: boolean;
  consentGiven: boolean;
}

export interface SavedColorPalette {
  id: string;
  name: string;
  wallHex: string;
  accentHex: string;
  trimHex: string;
  floorTone: 'kota' | 'terrazzo' | 'teak';
  createdAt: string;
}

export interface AppointmentPrefill {
  serviceId?: ServiceId;
  portfolioTitle?: string;
  professionalIds?: string[];
  notes?: string;
}

export type ToolkitTabId =
  | 'hub'
  | 'estimator'
  | 'quotation'
  | 'calculators'
  | 'floorplan2d'
  | 'preview3d'
  | 'designboard'
  | 'planner';

export type AppRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'portfolio'
  | 'professionals'
  | 'join-professional'
  | 'appointment'
  | 'color-mixer'
  | 'quotation-maker'
  | 'construction-planner'
  | 'tools'
  | 'help'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'auth'
  | 'dashboard'
  | 'admin'
  | 'not-found';
