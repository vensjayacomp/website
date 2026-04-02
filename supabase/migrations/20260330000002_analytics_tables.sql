-- =============================================================================
-- Vens Jaya Computindo — Analytics Tables
-- Migration: 20260330000002_analytics_tables.sql
--
-- Adds:
--   • page_views   — one row per website page hit (path, referrer, session)
--   • article_stats — separate analytics layer for article performance
--
-- Run via Supabase Dashboard → SQL Editor, or: npx supabase db push
-- =============================================================================


-- =============================================================================
-- PART 1: TABLES
-- =============================================================================

-- ── page_views ────────────────────────────────────────────────────────────────
-- Tracks every public page visit. One row per hit.
-- referrer is normalised to a bucket at insert time (Google/Direct/Social/Other)
-- so GROUP BY queries stay cheap.
CREATE TABLE IF NOT EXISTS page_views (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL    DEFAULT NOW(),
  path       TEXT        NOT NULL,
  referrer   TEXT        NOT NULL    DEFAULT 'Direct',
  is_unique  BOOLEAN     NOT NULL    DEFAULT FALSE,
  session_id TEXT        NOT NULL    DEFAULT ''
);


-- ── article_stats ─────────────────────────────────────────────────────────────
-- One-to-one analytics extension of articles.
-- Kept separate so the core articles table (and its admin CRUD forms) are
-- not altered.  trend_status ∈ ('up', 'flat', 'down').
CREATE TABLE IF NOT EXISTS article_stats (
  id                   UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id           UUID    REFERENCES articles(id) ON DELETE CASCADE,
  views_count          INT     NOT NULL DEFAULT 0,
  avg_duration_seconds INT     NOT NULL DEFAULT 0,
  trend_status         TEXT    NOT NULL DEFAULT 'flat'
                         CHECK (trend_status IN ('up', 'flat', 'down'))
);


-- =============================================================================
-- PART 2: ENABLE ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE page_views    ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_stats ENABLE ROW LEVEL SECURITY;


-- =============================================================================
-- PART 3: RLS POLICIES
-- =============================================================================

-- ── page_views ────────────────────────────────────────────────────────────────
-- Public site can insert hits (allows future Route Handler tracker, no auth needed).
CREATE POLICY "Public can insert page views"
  ON page_views FOR INSERT TO anon, authenticated
  WITH CHECK (TRUE);

-- Only authenticated admins can read analytics.
CREATE POLICY "Authenticated can read page views"
  ON page_views FOR SELECT TO authenticated
  USING (TRUE);

CREATE POLICY "Authenticated can delete page views"
  ON page_views FOR DELETE TO authenticated
  USING (TRUE);


-- ── article_stats ─────────────────────────────────────────────────────────────
CREATE POLICY "Authenticated can manage article stats"
  ON article_stats FOR ALL TO authenticated
  USING (TRUE) WITH CHECK (TRUE);


-- =============================================================================
-- PART 4: SEED DATA
-- Synthetic page_views for the last 14 days + article_stats rows.
-- Replace / delete freely — this just ensures the dashboard is non-empty
-- on first launch.
-- =============================================================================

INSERT INTO page_views (created_at, path, referrer, is_unique, session_id) VALUES
  -- Day 14
  (NOW() - INTERVAL '14 days', '/',              'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '14 days', '/paket',         'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '14 days', '/layanan',       'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '14 days', '/kontak',        'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '14 days', '/produk',        'Social',  TRUE,  gen_random_uuid()::text),
  -- Day 13
  (NOW() - INTERVAL '13 days', '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '13 days', '/paket',         'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '13 days', '/layanan',       'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '13 days', '/tentang',       'Social',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '13 days', '/kontak',        'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '13 days', '/produk',        'Google',  FALSE, gen_random_uuid()::text),
  -- Day 12
  (NOW() - INTERVAL '12 days', '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '12 days', '/paket',         'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '12 days', '/layanan',       'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '12 days', '/kontak',        'Social',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '12 days', '/tentang',       'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '12 days', '/',              'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '12 days', '/produk',        'Social',  TRUE,  gen_random_uuid()::text),
  -- Day 11
  (NOW() - INTERVAL '11 days', '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '11 days', '/paket',         'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '11 days', '/layanan',       'Direct',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '11 days', '/kontak',        'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '11 days', '/produk',        'Other',   TRUE,  gen_random_uuid()::text),
  -- Day 10
  (NOW() - INTERVAL '10 days', '/',              'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '10 days', '/paket',         'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '10 days', '/layanan',       'Social',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '10 days', '/kontak',        'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '10 days', '/tentang',       'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '10 days', '/',              'Other',   FALSE, gen_random_uuid()::text),
  -- Day 9
  (NOW() - INTERVAL '9 days',  '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '9 days',  '/paket',         'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '9 days',  '/layanan',       'Social',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '9 days',  '/kontak',        'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '9 days',  '/produk',        'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '9 days',  '/tentang',       'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '9 days',  '/',              'Social',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '9 days',  '/paket',         'Other',   TRUE,  gen_random_uuid()::text),
  -- Day 8 (just outside current 7-day window — used to calculate "previous period")
  (NOW() - INTERVAL '8 days',  '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '8 days',  '/paket',         'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '8 days',  '/layanan',       'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '8 days',  '/kontak',        'Social',  TRUE,  gen_random_uuid()::text),
  -- Day 7 (start of current window)
  (NOW() - INTERVAL '7 days',  '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '7 days',  '/paket',         'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '7 days',  '/layanan',       'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '7 days',  '/kontak',        'Social',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '7 days',  '/produk',        'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '7 days',  '/tentang',       'Google',  TRUE,  gen_random_uuid()::text),
  -- Day 6
  (NOW() - INTERVAL '6 days',  '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '6 days',  '/paket',         'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '6 days',  '/layanan',       'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '6 days',  '/kontak',        'Social',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '6 days',  '/produk',        'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '6 days',  '/tentang',       'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '6 days',  '/',              'Other',   FALSE, gen_random_uuid()::text),
  -- Day 5
  (NOW() - INTERVAL '5 days',  '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '5 days',  '/paket',         'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '5 days',  '/layanan',       'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '5 days',  '/kontak',        'Social',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '5 days',  '/produk',        'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '5 days',  '/tentang',       'Direct',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '5 days',  '/',              'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '5 days',  '/paket',         'Other',   TRUE,  gen_random_uuid()::text),
  -- Day 4
  (NOW() - INTERVAL '4 days',  '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '4 days',  '/paket',         'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '4 days',  '/layanan',       'Social',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '4 days',  '/kontak',        'Direct',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '4 days',  '/produk',        'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '4 days',  '/tentang',       'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '4 days',  '/',              'Social',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '4 days',  '/paket',         'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '4 days',  '/layanan',       'Other',   TRUE,  gen_random_uuid()::text),
  -- Day 3
  (NOW() - INTERVAL '3 days',  '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '3 days',  '/paket',         'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '3 days',  '/layanan',       'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '3 days',  '/kontak',        'Social',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '3 days',  '/produk',        'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '3 days',  '/tentang',       'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '3 days',  '/',              'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '3 days',  '/paket',         'Social',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '3 days',  '/layanan',       'Direct',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '3 days',  '/kontak',        'Other',   TRUE,  gen_random_uuid()::text),
  -- Day 2
  (NOW() - INTERVAL '2 days',  '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/paket',         'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/layanan',       'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/kontak',        'Social',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/produk',        'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/tentang',       'Direct',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/',              'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/paket',         'Other',   TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/layanan',       'Social',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/kontak',        'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '2 days',  '/produk',        'Direct',  TRUE,  gen_random_uuid()::text),
  -- Day 1 (yesterday)
  (NOW() - INTERVAL '1 day',   '/',              'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/paket',         'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/layanan',       'Social',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/kontak',        'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/produk',        'Google',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/tentang',       'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/',              'Social',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/paket',         'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/layanan',       'Other',   TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/kontak',        'Google',  FALSE, gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/produk',        'Direct',  TRUE,  gen_random_uuid()::text),
  (NOW() - INTERVAL '1 day',   '/tentang',       'Social',  TRUE,  gen_random_uuid()::text);


-- Seed article_stats: standalone rows (no FK required — works even if articles
-- table is empty; uses article_id = NULL which is allowed since it's not NOT NULL).
-- If you want these linked, insert articles first and reference their UUIDs.
INSERT INTO article_stats (article_id, views_count, avg_duration_seconds, trend_status) VALUES
  (NULL, 4203, 204, 'up'),
  (NULL, 3891, 312, 'up'),
  (NULL, 2445, 165, 'flat');
