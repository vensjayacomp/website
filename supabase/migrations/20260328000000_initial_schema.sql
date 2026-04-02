-- =============================================================================
-- Vens Jaya Computindo — Initial Schema
-- Migration: 20260328000000_initial_schema.sql
--
-- Run in order in Supabase Dashboard → SQL Editor, or apply via:
--   npx supabase db push
-- =============================================================================


-- =============================================================================
-- PART 1: CUSTOM ENUM TYPES
-- =============================================================================

-- Matches the status toggle in app/admin/artikel/tambah/page.tsx
CREATE TYPE article_status AS ENUM ('Published', 'Draft');

-- Matches portfolio filter categories from specifications.md §7.2.4
CREATE TYPE portfolio_category AS ENUM (
  'Proyek Rumah',
  'Proyek Bisnis',
  'Produk'
);

-- Matches the actual <select> dropdown options in app/kontak/page.tsx
-- NOTE: These differ from the spec (Rumah/Kantor/Gudang) — frontend is authoritative
CREATE TYPE contact_property_type AS ENUM (
  'Rumah Tinggal',
  'Kantor / Bisnis',
  'Area Industri / Gudang',
  'Fasilitas Umum'
);

-- Admin CRM pipeline status for managing incoming inquiries
CREATE TYPE contact_status AS ENUM ('New', 'In Progress', 'Closed');


-- =============================================================================
-- PART 2: TABLES + AUTH TRIGGER
-- =============================================================================

-- ── admin_profiles ────────────────────────────────────────────────────────────
-- One-to-one extension of auth.users; auto-populated via trigger below.
CREATE TABLE admin_profiles (
  id         UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name  TEXT        NOT NULL,
  role       TEXT        NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger function: inserts a profile row every time a new Supabase Auth user
-- signs up. Falls back to email when full_name is not passed in user metadata.
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.admin_profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'admin'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();


-- ── brands ────────────────────────────────────────────────────────────────────
-- Corresponds to the Brand interface { id, name, logo, addedAt } in
-- app/admin/brands/page.tsx. logo_path is a Supabase Storage object path,
-- e.g. 'brands/hikvision-logo.png'.
CREATE TABLE brands (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT        NOT NULL UNIQUE,
  logo_path  TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ── cctv_packages ─────────────────────────────────────────────────────────────
-- category CHECK values match CATEGORIES constant in app/paket/page.tsx exactly.
-- channels CHECK values match CHANNELS constant in app/paket/page.tsx exactly.
-- TEXT + CHECK (not ENUM) keeps these extensible without ALTER TYPE.
-- package_code format follows the admin table pattern: 'PKG-001-HK', 'PKG-002-DH'.
CREATE TABLE cctv_packages (
  id           UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  package_code TEXT          NOT NULL UNIQUE,
  name         TEXT          NOT NULL,
  brand_id     UUID          NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
  category     TEXT          NOT NULL
                 CHECK (category IN ('Rumah & Hunian', 'Bisnis & Ruko', 'Gudang & Industri')),
  channels     TEXT          NOT NULL
                 CHECK (channels IN ('4 CH', '8 CH', '16 CH')),
  price        NUMERIC(12,0) NOT NULL,
  old_price    NUMERIC(12,0),           -- nullable; rendered as strikethrough in frontend
  tag          TEXT,                    -- e.g. 'BEST SELLER', 'PREMIUM', 'HEMAT', 'INDUSTRIAL'
  image_path   TEXT,                    -- Supabase Storage path
  is_active    BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);


-- ── package_features ──────────────────────────────────────────────────────────
-- Normalises the pkg.features[] array from app/paket/page.tsx.
-- sort_order preserves the display order rendered in the package card.
-- Cascade-deletes when parent cctv_packages row is removed.
CREATE TABLE package_features (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id   UUID        NOT NULL REFERENCES cctv_packages(id) ON DELETE CASCADE,
  feature_name TEXT        NOT NULL,
  sort_order   SMALLINT    NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ── articles ──────────────────────────────────────────────────────────────────
-- category CHECK values match the dropdown in app/admin/artikel/tambah/page.tsx.
-- content  = rich text / HTML body from the editor in tambah/page.tsx.
-- meta_description = SEO field from the sidebar in tambah/page.tsx.
-- published_at stays NULL while status = 'Draft'.
CREATE TABLE articles (
  id               UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  title            TEXT           NOT NULL,
  category         TEXT           NOT NULL
                     CHECK (category IN ('Edukasi', 'Review', 'Panduan', 'Solusi Bisnis')),
  author_id        UUID           NOT NULL REFERENCES admin_profiles(id) ON DELETE RESTRICT,
  status           article_status NOT NULL DEFAULT 'Draft',
  content          TEXT,
  meta_description TEXT,
  image_path       TEXT,          -- featured image Supabase Storage path
  published_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);


-- ── portfolio_projects ────────────────────────────────────────────────────────
CREATE TABLE portfolio_projects (
  id         UUID               PRIMARY KEY DEFAULT gen_random_uuid(),
  title      TEXT               NOT NULL,
  category   portfolio_category NOT NULL,
  image_path TEXT,
  created_at TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);


-- ── contact_inquiries ─────────────────────────────────────────────────────────
-- whatsapp_number = the "Nomor WhatsApp" input present in app/kontak/page.tsx
-- message = the combined "Pesan / Kebutuhan" textarea (no separate service_needed)
-- property_type enum values match the actual <select> options, not the PRD spec
CREATE TABLE contact_inquiries (
  id               UUID                  PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name        TEXT                  NOT NULL,
  whatsapp_number  TEXT,
  property_type    contact_property_type NOT NULL,
  message          TEXT                  NOT NULL,
  status           contact_status        NOT NULL DEFAULT 'New',
  created_at       TIMESTAMPTZ           NOT NULL DEFAULT NOW()
);


-- =============================================================================
-- PART 3: STORAGE BUCKET
-- =============================================================================

-- Single public bucket for all media assets:
--   brands/          → brand logos
--   packages/        → CCTV package product images
--   articles/        → article featured images
--   portfolio/       → portfolio project images
INSERT INTO storage.buckets (id, name, public)
VALUES ('public_assets', 'public_assets', TRUE)
ON CONFLICT (id) DO NOTHING;


-- =============================================================================
-- PART 4: ENABLE ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE admin_profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE brands             ENABLE ROW LEVEL SECURITY;
ALTER TABLE cctv_packages      ENABLE ROW LEVEL SECURITY;
ALTER TABLE package_features   ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_inquiries  ENABLE ROW LEVEL SECURITY;


-- =============================================================================
-- PART 5: RLS POLICIES
-- =============================================================================

-- ── admin_profiles ────────────────────────────────────────────────────────────
-- Admins can only see and edit their own profile row.
CREATE POLICY "Users can read own profile"
  ON admin_profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON admin_profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);


-- ── brands ────────────────────────────────────────────────────────────────────
-- Public (anon) can read all brands for the package listing page filter sidebar.
CREATE POLICY "Public can read brands"
  ON brands FOR SELECT TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Authenticated can insert brands"
  ON brands FOR INSERT TO authenticated
  WITH CHECK (TRUE);

CREATE POLICY "Authenticated can update brands"
  ON brands FOR UPDATE TO authenticated
  USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Authenticated can delete brands"
  ON brands FOR DELETE TO authenticated
  USING (TRUE);


-- ── cctv_packages ─────────────────────────────────────────────────────────────
-- Anonymous visitors see only active packages (is_active = TRUE).
-- Authenticated admins have full CRUD including toggling is_active.
CREATE POLICY "Public can read active packages"
  ON cctv_packages FOR SELECT TO anon
  USING (is_active = TRUE);

CREATE POLICY "Authenticated can manage packages"
  ON cctv_packages FOR ALL TO authenticated
  USING (TRUE) WITH CHECK (TRUE);


-- ── package_features ──────────────────────────────────────────────────────────
-- Anon can only read features belonging to active packages.
CREATE POLICY "Public can read features of active packages"
  ON package_features FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM cctv_packages p
      WHERE p.id = package_features.package_id
        AND p.is_active = TRUE
    )
  );

CREATE POLICY "Authenticated can manage package features"
  ON package_features FOR ALL TO authenticated
  USING (TRUE) WITH CHECK (TRUE);


-- ── articles ──────────────────────────────────────────────────────────────────
-- Public can only see published articles (status = 'Published').
-- Authenticated admins can read/write all articles including drafts.
CREATE POLICY "Public can read published articles"
  ON articles FOR SELECT TO anon
  USING (status = 'Published');

CREATE POLICY "Authenticated can manage articles"
  ON articles FOR ALL TO authenticated
  USING (TRUE) WITH CHECK (TRUE);


-- ── portfolio_projects ────────────────────────────────────────────────────────
-- Portfolio is fully public — no active/inactive flag needed.
CREATE POLICY "Public can read portfolio projects"
  ON portfolio_projects FOR SELECT TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Authenticated can manage portfolio"
  ON portfolio_projects FOR ALL TO authenticated
  USING (TRUE) WITH CHECK (TRUE);


-- ── contact_inquiries ─────────────────────────────────────────────────────────
-- Anyone (anon + authenticated) can submit the contact form.
CREATE POLICY "Public can submit contact inquiries"
  ON contact_inquiries FOR INSERT TO anon, authenticated
  WITH CHECK (TRUE);

-- Split into SELECT / UPDATE / DELETE to avoid overlapping with the INSERT
-- policy above. FOR ALL on authenticated would re-cover INSERT redundantly.
CREATE POLICY "Authenticated can read inquiries"
  ON contact_inquiries FOR SELECT TO authenticated
  USING (TRUE);

CREATE POLICY "Authenticated can update inquiries"
  ON contact_inquiries FOR UPDATE TO authenticated
  USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Authenticated can delete inquiries"
  ON contact_inquiries FOR DELETE TO authenticated
  USING (TRUE);


-- ── storage.objects (public_assets bucket) ────────────────────────────────────
CREATE POLICY "Public read access on public_assets"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'public_assets');

CREATE POLICY "Authenticated can upload to public_assets"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'public_assets');

CREATE POLICY "Authenticated can update public_assets"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'public_assets') WITH CHECK (bucket_id = 'public_assets');

CREATE POLICY "Authenticated can delete from public_assets"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'public_assets');
