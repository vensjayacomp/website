'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { supabase, getPublicUrl } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';

type Article = Database['public']['Tables']['articles']['Row'] & {
  admin_profiles: { full_name: string } | null;
};

export default function AdminArtikelPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchArticles = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('articles')
      .select('*, admin_profiles(full_name)')
      .order('created_at', { ascending: false });
    if (!error) setArticles((data ?? []) as Article[]);
    setLoading(false);
  };

  useEffect(() => { fetchArticles(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus artikel ini secara permanen?')) return;
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (!error) setArticles((prev) => prev.filter((a) => a.id !== id));
    else alert('Gagal menghapus: ' + error.message);
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    // Optimistic UI Update
    setArticles((prev) => prev.map((a) => a.id === id ? { ...a, status: newStatus as Database['public']['Enums']['article_status'] } : a));
    
    // Background DB Update
    const { error } = await supabase.from('articles').update({ status: newStatus as Database['public']['Enums']['article_status'] }).eq('id', id);
    if (error) {
      alert('Gagal memperbarui status: ' + error.message);
      fetchArticles(); // Revert on fail
    }
  };

  const formatDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <span className="text-[12px] font-bold tracking-widest uppercase text-primary mb-2 block">
            Content Management
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-indigo-900">Manajemen Artikel</h1>
        </div>
        <Link
          href="/admin/artikel/tambah"
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-glow hover:-translate-y-1 transition-transform cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Buat Artikel Baru
        </Link>
      </div>

      {/* Articles List */}
      <div className="bg-white rounded-2xl shadow-soft p-0 overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-indigo-900">Daftar Semua Artikel</h3>
          <span className="text-xs text-slate-400 font-medium">{articles.length} artikel</span>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-20 text-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-400 text-sm">Memuat artikel…</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Judul Artikel</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Penulis</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tanggal</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {articles.map((article) => {
                  const imgUrl = getPublicUrl(article.image_path);
                  return (
                    <tr key={article.id} className="hover:bg-slate-50/80 transition-colors cursor-default group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden relative shrink-0 flex items-center justify-center">
                            {imgUrl ? (
                              <Image alt={article.title} className="object-cover" src={imgUrl} fill sizes="40px" />
                            ) : (
                              <span className="material-symbols-outlined text-slate-300 text-sm">image</span>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-indigo-900">{article.title}</p>
                            <p className="text-xs text-slate-500">Kategori: {article.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {article.admin_profiles?.full_name ?? '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDate(article.published_at ?? article.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={article.status}
                          onChange={(e) => handleStatusChange(article.id, e.target.value)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer outline-none appearance-none text-center ${
                            article.status === 'Published'
                              ? 'bg-secondary/10 text-secondary border border-secondary/20 hover:bg-secondary/20'
                              : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          <option value="Draft">DRAFT</option>
                          <option value="Published">PUBLISHED</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link
                            href={`/admin/artikel/edit/${article.id}`}
                            className="p-2 text-slate-400 hover:text-primary cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-sm">edit</span>
                          </Link>
                          <button
                            onClick={() => handleDelete(article.id)}
                            className="p-2 text-slate-400 hover:text-error cursor-pointer"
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

        {!loading && articles.length === 0 && (
          <div className="p-20 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-slate-300 text-4xl">article</span>
            </div>
            <p className="text-slate-400 font-medium">Belum ada artikel. Klik &quot;Buat Artikel Baru&quot; untuk mulai.</p>
          </div>
        )}

        <div className="p-6 bg-slate-50 flex justify-between items-center text-sm text-slate-500 font-medium border-t border-slate-100">
          <p>Total: {articles.length} artikel</p>
        </div>
      </div>
    </div>
  );
}
