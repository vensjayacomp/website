"use client";

import { useState, useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Button from "../../components/Button";
import FloatingWhatsApp from "../../components/FloatingWhatsApp";
import { supabase, getPublicUrl, formatRupiah } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type CctvPackage = Database["public"]["Tables"]["cctv_packages"]["Row"] & {
  brands: { name: string; logo_path: string | null } | null;
  package_features: { feature_name: string; sort_order: number }[];
  package_images: { image_path: string; sort_order: number }[];
};

export default function PackageDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [pkg, setPkg] = useState<CctvPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (!slug) return;
    supabase
      .from("cctv_packages")
      .select("*, brands(name, logo_path), package_features(feature_name, sort_order), package_images(image_path, sort_order)")
      .eq("package_code", slug)
      .eq("is_active", true)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setNotFoundState(true);
        } else {
          const cast = data as CctvPackage;
          const sorted: CctvPackage = {
            ...cast,
            package_features: [...cast.package_features].sort((a, b) => a.sort_order - b.sort_order),
            package_images: [...cast.package_images].sort((a, b) => a.sort_order - b.sort_order),
          };
          setPkg(sorted);
        }
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F9FAFB]">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Memuat paket…</p>
        </div>
        <Footer />
      </main>
    );
  }

  if (notFoundState || !pkg) {
    notFound();
  }

  const brandName = pkg.brands?.name ?? "";
  const logoUrl = pkg.brands?.logo_path ? getPublicUrl(pkg.brands.logo_path) : null;
  const waLink = `https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20tertarik%20dengan%20${encodeURIComponent(pkg.name)}`;

  // Build ordered image URLs: prefer package_images, fall back to legacy image_path
  const galleryImages: string[] = pkg.package_images.length > 0
    ? pkg.package_images.map((img) => getPublicUrl(img.image_path)).filter(Boolean) as string[]
    : pkg.image_path
      ? [getPublicUrl(pkg.image_path)].filter(Boolean) as string[]
      : [];

  const activeImage = galleryImages[activeIdx] ?? null;

  const highlights = [
    { icon: "videocam", label: "Jumlah Channel", value: pkg.channels },
    { icon: "category", label: "Kategori", value: pkg.category },
    ...(pkg.warranty ? [{ icon: "verified_user", label: "Garansi", value: pkg.warranty }] : []),
  ];

  return (
    <main className="min-h-screen bg-[#F9FAFB]">
      <Navbar />

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-2">
        <nav className="flex items-center gap-2 text-xs font-bold text-gray-400">
          <Link href="/" className="hover:text-primary transition-colors">Beranda</Link>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <Link href="/paket" className="hover:text-primary transition-colors">Paket CCTV</Link>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-gray-700">{pkg.name}</span>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-12 gap-12">

          {/* Left — Gallery */}
          <div className="lg:col-span-5">
            <div className="sticky top-8 space-y-4">
              {/* Main image */}
              <div className="relative aspect-square rounded-3xl overflow-hidden bg-gray-100 shadow-soft">
                {activeImage ? (
                  <Image
                    key={activeImage}
                    src={activeImage}
                    alt={pkg.name}
                    fill
                    className="object-cover transition-opacity duration-200"
                    sizes="(max-width: 768px) 100vw, 500px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-200">
                    <span className="material-symbols-outlined text-8xl">videocam</span>
                  </div>
                )}
                {pkg.tag && (
                  <div className="absolute top-4 left-4 bg-secondary text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow">
                    {pkg.tag}
                  </div>
                )}
                {galleryImages.length > 1 && (
                  <div className="absolute bottom-4 right-4 bg-black/50 text-white text-[11px] font-bold px-3 py-1.5 rounded-full backdrop-blur-sm">
                    {activeIdx + 1} / {galleryImages.length}
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {galleryImages.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {galleryImages.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveIdx(i)}
                      className={`relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        i === activeIdx
                          ? "border-primary shadow-md scale-105"
                          : "border-gray-200 hover:border-gray-400 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image src={url} alt={`Foto ${i + 1}`} fill className="object-cover" sizes="150px" />
                    </button>
                  ))}
                </div>
              )}

              {/* Brand */}
              {(logoUrl || brandName) && (
                <div className="flex items-center gap-3 px-1">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Brand</span>
                  <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-100 px-4 py-2 shadow-sm">
                    {logoUrl ? (
                      <Image src={logoUrl} alt={brandName} width={80} height={28} className="object-contain h-6 w-auto" />
                    ) : (
                      <span className="text-sm font-black text-primary uppercase">{brandName}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right — Details */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            {/* Title & Price */}
            <div>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 block">
                {brandName} · {pkg.channels} · {pkg.category}
              </span>
              <h1 className="text-3xl font-extrabold text-gray-900 leading-tight mb-6">{pkg.name}</h1>

              <div className="flex items-baseline gap-4 mb-2">
                <span className="text-4xl font-black text-primary">{formatRupiah(Number(pkg.price))}</span>
                {pkg.old_price && (
                  <span className="text-lg font-bold text-gray-300 line-through">
                    {formatRupiah(Number(pkg.old_price))}
                  </span>
                )}
              </div>
              {pkg.old_price && (
                <span className="inline-block text-xs font-black text-secondary bg-teal-50 px-3 py-1 rounded-full">
                  Hemat {formatRupiah(Number(pkg.old_price) - Number(pkg.price))}
                </span>
              )}
            </div>

            {/* Highlights */}
            <div className="grid grid-cols-3 gap-4">
              {highlights.map((h) => (
                <div key={h.label} className="bg-white rounded-2xl border border-gray-100 px-4 py-5 flex flex-col items-center gap-2 text-center shadow-sm">
                  <span className="material-symbols-outlined text-primary text-2xl">{h.icon}</span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{h.label}</span>
                  <span className="text-sm font-extrabold text-gray-900">{h.value}</span>
                </div>
              ))}
            </div>

            {/* Description */}
            {pkg.description && (
              <div>
                <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-3">Tentang Paket</h2>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{pkg.description}</p>
              </div>
            )}

            {/* Features */}
            {pkg.package_features.length > 0 && (
              <div>
                <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Yang Kamu Dapatkan</h2>
                <ul className="space-y-3">
                  {pkg.package_features.map((f, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-teal-50 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-[#0D9488] text-[13px] font-bold">check</span>
                      </div>
                      <span className="text-sm font-medium text-gray-600 leading-snug">{f.feature_name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Warranty */}
            {pkg.warranty && (
              <div className="flex items-center gap-4 bg-[#EFF6FF] rounded-2xl px-6 py-4 border border-blue-100">
                <span className="material-symbols-outlined text-primary text-3xl">verified_user</span>
                <div>
                  <p className="text-xs font-black text-blue-900 uppercase tracking-widest mb-0.5">Garansi</p>
                  <p className="text-sm font-bold text-gray-700">{pkg.warranty}</p>
                </div>
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                href={waLink}
                className="flex-1 bg-primary hover:bg-primary-dark text-white rounded-2xl py-4 text-base"
                external
                icon="shopping_bag"
              >
                Pesan Sekarang
              </Button>
              <Button
                href={`https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20ingin%20konsultasi%20tentang%20${encodeURIComponent(pkg.name)}`}
                variant="outline"
                className="flex-1 rounded-2xl py-4 text-base"
                external
                icon="chat"
              >
                Tanya Sales
              </Button>
            </div>

            {/* Package Code */}
            <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest pt-2">
              Kode Paket: {pkg.package_code}
            </p>
          </div>
        </div>
      </div>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
