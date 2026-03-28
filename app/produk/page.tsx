import Image from "next/image";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Button from "../components/Button";
import FloatingWhatsApp from "../components/FloatingWhatsApp";

const categories = ["Semua", "Produk CCTV", "Portofolio Instalasi"];

const galleryItems = [
  {
    title: "Dahua WizSense Series",
    category: "Produk CCTV",
    image: "https://placehold.co/600x400/1c0783/ffffff?text=Dahua+WizSense",
  },
  {
    title: "Instalasi Gedung Perkantoran",
    category: "Portofolio Instalasi",
    image: "https://placehold.co/600x400/1c0783/ffffff?text=Office+Installation",
  },
  {
    title: "Hikvision ColorVu Camera",
    category: "Produk CCTV",
    image: "https://placehold.co/600x400/1c0783/ffffff?text=Hikvision+ColorVu",
  },
  {
    title: "Security System Rumah Tinggal",
    category: "Portofolio Instalasi",
    image: "https://placehold.co/600x400/1c0783/ffffff?text=Residential+Setup",
  },
  {
    title: "IP Camera PTZ Smart",
    category: "Produk CCTV",
    image: "https://placehold.co/600x400/1c0783/ffffff?text=PTZ+Smart+Camera",
  },
  {
    title: "Monitoring Hub Command Center",
    category: "Portofolio Instalasi",
    image: "https://placehold.co/600x400/1c0783/ffffff?text=Command+Center",
  },
];

export default function ProdukPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative py-20 bg-gray-50 overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 -skew-x-12 transform translate-x-1/2" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col gap-4 max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
              Katalog Produk & <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">
                Portofolio Kami
              </span>
            </h1>
            <p className="text-lg text-gray-600 max-w-xl">
              Lihat koleksi perangkat keamanan terbaik dari brand ternama dan hasil kerja profesional tim teknisi kami di berbagai lokasi.
            </p>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
            {categories.map((cat, i) => (
              <button
                key={cat}
                className={`px-8 py-3 rounded-full text-sm font-bold transition-all border ${
                  i === 0
                    ? "bg-primary text-white border-primary shadow-glow"
                    : "bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {galleryItems.map((item, index) => (
              <div
                key={index}
                className="group relative bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-xl transition-all duration-500 border border-gray-100"
              >
                <div className="aspect-[4/3] relative overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                <div className="p-6">
                  <span className="text-xs font-bold text-primary uppercase tracking-widest mb-2 block">
                    {item.category}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                </div>
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all transform scale-75 group-hover:scale-100 duration-300">
                  <span className="material-symbols-outlined text-primary">visibility</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
