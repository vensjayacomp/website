import Image from "next/image";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import FloatingWhatsApp from "../components/FloatingWhatsApp";
import { createServerClient, getPublicUrl } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Berita & Artikel | Vens Jaya Computindo",
  description: "Dapatkan informasi terbaru, panduan, dan tips seputar sistem keamanan CCTV dan teknologi dari ahlinya.",
};

type Article = Database["public"]["Tables"]["articles"]["Row"];

export default async function NewsPage() {
  const db = createServerClient();

  const { data: articles, error } = await db
    .from("articles")
    .select("*")
    .eq("status", "Published")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Error fetching articles:", error);
  }

  const featuredArticle = articles?.[0];
  const remainingArticles = articles?.slice(1) || [];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-gray-50/50 min-h-screen pb-20">
        {/* Hero Section */}
        <section className="relative pt-16 pb-24 overflow-hidden bg-white border-b border-gray-100 uppercase tracking-tight">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-gradient-to-bl from-blue-50/50 to-transparent rounded-full blur-3xl -z-10" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-secondary font-bold tracking-[0.2em] text-xs mb-3 block">
              Knowledge Base
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#121118] mb-6">
              Berita & <span className="text-primary">Artikel</span>
            </h1>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto leading-relaxed normal-case">
              Edukasi, panduan teknis, dan informasi terbaru seputar sistem keamanan untuk membantu Anda membuat keputusan yang lebih cerdas.
            </p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
          {/* Featured Article */}
          {featuredArticle && (
            <Link 
              href={`/news/${featuredArticle.slug}`}
              className="group block bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100 transition-all hover:shadow-2xl hover:-translate-y-1 mb-16"
            >
              <div className="grid lg:grid-cols-2">
                <div className="relative aspect-[16/9] lg:aspect-auto">
                  {featuredArticle.image_path ? (
                    <Image
                      src={getPublicUrl(featuredArticle.image_path) || ""}
                      alt={featuredArticle.image_alt || featuredArticle.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                      <span className="material-symbols-outlined text-6xl">article</span>
                    </div>
                  )}
                  <div className="absolute top-6 left-6">
                    <span className="bg-primary text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-primary/20">
                      Featured Post
                    </span>
                  </div>
                </div>
                
                <div className="p-8 lg:p-12 flex flex-col justify-center">
                  <div className="flex items-center gap-4 mb-6">
                    <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                      {featuredArticle.category}
                    </span>
                    <span className="w-1 h-1 bg-gray-300 rounded-full" />
                    <span className="text-xs font-medium text-gray-400 uppercase tracking-widest">
                      {featuredArticle.published_at ? new Date(featuredArticle.published_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                    </span>
                  </div>
                  
                  <h2 className="text-2xl lg:text-4xl font-extrabold text-[#121118] mb-6 leading-tight group-hover:text-primary transition-colors">
                    {featuredArticle.title}
                  </h2>
                  
                  <p className="text-gray-500 mb-8 line-clamp-3 leading-relaxed">
                    {featuredArticle.meta_description || "Klik untuk membaca artikel selengkapnya seputar " + featuredArticle.category + " dari Vens Jaya Computindo."}
                  </p>
                  
                  <div className="flex items-center gap-2 text-primary font-bold text-sm">
                    Baca Selengkapnya
                    <span className="material-symbols-outlined transition-transform group-hover:translate-x-1">arrow_forward</span>
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Article Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {remainingArticles.map((article) => (
              <Link
                key={article.id}
                href={`/news/${article.slug}`}
                className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-soft hover:shadow-xl transition-all hover:-translate-y-1"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  {article.image_path ? (
                    <Image
                      src={getPublicUrl(article.image_path) || ""}
                      alt={article.image_alt || article.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-50 flex items-center justify-center text-slate-200">
                      <span className="material-symbols-outlined text-4xl">article</span>
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur-md text-[#121118] text-[9px] font-black px-3 py-1 rounded-lg uppercase tracking-widest border border-white/20 shadow-sm">
                      {article.category}
                    </span>
                  </div>
                </div>
                
                <div className="p-6 flex flex-col flex-1">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                    {article.published_at ? new Date(article.published_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                  </div>
                  
                  <h3 className="text-lg font-bold text-[#121118] mb-4 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {article.title}
                  </h3>
                  
                  <p className="text-xs text-gray-500 line-clamp-3 mb-6 leading-relaxed flex-1">
                    {article.meta_description || "Edukasi dan panduan terbaru tentang " + article.category + "."}
                  </p>
                  
                  <div className="flex items-center gap-2 text-primary font-bold text-xs pt-4 border-t border-gray-50">
                    Baca Artikel
                    <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {!articles || articles.length === 0 && (
            <div className="py-32 text-center bg-white rounded-3xl border border-dashed border-gray-200">
              <span className="material-symbols-outlined text-6xl text-gray-200 mb-4 block">article</span>
              <p className="text-gray-400 font-medium">Belum ada artikel yang diterbitkan.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
