-- ShineCraft Row Level Security (RLS) Policies for Supabase / PostgreSQL
-- Prevents unauthenticated reads/writes on private customer, enquiry, booking, and admin records.

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE internal_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_settings ENABLE ROW LEVEL SECURITY;

-- Helper function: verify active admin membership
CREATE OR REPLACE FUNCTION public.is_shinecraft_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users au
    WHERE au.is_active = true
      AND (au.uid = auth.uid()::text OR lower(au.email) = lower(auth.jwt() ->> 'email'))
  );
$$;

-- Public read-only catalogue & published content
CREATE POLICY "Public can read active services" ON services
  FOR SELECT USING (is_active = true);

CREATE POLICY "Public can read published service areas" ON service_areas
  FOR SELECT USING (is_published = true);

CREATE POLICY "Public can read business settings" ON business_settings
  FOR SELECT USING (true);

CREATE POLICY "Public can read active pricing rules" ON pricing_rules
  FOR SELECT USING (is_active = true);

CREATE POLICY "Public can read published reviews" ON reviews
  FOR SELECT USING (is_published = true);

-- Public quote submission (insert only, no read access to other enquiries)
CREATE POLICY "Public can submit new enquiry via server or RPC" ON enquiries
  FOR INSERT WITH CHECK (status = 'pending');

-- Admin full access across all tables
CREATE POLICY "Admins manage all data" ON customers FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage enquiries" ON enquiries FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage bookings" ON bookings FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage booking_services" ON booking_services FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage services" ON services FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage service_areas" ON service_areas FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage pricing_rules" ON pricing_rules FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage reviews" ON reviews FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage notifications" ON notifications FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage internal_notes" ON internal_notes FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage business_settings" ON business_settings FOR ALL USING (public.is_shinecraft_admin());
CREATE POLICY "Admins manage integration_settings" ON integration_settings FOR ALL USING (public.is_shinecraft_admin());
