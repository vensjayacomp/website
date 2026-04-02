'use client';

import { use, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';
import ArticleForm from '../../_components/ArticleForm';
import { useRouter } from 'next/navigation';

type ArticleRow = Database['public']['Tables']['articles']['Row'];

export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  
  const [initialData, setInitialData] = useState<ArticleRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchArticle() {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('id', resolvedParams.id)
        .single();

      if (error) {
        setError('Artikel tidak ditemukan atau telah dihapus.');
      } else {
        setInitialData(data);
      }
      setLoading(false);
    }
    fetchArticle();
  }, [resolvedParams.id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-bold text-slate-400 animate-pulse">Memuat Data Artikel...</p>
      </div>
    );
  }

  if (error || !initialData) {
    return (
      <div className="max-w-7xl mx-auto py-20 text-center space-y-4">
        <span className="material-symbols-outlined text-4xl text-error mb-2 block">error_outline</span>
        <h2 className="text-xl font-bold text-slate-800">{error || 'Gagal memuat.'}</h2>
        <button onClick={() => router.push('/admin/artikel')} className="text-sm font-bold text-primary hover:underline cursor-pointer">
          Kembali ke Daftar Artikel
        </button>
      </div>
    );
  }

  return <ArticleForm initialData={initialData} />;
}
