-- ============================================================================
-- BuildBridge Supabase PostgreSQL Schema & Row Level Security (RLS) Policies
-- Run this entire script inside the Supabase SQL Editor.
-- Approved Admins (case-insensitive, email-verified):
--   - applygov9@gmail.com
--   - mnabi98217@gmail.com
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Protected Admin Allowlist (never directly readable/writable by browsers)
CREATE TABLE IF NOT EXISTS public.admin_allowlist (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.admin_allowlist (email)
VALUES ('applygov9@gmail.com'), ('mnabi98217@gmail.com')
ON CONFLICT (email) DO NOTHING;

ALTER TABLE public.admin_allowlist ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.admin_allowlist FROM anon, authenticated;

-- 2. Authoritative Admin Check Function (checks confirmed auth.users email vs allowlist)
CREATE OR REPLACE FUNCTION public.is_approved_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    JOIN public.admin_allowlist a
      ON lower(u.email) = lower(a.email)
    WHERE u.id = auth.uid()
      AND u.email_confirmed_at IS NOT NULL
  );
$$;

REVOKE ALL ON FUNCTION public.is_approved_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_approved_admin() TO authenticated;

-- 3. Public Profiles Table (Customers stay unpublished; Professionals publish opt-in only)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  business_name text NOT NULL DEFAULT '',
  user_type text NOT NULL CHECK (
    user_type IN (
      'customer',
      'architect',
      'engineer',
      'contractor',
      'builder',
      'skilled_worker',
      'interior_designer',
      'painter_polish',
      'furniture_carpenter',
      'woodwork',
      'lighting',
      'other_specialist'
    )
  ),
  specializations text[] NOT NULL DEFAULT '{}',
  services_offered text[] NOT NULL DEFAULT '{}',
  experience_years integer NOT NULL DEFAULT 0 CHECK (experience_years >= 0 AND experience_years <= 80),
  city text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  service_areas text[] NOT NULL DEFAULT '{}',
  languages text[] NOT NULL DEFAULT '{}',
  bio text NOT NULL DEFAULT '',
  availability text NOT NULL DEFAULT '',
  is_published boolean NOT NULL DEFAULT false,
  show_phone_public boolean NOT NULL DEFAULT false,
  show_email_public boolean NOT NULL DEFAULT false,
  public_phone text NULL,
  public_email text NULL,
  verification_status text NOT NULL DEFAULT 'new_profile' CHECK (
    verification_status IN ('new_profile', 'not_yet_verified', 'verified')
  ),
  is_featured boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  deletion_requested_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enforce non-admin field restrictions & automatic customer/contact privacy
CREATE OR REPLACE FUNCTION public.enforce_profile_privacy_and_roles()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_adm boolean;
BEGIN
  is_adm := public.is_approved_admin();
  NEW.updated_at := now();

  -- Customers are NEVER published in the public professional directory
  IF NEW.user_type = 'customer' THEN
    NEW.is_published := false;
    NEW.show_phone_public := false;
    NEW.show_email_public := false;
    NEW.public_phone := NULL;
    NEW.public_email := NULL;
    NEW.is_featured := false;
  END IF;

  -- Mask public contact fields unless explicitly opted-in AND published
  IF NOT (NEW.user_type <> 'customer' AND NEW.is_published AND NEW.show_phone_public) THEN
    NEW.public_phone := NULL;
  END IF;

  IF NOT (NEW.user_type <> 'customer' AND NEW.is_published AND NEW.show_email_public) THEN
    NEW.public_email := NULL;
  END IF;

  IF NOT is_adm THEN
    IF TG_OP = 'INSERT' THEN
      NEW.verification_status := 'new_profile';
      NEW.is_featured := false;
      NEW.is_archived := false;
    ELSE
      NEW.verification_status := OLD.verification_status;
      NEW.is_featured := OLD.is_featured;
      NEW.is_archived := OLD.is_archived;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_guard ON public.profiles;
CREATE TRIGGER trg_profiles_guard
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.enforce_profile_privacy_and_roles();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public reads only explicitly published non-customer active profiles" ON public.profiles;
CREATE POLICY "Public reads only explicitly published non-customer active profiles"
  ON public.profiles FOR SELECT
  USING (
    (user_type <> 'customer' AND is_published = true AND is_archived = false)
    OR auth.uid() = id
    OR public.is_approved_admin()
  );

DROP POLICY IF EXISTS "Users insert own profile" ON public.profiles;
CREATE POLICY "Users insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users update own profile or admin moderates" ON public.profiles;
CREATE POLICY "Users update own profile or admin moderates"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_approved_admin())
  WITH CHECK (auth.uid() = id OR public.is_approved_admin());

DROP POLICY IF EXISTS "Only approved admins delete profiles" ON public.profiles;
CREATE POLICY "Only approved admins delete profiles"
  ON public.profiles FOR DELETE
  USING (public.is_approved_admin());

-- 4. Strictly Private Profile Details (Account email, private phone, home address, private credentials/docs)
CREATE TABLE IF NOT EXISTS public.profile_private_details (
  profile_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  account_email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  private_home_address text NOT NULL DEFAULT '',
  private_credentials text NOT NULL DEFAULT '',
  private_document_paths text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profile_private_details ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner or approved admin reads private details" ON public.profile_private_details;
CREATE POLICY "Owner or approved admin reads private details"
  ON public.profile_private_details FOR SELECT
  USING (auth.uid() = profile_id OR public.is_approved_admin());

DROP POLICY IF EXISTS "Owner inserts own private details" ON public.profile_private_details;
CREATE POLICY "Owner inserts own private details"
  ON public.profile_private_details FOR INSERT
  WITH CHECK (auth.uid() = profile_id);

DROP POLICY IF EXISTS "Owner or admin updates private details" ON public.profile_private_details;
CREATE POLICY "Owner or admin updates private details"
  ON public.profile_private_details FOR UPDATE
  USING (auth.uid() = profile_id OR public.is_approved_admin())
  WITH CHECK (auth.uid() = profile_id OR public.is_approved_admin());

-- 5. Portfolio Projects (Approved public projects vs owner drafts & private admin review)
CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_profile_id uuid NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  category text NOT NULL,
  title_hi text NOT NULL,
  title_en text NOT NULL,
  description_hi text NOT NULL DEFAULT '',
  description_en text NOT NULL DEFAULT '',
  city_hi text NOT NULL DEFAULT '',
  city_en text NOT NULL DEFAULT '',
  state_hi text NOT NULL DEFAULT '',
  state_en text NOT NULL DEFAULT '',
  area_sqft integer NULL,
  budget_range_hi text NOT NULL DEFAULT '',
  budget_range_en text NOT NULL DEFAULT '',
  timeline_hi text NOT NULL DEFAULT '',
  timeline_en text NOT NULL DEFAULT '',
  materials_hi text NOT NULL DEFAULT '',
  materials_en text NOT NULL DEFAULT '',
  stage text NOT NULL DEFAULT 'completed' CHECK (stage IN ('planning', 'in_progress', 'completed')),
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.enforce_portfolio_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  IF NOT public.is_approved_admin() THEN
    NEW.is_featured := false;
    IF TG_OP = 'UPDATE' THEN
      NEW.is_archived := OLD.is_archived;
    ELSE
      NEW.is_archived := false;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_portfolio_guard ON public.portfolio_projects;
CREATE TRIGGER trg_portfolio_guard
BEFORE INSERT OR UPDATE ON public.portfolio_projects
FOR EACH ROW EXECUTE FUNCTION public.enforce_portfolio_guard();

ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public reads published active portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Public reads published active portfolio projects"
  ON public.portfolio_projects FOR SELECT
  USING (
    (is_published = true AND is_archived = false)
    OR auth.uid() = owner_profile_id
    OR public.is_approved_admin()
  );

DROP POLICY IF EXISTS "Professionals or admins insert portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Professionals or admins insert portfolio projects"
  ON public.portfolio_projects FOR INSERT
  WITH CHECK (
    public.is_approved_admin()
    OR (auth.uid() IS NOT NULL AND auth.uid() = owner_profile_id)
  );

DROP POLICY IF EXISTS "Owner or admin updates portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Owner or admin updates portfolio projects"
  ON public.portfolio_projects FOR UPDATE
  USING (auth.uid() = owner_profile_id OR public.is_approved_admin())
  WITH CHECK (auth.uid() = owner_profile_id OR public.is_approved_admin());

DROP POLICY IF EXISTS "Only admin deletes portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Only admin deletes portfolio projects"
  ON public.portfolio_projects FOR DELETE
  USING (public.is_approved_admin());

-- 6. Appointments & Enquiries (Private by default; admin manages statuses)
CREATE TABLE IF NOT EXISTS public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number text UNIQUE NOT NULL,
  customer_id uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  preferred_contact text NOT NULL CHECK (preferred_contact IN ('whatsapp', 'email', 'phone')),
  customer_email text NOT NULL,
  customer_phone text NOT NULL DEFAULT '',
  city text NOT NULL,
  state text NOT NULL,
  location_text text NOT NULL DEFAULT '',
  services text[] NOT NULL DEFAULT '{}',
  custom_service_note text NOT NULL DEFAULT '',
  budget_range text NOT NULL,
  preferred_date text NOT NULL,
  preferred_time_slot text NOT NULL,
  area_sqft integer NOT NULL CHECK (area_sqft > 0),
  description text NOT NULL,
  assigned_professional_ids uuid[] NOT NULL DEFAULT '{}',
  share_contact_with_assigned boolean NOT NULL DEFAULT false,
  is_public_brief boolean NOT NULL DEFAULT false,
  private_image_paths text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'New' CHECK (
    status IN ('New', 'Contacted', 'Appointment Proposed', 'Confirmed', 'Completed', 'Cancelled')
  ),
  is_archived boolean NOT NULL DEFAULT false,
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.enforce_appointment_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  IF NOT public.is_approved_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'New';
      NEW.is_archived := false;
      NEW.admin_notes := '';
    ELSE
      NEW.status := OLD.status;
      NEW.admin_notes := OLD.admin_notes;
      NEW.assigned_professional_ids := OLD.assigned_professional_ids;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_appointments_guard ON public.appointments;
CREATE TRIGGER trg_appointments_guard
BEFORE INSERT OR UPDATE ON public.appointments
FOR EACH ROW EXECUTE FUNCTION public.enforce_appointment_guard();

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Visitors or customers insert new appointments" ON public.appointments;
CREATE POLICY "Visitors or customers insert new appointments"
  ON public.appointments FOR INSERT
  WITH CHECK (
    status = 'New'
    AND is_archived = false
    AND ((auth.uid() IS NULL AND customer_id IS NULL) OR auth.uid() = customer_id)
  );

DROP POLICY IF EXISTS "Customer or approved admin reads full appointment" ON public.appointments;
CREATE POLICY "Customer or approved admin reads full appointment"
  ON public.appointments FOR SELECT
  USING (auth.uid() = customer_id OR public.is_approved_admin());

DROP POLICY IF EXISTS "Customer updates privacy toggles or admin updates all" ON public.appointments;
CREATE POLICY "Customer updates privacy toggles or admin updates all"
  ON public.appointments FOR UPDATE
  USING (auth.uid() = customer_id OR public.is_approved_admin())
  WITH CHECK (auth.uid() = customer_id OR public.is_approved_admin());

DROP POLICY IF EXISTS "Only approved admins delete appointments" ON public.appointments;
CREATE POLICY "Only approved admins delete appointments"
  ON public.appointments FOR DELETE
  USING (public.is_approved_admin());

-- Masked RPC: Professionals see ONLY enquiries explicitly assigned to them,
-- and customer contact details remain hidden unless share_contact_with_assigned = true.
CREATE OR REPLACE FUNCTION public.get_assigned_enquiries()
RETURNS TABLE (
  id uuid,
  reference_number text,
  city text,
  state text,
  services text[],
  custom_service_note text,
  budget_range text,
  preferred_date text,
  preferred_time_slot text,
  area_sqft integer,
  description text,
  status text,
  share_contact_with_assigned boolean,
  customer_name text,
  customer_email text,
  customer_phone text,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    a.id,
    a.reference_number,
    a.city,
    a.state,
    a.services,
    a.custom_service_note,
    a.budget_range,
    a.preferred_date,
    a.preferred_time_slot,
    a.area_sqft,
    a.description,
    a.status,
    a.share_contact_with_assigned,
    CASE WHEN a.share_contact_with_assigned THEN a.customer_name ELSE 'Customer (Contact Private)' END,
    CASE WHEN a.share_contact_with_assigned THEN a.customer_email ELSE NULL END,
    CASE WHEN a.share_contact_with_assigned THEN a.customer_phone ELSE NULL END,
    a.created_at
  FROM public.appointments a
  WHERE auth.uid() IS NOT NULL
    AND a.is_archived = false
    AND auth.uid() = ANY(a.assigned_professional_ids)
  ORDER BY a.created_at DESC;
$$;

REVOKE ALL ON FUNCTION public.get_assigned_enquiries() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_assigned_enquiries() TO authenticated;

-- Masked RPC: Limited Customer Public Briefs (ONLY non-PII project fields when customer opted in)
CREATE OR REPLACE FUNCTION public.get_public_project_briefs()
RETURNS TABLE (
  id uuid,
  reference_number text,
  city text,
  state text,
  services text[],
  budget_range text,
  area_sqft integer,
  description text,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    a.id,
    a.reference_number,
    a.city,
    a.state,
    a.services,
    a.budget_range,
    a.area_sqft,
    a.description,
    a.created_at
  FROM public.appointments a
  WHERE a.is_public_brief = true
    AND a.is_archived = false
    AND a.status <> 'Cancelled'
  ORDER BY a.created_at DESC
  LIMIT 50;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_project_briefs() TO anon, authenticated;

-- 7. Reviews (Only customers with Confirmed/Completed appointment for that pro)
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  reviewer_display_name text NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  moderation_status text NOT NULL DEFAULT 'pending' CHECK (
    moderation_status IN ('pending', 'approved', 'hidden', 'removed')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (customer_id, appointment_id, professional_id)
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public reads approved reviews; author or admin reads own/all" ON public.reviews;
CREATE POLICY "Public reads approved reviews; author or admin reads own/all"
  ON public.reviews FOR SELECT
  USING (
    moderation_status = 'approved'
    OR auth.uid() = customer_id
    OR auth.uid() = professional_id
    OR public.is_approved_admin()
  );

DROP POLICY IF EXISTS "Customer inserts review only for own Confirmed/Completed appointment" ON public.reviews;
CREATE POLICY "Customer inserts review only for own Confirmed/Completed appointment"
  ON public.reviews FOR INSERT
  WITH CHECK (
    auth.uid() = customer_id
    AND moderation_status = 'pending'
    AND EXISTS (
      SELECT 1 FROM public.appointments a
      WHERE a.id = appointment_id
        AND a.customer_id = auth.uid()
        AND a.status IN ('Confirmed', 'Completed')
        AND professional_id = ANY(a.assigned_professional_ids)
    )
  );

DROP POLICY IF EXISTS "Only approved admins moderate or delete reviews" ON public.reviews;
CREATE POLICY "Only approved admins moderate or delete reviews"
  ON public.reviews FOR UPDATE
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

DROP POLICY IF EXISTS "Only approved admins delete reviews" ON public.reviews;
CREATE POLICY "Only approved admins delete reviews"
  ON public.reviews FOR DELETE
  USING (public.is_approved_admin());

-- 8. Reports & Moderation Queue
CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  target_type text NOT NULL CHECK (target_type IN ('profile', 'portfolio', 'review')),
  target_id text NOT NULL,
  target_label text NOT NULL,
  reason text NOT NULL,
  details text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  admin_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users or visitors submit reports" ON public.reports;
CREATE POLICY "Authenticated users or visitors submit reports"
  ON public.reports FOR INSERT
  WITH CHECK (
    status = 'open'
    AND (reporter_id IS NULL OR auth.uid() = reporter_id)
  );

DROP POLICY IF EXISTS "Reporter or approved admin reads reports" ON public.reports;
CREATE POLICY "Reporter or approved admin reads reports"
  ON public.reports FOR SELECT
  USING (auth.uid() = reporter_id OR public.is_approved_admin());

DROP POLICY IF EXISTS "Only approved admins update or delete reports" ON public.reports;
CREATE POLICY "Only approved admins update or delete reports"
  ON public.reports FOR UPDATE
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 9. Dynamic Site Settings & Bilingual Text Overrides
CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'main',
  brand_name text NOT NULL DEFAULT 'BuildBridge',
  logo_url text NOT NULL DEFAULT '',
  icon_url text NOT NULL DEFAULT '',
  whatsapp_digits text NOT NULL DEFAULT '919821742695',
  owner_email text NOT NULL DEFAULT 'mnabi98217@gmail.com',
  instagram_url text NOT NULL DEFAULT 'https://www.instagram.com/mcontractactor/',
  footer_tagline_hi text NOT NULL DEFAULT '',
  footer_tagline_en text NOT NULL DEFAULT '',
  public_notice_hi text NOT NULL DEFAULT '',
  public_notice_en text NOT NULL DEFAULT '',
  show_public_notice boolean NOT NULL DEFAULT false,
  text_overrides jsonb NOT NULL DEFAULT '{}'::jsonb,
  services_overrides jsonb NOT NULL DEFAULT '[]'::jsonb,
  color_presets jsonb NOT NULL DEFAULT '[]'::jsonb,
  faqs_overrides jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text NOT NULL DEFAULT ''
);

INSERT INTO public.site_settings (id) VALUES ('main') ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read site settings" ON public.site_settings;
CREATE POLICY "Anyone can read site settings"
  ON public.site_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Only approved admins update site settings" ON public.site_settings;
CREATE POLICY "Only approved admins update site settings"
  ON public.site_settings FOR ALL
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 10. Immutable Admin Audit Logs
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_email text NOT NULL,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id text NOT NULL,
  details text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only approved admins read audit logs" ON public.admin_audit_logs;
CREATE POLICY "Only approved admins read audit logs"
  ON public.admin_audit_logs FOR SELECT
  USING (public.is_approved_admin());

DROP POLICY IF EXISTS "Only approved admins insert audit logs" ON public.admin_audit_logs;
CREATE POLICY "Only approved admins insert audit logs"
  ON public.admin_audit_logs FOR INSERT
  WITH CHECK (public.is_approved_admin());

-- 11. Storage Buckets & Policies
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('public-portfolio', 'public-portfolio', true),
  ('private-enquiries', 'private-enquiries', false),
  ('private-credentials', 'private-credentials', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read published portfolio media" ON storage.objects;
CREATE POLICY "Public read published portfolio media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'public-portfolio');

DROP POLICY IF EXISTS "Authenticated users upload own public-portfolio folder or admin" ON storage.objects;
CREATE POLICY "Authenticated users upload own public-portfolio folder or admin"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'public-portfolio'
    AND (
      public.is_approved_admin()
      OR (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
    )
  );

DROP POLICY IF EXISTS "Private enquiries read/write owner or admin" ON storage.objects;
CREATE POLICY "Private enquiries read/write owner or admin"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'private-enquiries'
    AND (
      public.is_approved_admin()
      OR (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
    )
  );

DROP POLICY IF EXISTS "Authenticated upload private enquiries" ON storage.objects;
CREATE POLICY "Authenticated upload private enquiries"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'private-enquiries'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Private credentials read/write owner or admin" ON storage.objects;
CREATE POLICY "Private credentials read/write owner or admin"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'private-credentials'
    AND (
      public.is_approved_admin()
      OR (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
    )
  );

DROP POLICY IF EXISTS "Authenticated upload private credentials" ON storage.objects;
CREATE POLICY "Authenticated upload private credentials"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'private-credentials'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
