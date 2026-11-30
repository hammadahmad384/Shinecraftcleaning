# ShineCraft — Melbourne Cleaning Services & Operations Platform

> **A Cleaner Space. A Brighter Life.**  
> Full-stack web application, 6-step Melbourne quote & booking engine, CRM, and operations admin portal for **ShineCraft** (Melbourne, Victoria, Australia · AUD · `Australia/Melbourne`).

---

## Key Features

- **3D Dusty-Glass Clean Reveal Intro** (`src/components/ShineCraftCleanReveal.tsx`): First-visit-per-session Three.js brush & dynamic dust-erasure canvas reveal with `Skip Intro`, `prefers-reduced-motion` support, `?autostart=1` bypass, and live Admin toggle.
- **14 Core Website Pages + 12 Dedicated Service Pages + 15 Melbourne Suburb Pages**:
  - Core pages: Home, About Us, All Services, Residential Cleaning, Commercial Cleaning, Pricing & Packages, Locations, Request a Quote, Book a Cleaning, Contact Us, FAQ, Privacy Policy, Terms & Conditions, Cancellation Policy.
  - 12 dedicated Melbourne service pages (`/services/:slug`) with unique descriptions, inclusions, benefits, FAQs, JSON-LD, and quote CTAs.
  - 15 Melbourne suburb pages (`/locations/:slug`) controlled by the Admin publishing system (`isPublished`), ensuring only genuine service areas go live.
- **6-Step Interactive Quote & Booking Wizard** (`src/components/QuoteWizard.tsx`):
  - Validates Australian phone numbers (`04XX` mobile / `03` VIC landline), email addresses, and Melbourne/Victoria postcodes (`3000–3999`) both client-side and server-side (`POST /api/enquiries`).
  - Generates unique `SC-YYYYMMDD-XXXX` reference codes and creates/updates Customer CRM records in PostgreSQL.
- **Protected 11-Tab Admin Dashboard** (`/admin`):
  - Secured by Firebase Google Sign-In + server-side ID token verification (`firebase-admin`) + PostgreSQL `admin_users` role check.
  - Tabs: Overview, Enquiries, Bookings, Customers, Services, Pricing, Locations, Reviews, Business Settings, Integrations, and Analytics.

---

## Local Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and populate any external provider credentials you have ready.

   - **Cloud SQL PostgreSQL**: Automatically injected in AI Studio (`SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`), or set these variables in your Node environment.
   - **Firebase Auth**: Configured via `/firebase-applet-config.json`. To lock admin bootstrap to a specific owner email, set `OWNER_ADMIN_EMAIL=owner@yourdomain.com.au`.

3. **Run unit tests**:
   ```bash
   npx --yes tsx --test src/utils/validation.test.ts
   ```

4. **Start development server (Express + Vite SSR/SPA on port 3000)**:
   ```bash
   npm run dev
   ```

---

## Database & Migrations

### Cloud SQL + Drizzle ORM (Active Runtime)
- Schema: `src/db/schema.ts`
- Drizzle config: `src/db/drizzle.config.ts`
- Seed script (idempotent): `src/db/seed.ts` (seeds 12 Melbourne services, 15 Melbourne locations, pricing guide rules, empty placeholder business settings, and integration configs; leaves `reviews` empty until verified by Admin).

### Supabase Reference Migrations (Portable SQL)
For standalone Supabase deployment, apply the included SQL files in order via Supabase SQL Editor or CLI:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/rls_policies.sql`

---

## External Integrations Configuration

ShineCraft never fabricates successful notifications or verification data. When provider keys are omitted, notification attempts are recorded in PostgreSQL `notifications` with `delivery_status = 'not_configured'`.

| Integration | Required Env Variables | Behavior When Unset |
|---|---|---|
| **Transactional Email (Resend)** | `RESEND_API_KEY`, `TRANSACTIONAL_EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL` | Enquiry still saves in PostgreSQL; dispatch logs `not_configured`. |
| **WhatsApp Business Cloud API** | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ADMIN_PHONE`, `WHATSAPP_TEMPLATE_NAME` | Enquiry still saves in PostgreSQL; dispatch logs `not_configured`. |
| **Google Analytics 4 & Ads** | `VITE_GA4_MEASUREMENT_ID`, `VITE_GOOGLE_ADS_ID`, `VITE_GOOGLE_ADS_QUOTE_LABEL`, `VITE_GOOGLE_ADS_BOOKING_LABEL` | Tracking calls safely no-op until IDs are added (or configured via Admin). |
| **Google Search Console** | `VITE_GOOGLE_SITE_VERIFICATION` | Verification meta tag injected when configured. `/sitemap.xml` and `/robots.txt` are active out of the box. |
| **Google Maps** | `VITE_GOOGLE_MAPS_API_KEY` | Uses interactive SVG Melbourne coverage map (`MelbourneCoverageMap.tsx`) safely without broken map errors. |

---

## Production Build & Deployment

```bash
npm run lint
npm run build
NODE_ENV=production npm start
```

> Note: Replace placeholder business contact details (ABN, official Melbourne phone, official business email, public liability summary, and verified service address) inside `/admin` -> **Business Settings** prior to public launch.
