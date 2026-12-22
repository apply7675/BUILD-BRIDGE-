# BuildBridge Deployment Guide (Supabase + Netlify)

## 1. Apply Supabase Database Schema & Upgrade Migration
1. Open your Supabase project → **SQL Editor → New Query**.
2. For a **fresh project**, run `supabase/schema.sql` first.
3. Then run `supabase/migrations/20261219_buildbridge_upgrade.sql` to enable:
   - All 17 enquiry & site-visit workflow statuses (including `Site Visit Requested`)
   - Extended optional site-visit/location columns on `public.appointments`
   - Tables `project_attachments`, `site_visit_requests`, `site_visit_schedule`, `project_quotations`, `enquiry_followups`, `enquiry_status_history` with strict RLS
   - Private `private-enquiries` bucket restriction (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`, 8 MB max per file)
4. Under **Authentication → URL Configuration**, add your live domain (e.g., `https://your-site.netlify.app/**`) and keep **Confirm email** enabled.

## 2. Configure Netlify Environment Variables
In Netlify → **Site configuration → Environment variables**, set only these public keys:
- `VITE_SUPABASE_URL` = your `https://<project-ref>.supabase.co` URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase anon or `sb_publishable_` public key

Do **not** add `SUPABASE_SERVICE_ROLE_KEY` or `sb_secret_` keys to Netlify frontend environment variables.

## 3. Deploy & Verify
1. Push to GitHub and import into Netlify (`netlify.toml` handles `npm run build`, `dist`, `/api/health`, security headers, and SPA redirects).
2. Trigger a deploy.
3. Open your live site and verify:
   - `/api/health` returns `{"ok":true,"service":"BuildBridge",...}`
   - Mobile header fits cleanly with no horizontal overflow (`320px–430px`)
   - Hindi/English switcher works across Home, Services, Portfolio, About, Enquiry Form, Free Work Tools, and Help
   - Scan the generated QR code from the live deployed URL using a phone camera
   - Sign in as an approved admin (`applygov9@gmail.com` or `mnabi98217@gmail.com`) and verify `#/admin`
4. Update the placeholder domain inside `public/robots.txt` and `public/sitemap.xml` to your live domain.

## 4. Free WhatsApp Business App Setup
Open `#/help` inside BuildBridge to copy the ready-made Greeting message, Away message, and quick replies (`/welcome`, `/sitevisit`, `/quote`, `/documents`, `/followup`) directly into your free WhatsApp Business App for `+91 98217 42695`.
