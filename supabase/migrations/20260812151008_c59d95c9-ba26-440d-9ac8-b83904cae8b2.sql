CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE public.entitlements (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  plan text NOT NULL DEFAULT 'free',
  plan_status text NOT NULL DEFAULT 'active',
  report_paid boolean NOT NULL DEFAULT false,
  report_paid_at timestamptz,
  plan_activated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.entitlements TO authenticated;
GRANT ALL ON public.entitlements TO service_role;
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "entitlements_select_own" ON public.entitlements FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "entitlements_insert_own" ON public.entitlements FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND plan = 'free' AND report_paid = false);

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reference text NOT NULL UNIQUE,
  email text,
  amount integer NOT NULL,
  currency text NOT NULL DEFAULT 'ZAR',
  purpose text NOT NULL,
  plan text,
  include_report boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending',
  raw jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "payments_select_own" ON public.payments FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  direction text,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assessments_user_idx ON public.assessments (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assessments TO authenticated;
GRANT ALL ON public.assessments TO service_role;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "assessments_all_own" ON public.assessments FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.roadmap_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'general',
  phase text NOT NULL DEFAULT 'prepare',
  status text NOT NULL DEFAULT 'not_started',
  priority text NOT NULL DEFAULT 'medium',
  cost_estimate integer NOT NULL DEFAULT 0,
  duration_estimate text,
  dependencies text[] NOT NULL DEFAULT '{}',
  ai_guidance text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX roadmap_tasks_user_idx ON public.roadmap_tasks (user_id, sort_order);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmap_tasks TO authenticated;
GRANT ALL ON public.roadmap_tasks TO service_role;
ALTER TABLE public.roadmap_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "roadmap_tasks_all_own" ON public.roadmap_tasks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  cost_from integer,
  cost_note text,
  timeline text,
  cta_label text NOT NULL DEFAULT 'Learn more',
  cta_url text NOT NULL,
  rating numeric(2,1),
  featured boolean NOT NULL DEFAULT false,
  directions text[] NOT NULL DEFAULT '{outbound,inbound}',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.partners TO anon, authenticated;
GRANT ALL ON public.partners TO service_role;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "partners_public_read" ON public.partners FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER entitlements_updated_at BEFORE UPDATE ON public.entitlements FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER payments_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER assessments_updated_at BEFORE UPDATE ON public.assessments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER roadmap_tasks_updated_at BEFORE UPDATE ON public.roadmap_tasks FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.partners (name, category, description, cost_from, cost_note, timeline, cta_label, cta_url, rating, featured, sort_order) VALUES
('Sable International', 'Immigration & Visas', 'Full-service visa and citizenship applications for South Africans moving to the UK, EU and beyond.', 18000, 'from R18 000 per application', '6-12 weeks', 'Book a consultation', 'https://www.sableinternational.com', 4.8, true, 1),
('Move Up Migration', 'Immigration & Visas', 'Skilled-worker and points-based visa specialists for Australia, New Zealand and Canada.', 22000, 'from R22 000 per application', '8-16 weeks', 'Check eligibility', 'https://www.moveupmigration.com', 4.6, false, 2),
('Tax Consulting SA', 'Tax & Emigration', 'Tax emigration, SARS non-residency confirmation and double-taxation planning.', 12500, 'from R12 500', '4-8 weeks', 'Get a tax quote', 'https://www.taxconsulting.co.za', 4.7, true, 3),
('Rand Rescue', 'Financial Transfers', 'Cross-border transfers, financial emigration and forex rate optimisation.', 0, 'commission-based on transfer value', '1-3 weeks', 'Compare rates', 'https://randrescue.com', 4.5, false, 4),
('Currencies Direct', 'Financial Transfers', 'Multi-currency accounts and low-fee international transfers for relocators.', 0, 'no transfer fees, spread applies', 'Same day', 'Open an account', 'https://www.currenciesdirect.com', 4.6, false, 5),
('SIRELO Movers', 'Relocation & Shipping', 'Compare vetted international movers for container and part-load shipping.', 45000, 'from R45 000 per 20ft container', '6-10 weeks transit', 'Get 5 quotes', 'https://www.sirelo.co.za', 4.4, false, 6),
('Cigna Global Health', 'Health & Insurance', 'International private medical insurance with worldwide cover from day one.', 1900, 'from R1 900 per month', 'Cover within 48 hours', 'View plans', 'https://www.cignaglobal.com', 4.3, false, 7),
('SAQA Evaluations', 'Education & Credentials', 'Qualification verification and foreign credential evaluations for visa applications.', 1500, 'from R1 500 per qualification', '4-6 weeks', 'Start verification', 'https://www.saqa.org.za', 4.1, false, 8),
('Nomad Rentals', 'Housing & Settling In', 'Short-term furnished landing accommodation in 40+ destination cities.', 14000, 'from R14 000 per month', 'Instant booking', 'Browse homes', 'https://www.nomadrentals.com', 4.2, false, 9),
('Xpat Careers', 'Employment & Careers', 'CV localisation, interview prep and employer introductions in your destination market.', 4800, 'from R4 800 per package', '2-4 weeks', 'Talk to a coach', 'https://www.xpatcareers.com', 4.5, false, 10);