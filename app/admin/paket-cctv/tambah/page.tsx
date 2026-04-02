'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { supabase, getPublicUrl } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';
import { compressToWebP } from '@/lib/images';

import MediaPicker from '@/app/components/admin/MediaPicker';

type Brand = Database['public']['Tables']['brands']['Row'];
type Category = 'Rumah & Hunian' | 'Bisnis & Ruko' | 'Gudang & Industri';
type Channels = '4 CH' | '8 CH' | '16 CH';

interface ImageEntry {
  key: string;
  file?: File;
  existingPath?: string;
  preview: string;
}

const CATEGORIES: Category[] = ['Rumah & Hunian', 'Bisnis & Ruko', 'Gudang & Industri'];
const CHANNELS_OPTIONS: Channels[] = ['4 CH', '8 CH', '16 CH'];

export default function AddPackagePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandId, setBrandId] = useState('');
  const [packageCode, setPackageCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Rumah & Hunian');
  const [channels, setChannels] = useState<Channels>('4 CH');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [tag, setTag] = useState('');
  const [description, setDescription] = useState('');
  const [warranty, setWarranty] = useState('1 Tahun Garansi Resmi');
  const [features, setFeatures] = useState<string[]>(['', '', '', '']);
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    supabase.from('brands').select('*').order('name').then(({ data }) => {
      if (data) setBrands(data);
    });
  }, []);

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    
    setError(null);
    const newEntries: ImageEntry[] = [];
    
    for (const file of files) {
      try {
        const compressed = await compressToWebP(file);
        newEntries.push({
          key: `${Date.now()}-${Math.random()}`,
          file: compressed,
          preview: URL.createObjectURL(compressed),
        });
      } catch (err) {
        console.error('Compression error:', err);
        newEntries.push({
          key: `${Date.now()}-${Math.random()}`,
          file,
          preview: URL.createObjectURL(file),
        });
      }
    }
    
    setImages((prev) => [...prev, ...newEntries]);
    e.target.value = '';
  };

  const handleSelectMedia = (path: string) => {
    const entry: ImageEntry = {
      key: `${Date.now()}-${Math.random()}`,
      existingPath: path,
      preview: getPublicUrl(path) || '',
    };
    setImages((prev) => [...prev, entry]);
    setShowPicker(false);
  };

  const removeImage = (key: string) => {
    setImages((prev) => {
      const entry = prev.find((e) => e.key === key);
      if (entry) URL.revokeObjectURL(entry.preview);
      return prev.filter((e) => e.key !== key);
    });
  };

  const moveImage = (key: string, dir: -1 | 1) => {
    setImages((prev) => {
      const idx = prev.findIndex((e) => e.key === key);
      if (idx === -1) return prev;
      const next = [...prev];
      const swapIdx = idx + dir;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return next;
    });
  };

  const addFeatureRow = () => setFeatures([...features, '']);
  const updateFeature = (i: number, val: string) => {
    const next = [...features];
    next[i] = val;
    setFeatures(next);
  };
  const removeFeature = (i: number) => setFeatures(features.filter((_, idx) => idx !== i));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !brandId || !price || !packageCode.trim()) {
      setError('Lengkapi semua field yang wajib diisi (Kode Paket, Nama, Brand, Harga).');
      return;
    }
    setSaving(true);
    setError(null);

    // Upload/Process all images
    const uploadedPaths: string[] = [];
    for (const entry of images) {
      if (entry.existingPath) {
        uploadedPaths.push(entry.existingPath);
        continue;
      }

      if (entry.file) {
        // Filename is already likely .webp from the compressor, but we ensure it here
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.webp`;
        const path = `packages/${fileName}`;
        const { error: uploadError } = await supabase.storage
          .from('public_assets')
          .upload(path, entry.file, { upsert: true });
        if (uploadError) {
          setError('Gagal mengunggah gambar: ' + uploadError.message);
          setSaving(false);
          return;
        }
        uploadedPaths.push(path);
      }
    }

    const { data: pkg, error: pkgError } = await supabase
      .from('cctv_packages')
      .insert({
        package_code: packageCode.trim(),
        name: name.trim(),
        brand_id: brandId,
        category,
        channels,
        price: Number(price.replace(/\D/g, '')),
        old_price: oldPrice ? Number(oldPrice.replace(/\D/g, '')) : null,
        tag: tag.trim() || null,
        description: description.trim() || null,
        warranty: warranty.trim() || null,
        image_path: uploadedPaths[0] ?? null,
        is_active: true,
      })
      .select('id')
      .single();

    if (pkgError || !pkg) {
      setError('Gagal menyimpan paket: ' + (pkgError?.message ?? 'Unknown error'));
      setSaving(false);
      return;
    }

    // Insert package_images rows
    if (uploadedPaths.length > 0) {
      const imageRows = uploadedPaths.map((path, i) => ({
        package_id: pkg.id,
        image_path: path,
        sort_order: i,
      }));
      const { error: imgError } = await supabase.from('package_images').insert(imageRows);
      if (imgError) {
        setError('Paket tersimpan, tapi gambar tambahan gagal disimpan: ' + imgError.message);
        setSaving(false);
        return;
      }

      // Automatically assign brand to all images in media_metadata
      const metadataRows = uploadedPaths.map(path => ({
        file_path: path,
        brand_id: brandId
      }));
      
      const { error: metaError } = await supabase
        .from('media_metadata')
        .upsert(metadataRows, { onConflict: 'file_path' });
        
      if (metaError) {
        console.error('Error updating media metadata:', metaError);
        // We don't block the redirect for metadata errors as it's secondary
      }
    }

    const validFeatures = features
      .map((f, i) => ({ package_id: pkg.id, feature_name: f.trim(), sort_order: i }))
      .filter((f) => f.feature_name.length > 0);

    if (validFeatures.length > 0) {
      const { error: featError } = await supabase.from('package_features').insert(validFeatures);
      if (featError) {
        setError('Paket tersimpan, tapi fitur gagal disimpan: ' + featError.message);
        setSaving(false);
        return;
      }
    }

    router.push('/admin/paket-cctv');
  };

  return (
    <div className="max-w-7xl mx-auto">
      {showPicker && <MediaPicker onSelect={handleSelectMedia} onClose={() => setShowPicker(false)} folder="packages" />}
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <Link
            href="/admin/paket-cctv"
            className="inline-flex items-center gap-2 text-slate-500 hover:text-primary font-bold text-sm mb-2 transition-colors group cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg group-hover:-translate-x-1 transition-transform">arrow_back</span>
            Kembali ke Daftar Paket
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-indigo-950">Tambah Paket Baru</h1>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={() => router.push('/admin/paket-cctv')}
            className="px-6 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer flex-1 md:flex-none"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-3 rounded-xl font-bold text-white bg-primary shadow-glow hover:-translate-y-0.5 transition-all cursor-pointer flex-1 md:flex-none disabled:opacity-60 disabled:translate-y-0"
          >
            {saving ? 'Menyimpan…' : 'Simpan Paket'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-8">
          {/* General Info */}
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-soft">
            <h3 className="text-lg font-bold text-indigo-950 mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-primary rounded-full" />
              Informasi Umum
            </h3>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Kode Paket *</label>
                  <input
                    type="text"
                    value={packageCode}
                    onChange={(e) => setPackageCode(e.target.value)}
                    placeholder="PKG-001-HK"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Tag Promo</label>
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="BEST SELLER"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Nama Paket *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Paket CCTV Hemat 4 Kamera"
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm transition-all"
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Jumlah Channel</label>
                  <select
                    value={channels}
                    onChange={(e) => setChannels(e.target.value as Channels)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm transition-all"
                  >
                    {CHANNELS_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {/* Brand Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 pl-1">Pilih Brand *</label>
                {brands.length === 0 ? (
                  <p className="text-sm text-slate-400 italic">Belum ada brand. <Link href="/admin/brands" className="text-primary underline">Tambahkan brand dulu.</Link></p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {brands.map((b) => {
                      const logoUrl = getPublicUrl(b.logo_path);
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setBrandId(b.id)}
                          className={`relative p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                            brandId === b.id
                              ? 'border-primary bg-indigo-50/50 shadow-md'
                              : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="w-10 h-10 relative overflow-hidden flex items-center justify-center">
                            {logoUrl ? (
                              <Image src={logoUrl} alt={b.name} fill className="object-contain" sizes="40px" />
                            ) : (
                              <span className="material-symbols-outlined text-slate-300">branding_watermark</span>
                            )}
                          </div>
                          <span className={`text-[10px] font-bold uppercase tracking-wider text-center ${brandId === b.id ? 'text-primary' : 'text-slate-400'}`}>
                            {b.name}
                          </span>
                          {brandId === b.id && (
                            <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                              <span className="material-symbols-outlined text-xs">check</span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-soft">
            <h3 className="text-lg font-bold text-indigo-950 mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-secondary rounded-full" />
              Detail Harga
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Harga Jual (IDR) *</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">Rp</span>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="3500000"
                    min={0}
                    required
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Harga Lama (coret)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">Rp</span>
                  <input
                    type="number"
                    value={oldPrice}
                    onChange={(e) => setOldPrice(e.target.value)}
                    placeholder="4200000"
                    min={0}
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Description & Warranty */}
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-soft">
            <h3 className="text-lg font-bold text-indigo-950 mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-purple-400 rounded-full" />
              Deskripsi & Garansi
            </h3>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Deskripsi Paket</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Jelaskan keunggulan paket ini secara singkat…"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Garansi</label>
                <input
                  type="text"
                  value={warranty}
                  onChange={(e) => setWarranty(e.target.value)}
                  placeholder="1 Tahun Garansi Resmi"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                />
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-soft">
            <h3 className="text-lg font-bold text-indigo-950 mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-teal-400 rounded-full" />
              Fitur Paket
            </h3>
            <div className="space-y-3">
              {features.map((f, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <span className="text-slate-300 font-bold text-sm w-5 text-center">{i + 1}</span>
                  <input
                    type="text"
                    value={f}
                    onChange={(e) => updateFeature(i, e.target.value)}
                    placeholder={`Fitur ke-${i + 1}…`}
                    className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm transition-all"
                  />
                  {features.length > 1 && (
                    <button type="button" onClick={() => removeFeature(i)} className="text-slate-300 hover:text-error transition-colors cursor-pointer">
                      <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addFeatureRow}
                className="mt-2 text-xs font-bold text-primary hover:text-indigo-900 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                Tambah Fitur
              </button>
            </div>
          </div>
        </div>

        {/* Right Column — Images */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-soft">
            <h3 className="text-lg font-bold text-indigo-950 mb-2 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-indigo-400 rounded-full" />
              Foto Produk
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Gambar pertama akan digunakan sebagai cover. Gunakan tombol panah untuk mengubah urutan.
            </p>

            {/* Image Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                {images.map((entry, idx) => (
                  <div key={entry.key} className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-50">
                    <Image src={entry.preview} alt={`Foto ${idx + 1}`} fill className="object-cover" sizes="200px" />

                    {/* Cover badge */}
                    {idx === 0 && (
                      <div className="absolute top-2 left-2 bg-primary text-white text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-wider">
                        Cover
                      </div>
                    )}

                    {/* Controls overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => moveImage(entry.key, -1)}
                        disabled={idx === 0}
                        className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-slate-700 disabled:opacity-30 hover:bg-white transition-colors cursor-pointer"
                        title="Pindah ke kiri"
                      >
                        <span className="material-symbols-outlined text-sm">arrow_back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(entry.key)}
                        className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer"
                        title="Hapus"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(entry.key, 1)}
                        disabled={idx === images.length - 1}
                        className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-slate-700 disabled:opacity-30 hover:bg-white transition-colors cursor-pointer"
                        title="Pindah ke kanan"
                      >
                        <span className="material-symbols-outlined text-sm">arrow_forward</span>
                      </button>
                    </div>

                    <div className="absolute bottom-2 right-2 bg-black/50 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Upload zone */}
            <div
              className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center text-center hover:border-primary/50 hover:bg-slate-50 transition-all cursor-pointer group"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mb-3 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-2xl">add_photo_alternate</span>
              </div>
              <p className="font-bold text-slate-700 text-sm mb-1">
                {images.length === 0 ? 'Klik untuk Upload Foto' : 'Tambah Foto Lagi'}
              </p>
              <p className="text-xs text-slate-400">Pilih satu atau beberapa file sekaligus</p>
            </div>

            <button
               type="button"
               onClick={() => setShowPicker(true)}
               className="w-full mt-4 py-3 rounded-2xl border-2 border-indigo-50 bg-indigo-50/30 text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition-all flex items-center justify-center gap-2"
            >
               <span className="material-symbols-outlined text-lg">perm_media</span>
               Or Select from Media Library
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFilesChange}
            />
          </div>

          <div className="bg-indigo-950 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="font-bold mb-4 opacity-70 text-xs uppercase tracking-widest">Tips</h4>
              <ul className="space-y-4 text-sm text-indigo-100/80 font-medium">
                <li className="flex gap-3">
                  <span className="material-symbols-outlined text-secondary text-lg">lightbulb</span>
                  Gunakan kode paket yang unik, misal: PKG-001-HK.
                </li>
                <li className="flex gap-3">
                  <span className="material-symbols-outlined text-secondary text-lg">lightbulb</span>
                  Upload beberapa foto dari berbagai sudut untuk tampilan yang lebih menarik.
                </li>
                <li className="flex gap-3">
                  <span className="material-symbols-outlined text-secondary text-lg">lightbulb</span>
                  Foto pertama (cover) tampil di halaman daftar paket.
                </li>
              </ul>
            </div>
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <span className="material-symbols-outlined text-8xl">inventory_2</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
