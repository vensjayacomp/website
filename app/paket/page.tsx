"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Button from "../components/Button";
import FloatingWhatsApp from "../components/FloatingWhatsApp";
import { supabase, getPublicUrl, formatRupiah } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type CctvPackage = Database["public"]["Tables"]["cctv_packages"]["Row"] & {
  brands: { name: string; logo_path: string | null } | null;
  package_features: { feature_name: string; sort_order: number }[];
  package_images: { image_path: string; sort_order: number }[];
};

const ALL_CATEGORIES = ["Rumah & Hunian", "Bisnis & Ruko", "Gudang & Industri"] as const;
const ALL_CHANNELS = ["4 CH", "8 CH", "16 CH"] as const;

export default function PaketPage() {
  const [packages, setPackages] = useState<CctvPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);

  useEffect(() => {
    supabase
      .from("cctv_packages")
      .select("*, brands(name, logo_path), package_features(feature_name, sort_order), package_images(image_path, sort_order)")
      .eq("is_active", true)
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) {
          const sorted = (data as CctvPackage[]).map((pkg) => ({
            ...pkg,
            package_features: [...pkg.package_features].sort((a, b) => a.sort_order - b.sort_order),
            package_images: [...pkg.package_images].sort((a, b) => a.sort_order - b.sort_order),
          }));
          setPackages(sorted);
        }
        setLoading(false);
      });
  }, []);

  const brandNames = useMemo(
    () => [...new Set(packages.map((p) => p.brands?.name).filter(Boolean) as string[])],
    [packages]
  );

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      const catMatch = selectedCats.length === 0 || selectedCats.includes(pkg.category);
      const brandMatch = selectedBrands.length === 0 || selectedBrands.includes(pkg.brands?.name ?? "");
      const channelMatch = selectedChannels.length === 0 || selectedChannels.includes(pkg.channels);
      return catMatch && brandMatch && channelMatch;
    });
  }, [packages, selectedCats, selectedBrands, selectedChannels]);

  const toggleFilter = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const clearAll = () => { setSelectedCats([]); setSelectedBrands([]); setSelectedChannels([]); };

  const activeFilters = [
    ...selectedCats.map((c) => ({ type: "category", val: c })),
    ...selectedBrands.map((b) => ({ type: "brand", val: b })),
    ...selectedChannels.map((ch) => ({ type: "channel", val: ch })),
  ];

  return (
    <main className="min-h-screen bg-[#F9FAFB]">
      <Navbar />

      {/* Header */}
      <section className="bg-white border-b border-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] mb-4">Paket CCTV Pilihan</h1>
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
                {ALL_CATEGORIES.map((cat) => (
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
            {brandNames.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Brand</h3>
                <div className="flex flex-col gap-3">
                  {brandNames.map((brand) => (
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
            )}

            {/* Channel */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Jumlah Kamera</h3>
              <div className="flex flex-wrap gap-2">
                {ALL_CHANNELS.map((ch) => (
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

            {/* CTA */}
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

          {/* Main Content */}
          <section className="lg:col-span-9">
            {/* Active Filters Bar */}
            <div className="flex flex-wrap items-center gap-3 mb-8 min-h-[40px]">
              {activeFilters.map((f, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (f.type === "category") toggleFilter(selectedCats, setSelectedCats, f.val);
                    if (f.type === "brand") toggleFilter(selectedBrands, setSelectedBrands, f.val);
                    if (f.type === "channel") toggleFilter(selectedChannels, setSelectedChannels, f.val);
                  }}
                  className="bg-white px-4 py-2 rounded-full border border-gray-200 text-xs font-bold text-gray-700 flex items-center gap-2 hover:border-gray-300 transition-colors"
                >
                  {f.val}
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              ))}
              {activeFilters.length > 0 && (
                <button onClick={clearAll} className="text-xs font-black text-primary hover:underline ml-2">
                  Hapus Semua
                </button>
              )}
            </div>

            {/* Loading */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-400 font-medium">Memuat paket…</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
                {filteredPackages.map((pkg) => {
                  const coverPath = pkg.package_images[0]?.image_path ?? pkg.image_path;
                  const imgUrl = getPublicUrl(coverPath);
                  const brandName = pkg.brands?.name ?? "";
                  const logoUrl = pkg.brands?.logo_path ? getPublicUrl(pkg.brands.logo_path) : null;
                  return (
                    <div
                      key={pkg.id}
                      className="bg-white rounded-3xl overflow-hidden shadow-soft hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col"
                    >
                      {/* Image & Badge */}
                      <div className="relative aspect-4/3 bg-gray-100">
                        {imgUrl ? (
                          <Image src={imgUrl} alt={pkg.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-200">
                            <span className="material-symbols-outlined text-6xl">videocam</span>
                          </div>
                        )}
                        {/* Brand logo badge */}
                        <div className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1.5 shadow-sm flex items-center">
                          {logoUrl ? (
                            <Image src={logoUrl} alt={brandName} width={64} height={24} className="object-contain h-5 w-auto" />
                          ) : (
                            <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">{brandName}</span>
                          )}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-8 pb-0">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 block">
                          {brandName} · {pkg.channels}
                        </span>
                        <h3 className="text-lg font-extrabold text-gray-900 leading-tight mb-4">
                          {pkg.name}
                        </h3>
                        <div className="flex items-center gap-3 mb-8">
                          <span className="text-xl font-black text-primary">{formatRupiah(Number(pkg.price))}</span>
                          {pkg.old_price && (
                            <span className="text-xs font-bold text-gray-300 line-through">
                              {formatRupiah(Number(pkg.old_price))}
                            </span>
                          )}
                        </div>
                        <ul className="space-y-4 mb-8">
                          {pkg.package_features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-3">
                              <div className="w-5 h-5 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-[#0D9488] text-[14px] font-bold">check</span>
                              </div>
                              <span className="text-xs font-medium text-gray-500 leading-tight">{feature.feature_name}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Buttons */}
                      <div className="mt-auto p-8 pt-0 flex flex-col gap-3">
                        <Button
                          href={`https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20tertarik%20dengan%20${encodeURIComponent(pkg.name)}`}
                          className="w-full bg-primary hover:bg-primary-dark text-white rounded-2xl py-4"
                          external
                        >
                          Pesan Sekarang
                        </Button>
                        <Button
                          href={`/paket/${pkg.package_code}`}
                          variant="outline"
                          className="w-full rounded-2xl py-3"
                          icon="info"
                        >
                          Lihat Detail
                        </Button>
                      </div>
                    </div>
                  );
                })}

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
            )}
          </section>
        </div>
      </div>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
