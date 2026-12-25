-- ============================================================================
-- BuildBridge Owner Mode & Trust Upgrade Migration (2026-12-24)
-- Additive only — safe to run on an existing BuildBridge Supabase database.
-- Run inside Supabase Dashboard -> SQL Editor -> New Query.
-- ============================================================================

-- 1. Add Owner Mode, consent, follow-up, quotation, and photo columns safely
ALTER TABLE public.appointments
  ADD COLUMN IF NOT EXISTS customer_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS consent_recorded_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS follow_up_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS quotation_status text NOT NULL DEFAULT 'not_started',
  ADD COLUMN IF NOT EXISTS owner_work_photos text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS record_kind text NOT NULL DEFAULT 'enquiry';

ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_record_kind_check;

ALTER TABLE public.appointments
  ADD CONSTRAINT appointments_record_kind_check
  CHECK (record_kind IN ('enquiry', 'job'));

ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_follow_up_status_check;

ALTER TABLE public.appointments
  ADD CONSTRAINT appointments_follow_up_status_check
  CHECK (follow_up_status IN ('pending', 'called', 'whatsapp_sent', 'site_visit_pending', 'done'));

ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_quotation_status_check;

ALTER TABLE public.appointments
  ADD CONSTRAINT appointments_quotation_status_check
  CHECK (quotation_status IN ('not_started', 'draft', 'sent', 'approved', 'declined'));

-- 2. Align appointments.status CHECK constraint with ALL frontend & legacy statuses
--    Fixes mismatch between siteConfig.ts APPOINTMENT_STATUSES and 20261219 migration.
ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_status_check;

ALTER TABLE public.appointments
  ADD CONSTRAINT appointments_status_check CHECK (
    status IN (
      'New',
      'Contact Pending',
      'Contacted',
      'Under Review',
      'Appointment Proposed',
      'Site Visit Requested',
      'Site Visit Confirmed',
      'Site Visit Scheduled',
      'Site Visit Completed',
      'Reviewing Details',
      'Need More Info',
      'Quotation Preparation',
      'Quotation In Progress',
      'Quotation Sent',
      'Quotation Shared',
      'Negotiation',
      'Negotiation / Revision',
      'Confirmed',
      'Completed',
      'Project Won',
      'Approved / Won',
      'Project Lost',
      'On Hold',
      'Closed',
      'Closed / Rejected',
      'Cancelled'
    )
  );

-- 3. Allow empty email when a local customer only provides a phone/WhatsApp number
ALTER TABLE public.appointments
  ALTER COLUMN customer_email SET DEFAULT '';

-- 4. Guard trigger: prevent non-admin visitors from tampering with status, notes, or archive state
CREATE OR REPLACE FUNCTION public.enforce_appointment_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  IF TG_OP = 'INSERT' AND NEW.customer_consent = true AND NEW.consent_recorded_at IS NULL THEN
    NEW.consent_recorded_at := now();
  END IF;
  IF NOT public.is_approved_admin() THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.status NOT IN ('New', 'Site Visit Requested') THEN
        NEW.status := 'New';
      END IF;
      NEW.is_archived := false;
      NEW.admin_notes := '';
      NEW.owner_work_photos := '{}'::text[];
      NEW.record_kind := 'enquiry';
      NEW.follow_up_status := 'pending';
      NEW.quotation_status := 'not_started';
    ELSE
      NEW.status := OLD.status;
      NEW.admin_notes := OLD.admin_notes;
      NEW.assigned_professional_ids := OLD.assigned_professional_ids;
      NEW.owner_work_photos := OLD.owner_work_photos;
      NEW.follow_up_status := OLD.follow_up_status;
      NEW.quotation_status := OLD.quotation_status;
      NEW.record_kind := OLD.record_kind;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- 5. Re-assert RLS: customer phone numbers and emails are NEVER publicly selectable
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public reads appointments" ON public.appointments;
DROP POLICY IF EXISTS "Anon reads appointments" ON public.appointments;

DROP POLICY IF EXISTS "Visitors or customers insert new appointments" ON public.appointments;
CREATE POLICY "Visitors or customers insert new appointments"
  ON public.appointments FOR INSERT
  WITH CHECK (
    status IN ('New', 'Site Visit Requested')
    AND is_archived = false
    AND ((auth.uid() IS NULL AND customer_id IS NULL) OR auth.uid() = customer_id)
  );

DROP POLICY IF EXISTS "Customer reads own or admin reads all appointments" ON public.appointments;
CREATE POLICY "Customer reads own or admin reads all appointments"
  ON public.appointments FOR SELECT
  USING (
    public.is_approved_admin()
    OR (auth.uid() IS NOT NULL AND auth.uid() = customer_id)
  );

DROP POLICY IF EXISTS "Only approved admins update appointments" ON public.appointments;
CREATE POLICY "Only approved admins update appointments"
  ON public.appointments FOR UPDATE
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

DROP POLICY IF EXISTS "Only approved admins delete appointments" ON public.appointments;
CREATE POLICY "Only approved admins delete appointments"
  ON public.appointments FOR DELETE
  USING (public.is_approved_admin());

-- 6. Keep private-enquiries bucket strictly private (signed URLs only)
UPDATE storage.buckets
SET
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
WHERE id = 'private-enquiries';

-- Helpful index for Owner Mode filtering
CREATE INDEX IF NOT EXISTS idx_appointments_kind_status_created
  ON public.appointments (record_kind, status, created_at DESC);
