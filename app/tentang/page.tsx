import Image from "next/image";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Button from "../components/Button";
import FloatingWhatsApp from "../components/FloatingWhatsApp";

const timelinePositions = [
  { year: "2012", title: "Aawal Berdiri", desc: "Dimulai sebagai penyedia jasa servis IT dan komputer di Jakarta." },
  { year: "2015", title: "Fokus Keamanan", desc: "Mulai fokus sebagai integrator sistem keamanan CCTV dan akses kontrol." },
  { year: "2018", title: "Kemitraan Resmi", desc: "Menjadi mitra resmi Dahua dan Hikvision untuk wilayah Indonesia." },
  { year: "2021", title: "Ekspansi Digital", desc: "Meluncurkan platform monitoring cloud untuk klien korporasi." },
  { year: "2024", title: "Inovasi AI", desc: "Mengintegrasikan teknologi AI WizSense dalam setiap paket instalasi." },
];

const partners = [
  { name: "Hikvision", logo: "https://placehold.co/400x160/ffffff/1c0783?text=Hikvision" },
  { name: "Dahua", logo: "https://placehold.co/400x160/ffffff/1c0783?text=Dahua" },
  { name: "HiLook", logo: "https://placehold.co/400x160/ffffff/1c0783?text=HiLook" },
  { name: "Western Digital", logo: "https://placehold.co/400x160/ffffff/1c0783?text=WD+Purple" },
  { name: "Seagate", logo: "https://placehold.co/400x160/ffffff/1c0783?text=Seagate+SkyHawk" },
];

export default function TentangPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-48 bg-[#0a0814] text-white overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] right-[-10%] w-[30%] h-[50%] bg-blue-600/10 rounded-full blur-[100px]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center flex flex-col items-center">
          <h1 className="text-4xl md:text-7xl font-extrabold leading-[1.1] tracking-tighter mb-8 max-w-4xl">
            Menjaga Keamanan Lewat <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-primary to-blue-500">Integritas & Teknologi</span>
          </h1>
          <p className="text-xl text-white/60 max-w-2xl font-medium leading-relaxed">
            Vens Jaya Computindo hadir untuk memberikan standar pengawasan terbaik melalui inovasi perangkat bertenaga AI dan layanan purna jual yang terjamin.
          </p>
        </div>
      </section>

      {/* Stats Section with Overlap Fix */}
      <section className="relative px-4 -mt-24 z-20">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] p-10 md:p-16 border border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 divide-gray-100 md:divide-x">
            <div className="text-center px-4">
              <p className="text-5xl font-extrabold text-primary mb-2">12+</p>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Tahun Pengalaman</p>
            </div>
            <div className="text-center px-4">
              <p className="text-5xl font-extrabold text-primary mb-2">500+</p>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Instalasi Selesai</p>
            </div>
            <div className="text-center px-4">
              <p className="text-5xl font-extrabold text-primary mb-2">99%</p>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Client Satisfaction</p>
            </div>
            <div className="text-center px-4">
              <p className="text-5xl font-extrabold text-primary mb-2">24h</p>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">SLA Respon Teknis</p>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section - Tidied Typography & Balance */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="relative">
              <div className="relative aspect-square max-w-md mx-auto">
                {/* Decorative Elements */}
                <div className="absolute -top-6 -left-6 w-32 h-32 bg-primary/5 rounded-3xl -rotate-12" />
                <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-secondary/10 rounded-full" />
                
                <div className="relative h-full w-full rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white">
                  <Image 
                    src="https://placehold.co/800x800/1c0783/ffffff?text=VJC+Leadership" 
                    alt="Tim Vens Jaya Computindo" 
                    fill 
                    className="object-cover" 
                    unoptimized 
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-8">
              <div className="space-y-4">
                <span className="text-sm font-bold text-primary uppercase tracking-[0.2em]">Our Professional Journey</span>
                <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 leading-tight">
                  Integrator Keamanan <br />
                  <span className="italic font-light text-gray-500">Pilihan Terpercaya.</span>
                </h2>
                <p className="text-lg text-gray-600 leading-relaxed max-w-xl">
                  Kami memulai perjalanan dengan satu misi sederhana: Membawa teknologi keamanan kelas industri ke genggaman setiap pemilik aset di Indonesia.
                </p>
              </div>

              <div className="grid gap-6">
                <div className="flex gap-5 p-6 bg-gray-50 rounded-3xl border border-gray-100 hover:bg-white hover:shadow-xl transition-all group">
                  <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                    <span className="material-symbols-outlined text-3xl">visibility</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <h4 className="font-extrabold text-gray-900">Visi Perusahaan</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">Menjadi pemimpin pasar dalam solusi monitoring cerdas yang mudah diakses dan terjangkau.</p>
                  </div>
                </div>
                <div className="flex gap-5 p-6 bg-gray-50 rounded-3xl border border-gray-100 hover:bg-white hover:shadow-xl transition-all group">
                  <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                    <span className="material-symbols-outlined text-3xl">handshake</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <h4 className="font-extrabold text-gray-900">Misi Layanan</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">Memberikan dukungan teknis real-time dan hanya menggunakan perangkat bergaransi resmi.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline Section - Redesigned with Journey Line */}
      <section className="py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-24">
            <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-6">Kilas Balik Vens Jaya</h2>
            <div className="w-24 h-1.5 bg-secondary mx-auto rounded-full" />
          </div>

          <div className="relative">
            {/* The Connecting Line */}
            <div className="absolute top-[35px] left-0 w-full h-[3px] bg-gray-200 hidden lg:block" />
            
            <div className="grid lg:grid-cols-5 gap-12 lg:gap-8 relative z-10">
              {timelinePositions.map((item, i) => (
                <div key={i} className="flex flex-col items-start lg:items-center text-left lg:text-center group">
                  <div className="mb-8 w-full flex items-center justify-start lg:justify-center relative">
                    <div className="w-[70px] h-[70px] bg-white rounded-full flex items-center justify-center shadow-xl border-4 border-gray-50 group-hover:border-primary transition-all duration-500 z-20">
                      <span className="text-lg font-black text-primary">{item.year}</span>
                    </div>
                  </div>
                  <div className="lg:px-4">
                    <h4 className="text-lg font-extrabold text-gray-900 mb-2 group-hover:text-primary transition-colors">{item.title}</h4>
                    <p className="text-sm text-gray-500 italic leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Partner Section - Tidy Grid & Logos */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-16">
            <span className="text-xs font-black text-gray-400 uppercase tracking-[0.4em] mb-4 block">Official Brand Partners</span>
            <div className="w-12 h-0.5 bg-gray-200 mx-auto" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 items-center">
            {partners.map((p, i) => (
              <div key={i} className="group p-8 bg-white rounded-3xl border border-gray-50 hover:border-primary/20 hover:shadow-soft transition-all grayscale hover:grayscale-0">
                <div className="relative aspect-[5/2] w-full">
                  <Image 
                    src={p.logo} 
                    alt={p.name} 
                    fill 
                    className="object-contain opacity-40 group-hover:opacity-100 transition-opacity" 
                    unoptimized 
                    sizes="150px"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Polish Final CTA - Distinct from Hero */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="relative rounded-[3rem] overflow-hidden bg-primary shadow-2xl">
            {/* Pattern Overlay */}
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
            <div className="absolute -top-[20%] right-[-10%] w-96 h-96 bg-white/10 rounded-full blur-[80px]" />
            
            <div className="relative z-10 p-12 md:p-24 flex flex-col items-center text-center gap-10">
              <div className="space-y-4">
                <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-tight">
                  Aman Bersama <br />
                  <span className="text-secondary">Vens Jaya Computindo</span>
                </h2>
                <p className="text-xl text-white/70 max-w-2xl mx-auto uppercase tracking-widest text-[10px] font-black">
                  Prioritas Mutlak Pada Data & Privasi Anda.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-5">
                <Button 
                  href="https://wa.me/6285173038819" 
                  variant="secondary" 
                  size="lg" 
                  icon="campaign"
                >
                  Konsultasi Sekarang
                </Button>
                <Button 
                   href="/produk" 
                   className="bg-white/10 text-white border-white/20 hover:bg-white hover:text-primary"
                   size="lg"
                >
                  Lihat Portofolio
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
