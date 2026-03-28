import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Manajemen Artikel - Admin Dashboard',
};

const DUMMY_ARTICLES = [
  {
    id: 1,
    title: 'Tren Teknologi CCTV 2024',
    category: 'Edukasi',
    author: 'Admin Utama',
    date: '12 Oct 2024',
    status: 'Published',
    image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&q=80',
  },
  {
    id: 2,
    title: 'Tips Memilih Smart Lock Terbaik',
    category: 'Review',
    author: 'Budi Santoso',
    date: '08 Oct 2024',
    status: 'Draft',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&q=80',
  },
  {
    id: 3,
    title: 'Perbedaan Kamera Analog vs IP Camera',
    category: 'Panduan',
    author: 'Admin Utama',
    date: '01 Oct 2024',
    status: 'Published',
    image: 'https://images.unsplash.com/photo-1555861496-0666c8981751?w=800&q=80',
  },
  {
    id: 4,
    title: 'Keuntungan Menggunakan Access Control',
    category: 'Solusi Bisnis',
    author: 'Siti Aminah',
    date: '25 Sep 2024',
    status: 'Draft',
    image: 'https://images.unsplash.com/photo-1563206767-5b18f218e8de?w=800&q=80',
  },
  {
    id: 5,
    title: 'Panduan Instalasi Alarm Sistem',
    category: 'Panduan',
    author: 'Budi Santoso',
    date: '10 Sep 2024',
    status: 'Published',
    image: 'https://images.unsplash.com/photo-1584433144859-1fc3ab64a957?w=800&q=80',
  },
];

export default function AdminArtikelPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header Section */}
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

      {/* Existing Articles List */}
      <div className="bg-white rounded-2xl shadow-soft p-0 overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-indigo-900">Daftar Semua Artikel</h3>
          <div className="flex gap-2">
            <button className="p-2 bg-slate-50 text-slate-500 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100">
              <span className="material-symbols-outlined text-sm">filter_list</span>
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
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
              {DUMMY_ARTICLES.map((article) => (
                <tr key={article.id} className="hover:bg-slate-50/80 transition-colors cursor-pointer group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-200 overflow-hidden relative">
                        <Image 
                          alt={article.title} 
                          className="object-cover" 
                          src={article.image}
                          fill
                          sizes="40px"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-indigo-900">{article.title}</p>
                        <p className="text-xs text-slate-500">Kategori: {article.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{article.author}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{article.date}</td>
                  <td className="px-6 py-4">
                    {article.status === 'Published' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-secondary/10 text-secondary uppercase">
                        <span className="w-1 h-1 rounded-full bg-secondary"></span> Published
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 uppercase border border-slate-200">
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-slate-400 hover:text-primary cursor-pointer">
                        <span className="material-symbols-outlined text-sm">edit</span>
                      </button>
                      <button className="p-2 text-slate-400 hover:text-error cursor-pointer">
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-6 bg-slate-50 flex justify-between items-center text-sm text-slate-500 font-medium border-t border-slate-100">
          <p>Showing 5 of 42 articles</p>
          <div className="flex gap-2">
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 transition-colors cursor-pointer">1</button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 transition-colors cursor-pointer">2</button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 transition-colors cursor-pointer">3</button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-sm">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
