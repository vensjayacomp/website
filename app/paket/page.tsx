"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Button from "../components/Button";
import FloatingWhatsApp from "../components/FloatingWhatsApp";

const CATEGORIES = ["Rumah & Hunian", "Bisnis & Ruko", "Gudang & Industri"];
const BRANDS = ["Hikvision", "Dahua", "HiLook"];
const CHANNELS = ["4 CH", "8 CH", "16 CH"];

const PACKAGES = [
  {
    id: 1,
    name: "Paket 4 Channel 2MP Complete",
    brand: "Hikvision",
    category: "Rumah & Hunian",
    channels: "4 CH",
    price: "Rp 3.500.000",
    oldPrice: "Rp 4.2jt",
    tag: "BEST SELLER",
    tagColor: "bg-[#0D9488]", // Teal
    image: "https://placehold.co/600x400/f3f4f6/1c0783?text=Hikvision+4CH",
    features: [
      "4 Camera Indoor/Outdoor (2MP)",
      "DVR 4 Channel Turbo HD",
      "Harddisk 1TB (Rekam ± 2 Minggu)",
      "Gratis Instalasi & Setting Online",
    ],
  },
  {
    id: 2,
    name: "Paket 8 Channel 5MP Business",
    brand: "Dahua",
    category: "Bisnis & Ruko",
    channels: "8 CH",
    price: "Rp 7.200.000",
    oldPrice: null,
    tag: "PREMIUM",
    tagColor: "bg-[#4338CA]", // Indigo/Purple
    image: "https://placehold.co/600x400/f3f4f6/1c0783?text=Dahua+8CH",
    features: [
      "8 Camera 5MP (Super Clear)",
      "DVR 8 Channel AI Supported",
      "Harddisk 2TB Surveillance Grade",
      "Garansi Tukar Baru 2 Tahun",
    ],
  },
  {
    id: 3,
    name: "Paket 4CH 2MP Starter",
    brand: "HiLook",
    category: "Rumah & Hunian",
    channels: "4 CH",
    price: "Rp 2.800.000",
    oldPrice: null,
    tag: "HEMAT",
    tagColor: "bg-[#4B5563]", // Gray
    image: "https://placehold.co/600x400/f3f4f6/1c0783?text=HiLook+4CH",
    features: [
      "4 Camera 2MP Ekonomis",
      "DVR 4 Channel",
      "Harddisk 500GB",
      "Cocok untuk Ruko Kecil",
    ],
  },
  {
    id: 4,
    name: "Paket 16 Channel Pro",
    brand: "Hikvision",
    category: "Gudang & Industri",
    channels: "16 CH",
    price: "Rp 12.500.000",
    oldPrice: "Rp 15jt",
    tag: "INDUSTRIAL",
    tagColor: "bg-black",
    image: "https://placehold.co/600x400/f3f4f6/1c0783?text=Industrial+16CH",
    features: [
      "16 IP Camera 4MP Waterproof",
      "NVR 16 Channel PoE",
      "Harddisk 4TB SkyHawk",
      "Professional Setup & Labeling",
    ],
  },
];

export default function PaketPage() {
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);

  const filteredPackages = useMemo(() => {
    return PACKAGES.filter((pkg) => {
      const catMatch = selectedCats.length === 0 || selectedCats.includes(pkg.category);
      const brandMatch = selectedBrands.length === 0 || selectedBrands.includes(pkg.brand);
      const channelMatch = selectedChannels.length === 0 || selectedChannels.includes(pkg.channels);
      return catMatch && brandMatch && channelMatch;
    });
  }, [selectedCats, selectedBrands, selectedChannels]);

  const toggleFilter = (list: string[], setList: (val: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const clearAll = () => {
    setSelectedCats([]);
    setSelectedBrands([]);
    setSelectedChannels([]);
  };

  const activeFilters = [
    ...selectedCats.map(c => ({ type: 'category', val: c })),
    ...selectedBrands.map(b => ({ type: 'brand', val: b })),
    ...selectedChannels.map(ch => ({ type: 'channel', val: ch }))
  ];

  return (
    <main className="min-h-screen bg-[#F9FAFB]">
      <Navbar />

      {/* Header Section */}
      <section className="bg-white border-b border-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] mb-4">
              Paket CCTV Pilihan
            </h1>
            <p className="text-gray-500 text-lg">
              Solusi keamanan terpercaya untuk aset Anda dengan harga terbaik, transparan, dan instalasi profesional.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-[#F3F4F6] px-4 py-2 rounded-xl text-primary font-bold text-xs uppercase tracking-widest border border-gray-200">
            <span className="material-symbols-outlined text-sm">verified_user</span>
            AUTHORIZED PARTNER
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-12 gap-10">
          
          {/* Sidebar Filters */}
          <aside className="lg:col-span-3 space-y-10">
            {/* Kategori */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Kategori</h3>
              <div className="flex flex-col gap-3">
                {CATEGORIES.map((cat) => (
                  <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                    <div 
                      onClick={() => toggleFilter(selectedCats, setSelectedCats, cat)}
                      className={`w-5 h-5 rounded border transition-colors flex items-center justify-center ${
                        selectedCats.includes(cat) ? "bg-primary border-primary" : "bg-white border-gray-300 group-hover:border-primary"
                      }`}
                    >
                      {selectedCats.includes(cat) && <span className="material-symbols-outlined text-white text-[16px] font-bold">check</span>}
                    </div>
                    <span className={`text-sm font-bold ${selectedCats.includes(cat) ? "text-gray-900" : "text-gray-500 hover:text-primary transition-colors"}`}>
                      {cat}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Brand */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Brand</h3>
              <div className="flex flex-col gap-3">
                {BRANDS.map((brand) => (
                  <label key={brand} className="flex items-center gap-3 cursor-pointer group">
                    <div 
                      onClick={() => toggleFilter(selectedBrands, setSelectedBrands, brand)}
                      className={`w-5 h-5 rounded border transition-colors flex items-center justify-center ${
                        selectedBrands.includes(brand) ? "bg-primary border-primary" : "bg-white border-gray-300 group-hover:border-primary"
                      }`}
                    >
                      {selectedBrands.includes(brand) && <span className="material-symbols-outlined text-white text-[16px] font-bold">check</span>}
                    </div>
                    <span className={`text-sm font-bold ${selectedBrands.includes(brand) ? "text-gray-900" : "text-gray-500 hover:text-primary transition-colors"}`}>
                      {brand}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Jumlah Kamera */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Jumlah Kamera</h3>
              <div className="flex flex-wrap gap-2">
                {CHANNELS.map((ch) => (
                  <button
                    key={ch}
                    onClick={() => toggleFilter(selectedChannels, setSelectedChannels, ch)}
                    className={`px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase border transition-all ${
                      selectedChannels.includes(ch) 
                        ? "bg-primary/5 text-primary border-primary" 
                        : "bg-white text-gray-400 border-gray-200 hover:border-primary hover:text-primary"
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom CTA */}
            <div className="p-6 bg-[#EFF6FF] rounded-3xl border border-blue-100 flex flex-col gap-4">
              <p className="text-xs font-bold text-blue-900 leading-relaxed">
                Butuh paket custom? Kami bisa sesuaikan dengan budget Anda.
              </p>
              <Link 
                href="https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20ingin%20konsultasi%20paket%20custom"
                className="text-xs font-black text-primary flex items-center gap-2 hover:gap-3 transition-all"
              >
                Hubungi Sales
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </Link>
            </div>
          </aside>

          {/* Main Content Area */}
          <section className="lg:col-span-9">
            {/* Active Filters Bar */}
            <div className="flex flex-wrap items-center gap-3 mb-8 min-h-[40px]">
              {activeFilters.map((f, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (f.type === 'category') toggleFilter(selectedCats, setSelectedCats, f.val);
                    if (f.type === 'brand') toggleFilter(selectedBrands, setSelectedBrands, f.val);
                    if (f.type === 'channel') toggleFilter(selectedChannels, setSelectedChannels, f.val);
                  }}
                  className="bg-white px-4 py-2 rounded-full border border-gray-200 text-xs font-bold text-gray-700 flex items-center gap-2 hover:border-gray-300 transition-colors"
                >
                  {f.val}
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              ))}
              {activeFilters.length > 0 && (
                <button 
                  onClick={clearAll}
                  className="text-xs font-black text-primary hover:underline ml-2"
                >
                  Hapus Semua
                </button>
              )}
            </div>

            {/* Grid */}
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredPackages.map((pkg) => (
                <div 
                  key={pkg.id} 
                  className="bg-white rounded-3xl overflow-hidden shadow-soft hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col"
                >
                  {/* Image & Badge Area */}
                  <div className="relative aspect-[4/3] bg-gray-50 flex items-center justify-center p-8">
                    <div className={`absolute top-0 left-0 ${pkg.tagColor} text-white text-[9px] font-black px-4 py-2 rounded-br-2xl uppercase tracking-[0.2em] z-10`}>
                      {pkg.brand}
                    </div>
                    <div className="relative h-full w-full">
                      <Image 
                        src={pkg.image} 
                        alt={pkg.name} 
                        fill 
                        className="object-contain transition-transform group-hover:scale-105" 
                        unoptimized 
                      />
                    </div>
                  </div>

                  {/* Content Area */}
                  <div className="p-8 pb-0">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 block">
                      {pkg.brand}
                    </span>
                    <h3 className="text-lg font-extrabold text-gray-900 leading-tight mb-4 group-hover:text-primary transition-colors">
                      {pkg.name}
                    </h3>
                    
                    <div className="flex items-center gap-3 mb-8">
                      <span className="text-xl font-black text-primary">{pkg.price}</span>
                      {pkg.oldPrice && (
                        <span className="text-xs font-bold text-gray-300 line-through">{pkg.oldPrice}</span>
                      )}
                    </div>

                    <ul className="space-y-4 mb-8">
                      {pkg.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="w-5 h-5 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-[#0D9488] text-[14px] font-bold">check</span>
                          </div>
                          <span className="text-xs font-medium text-gray-500 leading-tight">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Button Area */}
                  <div className="mt-auto p-8 pt-0">
                    <Button 
                      href={`https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20tertarik%20dengan%20${encodeURIComponent(pkg.name)}`}
                      className="w-full bg-primary hover:bg-primary-dark text-white rounded-2xl py-4"
                      external
                    >
                      Pesan Sekarang
                    </Button>
                  </div>
                </div>
              ))}
              
              {filteredPackages.length === 0 && (
                <div className="col-span-full py-20 text-center flex flex-col items-center gap-4">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                    <span className="material-symbols-outlined text-4xl">inventory_2</span>
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">Tidak ada paket ditemukan</h4>
                  <p className="text-sm text-gray-500">Coba ubah filter pencarian Anda atau hubungi admin kami.</p>
                  <Button onClick={clearAll} variant="outline" size="sm">Hapus Semua Filter</Button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}

// Helper Link component since I used Link in sidebar
import Link from "next/link";
