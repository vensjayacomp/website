'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function AddArticlePage() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Edukasi');
  const [status, setStatus] = useState('Draft');
  const [thumbnail, setThumbnail] = useState<string | null>(null);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Top Navigation / Breadcrumbs */}
      <div className="flex items-center gap-4 text-slate-400">
        <Link href="/admin/artikel" className="hover:text-primary transition-colors flex items-center gap-1 font-bold text-xs uppercase tracking-widest">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back to Articles
        </Link>
      </div>

      <div className="flex justify-between items-end">
        <div>
          <span className="text-[12px] font-bold tracking-widest uppercase text-primary mb-2 block">
            Writer's Studio
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-indigo-900">Buat Artikel Baru</h1>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 pt-4">
        {/* Main Content Column */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-8 space-y-8">
            {/* Title Input */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 pl-1">Judul Artikel</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masukkan judul artikel yang menarik..."
                className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-100 focus:border-primary outline-none text-2xl font-extrabold text-indigo-950 transition-all placeholder:text-slate-200"
              />
            </div>

            {/* Rich Text Editor Mockup */}
            <div className="space-y-4">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Konten Artikel</label>
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                {/* Editor Toolbar */}
                <div className="bg-slate-50 p-3 border-b border-slate-200 flex flex-wrap gap-1">
                  {['format_bold', 'format_italic', 'format_underlined', 'strikethrough_s', 'separator', 'format_list_bulleted', 'format_list_numbered', 'separator', 'link', 'image', 'code', 'separator', 'undo', 'redo'].map((icon, i) => (
                    icon === 'separator' ? (
                      <div key={i} className="w-[1px] h-6 bg-slate-200 mx-2 self-center"></div>
                    ) : (
                      <button key={i} type="button" className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-primary hover:shadow-sm transition-all cursor-pointer">
                        <span className="material-symbols-outlined text-[18px]">{icon}</span>
                      </button>
                    )
                  ))}
                  <div className="ml-auto flex gap-2">
                    <button type="button" className="px-3 py-1 text-[10px] font-bold bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-primary transition-all">
                      AI Assist
                    </button>
                  </div>
                </div>
                {/* Editor Body */}
                <div className="p-8 min-h-[400px] bg-white relative">
                  <p className="text-slate-200 text-lg font-medium absolute pointer-events-none">
                    Mulai menulis cerita Anda di sini...
                  </p>
                  <div className="prose prose-slate max-w-none focus:outline-none" contentEditable></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Settings Column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Publishing Section */}
          <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6 space-y-6">
            <h3 className="text-sm font-bold text-indigo-950 border-b border-slate-50 pb-4">Publishing</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Status</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  {['Draft', 'Published'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatus(s)}
                      className={`py-2 text-[10px] font-bold rounded-lg transition-all ${
                        status === s ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 space-y-3">
                <button className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-glow hover:-translate-y-1 transition-all active:translate-y-0 cursor-pointer flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-sm">send</span>
                  Simpan Artikel
                </button>
                <button className="w-full py-3 bg-slate-50 text-slate-500 rounded-2xl font-bold border border-slate-100 hover:bg-slate-100 transition-all cursor-pointer">
                  Preview Mentah
                </button>
              </div>
            </div>
          </div>

          {/* Article Details Section */}
          <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6 space-y-6">
            <h3 className="text-sm font-bold text-indigo-950 border-b border-slate-50 pb-4">Details</h3>
            
            <div className="space-y-6">
              {/* Category */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Kategori</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-bold text-indigo-950 transition-all appearance-none"
                >
                  {['Edukasi', 'Review', 'Panduan', 'Solusi Bisnis'].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Thumbnail Thumbnail Mockup */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Featured Image</label>
                <div 
                   onClick={() => alert('Mock: Opening image selector...')}
                   className="aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary/50 hover:bg-slate-100/50 transition-all group"
                >
                  <span className="material-symbols-outlined text-slate-300 text-3xl mb-2 group-hover:text-primary transition-colors">add_photo_alternate</span>
                  <p className="text-[10px] font-bold text-slate-500">Pick Thumbnail</p>
                  <p className="text-[9px] text-slate-400 mt-1">1200 x 630px recommended</p>
                </div>
              </div>

              {/* SEO Summary */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Meta Description</label>
                <textarea 
                  placeholder="Singkat mengenai isi artikel untuk hasil pencarian Google..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-xs font-medium text-slate-600 transition-all min-h-[100px] resize-none"
                ></textarea>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
