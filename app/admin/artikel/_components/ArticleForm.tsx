'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, getPublicUrl } from '@/lib/supabase';
import type { Database, Enums } from '@/lib/database.types';
import { compressToWebP } from '@/lib/images';
import MediaPicker from '@/app/components/admin/MediaPicker';

type ArticleCategory = 'Edukasi' | 'Review' | 'Panduan' | 'Solusi Bisnis';
type ArticleStatus = Enums<'article_status'>;
type ArticleRow = Database['public']['Tables']['articles']['Row'];

const CATEGORIES: ArticleCategory[] = ['Edukasi', 'Review', 'Panduan', 'Solusi Bisnis'];

function generateSlug(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

interface ArticleFormProps {
  initialData?: ArticleRow;
}

export default function ArticleForm({ initialData }: ArticleFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [slugEdited, setSlugEdited] = useState(!!initialData);
  
  const [category, setCategory] = useState<ArticleCategory>((initialData?.category as ArticleCategory) || 'Edukasi');
  const [status, setStatus] = useState<ArticleStatus>(initialData?.status || 'Draft');
  const [content, setContent] = useState(initialData?.content || '');
  
  const [metaDescription, setMetaDescription] = useState(initialData?.meta_description || '');
  const [canonicalUrl, setCanonicalUrl] = useState(initialData?.canonical_url || '');
  const [imageAlt, setImageAlt] = useState(initialData?.image_alt || '');
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.image_path ? getPublicUrl(initialData?.image_path) : null);
  const [selectedExistingImagePath, setSelectedExistingImagePath] = useState<string | null>(initialData?.image_path || null);
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    if (!slugEdited && title) setSlug(generateSlug(title));
  }, [title, slugEdited]);

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlugEdited(true);
    setSlug(generateSlug(e.target.value));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressedFile = await compressToWebP(file);
      setImageFile(compressedFile);
      setImagePreview(URL.createObjectURL(compressedFile));
      setSelectedExistingImagePath(null); // Clear selected existing image 
    } catch (err) {
      console.error('Image compression error:', err);
      setError('Gagal memproses gambar. Gunakan gambar lain.');
    }
  };

  const handleSelectMedia = (path: string) => {
    setImageFile(null); // Drop any local uploads in progress
    setSelectedExistingImagePath(path);
    setImagePreview(getPublicUrl(path));
    setShowPicker(false);
  };

  const handleGenerateTOC = () => {
    const headersRegex = /^(##|###)\s+(.+)$/gm;
    const tocLines: string[] = [];
    let match;
    while ((match = headersRegex.exec(content)) !== null) {
      const level = match[1] === '##' ? 0 : 1;
      const text = match[2].trim();
      const anchor = generateSlug(text);
      tocLines.push(`${'  '.repeat(level)}- [${text}](#${anchor})`);
    }

    if (tocLines.length === 0) {
      alert('Tidak ada header (## atau ###) ditemukan di konten.');
      return;
    }

    const tocBlock = `## Daftar Isi\n${tocLines.join('\n')}\n\n`;
    if (contentRef.current) {
      const start = contentRef.current.selectionStart;
      const end = contentRef.current.selectionEnd;
      setContent(content.substring(0, start) + tocBlock + content.substring(end));
    } else {
      setContent(tocBlock + content);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError('Judul artikel wajib diisi.'); return; }
    if (!slug.trim()) { setError('Slug wajib diisi.'); return; }

    setSaving(true);
    setError(null);

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setError('Sesi expired. Silakan login ulang.'); setSaving(false); return; }

    let final_image_path: string | null = selectedExistingImagePath;

    if (imageFile) {
      const path = `articles/${Date.now()}.webp`;
      const { error: uploadError } = await supabase.storage
        .from('public_assets')
        .upload(path, imageFile, { upsert: true, contentType: 'image/webp' });
      
      if (uploadError) {
        setError('Gagal mengunggah gambar: ' + uploadError.message);
        setSaving(false);
        return;
      }
      final_image_path = path;
    }

    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      category,
      author_id: session.user.id,
      status,
      content: content.trim() || null,
      meta_description: metaDescription.trim() || null,
      canonical_url: canonicalUrl.trim() || null,
      image_alt: imageAlt.trim() || null,
      image_path: final_image_path,
      published_at: initialData?.published_at || (status === 'Published' ? new Date().toISOString() : null),
    };

    if (initialData) {
      const { error: updateError } = await supabase.from('articles').update(payload).eq('id', initialData.id);
      if (updateError) {
        setError(updateError.code === '23505' ? 'Slug sudah digunakan oleh artikel lain.' : 'Gagal memperbarui artikel: ' + updateError.message);
        setSaving(false);
        return;
      }
    } else {
      const { error: insertError } = await supabase.from('articles').insert(payload);
      if (insertError) {
        setError(insertError.code === '23505' ? 'Slug sudah digunakan oleh artikel lain.' : 'Gagal menyimpan artikel: ' + insertError.message);
        setSaving(false);
        return;
      }
    }

    router.push('/admin/artikel');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {showPicker && <MediaPicker onSelect={handleSelectMedia} onClose={() => setShowPicker(false)} />}
      
      <div className="flex items-center gap-4 text-slate-400">
        <Link href="/admin/artikel" className="hover:text-primary transition-colors flex items-center gap-1 font-bold text-xs uppercase tracking-widest">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back to Articles
        </Link>
      </div>

      <div className="flex justify-between items-end">
        <div>
          <span className="text-[12px] font-bold tracking-widest uppercase text-primary mb-2 block">Writer&apos;s Studio</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-indigo-900">{initialData ? 'Edit Artikel' : 'Buat Artikel Baru'}</h1>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="grid lg:grid-cols-12 gap-8 pt-4">
        {/* Main Content Column */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-8 space-y-8">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 pl-1">Judul Artikel</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masukkan judul artikel..."
                required
                className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-100 focus:border-primary outline-none text-2xl font-extrabold text-indigo-950 transition-all placeholder:text-slate-200"
              />
            </div>
            <div className="space-y-4">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Konten Artikel</label>
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-slate-50 p-3 border-b border-slate-200 flex flex-wrap gap-1 justify-between items-center">
                  <div className="flex gap-1">
                    {['format_bold', 'format_italic', 'format_underlined', 'format_list_bulleted', 'format_list_numbered', 'link', 'code'].map((icon) => (
                      <button key={icon} type="button" className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-primary hover:shadow-sm transition-all cursor-pointer">
                        <span className="material-symbols-outlined text-[18px]">{icon}</span>
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={handleGenerateTOC} className="text-xs font-bold text-slate-500 hover:text-primary flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-sm cursor-pointer">
                    <span className="material-symbols-outlined text-[16px]">toc</span> Generate TOC
                  </button>
                </div>
                <textarea
                  ref={contentRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Mulai menulis konten artikel di sini. Gunakan ## untuk header."
                  className="w-full p-8 min-h-[500px] bg-white resize-none outline-none text-sm text-slate-700 leading-relaxed font-sans"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Settings Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6 space-y-6">
            <h3 className="text-sm font-bold text-indigo-950 border-b border-slate-50 pb-4">Publishing</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Status</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  {(['Draft', 'Published'] as ArticleStatus[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={`py-2 text-[10px] font-bold rounded-lg transition-all ${status === s ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-4 space-y-3">
                <button type="submit" disabled={saving} className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-glow hover:-translate-y-1 transition-all flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50">
                  {saving ? 'Menyimpan…' : (
                    <>
                      <span className="material-symbols-outlined text-sm">{initialData ? 'save' : 'send'}</span>
                      {initialData ? 'Perbarui Artikel' : 'Simpan Artikel'}
                    </>
                  )}
                </button>
                <button type="button" onClick={() => router.push('/admin/artikel')} className="w-full py-3 bg-slate-50 text-slate-500 rounded-2xl font-bold border border-slate-100 hover:bg-slate-100 cursor-pointer">
                  Batal
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6 space-y-6">
            <h3 className="text-sm font-bold text-indigo-950 border-b border-slate-50 pb-4">SEO & Details</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Kategori</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as ArticleCategory)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold text-indigo-950">
                  {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">URL Slug</label>
                <input type="text" value={slug} onChange={handleSlugChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs font-mono text-slate-600" />
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Featured Image</label>
                  <button type="button" onClick={() => setShowPicker(true)} className="text-[10px] font-bold text-primary hover:underline cursor-pointer">Pilih Media</button>
                </div>
                
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary/50 group overflow-hidden relative mb-3"
                >
                  {imagePreview ? (
                    <Image src={imagePreview} alt="Preview" fill className="object-cover" unoptimized sizes="400px" />
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-slate-300 text-3xl mb-2 group-hover:text-primary">add_photo_alternate</span>
                      <p className="text-[10px] font-bold text-slate-500">Upload Media Baru</p>
                    </>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                
                {imagePreview ? (
                  <button type="button" onClick={() => { setImageFile(null); setSelectedExistingImagePath(null); setImagePreview(null); setImageAlt(''); }} className="mt-2 text-xs font-bold text-error hover:underline block mb-3 cursor-pointer">
                    Hapus gambar
                  </button>
                ) : null}

                <input type="text" value={imageAlt} onChange={(e) => setImageAlt(e.target.value)} placeholder="Alt text gambar..." className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs font-medium text-slate-600 mb-2" />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Meta Description</label>
                <textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} placeholder="Singkat mengenai isi artikel..." className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs font-medium text-slate-600 min-h-[80px]" />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Canonical URL</label>
                <input type="url" value={canonicalUrl} onChange={(e) => setCanonicalUrl(e.target.value)} placeholder="https://..." className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs font-medium text-slate-600" />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
