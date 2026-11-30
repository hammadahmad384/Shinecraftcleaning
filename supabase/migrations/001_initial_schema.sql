-- ShineCraft PostgreSQL / Supabase Reference Migration
-- Matches src/db/schema.ts (15 relational tables with UUID primary keys and foreign keys)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  uid text NOT NULL UNIQUE,
  email text NOT NULL,
  display_name text,
  role text NOT NULL DEFAULT 'customer',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  suburb text,
  postcode text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  uid text UNIQUE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'admin',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS business_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL DEFAULT 'ShineCraft',
  tagline text NOT NULL DEFAULT 'A Cleaner Space. A Brighter Life.',
  registered_business_name text DEFAULT '',
  abn text DEFAULT '',
  country text NOT NULL DEFAULT 'Australia',
  state text NOT NULL DEFAULT 'Victoria',
  city text NOT NULL DEFAULT 'Melbourne',
  currency text NOT NULL DEFAULT 'AUD',
  language text NOT NULL DEFAULT 'en-AU',
  timezone text NOT NULL DEFAULT 'Australia/Melbourne',
  official_phone text DEFAULT '',
  business_email text DEFAULT '',
  business_address text DEFAULT '',
  opening_hours jsonb NOT NULL DEFAULT '{}'::jsonb,
  insurance_details text DEFAULT '',
  payment_methods jsonb NOT NULL DEFAULT '[]'::jsonb,
  cancellation_policy_summary text DEFAULT '',
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  reveal_animation_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  short_title text NOT NULL,
  category text NOT NULL,
  short_description text NOT NULL,
  full_description text NOT NULL,
  benefits jsonb NOT NULL DEFAULT '[]'::jsonb,
  inclusions jsonb NOT NULL DEFAULT '[]'::jsonb,
  faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  image_url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT true,
  seo_title text NOT NULL,
  seo_description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS service_areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  suburb text NOT NULL,
  postcode text NOT NULL,
  region text NOT NULL,
  intro_text text NOT NULL,
  property_considerations text NOT NULL,
  recommended_service_slugs jsonb NOT NULL DEFAULT '[]'::jsonb,
  faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT true,
  seo_title text NOT NULL,
  seo_description text NOT NULL,
  lat numeric(9,6),
  lng numeric(9,6),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  customer_type text NOT NULL DEFAULT 'residential',
  default_street_address text DEFAULT '',
  default_suburb text DEFAULT '',
  default_postcode text DEFAULT '',
  service_preferences jsonb NOT NULL DEFAULT '[]'::jsonb,
  communication_status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE,
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  selected_services jsonb NOT NULL DEFAULT '[]'::jsonb,
  property_category text NOT NULL,
  property_type text NOT NULL,
  bedrooms integer NOT NULL DEFAULT 0,
  bathrooms integer NOT NULL DEFAULT 0,
  approx_size_sqm integer,
  additional_requirements jsonb NOT NULL DEFAULT '[]'::jsonb,
  postcode text NOT NULL,
  suburb text NOT NULL,
  street_address text DEFAULT '',
  preferred_date text NOT NULL,
  preferred_time text NOT NULL,
  frequency text NOT NULL DEFAULT 'one-time',
  instructions text DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  quoted_amount_aud numeric(10,2),
  quote_notes text DEFAULT '',
  source_channel text NOT NULL DEFAULT 'web_quote',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code text NOT NULL UNIQUE,
  enquiry_id uuid REFERENCES enquiries(id) ON DELETE SET NULL,
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  postcode text NOT NULL,
  suburb text NOT NULL,
  street_address text NOT NULL,
  scheduled_date text NOT NULL,
  scheduled_time text NOT NULL,
  frequency text NOT NULL DEFAULT 'one-time',
  status text NOT NULL DEFAULT 'confirmed',
  quoted_amount_aud numeric(10,2),
  assigned_notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS booking_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  service_id uuid REFERENCES services(id) ON DELETE SET NULL,
  service_title text NOT NULL,
  notes text DEFAULT ''
);

CREATE TABLE IF NOT EXISTS pricing_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES services(id) ON DELETE CASCADE,
  rule_name text NOT NULL,
  unit_type text NOT NULL DEFAULT 'quotation',
  pricing_note text NOT NULL,
  guide_from_aud numeric(10,2),
  guide_to_aud numeric(10,2),
  recurring_discount_note text DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_role_or_context text DEFAULT 'Melbourne Customer',
  suburb text NOT NULL,
  service_slug text DEFAULT '',
  rating integer NOT NULL DEFAULT 5,
  quote_text text NOT NULL,
  is_verified boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_type text NOT NULL,
  channel text NOT NULL,
  recipient_address text NOT NULL,
  event_type text NOT NULL,
  subject text NOT NULL,
  body_preview text NOT NULL,
  delivery_status text NOT NULL DEFAULT 'not_configured',
  error_reason text DEFAULT '',
  related_enquiry_id uuid REFERENCES enquiries(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS internal_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  author_email text NOT NULL,
  note_text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS integration_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_key text NOT NULL UNIQUE,
  display_name text NOT NULL,
  is_enabled boolean NOT NULL DEFAULT false,
  public_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
