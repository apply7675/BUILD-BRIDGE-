# BuildBridge — Bilingual (Hindi / English) Construction & Interiors Marketplace PWA

BuildBridge is a bilingual **Hindi (default) / English** construction, renovation, and interiors web app & Progressive Web App (PWA) built with React, TypeScript, Vite, and Tailwind CSS.

It connects homeowners/customers with architects, civil/structural engineers, contractors, builders, skilled workers, interior designers, painters, polishers, custom furniture makers, woodwork specialists, and lighting professionals across **flexible project budgets** (from small repairs under ₹1 Lakh to turnkey projects above ₹5 Crore) — while keeping WhatsApp (`wa.me/919821742695`) and Email (`mailto:`) **100% link-based and manual** (zero paid WhatsApp Business APIs, zero automated emails, zero Google Maps API fees).

See also [`DEPLOYMENT.md`](./DEPLOYMENT.md) and [`SECURITY.md`](./SECURITY.md).

---

## Core Modes: Graceful Setup-Required Fallback vs. Live Supabase

1. **Without Supabase configured**:
   - The public landing site, 26 services, curated real portfolio gallery, About Us page, 7 Free Work Tools, Color Mixer, Help/WhatsApp Business Setup Guide, Contact page, Client-Side QR Sharing, and manual WhatsApp/email project enquiry builder all work cleanly.
   - Sign-Up, Sign-In, Customer/Professional Dashboards, Live Directory Search, and the **Private Admin Panel (`#/admin`)** clearly display a **Setup Required** notice and stay locked (BuildBridge never simulates fake security when no database is connected).
2. **With Supabase configured (Recommended)**:
   - Email/password **Authentication**, password reset, and email confirmation.
   - **Row Level Security (RLS)** protecting customer privacy, professional contact opt-ins, private enquiry attachments (JPG, PNG, WebP, PDF), confirmed-only reviews, and admin-only moderation.
   - **Private Admin Panel (`#/admin`)** restricted strictly in PostgreSQL to the two confirmed admin email accounts (`applygov9@gmail.com` and `mnabi98217@gmail.com`), including quick WhatsApp customer handoff, copyable enquiry summary, and quotation builder links.

---

## Step-by-Step Setup Guide (Supabase + Admin + Netlify)

### Step 1: Create a Supabase Project & Run the Database Schema + Upgrade Migration

1. Sign in to [Supabase](https://supabase.com/) and create a new project.
2. In your Supabase Dashboard, open **SQL Editor → New Query**.
3. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.
4. Next, run [`supabase/migrations/20261219_buildbridge_upgrade.sql`](./supabase/migrations/20261219_buildbridge_upgrade.sql) to add the 17 workflow statuses (including `Site Visit Requested`), extended enquiry/site-visit columns, `project_attachments`, `site_visit_requests`, `site_visit_schedule`, `project_quotations`, `enquiry_followups`, `enquiry_status_history`, and private PDF/image bucket limits.
   This setup creates:
   - `public.admin_allowlist` seeded with **`applygov9@gmail.com`** and **`mnabi98217@gmail.com`** (locked against public/browser edits).
   - `public.is_approved_admin()` function verifying `auth.users.email_confirmed_at IS NOT NULL` against the allowlist (case-insensitive).
   - Tables with strict **RLS policies & column-masking triggers**:
     - `profiles` & `profile_private_details`
     - `portfolio_projects`
     - `appointments` + masked RPCs (`get_assigned_enquiries()`, `get_public_project_briefs()`)
     - `project_attachments`, `site_visit_requests`, `site_visit_schedule`, `project_quotations`, `enquiry_followups`, `enquiry_status_history`
     - `reviews`, `reports`, `site_settings`, `admin_audit_logs`
   - Storage buckets:
     - `public-portfolio` (public read for published portfolio photos)
     - `private-enquiries` (strictly private: uploader & approved admins only; JPG, PNG, WebP, PDF up to 8 MB each)
     - `private-credentials` (strictly private: uploader & approved admins only)

### Step 2: Configure Authentication URLs in Supabase

1. In Supabase Dashboard, go to **Authentication → URL Configuration**.
2. Set **Site URL** to your live Netlify domain (e.g., `https://your-site.netlify.app`) or `http://localhost:3000` for local development.
3. Add **Redirect URLs**:
   - `https://your-site.netlify.app/**`
   - `http://localhost:3000/**`
4. Keep **Confirm email** enabled under **Authentication → Providers → Email** so `is_approved_admin()` only grants admin privileges to email-verified accounts.

### Step 3: Register the Two Approved Admin Accounts

1. Open your deployed BuildBridge app (or local preview) and navigate to **`#/auth`**.
2. Register using **`applygov9@gmail.com`** and/or **`mnabi98217@gmail.com`** with a strong password (never share passwords in WhatsApp/email links).
3. Open the verification email in each Gmail inbox and click the confirmation link.
4. Sign in at **`#/auth`** — once signed in with a verified email matching `public.admin_allowlist`, the **Admin Panel (`#/admin`)** button will appear and PostgreSQL RLS will authorize admin actions.

### Step 4: Verify Security & Permissions (Required Test Checklist)

- **Admin check**: Sign in as `applygov9@gmail.com` or `mnabi98217@gmail.com` → verify `#/admin` opens and changes record in the **Audit Log** tab.
- **Customer isolation**: Register a test customer account (using a different email) → confirm:
  1. Customers **never** appear in the public Professionals Directory (`#/professionals`).
  2. Trying to visit `#/admin` shows **Administrator Access Required / Access Denied** and database writes to `site_settings`, `admin_audit_logs`, or other users' `appointments` are rejected by Supabase RLS.
- **Privacy check**: Register a test professional with `Publish profile` unchecked → confirm they do not appear publicly until checked, and their phone/email remain `NULL`/hidden unless explicitly opted in.

---

## Step 5: Environment Variables & Netlify Deployment

### Public vs. Private Keys (Critical Security Rule)

- **SAFE for browser & Netlify build env (`VITE_*`)**:
  - `VITE_SUPABASE_URL` — Found in Supabase → **Project Settings → API → Project URL**
  - `VITE_SUPABASE_ANON_KEY` — Found in Supabase → **Project Settings → API → anon / public key**
- **NEVER put in browser code, `.env` committed to GitHub, or `VITE_*` variables**:
  - `SUPABASE_SERVICE_ROLE_KEY` — Server-side only (never bundled in the frontend or committed to Git).

### Local Development

1. Copy `.env.example` to `.env.local` (ignored by `.gitignore`):
   ```bash
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
2. Install dependencies & run:
   ```bash
   npm install
   npm run dev
   ```
3. Type-check & build before pushing:
   ```bash
   npm run lint
   npm run build
   ```

### Deploy From GitHub to Netlify

1. Push your repository to GitHub (confirm `.env` / `.env.local` are **not** committed).
2. In [Netlify](https://www.netlify.com/), choose **Add new site → Import an existing project** and select your GitHub repo.
3. Netlify reads `netlify.toml` (`npm run build`, publish directory `dist`).
4. Before or after deploying, go to **Site configuration → Environment variables** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Trigger a redeploy so Vite bundles the public Supabase URL and Anon Key.

> **Important Note on Third-Party Hosting Tiers**: Netlify and Supabase provide starter/free tiers governed by their own bandwidth, storage, authentication MAU, and database limits, which may change or require a paid upgrade if usage grows beyond starter quotas.
