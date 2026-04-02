'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import { supabase, getPublicUrl } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';
import { compressToWebP } from '@/lib/images';

type Brand = Database['public']['Tables']['brands']['Row'];
type MediaMetadata = Database['public']['Tables']['media_metadata']['Row'];

export default function MediaManagerPage() {
  const [images, setImages] = useState<{ 
    name: string; 
    url: string; 
    created_at: string; 
    path: string; 
    brand_id?: string | null;
    original_file?: any;
  }[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedImage, setSelectedImage] = useState<any | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch Brands
      const { data: bData } = await supabase.from('brands').select('*').order('name');
      setBrands(bData || []);

      // 2. Fetch Storage Items
      if (currentPath.length === 0) {
        // Root view: hardcoded folders
        setImages([]);
        setFolders(['articles', 'packages']);
        setLoading(false);
        return;
      }

      const pathString = currentPath.join('/');
      const { data, error } = await supabase.storage.from('public_assets').list(pathString, {
        limit: 100,
        sortBy: { column: 'created_at', order: 'desc' }
      });

      if (!error && data) {
        const validItems = data.filter(item => item.name !== '.emptyFolderPlaceholder');
        
        const newFolders: string[] = [];
        const newFiles: any[] = [];
        
        validItems.forEach(item => {
          if (item.id === null) {
            newFolders.push(item.name);
          } else {
            newFiles.push({
              name: item.name,
              url: getPublicUrl(`${pathString}/${item.name}`),
              created_at: item.created_at,
              path: `${pathString}/${item.name}`
            });
          }
        });

        setFolders(newFolders);

        // 3. Fetch Metadata for files
        const filePaths = newFiles.map(f => f.path);
        const { data: mData } = await supabase.from('media_metadata').select('*').in('file_path', filePaths);
        const metaMap = new Map(mData?.map(m => [m.file_path, m.brand_id]));

        const combined = newFiles.map(img => ({
          ...img,
          brand_id: metaMap.get(img.path) || null
        })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        setImages(combined);
      }
    } catch (err) {
      console.error('Error fetching media data:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPath]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpload = async (files: FileList | File[]) => {
    if (currentPath.length === 0) {
      alert('Pilih folder (articles atau packages) terlebih dahulu sebelum mengunggah.');
      return;
    }
    setUploading(true);
    setUploadStatus('Processing & Uploading...');
    try {
      for (let file of Array.from(files)) {
        // Apply WebP compression unless it's a known non-compressible or restricted type
        // In the plan, we only exclude brand logo uploads, but here we specify it
        // Media Library uploads are generally for articles/packages, so we compress.
        try {
          file = await compressToWebP(file);
        } catch (compErr) {
          console.warn('Compression failed, uploading original:', compErr);
        }

        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.webp`;
        const path = `${currentPath.join('/')}/${fileName}`;

        const { error } = await supabase.storage.from('public_assets').upload(path, file);
        if (error) throw error;
      }
      setUploadStatus('Success!');
      fetchData();
    } catch (err: any) {
      setUploadStatus('Error: ' + err.message);
    } finally {
      setUploading(false);
      setTimeout(() => setUploadStatus(null), 3000);
    }
  };

  const handleDelete = async (path: string) => {
    if (!confirm('Yakin ingin menghapus gambar ini?')) return;
    try {
      const { error } = await supabase.storage.from('public_assets').remove([path]);
      if (error) throw error;
      
      // Also delete from metadata
      await supabase.from('media_metadata').delete().eq('file_path', path);
      
      setImages(prev => prev.filter(img => img.path !== path));
      if (selectedImage?.path === path) setSelectedImage(null);
    } catch (err: any) {
      alert('Gagal menghapus: ' + err.message);
    }
  };

  const handleAssignBrand = async (path: string, brandId: string | null) => {
    try {
      const { data: existing } = await supabase.from('media_metadata').select('*').eq('file_path', path).single();
      
      if (existing) {
        await supabase.from('media_metadata').update({ brand_id: brandId }).eq('file_path', path);
      } else {
        await supabase.from('media_metadata').insert({ file_path: path, brand_id: brandId });
      }

      setImages(prev => prev.map(img => img.path === path ? { ...img, brand_id: brandId } : img));
      if (selectedImage?.path === path) setSelectedImage({ ...selectedImage, brand_id: brandId });
    } catch (err: any) {
      alert('Gagal menyimpan metadata: ' + err.message);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleUpload(files);
    }
  };

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) handleUpload(e.dataTransfer.files);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[12px] tracking-widest uppercase font-bold text-indigo-600 mb-1">Asset Management</p>
          <h2 className="text-3xl font-bold tracking-tight text-indigo-950">Media Library</h2>
        </div>
        <div className="flex gap-3">
          {currentPath.length > 0 && (
             <label className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-glow flex items-center gap-2 hover:-translate-y-1 transition-all cursor-pointer">
               <span className="material-symbols-outlined">upload</span>
               Upload to /{currentPath.join('/')}
               <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => e.target.files && handleUpload(e.target.files)} />
             </label>
          )}
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm w-fit">
        <button 
          onClick={() => setCurrentPath([])}
          className={`flex items-center gap-2 font-bold text-sm ${currentPath.length === 0 ? 'text-indigo-950' : 'text-slate-400 hover:text-indigo-600'}`}
        >
          <span className="material-symbols-outlined text-lg">home</span>
          Media
        </button>
        {currentPath.map((part, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-300 text-sm">chevron_right</span>
            <button 
              onClick={() => setCurrentPath(currentPath.slice(0, idx + 1))}
              className={`font-bold text-sm ${idx === currentPath.length - 1 ? 'text-indigo-950' : 'text-slate-400 hover:text-indigo-600'}`}
            >
              {part}
            </button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Grid */}
        <div className="lg:col-span-8 space-y-6">
          {/* Dropzone */}
          <div 
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => {
              if (!uploading && currentPath.length > 0) {
                fileInputRef.current?.click();
              }
            }}
            className={`
              border-2 border-dashed rounded-3xl p-12 transition-all flex flex-col items-center justify-center text-center
              ${isDragging ? 'bg-indigo-50 border-primary scale-[0.99] shadow-inner' : 'bg-white border-slate-200 hover:border-slate-300'}
              ${!uploading && currentPath.length > 0 ? 'cursor-pointer' : 'cursor-default'}
            `}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*" 
              multiple
              className="hidden" 
              onChange={handleFileSelect} 
            />
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${isDragging ? 'bg-primary text-white' : 'bg-slate-50 text-slate-400'}`}>
              <span className="material-symbols-outlined text-3xl font-bold">
                {uploading ? 'sync' : 'add_photo_alternate'}
              </span>
            </div>
            <p className="text-lg font-bold text-indigo-950 mb-1">
              {uploading ? 'Mengunggah...' : currentPath.length === 0 ? 'Pilih folder untuk melihat isi' : 'Tarik dan lepas gambar di sini'}
            </p>
            <p className="text-sm text-slate-500">Mendukung format JPG, PNG, WebP. Otomatis kompres ke WebP.</p>
            {uploadStatus && (
              <div className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-lg animate-pulse">
                {uploadStatus}
              </div>
            )}
          </div>

          {/* Image Grid */}
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-soft min-h-[400px]">
             {loading ? (
               <div className="py-20 text-center">
                 <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                 <p className="text-slate-400 text-sm font-medium">Memuat pustaka media...</p>
               </div>
             ) : (images.length === 0 && folders.length === 0) ? (
               <div className="py-20 text-center">
                 <span className="material-symbols-outlined text-5xl text-slate-200 mb-4 block">image_not_supported</span>
                 <p className="text-slate-400 font-bold">Belum ada media di folder ini</p>
               </div>
             ) : (
               <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                 {/* Render Folders */}
                 {folders.map((folder) => (
                   <div 
                     key={folder}
                     onClick={() => setCurrentPath([...currentPath, folder])}
                     className="group flex flex-col items-center justify-center aspect-square rounded-2xl bg-slate-50 border-2 border-slate-50 hover:border-indigo-100 hover:bg-indigo-50/50 cursor-pointer transition-all"
                   >
                     <span className="material-symbols-outlined text-4xl text-indigo-300 group-hover:scale-110 transition-transform">folder</span>
                     <p className="mt-2 text-xs font-bold text-indigo-900 uppercase tracking-wider">{folder}</p>
                   </div>
                 ))}

                 {/* Render Images */}
                 {images.map((img) => (
                   <div 
                    key={img.path}
                    onClick={() => setSelectedImage(img)}
                    className={`
                      group relative aspect-square rounded-2xl overflow-hidden border-2 cursor-pointer transition-all
                      ${selectedImage?.path === img.path ? 'border-primary shadow-lg scale-[1.02]' : 'border-slate-50 hover:border-slate-200 shadow-sm'}
                    `}
                   >
                     <Image src={img.url} alt={img.name} fill className="object-cover" unoptimized sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw" />
                     <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                       <p className="text-[10px] text-white font-bold truncate">{img.name}</p>
                       <p className="text-[8px] text-white/70 uppercase tracking-widest">{img.path.split('/').slice(0, -1).join('/')}</p>
                     </div>
                     {img.brand_id && (
                       <div className="absolute top-2 right-2 w-6 h-6 bg-secondary text-white rounded-lg flex items-center justify-center shadow-md">
                         <span className="material-symbols-outlined text-[14px]">branding_watermark</span>
                       </div>
                     )}
                   </div>
                 ))}
               </div>
             )}
          </div>
        </div>

        {/* Info/Editor Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-soft sticky top-8">
            {selectedImage ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-indigo-950">Detail Media</h3>
                  <button onClick={() => setSelectedImage(null)} className="text-slate-300 hover:text-slate-600">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                
                <div className="aspect-square rounded-2xl overflow-hidden border border-slate-100 relative bg-slate-50">
                  <Image src={selectedImage.url} alt={selectedImage.name} fill className="object-contain p-4" unoptimized sizes="400px" />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Nama File</label>
                    <p className="text-sm font-bold text-indigo-950 break-all">{selectedImage.name}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Folder</label>
                      <p className="text-xs font-bold text-indigo-600 uppercase">{selectedImage.path.split('/')[0]}</p>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Diunggah</label>
                      <p className="text-xs font-bold text-slate-600">{new Date(selectedImage.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  
                  {(selectedImage.path.startsWith('packages/')) && (
                    <div className="pt-4 border-t border-slate-50">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Tautkan ke Brand</label>
                      <div className="grid grid-cols-1 gap-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                        <button
                          onClick={() => handleAssignBrand(selectedImage.path, null)}
                          className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${!selectedImage.brand_id ? 'border-primary bg-indigo-50 text-primary' : 'border-slate-100 text-slate-500 hover:bg-slate-50'}`}
                        >
                          None / General
                          {!selectedImage.brand_id && <span className="material-symbols-outlined text-sm">check_circle</span>}
                        </button>
                        {brands.map(brand => (
                          <button
                            key={brand.id}
                            onClick={() => handleAssignBrand(selectedImage.path, brand.id)}
                            className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${selectedImage.brand_id === brand.id ? 'border-primary bg-indigo-50 text-primary' : 'border-slate-100 text-slate-500 hover:bg-slate-50'}`}
                          >
                            {brand.name}
                            {selectedImage.brand_id === brand.id && <span className="material-symbols-outlined text-sm">check_circle</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-6 flex gap-3">
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(selectedImage.url);
                      alert('Tautan disalin!');
                    }}
                    className="flex-1 py-3 bg-slate-50 text-slate-600 border border-slate-200 rounded-xl font-bold text-xs hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px]">link</span>
                    Copy Link
                  </button>
                  <button 
                    onClick={() => handleDelete(selectedImage.path)}
                    className="flex-1 py-3 bg-red-50 text-error border border-red-100 rounded-xl font-bold text-xs hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
                  <span className="material-symbols-outlined text-3xl">info</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-indigo-950">Pilih Media</p>
                  <p className="text-xs text-slate-400">Klik salah satu gambar untuk melihat detail dan mengatur metadata</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
