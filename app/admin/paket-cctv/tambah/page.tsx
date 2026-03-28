'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function AddPackagePage() {
  const router = useRouter();
  const [packageName, setPackageName] = useState('');
  const [brand, setBrand] = useState('Hikvision');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  // Mock media library data
  const mediaLibrary = [
    'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=400&q=80',
    'https://images.unsplash.com/photo-1558002038-1055907df827?w=400&q=80',
    'https://images.unsplash.com/photo-1555861496-0666c8981751?w=400&q=80',
    'https://images.unsplash.com/photo-1563206767-5b18f218e8de?w=400&q=80',
    'https://images.unsplash.com/photo-1584433144859-1fc3ab64a957?w=400&q=80',
  ];

  const handleSelectImage = (url: string) => {
    if (selectedImages.includes(url)) {
      setSelectedImages(selectedImages.filter(img => img !== url));
    } else {
      setSelectedImages([...selectedImages, url]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would hit an API
    console.log('Saving package:', { packageName, brand, selectedImages });
    alert('Paket berhasil disimpan!');
    router.push('/admin/paket-cctv');
  };

  return (
    <div className="max-w-7xl mx-auto">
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
            className="px-8 py-3 rounded-xl font-bold text-white bg-primary shadow-glow hover:-translate-y-0.5 transition-all cursor-pointer flex-1 md:flex-none"
          >
            Simpan Paket
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: General Info */}
        <div className="lg:col-span-12 xl:col-span-7 space-y-8">
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-soft">
            <h3 className="text-lg font-bold text-indigo-950 mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-primary rounded-full"></span>
              Informasi Umum
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Nama Paket</label>
                <input 
                  type="text" 
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  placeholder="Contoh: Paket CCTV Hemat 4 Kamera"
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 pl-1">Pilih Brand Perangkat</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { id: '1', name: 'Hikvision', logo: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=100&q=80' },
                    { id: '2', name: 'Dahua', logo: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=100&q=80' },
                    { id: '3', name: 'Uniview', logo: 'https://images.unsplash.com/photo-1555861496-06666c8981751?w=100&q=80' },
                    { id: '4', name: 'Other', logo: '' }
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBrand(b.name)}
                      className={`relative p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-2 group cursor-pointer ${
                        brand === b.name 
                          ? 'border-primary bg-indigo-50/50 shadow-md' 
                          : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-10 h-10 relative overflow-hidden flex items-center justify-center">
                        {b.logo ? (
                          <Image src={b.logo} alt={b.name} fill className="object-contain" />
                        ) : (
                          <span className="material-symbols-outlined text-slate-300">branding_watermark</span>
                        )}
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${brand === b.name ? 'text-primary' : 'text-slate-400'}`}>
                        {b.name}
                      </span>
                      {brand === b.name && (
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                          <span className="material-symbols-outlined text-xs">check</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-soft">
            <h3 className="text-lg font-bold text-indigo-950 mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-secondary rounded-full"></span>
              Detail Harga
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Harga Dasar (IDR)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">Rp</span>
                  <input 
                    type="text" 
                    placeholder="2.450.000"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Diskon (%)</label>
                <div className="relative">
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">%</span>
                  <input 
                    type="text" 
                    placeholder="0"
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Media Management */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-8">
          <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-soft">
            <h3 className="text-lg font-bold text-indigo-950 mb-6 flex items-center gap-3">
              <span className="w-1.5 h-6 bg-indigo-400 rounded-full"></span>
              Media Produk
            </h3>
            
            <div className="space-y-6">
              {/* Dropzone area */}
              <div 
                className="border-2 border-dashed border-slate-200 rounded-2xl p-10 flex flex-col items-center justify-center text-center hover:border-primary/50 hover:bg-slate-50 transition-all cursor-pointer group"
                onClick={() => setIsMediaPickerOpen(true)}
              >
                <div className="w-16 h-16 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mb-4 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined text-3xl">add_photo_alternate</span>
                </div>
                <p className="font-bold text-slate-700 mb-1">Upload atau Pilih Gambar</p>
                <p className="text-xs text-slate-400">Rekomendasi: 800x800px (Max 2MB)</p>
              </div>

              {/* Selected Images Preview */}
              {selectedImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {selectedImages.map((url, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group">
                      <Image 
                        src={url} 
                        alt={`Selected package img ${idx}`} 
                        fill 
                        className="object-cover"
                      />
                      <button 
                        onClick={() => handleSelectImage(url)}
                        className="absolute top-1 right-1 w-6 h-6 bg-error text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-lg"
                      >
                        <span className="material-symbols-outlined text-xs">close</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-indigo-950 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="font-bold mb-4 opacity-70 text-xs uppercase tracking-widest">Tips Penulisan</h4>
              <ul className="space-y-4 text-sm text-indigo-100/80 font-medium">
                <li className="flex gap-3">
                  <span className="material-symbols-outlined text-secondary text-lg">lightbulb</span>
                  Gunakan nama paket yang deskriptif dan menarik.
                </li>
                <li className="flex gap-3">
                  <span className="material-symbols-outlined text-secondary text-lg">lightbulb</span>
                  Pastikan resolusi gambar tinggi agar produk terlihat profesional.
                </li>
              </ul>
            </div>
            {/* Decoration */}
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <span className="material-symbols-outlined text-8xl">inventory_2</span>
            </div>
          </div>
        </div>
      </form>

      {/* Media Picker Modal Mockup */}
      {isMediaPickerOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-indigo-950/40 backdrop-blur-sm" onClick={() => setIsMediaPickerOpen(false)}></div>
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative z-10 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-indigo-950 text-xl">Media Library</h3>
              <button onClick={() => setIsMediaPickerOpen(false)} className="w-10 h-10 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-8 overflow-y-auto">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {mediaLibrary.map((url, idx) => (
                  <div 
                    key={idx} 
                    className={`relative aspect-square rounded-2xl overflow-hidden cursor-pointer group border-4 transition-all ${
                      selectedImages.includes(url) ? 'border-primary' : 'border-transparent'
                    }`}
                    onClick={() => handleSelectImage(url)}
                  >
                    <Image src={url} alt={`Media ${idx}`} fill className="object-cover group-hover:scale-105 transition-transform" />
                    {selectedImages.includes(url) && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg">
                          <span className="material-symbols-outlined">check</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
              <button 
                onClick={() => setIsMediaPickerOpen(false)}
                className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:shadow-glow transition-all cursor-pointer"
              >
                Konfirmasi ({selectedImages.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
