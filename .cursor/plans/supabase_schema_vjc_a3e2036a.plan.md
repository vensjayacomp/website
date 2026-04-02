---
name: Supabase Schema VJC
overview: Generate the complete PostgreSQL/Supabase schema for Vens Jaya Computindo, precisely aligned with the actual frontend data structures, with RLS policies, storage bucket, and type-gen command.
todos: []
isProject: false
---

# Supabase Schema — Vens Jaya Computindo

## Key Discrepancies Found (Frontend vs. Your Spec)

Before the SQL, three fields in the actual frontend differ from your written spec. The schema below uses **actual frontend values** per your instruction to "exactly match the frontend":

- `**contact_inquiries.property_type`** — frontend dropdown (`[app/kontak/page.tsx](app/kontak/page.tsx)`) has 4 options: `'Rumah Tinggal'`, `'Kantor / Bisnis'`, `'Area Industri / Gudang'`, `'Fasilitas Umum'` (not `Rumah/Kantor/Gudang`)
- `**service_needed` field does not exist** in the actual form — the single textarea is labeled "Pesan / Kebutuhan", stored as `message`
- `**whatsapp_number`** is present in the actual form (field: "Nomor WhatsApp") but missing from your spec — added as nullable `TEXT`
- `**articles`** table needs two extra columns: `content TEXT` (rich text body) and `meta_description TEXT` (SEO), visible in `[app/admin/artikel/tambah/page.tsx](app/admin/artikel/tambah/page.tsx)`
- `**package_features`** gets a `sort_order SMALLINT` to preserve the frontend's feature list display order

---

## Schema Diagram

```mermaid
erDiagram
  auth_users ||--o| admin_profiles : "FK cascade"
  admin_profiles ||--o{ articles : "author_id"
  brands ||--o{ cctv_packages : "brand_id"
  cctv_packages ||--o{ package_features : "package_id cascade"

  admin_profiles {
    uuid id PK_FK
    text full_name
    text role
    timestamptz created_at
  }
  brands {
    uuid id PK
    text name UNIQUE
    text logo_path
    timestamptz created_at
  }
  cctv_packages {
    uuid id PK
    text package_code UNIQUE
    text name
    uuid brand_id FK
    text category
    text channels
    numeric price
    numeric old_price
    text tag
    text image_path
    bool is_active
    timestamptz created_at
  }
  package_features {
    uuid id PK
    uuid package_id FK
    text feature_name
    smallint sort_order
    timestamptz created_at
  }
  articles {
    uuid id PK
    text title
    text category
    uuid author_id FK
    article_status status
    text content
    text meta_description
    text image_path
    timestamptz published_at
    timestamptz created_at
  }
  portfolio_projects {
    uuid id PK
    text title
    portfolio_category category
    text image_path
    timestamptz created_at
  }
  contact_inquiries {
    uuid id PK
    text full_name
    text whatsapp_number
    contact_property_type property_type
    text message
    contact_status status
    timestamptz created_at
  }
```



---

## Complete SQL

### Part 1 — ENUM Types

```sql
-- Matches article status toggle in app/admin/artikel/tambah/page.tsx
CREATE TYPE article_status AS ENUM ('Published', 'Draft');

-- Matches specs §7.2.4 portfolio filter categories
CREATE TYPE portfolio_category AS ENUM (
  'Proyek Rumah',
  'Proyek Bisnis',
  'Produk'
);

-- Matches actual <select> options in app/kontak/page.tsx (not the spec)
CREATE TYPE contact_property_type AS ENUM (
  'Rumah Tinggal',
  'Kantor / Bisnis',
  'Area Industri / Gudang',
  'Fasilitas Umum'
);

-- Admin CRM pipeline status
CREATE TYPE contact_status AS ENUM ('New', 'In Progress', 'Closed');
```

### Part 2 — Tables + Auth Trigger

```sql
-- ── admin_profiles ───────────────────────────────────────────────────────
CREATE TABLE admin_profiles (
  id         UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name  TEXT        NOT NULL,
  role       TEXT        NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile row on Supabase Auth signup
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

-- ── brands ───────────────────────────────────────────────────────────────
-- logo_path stores Supabase Storage object path, e.g. 'brands/hikvision.png'
CREATE TABLE brands (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT        NOT NULL UNIQUE,
  logo_path  TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── cctv_packages ────────────────────────────────────────────────────────
-- category and channels use CHECK to stay extensible without ALTER TYPE
-- category values match app/paket/page.tsx CATEGORIES constant exactly
-- channels values match app/paket/page.tsx CHANNELS constant exactly
CREATE TABLE cctv_packages (
  id           UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  package_code TEXT           NOT NULL UNIQUE,  -- e.g. 'PKG-001-HK'
  name         TEXT           NOT NULL,
  brand_id     UUID           NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
  category     TEXT           NOT NULL
                 CHECK (category IN ('Rumah & Hunian', 'Bisnis & Ruko', 'Gudang & Industri')),
  channels     TEXT           NOT NULL
                 CHECK (channels IN ('4 CH', '8 CH', '16 CH')),
  price        NUMERIC(12,0)  NOT NULL,
  old_price    NUMERIC(12,0),           -- nullable; shown as strikethrough in frontend
  tag          TEXT,                    -- e.g. 'BEST SELLER', 'PREMIUM', 'HEMAT', 'INDUSTRIAL'
  image_path   TEXT,                    -- Supabase Storage path
  is_active    BOOLEAN        NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ── package_features ─────────────────────────────────────────────────────
-- Mirrors pkg.features[] array; sort_order preserves frontend display order
CREATE TABLE package_features (
  id           UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id   UUID      NOT NULL REFERENCES cctv_packages(id) ON DELETE CASCADE,
  feature_name TEXT      NOT NULL,
  sort_order   SMALLINT  NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── articles ─────────────────────────────────────────────────────────────
-- category values match dropdown in app/admin/artikel/tambah/page.tsx
-- content = rich text HTML body; meta_description = SEO field from sidebar
CREATE TABLE articles (
  id               UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  title            TEXT           NOT NULL,
  category         TEXT           NOT NULL
                     CHECK (category IN ('Edukasi', 'Review', 'Panduan', 'Solusi Bisnis')),
  author_id        UUID           NOT NULL REFERENCES admin_profiles(id) ON DELETE RESTRICT,
  status           article_status NOT NULL DEFAULT 'Draft',
  content          TEXT,
  meta_description TEXT,
  image_path       TEXT,          -- featured image; Supabase Storage path
  published_at     TIMESTAMPTZ,   -- NULL when status = 'Draft'
  created_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ── portfolio_projects ───────────────────────────────────────────────────
CREATE TABLE portfolio_projects (
  id         UUID               PRIMARY KEY DEFAULT gen_random_uuid(),
  title      TEXT               NOT NULL,
  category   portfolio_category NOT NULL,
  image_path TEXT,
  created_at TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);

-- ── contact_inquiries ────────────────────────────────────────────────────
-- whatsapp_number = "Nomor WhatsApp" field present in app/kontak/page.tsx
-- message = combined "Pesan / Kebutuhan" textarea (no separate service_needed)
CREATE TABLE contact_inquiries (
  id               UUID                  PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name        TEXT                  NOT NULL,
  whatsapp_number  TEXT,
  property_type    contact_property_type NOT NULL,
  message          TEXT                  NOT NULL,
  status           contact_status        NOT NULL DEFAULT 'New',
  created_at       TIMESTAMPTZ           NOT NULL DEFAULT NOW()
);
```

### Part 3 — Storage Bucket

```sql
-- Single public bucket for all media (brand logos, article thumbnails, portfolio images)
INSERT INTO storage.buckets (id, name, public)
VALUES ('public_assets', 'public_assets', TRUE)
ON CONFLICT (id) DO NOTHING;
```

### Part 4 — Enable RLS

```sql
ALTER TABLE admin_profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE brands             ENABLE ROW LEVEL SECURITY;
ALTER TABLE cctv_packages      ENABLE ROW LEVEL SECURITY;
ALTER TABLE package_features   ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_inquiries  ENABLE ROW LEVEL SECURITY;
```

### Part 5 — RLS Policies

```sql
-- ── admin_profiles ───────────────────────────────────────────────────────
CREATE POLICY "Users can read own profile"
  ON admin_profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON admin_profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ── brands ───────────────────────────────────────────────────────────────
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

-- ── cctv_packages ────────────────────────────────────────────────────────
-- anon sees only is_active=TRUE; authenticated sees everything
CREATE POLICY "Public can read active packages"
  ON cctv_packages FOR SELECT TO anon
  USING (is_active = TRUE);

CREATE POLICY "Authenticated can manage packages"
  ON cctv_packages FOR ALL TO authenticated
  USING (TRUE) WITH CHECK (TRUE);

-- ── package_features ─────────────────────────────────────────────────────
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

-- ── articles ─────────────────────────────────────────────────────────────
CREATE POLICY "Public can read published articles"
  ON articles FOR SELECT TO anon
  USING (status = 'Published');

CREATE POLICY "Authenticated can manage articles"
  ON articles FOR ALL TO authenticated
  USING (TRUE) WITH CHECK (TRUE);

-- ── portfolio_projects ───────────────────────────────────────────────────
CREATE POLICY "Public can read portfolio projects"
  ON portfolio_projects FOR SELECT TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Authenticated can manage portfolio"
  ON portfolio_projects FOR ALL TO authenticated
  USING (TRUE) WITH CHECK (TRUE);

-- ── contact_inquiries ─────────────────────────────────────────────────────
-- Anyone (anon + authenticated) can submit a form
CREATE POLICY "Public can submit contact inquiries"
  ON contact_inquiries FOR INSERT TO anon, authenticated
  WITH CHECK (TRUE);

-- Split into SELECT / UPDATE / DELETE — omitting INSERT to avoid an
-- overlapping conflict with the public INSERT policy above.
CREATE POLICY "Authenticated can read inquiries"
  ON contact_inquiries FOR SELECT TO authenticated
  USING (TRUE);

CREATE POLICY "Authenticated can update inquiries"
  ON contact_inquiries FOR UPDATE TO authenticated
  USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Authenticated can delete inquiries"
  ON contact_inquiries FOR DELETE TO authenticated
  USING (TRUE);

-- ── storage.objects (public_assets bucket) ────────────────────────────────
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
```

### Part 6 — Type Generation Command

Run this once after applying migrations to sync the DB schema into your Next.js project:

```bash
# Replace <your-project-ref> with the value from your Supabase dashboard URL
npx supabase gen types typescript \
  --project-id <your-project-ref> \
  --schema public \
  > lib/database.types.ts
```

Or, if you use a local Supabase dev stack:

```bash
npx supabase gen types typescript --local > lib/database.types.ts
```

The generated `lib/database.types.ts` file exports a `Database` type you then pass to your Supabase client:

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

export const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
```

---

## Where to Run This

Paste all blocks into the **Supabase Dashboard → SQL Editor** and run them in order (1 → 2 → 3 → 4 → 5). Alternatively, save as a migration file at `supabase/migrations/20260328000000_initial_schema.sql`.