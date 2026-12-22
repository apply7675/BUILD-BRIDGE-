# BuildBridge Security Overview

BuildBridge keeps sensitive data strictly separated between the browser client and Supabase PostgreSQL Row Level Security (RLS).

## Key Security Controls
1. **No Secret Keys in Frontend Code**: Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (legacy anon JWT or `sb_publishable_` key) are exposed to the browser. Never place `SUPABASE_SERVICE_ROLE_KEY` or `sb_secret_` keys in `VITE_*` variables or committed files.
2. **Database-Enforced Admin Access**: Admin access to `#/admin` and write actions are enforced in PostgreSQL via `public.is_approved_admin()`, which checks the authenticated user's **confirmed email** against the locked `public.admin_allowlist` table (`applygov9@gmail.com` and `mnabi98217@gmail.com`). Browser state never grants admin privileges.
3. **Private Enquiry Attachments**: Customer-uploaded reference files (JPG, PNG, WebP, PDF up to 8 MB each) are stored in the private `private-enquiries` bucket. Only the uploader and approved admins can access them via signed URLs.
4. **Honest Communication Flow**: WhatsApp (`wa.me/919821742695`) and email (`mailto:`) links open prefilled drafts only. BuildBridge does **not** automatically transmit messages, auto-confirm site visits, or use paid third-party messaging bots.
5. **Security Headers**: `netlify.toml` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and restricts unused hardware permissions (`geolocation`, `microphone`, `camera`).
6. **File & Input Validation**: Client uploads validate MIME type, file extension, and size before sending. Inputs are rendered safely via React JSX without raw HTML injection.

## Reporting Issues
Contact `mnabi98217@gmail.com` directly with details before publicly disclosing security concerns.
