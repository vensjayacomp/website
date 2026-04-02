-- =============================================================================
-- Vens Jaya Computindo — Article SEO Fields
-- Migration: 20260330000003_article_seo_fields.sql
--
-- Adds:
--   • slug          — UNIQUE URL string for the article
--   • image_alt     — Descriptive alt text for the featured image
--   • canonical_url — Prevents SEO duplicate content penalties
-- =============================================================================

ALTER TABLE articles
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS image_alt TEXT,
  ADD COLUMN IF NOT EXISTS canonical_url TEXT;

-- For existing articles (if any), generate a basic slug from the ID so the UNIQUE constraint holds.
-- In a real production system with thousands of rows, you'd want a fancier slugification function.
UPDATE articles SET slug = 'article-' || gen_random_uuid() WHERE slug IS NULL;

-- Now enforce the slug to be NOT NULL to ensure all future articles require it.
ALTER TABLE articles
  ALTER COLUMN slug SET NOT NULL;
