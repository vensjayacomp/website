'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase, getPublicUrl, formatRupiah } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';

type CctvPackage = Database['public']['Tables']['cctv_packages']['Row'] & {
  brands: { name: string; logo_path: string | null } | null;
  package_features: Array<{ feature_name: string }>;
};

export default function AdminPaketCCTVPage() {
  const [packages, setPackages] = useState<CctvPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchPackages = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cctv_packages')
      .select('*, brands(name, logo_path), package_features(feature_name)')
      .order('created_at', { ascending: false });
    if (!error) setPackages((data ?? []) as CctvPackage[]);
    setLoading(false);
  };

  useEffect(() => { fetchPackages(); }, []);

  const handleToggleActive = async (pkg: CctvPackage) => {
    setTogglingId(pkg.id);
    const { error } = await supabase
      .from('cctv_packages')
      .update({ is_active: !pkg.is_active })
      .eq('id', pkg.id);
    if (!error) {
      setPackages((prev) =>
        prev.map((p) => p.id === pkg.id ? { ...p, is_active: !p.is_active } : p)
      );
    }
    setTogglingId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus paket ini? Semua fitur terkait juga akan terhapus.')) return;
    const { error } = await supabase.from('cctv_packages').delete().eq('id', id);
    if (!error) setPackages((prev) => prev.filter((p) => p.id !== id));
    else alert('Gagal menghapus: ' + error.message);
  };

  const totalActive = packages.filter((p) => p.is_active).length;
  const totalInactive = packages.filter((p) => !p.is_active).length;

  const downloadCSVTemplate = () => {
    const headers = [
      'kode paket',
      'nama paket',
      'brand',
      'kategori',
      'jumlah channel',
      'harga',
      'harga coret',
      'tag',
      'deskripsi',
      'garansi',
      'fitur',
      'images'
    ];
    
    const sampleData = [
      'PKG-001',
      'Paket CCTV 4 Camera Lite',
      'Hikvision',
      'Rumah & Hunian',
      '4 CH',
      '3500000',
      '4000000',
      'Best Seller',
      'Paket CCTV hemat untuk rumah tangga',
      '2 Tahun Garansi Resmi',
      'High Definition,Night Vision,Mobile View',
      'packages/sample1.webp;packages/sample2.webp'
    ];

    const csvContent = [headers.join(','), sampleData.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'template_paket_cctv.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <p className="text-[12px] tracking-widest uppercase font-bold text-indigo-600 mb-1">Management Portal</p>
          <h2 className="text-3xl font-bold tracking-tight text-indigo-950">Paket CCTV</h2>
        </div>
        <div className="flex gap-3">
          <button
            onClick={downloadCSVTemplate}
            className="cursor-pointer bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold border border-indigo-100 hover:bg-indigo-50 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            CSV Template
          </button>
          <label className="bg-white text-slate-600 px-6 py-3 rounded-xl font-bold border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">csv</span>
            Import CSV
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                
                const reader = new FileReader();
                reader.onload = async (event) => {
                  const csvText = event.target?.result as string;
                  const lines = csvText.split('\n');
                  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
                  
                  // Simple CSV parser (not robust for commas in quotes, but following user's simple request)
                  const rows = lines.slice(1).filter(line => line.trim().length > 0).map(line => {
                    const values = line.split(',');
                    const row: any = {};
                    headers.forEach((header, index) => {
                      row[header] = values[index]?.trim();
                    });
                    return row;
                  });

                  if (rows.length === 0) return;

                  setLoading(true);
                  try {
                    // Fetch all brands to map names
                    const { data: brands } = await supabase.from('brands').select('id, name');
                    const brandMap = new Map(brands?.map(b => [b.name.toLowerCase(), b.id]));

                    for (const row of rows) {
                      const brandId = brandMap.get(row.brand?.toLowerCase()) || null;
                      if (!brandId) {
                        console.warn(`Brand "${row.brand}" not found for package ${row['nama paket']}`);
                        continue;
                      }

                      // Insert Package
                      const { data: pkg, error: pkgError } = await supabase
                        .from('cctv_packages')
                        .insert({
                          package_code: row['kode paket'],
                          name: row['nama paket'],
                          brand_id: brandId,
                          category: row.kategori as any,
                          channels: row['jumlah channel'] as any,
                          price: Number(row.harga),
                          old_price: row['harga coret'] ? Number(row['harga coret']) : null,
                          tag: row.tag || null,
                          description: row.deskripsi || null,
                          warranty: row.garansi || '1 Tahun Garansi Resmi',
                          is_active: true
                        })
                        .select('id')
                        .single();

                      if (pkgError) {
                        console.error('Error inserting package:', pkgError);
                        continue;
                      }

                      // Insert Features
                      if (row.fitur) {
                        const features = row.fitur.split(',').map((f: string, i: number) => ({
                          package_id: pkg.id,
                          feature_name: f.trim(),
                          sort_order: i
                        }));
                        await supabase.from('package_features').insert(features);
                      }

                      // Insert Images
                      if (row.images) {
                        const imageUrls = row.images.split(';'); // Using semicolon for multiple images in a cell
                        const imageRows = imageUrls.map((url: string, i: number) => {
                          let path = url.trim();
                          if (path.startsWith('http')) {
                            if (!path.includes('birbwbreaecyepatklpf.supabase.co')) {
                              console.warn(`External image blocked: ${path}`);
                              return null;
                            }
                            // Extract path: everything after /public_assets/
                            const parts = path.split('/public_assets/');
                            if (parts.length > 1) path = parts[1];
                          }
                          return {
                            package_id: pkg.id,
                            image_path: path,
                            sort_order: i
                          };
                        }).filter(Boolean);

                        if (imageRows.length > 0) {
                          await supabase.from('package_images').insert(imageRows);
                          // Set main image_path to the first one
                          await supabase.from('cctv_packages').update({ image_path: imageRows[0].image_path }).eq('id', pkg.id);
                          
                          // Automatically assign brand to all images in media_metadata
                          const metadataRows = imageRows.map((img: { image_path: string }) => ({
                            file_path: img.image_path,
                            brand_id: brandId
                          }));
                          
                          const { error: metaError } = await supabase
                            .from('media_metadata')
                            .upsert(metadataRows, { onConflict: 'file_path' });
                            
                          if (metaError) console.error('Error updating media metadata in import:', metaError);
                        }
                      }
                    }
                    alert('Import completed!');
                    fetchPackages();
                  } catch (err) {
                    console.error('Import error:', err);
                    alert('Import failed. Check console for details.');
                  } finally {
                    setLoading(false);
                  }
                };
                reader.readAsText(file);
              }} 
            />
          </label>
          <Link
            href="/admin/paket-cctv/tambah"
            className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-glow flex items-center gap-2 hover:-translate-y-1 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined">add</span>
            Add New Package
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 flex items-center gap-5 hover:-translate-y-1 transition-transform cursor-default group">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
            <span className="material-symbols-outlined">inventory_2</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Total SKU</p>
            <p className="text-2xl font-bold text-indigo-950">{packages.length} Packages</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 flex items-center gap-5 hover:-translate-y-1 transition-transform cursor-default group">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-secondary group-hover:text-white transition-colors">
            <span className="material-symbols-outlined">verified</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Aktif</p>
            <p className="text-2xl font-bold text-indigo-950">{totalActive} Packages</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 flex items-center gap-5 hover:-translate-y-1 transition-transform cursor-default group">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-colors">
            <span className="material-symbols-outlined">visibility_off</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Non-Aktif</p>
            <p className="text-2xl font-bold text-indigo-950">{totalInactive} Packages</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-soft overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-indigo-950">All Packages</h3>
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
                <tr className="bg-slate-50">
                  <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500">Brand & Package Name</th>
                  <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500">Price (IDR)</th>
                  <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500">Features</th>
                  <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500 text-center">Status</th>
                  <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {packages.map((pkg) => {
                  const initials = (pkg.brands?.name ?? 'X').slice(0, 2).toUpperCase();
                  const logoUrl = getPublicUrl(pkg.brands?.logo_path);
                  return (
                    <tr key={pkg.id} className="hover:bg-slate-50/50 transition-colors group cursor-default">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-black text-xs overflow-hidden relative">
                            {logoUrl ? (
                              <img src={logoUrl} alt={initials} className="w-full h-full object-contain p-1" />
                            ) : (
                              initials
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-indigo-950">{pkg.name}</p>
                            <p className="text-xs text-slate-400">
                              {pkg.brands?.name ?? '—'} · {pkg.package_code}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <p className="font-bold text-indigo-950">{formatRupiah(Number(pkg.price))}</p>
                        {pkg.old_price && (
                          <p className="text-xs text-slate-400 line-through">{formatRupiah(Number(pkg.old_price))}</p>
                        )}
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex gap-1 flex-wrap">
                          {pkg.package_features.slice(0, 5).map((f, i) => (
                            <span
                              key={i}
                              title={f.feature_name}
                              className="w-2 h-2 rounded-full bg-secondary"
                            />
                          ))}
                          {pkg.package_features.length === 0 && (
                            <span className="text-xs text-slate-300">—</span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">{pkg.package_features.length} fitur</p>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex justify-center">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              className="sr-only peer"
                              type="checkbox"
                              checked={pkg.is_active}
                              disabled={togglingId === pkg.id}
                              onChange={() => handleToggleActive(pkg)}
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                          </label>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleDelete(pkg.id)}
                            className="p-2 text-slate-400 hover:text-error cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-xl">delete</span>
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

        {!loading && packages.length === 0 && (
          <div className="p-20 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-slate-300 text-4xl">inventory_2</span>
            </div>
            <p className="text-slate-400 font-medium">Belum ada paket. Klik &quot;Add New Package&quot; untuk mulai.</p>
          </div>
        )}

        <div className="p-6 bg-slate-50 flex justify-between items-center text-sm text-slate-500 font-medium">
          <p>Total: {packages.length} packages</p>
        </div>
      </div>
    </div>
  );
}
