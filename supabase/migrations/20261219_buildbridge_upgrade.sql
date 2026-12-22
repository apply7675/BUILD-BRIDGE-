-- ============================================================================
-- BuildBridge Upgrade Migration (2026-12-19)
-- Safe to run on an existing BuildBridge database created by supabase/schema.sql.
-- Run inside Supabase SQL Editor (Project -> SQL Editor -> New Query).
-- ============================================================================

-- 1. Expand public.appointments with optional enquiry & site-visit columns
ALTER TABLE public.appointments
  ADD COLUMN IF NOT EXISTS whatsapp_number text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS country text NOT NULL DEFAULT 'India',
  ADD COLUMN IF NOT EXISTS pincode text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS maps_link text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS property_type text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS plot_area text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS floors text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS expected_start_date text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS urgency text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS flexible_schedule boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS material_preferences text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS special_notes text NOT NULL DEFAULT '';

-- 2. Expand appointments.status CHECK constraint to support full enquiry workflow
ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_status_check;

ALTER TABLE public.appointments
  ADD CONSTRAINT appointments_status_check CHECK (
    status IN (
      'New',
      'Contacted',
      'Appointment Proposed',
      'Confirmed',
      'Completed',
      'Cancelled',
      'Site Visit Requested',
      'Site Visit Scheduled',
      'Site Visit Completed',
      'Reviewing Details',
      'Need More Info',
      'Quotation In Progress',
      'Quotation Shared',
      'Negotiation / Revision',
      'Approved / Won',
      'On Hold',
      'Closed / Rejected'
    )
  );

-- 3. Update guard trigger so visitors/customers may insert with 'New' or 'Site Visit Requested'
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
      IF NEW.status NOT IN ('New', 'Site Visit Requested') THEN
        NEW.status := 'New';
      END IF;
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

DROP POLICY IF EXISTS "Visitors or customers insert new appointments" ON public.appointments;
CREATE POLICY "Visitors or customers insert new appointments"
  ON public.appointments FOR INSERT
  WITH CHECK (
    status IN ('New', 'Site Visit Requested')
    AND is_archived = false
    AND ((auth.uid() IS NULL AND customer_id IS NULL) OR auth.uid() = customer_id)
  );

-- 4. Project Attachments Metadata (files stored in private-enquiries bucket)
CREATE TABLE IF NOT EXISTS public.project_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  uploader_id uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  storage_bucket text NOT NULL DEFAULT 'private-enquiries',
  storage_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 8388608),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.project_attachments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner or admin reads attachments" ON public.project_attachments;
CREATE POLICY "Owner or admin reads attachments"
  ON public.project_attachments FOR SELECT
  USING (
    public.is_approved_admin()
    OR (auth.uid() IS NOT NULL AND auth.uid() = uploader_id)
    OR EXISTS (
      SELECT 1 FROM public.appointments a
      WHERE a.id = appointment_id AND a.customer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Authenticated users insert own attachments" ON public.project_attachments;
CREATE POLICY "Authenticated users insert own attachments"
  ON public.project_attachments FOR INSERT
  WITH CHECK (
    public.is_approved_admin()
    OR (auth.uid() IS NOT NULL AND auth.uid() = uploader_id)
  );

DROP POLICY IF EXISTS "Only approved admins delete attachments" ON public.project_attachments;
CREATE POLICY "Only approved admins delete attachments"
  ON public.project_attachments FOR DELETE
  USING (public.is_approved_admin());

-- 5. Site Visit Requests & Schedule
CREATE TABLE IF NOT EXISTS public.site_visit_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  requested_date text NOT NULL,
  requested_slot text NOT NULL,
  flexible_schedule boolean NOT NULL DEFAULT false,
  site_address text NOT NULL DEFAULT '',
  pincode text NOT NULL DEFAULT '',
  maps_link text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'requested' CHECK (
    status IN ('requested', 'proposed', 'confirmed', 'rescheduled', 'completed', 'cancelled')
  ),
  admin_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_visit_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customer or admin reads site visit requests" ON public.site_visit_requests;
CREATE POLICY "Customer or admin reads site visit requests"
  ON public.site_visit_requests FOR SELECT
  USING (
    public.is_approved_admin()
    OR EXISTS (
      SELECT 1 FROM public.appointments a
      WHERE a.id = appointment_id AND a.customer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Customer or admin creates site visit request" ON public.site_visit_requests;
CREATE POLICY "Customer or admin creates site visit request"
  ON public.site_visit_requests FOR INSERT
  WITH CHECK (
    public.is_approved_admin()
    OR (
      status = 'requested'
      AND EXISTS (
        SELECT 1 FROM public.appointments a
        WHERE a.id = appointment_id AND a.customer_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Only approved admins update site visit requests" ON public.site_visit_requests;
CREATE POLICY "Only approved admins update site visit requests"
  ON public.site_visit_requests FOR UPDATE
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

CREATE TABLE IF NOT EXISTS public.site_visit_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  scheduled_at timestamptz NOT NULL,
  assigned_staff_name text NOT NULL DEFAULT '',
  visit_notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'scheduled' CHECK (
    status IN ('scheduled', 'completed', 'rescheduled', 'cancelled')
  ),
  created_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_visit_schedule ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customer or admin reads visit schedule" ON public.site_visit_schedule;
CREATE POLICY "Customer or admin reads visit schedule"
  ON public.site_visit_schedule FOR SELECT
  USING (
    public.is_approved_admin()
    OR EXISTS (
      SELECT 1 FROM public.appointments a
      WHERE a.id = appointment_id AND a.customer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Only approved admins manage visit schedule" ON public.site_visit_schedule;
CREATE POLICY "Only approved admins manage visit schedule"
  ON public.site_visit_schedule FOR ALL
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 6. Project Quotations
CREATE TABLE IF NOT EXISTS public.project_quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  quote_reference text UNIQUE NOT NULL,
  amount_inr numeric(14,2) NULL CHECK (amount_inr IS NULL OR amount_inr >= 0),
  line_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text NOT NULL DEFAULT '',
  valid_until date NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'shared', 'revised', 'approved', 'rejected', 'expired')
  ),
  created_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.project_quotations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customer reads shared quotations or admin reads all" ON public.project_quotations;
CREATE POLICY "Customer reads shared quotations or admin reads all"
  ON public.project_quotations FOR SELECT
  USING (
    public.is_approved_admin()
    OR (
      status <> 'draft'
      AND EXISTS (
        SELECT 1 FROM public.appointments a
        WHERE a.id = appointment_id AND a.customer_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Only approved admins manage quotations" ON public.project_quotations;
CREATE POLICY "Only approved admins manage quotations"
  ON public.project_quotations FOR ALL
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 7. Enquiry Follow-Ups & Immutable Status History (Admin only)
CREATE TABLE IF NOT EXISTS public.enquiry_followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  channel text NOT NULL CHECK (channel IN ('whatsapp', 'phone', 'email', 'site_visit', 'internal')),
  summary text NOT NULL,
  next_followup_at timestamptz NULL,
  created_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.enquiry_followups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only approved admins manage followups" ON public.enquiry_followups;
CREATE POLICY "Only approved admins manage followups"
  ON public.enquiry_followups FOR ALL
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

CREATE TABLE IF NOT EXISTS public.enquiry_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  previous_status text NULL,
  new_status text NOT NULL,
  changed_by text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.enquiry_status_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only approved admins read or insert status history" ON public.enquiry_status_history;
CREATE POLICY "Only approved admins read or insert status history"
  ON public.enquiry_status_history FOR SELECT
  USING (public.is_approved_admin());

DROP POLICY IF EXISTS "Only approved admins insert status history" ON public.enquiry_status_history;
CREATE POLICY "Only approved admins insert status history"
  ON public.enquiry_status_history FOR INSERT
  WITH CHECK (public.is_approved_admin());

-- 8. Automatically log appointment status changes into enquiry_status_history
CREATE OR REPLACE FUNCTION public.log_appointment_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO public.enquiry_status_history (appointment_id, previous_status, new_status, changed_by)
    VALUES (
      NEW.id,
      CASE WHEN TG_OP = 'UPDATE' THEN OLD.status ELSE NULL END,
      NEW.status,
      COALESCE(auth.jwt()->>'email', 'visitor')
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_appointment_status_history ON public.appointments;
CREATE TRIGGER trg_appointment_status_history
AFTER INSERT OR UPDATE OF status ON public.appointments
FOR EACH ROW EXECUTE FUNCTION public.log_appointment_status_change();

-- 9. Enforce safe file types and 8 MB limit on private-enquiries bucket
UPDATE storage.buckets
SET
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
WHERE id = 'private-enquiries';

-- Helpful indexes for admin dashboard speed
CREATE INDEX IF NOT EXISTS idx_appointments_status_created ON public.appointments (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_attachments_appt ON public.project_attachments (appointment_id);
CREATE INDEX IF NOT EXISTS idx_site_visit_requests_appt ON public.site_visit_requests (appointment_id);
CREATE INDEX IF NOT EXISTS idx_project_quotations_appt ON public.project_quotations (appointment_id);
CREATE INDEX IF NOT EXISTS idx_enquiry_followups_appt ON public.enquiry_followups (appointment_id);
CREATE INDEX IF NOT EXISTS idx_enquiry_status_history_appt ON public.enquiry_status_history (appointment_id);
