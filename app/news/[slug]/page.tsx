import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import FloatingWhatsApp from "../../components/FloatingWhatsApp";
import { createServerClient, getPublicUrl } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";
import { Metadata } from "next";

type Article = Database["public"]["Tables"]["articles"]["Row"] & {
  author?: { full_name: string } | null;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const db = createServerClient();
  const { data: article } = await db
    .from("articles")
    .select("title, meta_description, slug, canonical_url")
    .eq("slug", resolvedParams.slug)
    .single();

  if (!article) return { title: "Article Not Found" };

  return {
    title: `${article.title} | Vens Jaya Computindo`,
    description: article.meta_description,
    alternates: {
      canonical: article.canonical_url || `https://vensjaya.com/news/${article.slug}`,
    },
  };
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const db = createServerClient();

  // Fetch current article
  const { data: article, error } = await db
    .from("articles")
    .select("*, admin_profiles(full_name)")
    .eq("slug", resolvedParams.slug)
    .eq("status", "Published") // Only published articles
    .single();

  if (error || !article) {
    notFound();
  }

  // Fetch related articles (same category, excluding current)
  const { data: relatedArticles } = await db
    .from("articles")
    .select("id, title, slug, image_path, published_at, category")
    .eq("category", article.category)
    .eq("status", "Published")
    .neq("id", article.id)
    .order("published_at", { ascending: false })
    .limit(3);

  // Fetch recent articles if related is empty
  let sidebarArticles = relatedArticles || [];
  if (sidebarArticles.length === 0) {
    const { data: recent } = await db
      .from("articles")
      .select("id, title, slug, image_path, published_at, category")
      .eq("status", "Published")
      .neq("id", article.id)
      .order("published_at", { ascending: false })
      .limit(3);
    sidebarArticles = recent || [];
  }

  const publishedDate = article.published_at 
    ? new Date(article.published_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
    : '—';

  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen">
        {/* Article Progress Bar would go here if client component */}
        
        {/* Hero / Header */}
        <header className="pt-20 pb-12 bg-gray-50/50 border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <nav className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-8">
                <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                <span className="material-symbols-outlined text-[12px]">chevron_right</span>
                <Link href="/news" className="hover:text-primary transition-colors">Berita</Link>
                <span className="material-symbols-outlined text-[12px]">chevron_right</span>
                <span className="text-secondary">{article.category}</span>
              </nav>

              <h1 className="text-3xl md:text-5xl font-extrabold text-[#121118] leading-[1.15] mb-8">
                {article.title}
              </h1>

              <div className="flex flex-wrap items-center gap-6 border-t border-gray-100 pt-8 mt-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                    {(article as any).admin_profiles?.full_name?.charAt(0) || 'V'}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#121118]">{(article as any).admin_profiles?.full_name || 'Vens Jaya Team'}</p>
                    <p className="text-[10px] text-gray-400 font-medium">Author</p>
                  </div>
                </div>

                <div className="h-8 w-px bg-gray-200 hidden sm:block" />

                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-gray-400 text-lg">calendar_today</span>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{publishedDate}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-gray-400 text-lg">local_offer</span>
                  <span className="text-xs font-bold text-secondary uppercase tracking-wider">{article.category}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-12 gap-16">
            {/* Article Body */}
            <article className="lg:col-span-8">
              {/* Featured Image */}
              {article.image_path && (
                <div className="relative aspect-[16/9] rounded-3xl overflow-hidden mb-12 shadow-2xl border border-gray-100">
                    <Image
                      src={getPublicUrl(article.image_path) || ""}
                      alt={article.image_alt || article.title}
                      fill
                      className="object-cover"
                      priority
                      sizes="(max-width: 1024px) 100vw, 800px"
                    />
                </div>
              )}

              {/* Content Holder */}
              <div className="prose prose-lg max-w-none prose-slate prose-headings:text-[#121118] prose-headings:font-extrabold prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-strong:text-[#121118] prose-img:rounded-2xl">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                    h2: ({node, ...props}) => <h2 className="text-2xl mt-12 mb-6 scroll-mt-24" id={props.children?.toString().toLowerCase().replace(/\s+/g, '-')} {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-xl mt-8 mb-4 scroll-mt-24" {...props} />,
                    p: ({node, ...props}) => <p className="mb-6 leading-relaxed text-gray-600" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-6 space-y-2 text-gray-600" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-6 space-y-2 text-gray-600" {...props} />,
                    li: ({node, ...props}) => <li className="pl-2" {...props} />,
                    blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-primary bg-primary/5 px-6 py-4 italic my-8 rounded-r-xl" {...props} />,
                    img: ({node, ...props}) => <Image src={(props.src as string) || ""} alt={props.alt || ""} width={800} height={450} className="rounded-2xl my-10 w-full" unoptimized />,
                }}>
                  {article.content || ""}
                </ReactMarkdown>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="lg:col-span-4 space-y-12">
              {/* Related Posts */}
              <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
                <h4 className="text-lg font-bold text-[#121118] mb-8 pb-4 border-b border-gray-200">
                  Artikel <span className="text-primary text-2xl">Terkait</span>
                </h4>
                
                <div className="space-y-8">
                  {sidebarArticles.map((sidebarArticle) => (
                    <Link 
                      key={sidebarArticle.id} 
                      href={`/news/${sidebarArticle.slug}`}
                      className="group flex gap-4"
                    >
                      <div className="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-white border border-gray-100 shadow-sm">
                        {sidebarArticle.image_path ? (
                          <Image
                            src={getPublicUrl(sidebarArticle.image_path) || ""}
                            alt={sidebarArticle.title}
                            fill
                            className="object-cover transition-transform group-hover:scale-110"
                            sizes="80px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-200">
                            <span className="material-symbols-outlined text-xl">article</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">
                          {sidebarArticle.category}
                        </span>
                        <h5 className="text-sm font-bold text-[#121118] leading-snug group-hover:text-primary transition-colors line-clamp-2">
                          {sidebarArticle.title}
                        </h5>
                      </div>
                    </Link>
                  ))}
                  
                  {sidebarArticles.length === 0 && (
                    <p className="text-sm text-gray-400 italic">Belum ada artikel terkait.</p>
                  )}
                </div>

                <Link 
                  href="/news"
                  className="mt-10 w-full h-12 flex items-center justify-center bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-500 hover:text-primary hover:border-primary/30 transition-all shadow-sm shadow-gray-100/50"
                >
                  Lihat Semua Berita
                </Link>
              </div>

              {/* Newsletter / CTA Sidebar */}
              <div className="bg-primary rounded-3xl p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16" />
                <div className="relative z-10">
                  <h4 className="text-xl font-bold mb-4">Butuh Penawaran?</h4>
                  <p className="text-blue-100 text-sm mb-8 leading-relaxed">
                    Dapatkan estimasi biaya instalasi CCTV terbaik untuk rumah atau kantor Anda secara gratis.
                  </p>
                  <Link 
                    href="https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20tertarik%20dengan%20info%20dari%20artikel"
                    className="w-full h-12 bg-secondary flex items-center justify-center rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white hover:text-secondary transition-all shadow-lg shadow-secondary/20"
                  >
                    Chat WhatsApp
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
