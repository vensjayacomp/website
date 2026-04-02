CREATE TABLE package_images (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id   UUID        NOT NULL REFERENCES cctv_packages(id) ON DELETE CASCADE,
  image_path   TEXT        NOT NULL,
  sort_order   SMALLINT    NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE package_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read images of active packages"
  ON package_images FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM cctv_packages p
      WHERE p.id = package_images.package_id
        AND p.is_active = TRUE
    )
  );

CREATE POLICY "Authenticated can manage package images"
  ON package_images FOR ALL TO authenticated
  USING (TRUE) WITH CHECK (TRUE);
