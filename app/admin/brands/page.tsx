'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { supabase, getPublicUrl } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';

type Brand = Database['public']['Tables']['brands']['Row'];

export default function BrandManagerPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchBrands = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('brands')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setBrands(data ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchBrands(); }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const resetModal = () => {
    setNewBrandName('');
    setLogoFile(null);
    setLogoPreview(null);
    setError(null);
    setIsDragging(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    setSaving(true);
    setError(null);

    let logo_path: string | null = null;

    if (logoFile) {
      const ext = logoFile.name.split('.').pop();
      const path = `brands/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('public_assets')
        .upload(path, logoFile, { upsert: true });
      if (uploadError) {
        setError('Gagal mengunggah logo: ' + uploadError.message);
        setSaving(false);
        return;
      }
      logo_path = path;
    }

    const { error: insertError } = await supabase
      .from('brands')
      .insert({ name: newBrandName.trim(), logo_path });

    if (insertError) {
      setError('Gagal menyimpan brand: ' + insertError.message);
    } else {
      resetModal();
      setIsModalOpen(false);
      fetchBrands();
    }
    setSaving(false);
  };

  const handleDeleteBrand = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus brand ini?')) return;
    const { error } = await supabase.from('brands').delete().eq('id', id);
    if (error) {
      alert('Gagal menghapus brand: ' + error.message);
    } else {
      setBrands(brands.filter((b) => b.id !== id));
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <p className="text-[12px] tracking-widest uppercase font-bold text-primary mb-1">Brand Assets</p>
          <h2 className="text-3xl font-bold tracking-tight text-indigo-950">Brand Manager</h2>
        </div>
        <button
          onClick={() => { resetModal(); setIsModalOpen(true); }}
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-glow flex items-center gap-2 hover:-translate-y-1 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined">add</span>
          Add New Brand
        </button>
      </div>

      {/* Brand List Table */}
      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-lg font-bold text-indigo-950">Available Brands</h3>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-20 text-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-400 text-sm">Memuat data…</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Brand Logo</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Brand Name</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Date Added</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {brands.map((brand) => {
                  const logoUrl = getPublicUrl(brand.logo_path);
                  return (
                    <tr key={brand.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 p-2 shadow-sm overflow-hidden relative flex items-center justify-center">
                          {logoUrl ? (
                            <Image src={logoUrl} alt={brand.name} fill className="object-contain p-1" sizes="48px" />
                          ) : (
                            <span className="material-symbols-outlined text-slate-300">branding_watermark</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-indigo-950">{brand.name}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-xs font-medium text-slate-500">{formatDate(brand.created_at)}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleDeleteBrand(brand.id)}
                            className="p-2 text-slate-400 hover:text-error cursor-pointer transition-colors"
                          >
                            <span className="material-symbols-outlined text-sm">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {!loading && brands.length === 0 && (
          <div className="p-20 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-slate-300 text-4xl">branding_watermark</span>
            </div>
            <p className="text-slate-400 font-medium">Belum ada brand. Tambahkan brand pertama Anda!</p>
          </div>
        )}

        <div className="p-6 bg-slate-50/50 border-t border-slate-100 text-[10px] items-center flex justify-between">
          <p className="font-bold text-slate-400 uppercase tracking-widest">Total Brands: {brands.length}</p>
        </div>
      </div>

      {/* Add Brand Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-indigo-950/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative z-10 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-indigo-950 text-xl">Register New Brand</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleAddBrand} className="p-6 space-y-4">
              {error && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm font-medium text-red-600">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 pl-1">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  placeholder="Enter brand name..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium transition-all"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">
                    Logo Asset
                  </label>
                  <div
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    className={`
                      border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center 
                      hover:border-primary/50 hover:bg-slate-50 transition-all cursor-pointer group h-[100px]
                      ${isDragging ? 'border-primary bg-indigo-50/50 scale-[1.02]' : 'border-slate-200 bg-slate-50/50'}
                    `}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <span className={`material-symbols-outlined text-xl mb-1 transition-colors ${isDragging ? 'text-primary' : 'text-slate-300 group-hover:text-primary'}`}>
                      upload_file
                    </span>
                    <p className="font-bold text-slate-700 text-[10px]">
                      {isDragging ? 'Drop Image Here' : 'Upload Logo'}
                    </p>
                    <p className="text-[9px] text-slate-400 mt-0.5">PNG, SVG, JPG</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Preview</label>
                  <div className="h-[100px] bg-white rounded-xl shadow-inner border border-slate-100 p-3 relative overflow-hidden flex items-center justify-center">
                    {logoPreview ? (
                      <Image src={logoPreview} alt="Preview" fill className="object-contain p-2" sizes="200px" />
                    ) : (
                      <span className="material-symbols-outlined text-slate-100 text-4xl">branding_watermark</span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 bg-primary text-white rounded-xl font-bold shadow-glow hover:-translate-y-1 transition-all active:translate-y-0 cursor-pointer mt-2 disabled:opacity-60 disabled:translate-y-0"
              >
                {saving ? 'Menyimpan…' : 'Create Brand Asset'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
