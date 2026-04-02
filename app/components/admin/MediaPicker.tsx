'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { supabase, getPublicUrl } from '@/lib/supabase';

interface MediaPickerProps {
  onSelect: (path: string) => void;
  onClose: () => void;
  folder?: string;
}

export default function MediaPicker({ onSelect, onClose, folder }: MediaPickerProps) {
  const [currentPath, setCurrentPath] = useState<string[]>(folder ? folder.split('/') : []);
  const [images, setImages] = useState<{ name: string; url: string; created_at: string; path: string }[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMedia() {
      setLoading(true);
      try {
        if (currentPath.length === 0) {
          setImages([]);
          setFolders(['articles', 'packages']);
          setLoading(false);
          return;
        }

        const pathString = currentPath.join('/');
        const { data, error } = await supabase.storage
          .from('public_assets')
          .list(pathString, {
            limit: 100,
            offset: 0,
            sortBy: { column: 'created_at', order: 'desc' },
          });

        if (!error && data) {
          const validItems = data.filter((item) => item.name !== '.emptyFolderPlaceholder');
          
          const newFolders: string[] = [];
          const newFiles: any[] = [];
          
          validItems.forEach(item => {
            if (item.id === null) {
              newFolders.push(item.name);
            } else {
              newFiles.push({
                name: item.name,
                url: getPublicUrl(`${pathString}/${item.name}`) || '',
                created_at: item.created_at || new Date().toISOString(),
                path: `${pathString}/${item.name}`
              });
            }
          });

          setFolders(newFolders);
          setImages(newFiles.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        }
      } catch (err) {
        console.error('Error fetching media:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchMedia();
  }, [currentPath]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-extrabold text-indigo-950 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-3xl">perm_media</span>
              Media Library
            </h2>
            {/* Breadcrumbs */}
            <nav className="flex items-center gap-2 mt-2">
              <button 
                onClick={() => setCurrentPath([])}
                className={`flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider ${currentPath.length === 0 ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-600'}`}
              >
                Root
              </button>
              {currentPath.map((part, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-300 text-xs">chevron_right</span>
                  <button 
                    onClick={() => setCurrentPath(currentPath.slice(0, idx + 1))}
                    className={`text-[11px] font-bold uppercase tracking-wider ${idx === currentPath.length - 1 ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-600'}`}
                  >
                    {part}
                  </button>
                </div>
              ))}
            </nav>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white border border-slate-100 shadow-sm text-slate-400 hover:text-error hover:border-error/20 transition-all"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 bg-white custom-scrollbar">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-6" />
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Memuat berkas...</p>
            </div>
          ) : (images.length === 0 && folders.length === 0) ? (
            <div className="py-24 text-center">
              <span className="material-symbols-outlined text-5xl text-slate-200 mb-4 block">folder_open</span>
              <p className="text-slate-400 font-bold">Folder ini kosong</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {/* Folders */}
              {folders.map((fName) => (
                <button
                  key={fName}
                  type="button"
                  onClick={() => setCurrentPath([...currentPath, fName])}
                  className="group flex flex-col items-center justify-center aspect-square bg-slate-50 rounded-2xl border-2 border-slate-50 hover:border-primary/20 hover:bg-indigo-50/50 transition-all"
                >
                  <span className="material-symbols-outlined text-5xl text-indigo-300 group-hover:scale-110 group-hover:text-primary transition-all">folder</span>
                  <p className="mt-3 text-[10px] font-bold text-indigo-900 uppercase tracking-widest px-2 truncate w-full text-center">{fName}</p>
                </button>
              ))}

              {/* Files */}
              {images.map((img) => (
                <button
                  key={img.path}
                  type="button"
                  onClick={() => onSelect(img.path)}
                  className="group relative aspect-square bg-white rounded-2xl overflow-hidden border-2 border-slate-50 hover:border-primary hover:shadow-xl transition-all text-left focus:outline-none"
                >
                  <Image 
                    src={img.url} 
                    alt={img.name} 
                    fill 
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 group-hover:translate-y-0 transition-transform">
                    <p className="text-[10px] text-white truncate font-bold" title={img.name}>{img.name}</p>
                    <p className="text-[8px] text-slate-300 truncate font-medium uppercase tracking-widest mt-0.5">Select Image</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
