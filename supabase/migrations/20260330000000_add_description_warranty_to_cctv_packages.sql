ALTER TABLE cctv_packages
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS warranty TEXT DEFAULT '1 Tahun Garansi Resmi';
