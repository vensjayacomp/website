import Image from "next/image";
import Link from "next/link";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import Button from "./components/Button";
import { createServerClient, getPublicUrl, formatRupiah } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type CctvPackage = Database["public"]["Tables"]["cctv_packages"]["Row"] & {
  brands: { name: string; logo_path: string | null } | null;
  package_features: { feature_name: string; sort_order: number }[];
  package_images: { image_path: string; sort_order: number }[];
};

type Brand = Database["public"]["Tables"]["brands"]["Row"];
type PortfolioProject = Database["public"]["Tables"]["portfolio_projects"]["Row"];

const WHATSAPP_URL =
  "https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20ingin%20info%20paket%20CCTV";

const stats = [
  { value: "5+", label: "Tahun Pengalaman" },
  { value: "500+", label: "Proyek Selesai" },
  { value: "24/7", label: "Layanan Support" },
  { value: "100%", label: "Garansi Produk" },
];

const whyUs = [
  {
    icon: "engineering",
    title: "Teknisi Ahli",
    description:
      "Tim profesional bersertifikat kami siap melakukan instalasi yang rapi, aman, dan sesuai standar industri terkini.",
    color: "primary",
  },
  {
    icon: "visibility",
    title: "Monitoring 24/7",
    description:
      "Sistem pengawasan canggih yang dapat Anda pantau kapan saja dan di mana saja melalui smartphone Anda.",
    color: "secondary",
  },
  {
    icon: "verified_user",
    title: "Produk Berkualitas",
    description:
      "Kami hanya menggunakan perangkat CCTV original dari brand terkemuka dengan garansi resmi dan dukungan purna jual.",
    color: "purple",
  },
];

const testimonials = [
  {
    initials: "AH",
    name: "Bapak Ahmad Hidayat",
    role: "Pemilik Rumah",
    text: '"Instalasi sangat rapi dan teknisinya ramah. Sekarang saya bisa pantau rumah dari kantor dengan tenang lewat HP. Sangat direkomendasikan!"',
  },
  {
    initials: "LS",
    name: "Ibu Linda Sari",
    role: "Manager Operasional",
    text: '"Untuk kebutuhan gudang kami, Vens Jaya memberikan solusi sistem yang sangat lengkap. Gambar jernih bahkan saat malam hari. Pelayanan purna jualnya jempolan."',
  },
  {
    initials: "BP",
    name: "Bapak Budi Pratama",
    role: "Pemilik Toko Retail",
    text: '"Harga paketnya sangat kompetitif dibanding yang lain tapi kualitas barangnya premium. Garansinya beneran diurus dengan cepat."',
  },
];

export default async function Home() {
  const db = createServerClient();

  const [packagesRes, brandsRes, portfolioRes] = await Promise.all([
    db
      .from("cctv_packages")
      .select(
        "*, brands(name, logo_path), package_features(feature_name, sort_order), package_images(image_path, sort_order)"
      )
      .eq("is_active", true)
      .order("created_at", { ascending: true })
      .limit(3),
    db.from("brands").select("id, name, logo_path").order("name"),
    db
      .from("portfolio_projects")
      .select("id, title, category, image_path")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const packages: CctvPackage[] = (packagesRes.data ?? []).map((pkg) => ({
    ...(pkg as CctvPackage),
    package_features: [...(pkg as CctvPackage).package_features].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
    package_images: [...(pkg as CctvPackage).package_images].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  }));

  const brands = brandsRes.data ?? [];
  const portfolio = portfolioRes.data ?? [];

  return (
    <>
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-12 pb-20 lg:pt-24 lg:pb-32 overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-gradient-to-bl from-blue-100/50 to-transparent rounded-full blur-3xl -z-10" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
              <div className="flex flex-col gap-6 max-w-2xl">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#121118] tracking-tight leading-[1.15]">
                  Solusi Keamanan <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">
                    Terpercaya
                  </span>{" "}
                  untuk Rumah &amp; Bisnis Anda
                </h1>

                <p className="text-lg text-gray-600 leading-relaxed max-w-lg">
                  Lindungi aset berharga Anda dengan teknologi pengawasan CCTV
                  modern dan layanan instalasi profesional. Pantau segalanya dari
                  genggaman tangan Anda.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <Button href={WHATSAPP_URL} variant="primary" size="lg" icon="chat" external>
                    Dapatkan Penawaran Gratis
                  </Button>
                  <Button href="/paket" variant="outline" size="lg">
                    Lihat Semua Paket
                  </Button>
                </div>

                <div className="flex items-center gap-6 pt-4 text-sm text-gray-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-secondary text-lg icon-filled">verified</span>
                    <span>Teknisi Bersertifikat</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-secondary text-lg icon-filled">verified</span>
                    <span>Garansi Resmi</span>
                  </div>
                </div>
              </div>

              <div className="relative lg:h-auto">
                <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
                  <div className="aspect-[4/3] relative">
                    <Image
                      src="https://placehold.co/800x600/1c0783/ffffff?text=CCTV+Security"
                      alt="Modern home security camera system installation"
                      fill
                      className="object-cover"
                      priority
                      sizes="(max-width: 768px) 100vw, 50vw"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  </div>
                </div>
                <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-secondary/10 rounded-full blur-xl -z-10" />
                <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary/10 rounded-full blur-xl -z-10" />
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="bg-white border-y border-gray-100 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center text-center gap-1">
                  <span className="text-3xl md:text-4xl font-extrabold text-primary">{stat.value}</span>
                  <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Brand Logo Strip */}
        {brands.length > 0 && (
          <section className="bg-[#F9FAFB] border-b border-gray-100 py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <p className="text-center text-xs font-black text-gray-400 uppercase tracking-[0.25em] mb-8">
                Authorized Partner
              </p>
              <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
                {brands.map((brand) => {
                  const logoUrl = getPublicUrl(brand.logo_path);
                  return (
                    <div
                      key={brand.id}
                      className="flex items-center justify-center grayscale hover:grayscale-0 opacity-60 hover:opacity-100 transition-all duration-300"
                      title={brand.name}
                    >
                      {logoUrl ? (
                        <Image
                          src={logoUrl}
                          alt={brand.name}
                          width={100}
                          height={40}
                          className="object-contain h-8 w-auto"
                        />
                      ) : (
                        <span className="text-sm font-black text-gray-400 uppercase tracking-widest">
                          {brand.name}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Why Choose Us */}
        <section className="py-20 lg:py-28 bg-background-light">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-[#121118] mb-4">
                Mengapa Memilih Kami?
              </h2>
              <p className="text-gray-600 text-lg">
                Kami berkomitmen memberikan standar keamanan tertinggi untuk
                ketenangan pikiran Anda dengan pendekatan yang profesional.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {whyUs.map((feature) => {
                const colorMap: Record<string, { bg: string; hoverBg: string; text: string }> = {
                  primary: { bg: "bg-primary/5", hoverBg: "group-hover:bg-primary", text: "text-primary" },
                  secondary: { bg: "bg-secondary/10", hoverBg: "group-hover:bg-secondary", text: "text-secondary" },
                  purple: { bg: "bg-purple-50", hoverBg: "group-hover:bg-purple-600", text: "text-purple-600" },
                };
                const colors = colorMap[feature.color];
                return (
                  <div
                    key={feature.title}
                    className="bg-white p-8 rounded-2xl border border-gray-100 shadow-soft hover:shadow-lg transition-all hover:-translate-y-1 group"
                  >
                    <div className={`w-14 h-14 ${colors.bg} rounded-xl flex items-center justify-center ${colors.text} mb-6 ${colors.hoverBg} group-hover:text-white transition-colors`}>
                      <span className="material-symbols-outlined text-3xl">{feature.icon}</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#121118] mb-3">{feature.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CCTV Packages — live from DB */}
        <section className="py-20 lg:py-28 bg-white overflow-hidden relative" id="packages">
          <div className="absolute top-1/2 left-0 -translate-x-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-secondary font-bold tracking-wider text-sm uppercase mb-2 block">
                Pilihan Terbaik
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#121118] mb-4">
                Paket CCTV Populer
              </h2>
              <p className="text-gray-600 text-lg">
                Pilih paket yang paling sesuai dengan kebutuhan keamanan properti Anda.
              </p>
            </div>

            {packages.length > 0 ? (
              <>
                <div className="grid md:grid-cols-3 gap-8 items-start">
                  {packages.map((pkg, idx) => {
                    const coverPath = pkg.package_images[0]?.image_path ?? pkg.image_path;
                    const coverUrl = getPublicUrl(coverPath);
                    const logoUrl = getPublicUrl(pkg.brands?.logo_path);
                    const brandName = pkg.brands?.name ?? "";
                    const isFeatured = pkg.tag != null || idx === 1;

                    return (
                      <div
                        key={pkg.id}
                        className={`bg-white rounded-3xl flex flex-col overflow-hidden transition-all ${
                          isFeatured
                            ? "border-2 border-primary shadow-glow scale-105 relative z-10"
                            : "border border-gray-100 shadow-soft hover:shadow-xl"
                        }`}
                      >
                        {/* Cover image */}
                        <div className="relative aspect-[4/3] bg-gray-100">
                          {coverUrl ? (
                            <Image src={coverUrl} alt={pkg.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-200">
                              <span className="material-symbols-outlined text-6xl">videocam</span>
                            </div>
                          )}
                          {/* Brand logo */}
                          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1.5 shadow-sm flex items-center">
                            {logoUrl ? (
                              <Image src={logoUrl} alt={brandName} width={64} height={24} className="object-contain h-5 w-auto" />
                            ) : (
                              <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">{brandName}</span>
                            )}
                          </div>
                        </div>

                        <div className="p-8 pb-0">
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1 block">
                            {brandName} · {pkg.channels}
                          </span>
                          <h3 className="text-lg font-bold text-[#121118] mb-4">{pkg.name}</h3>

                          <div className="flex items-baseline gap-2 mb-8">
                            <span className="text-3xl font-extrabold text-primary tracking-tight">
                              {formatRupiah(Number(pkg.price))}
                            </span>
                            {pkg.old_price && (
                              <span className="text-sm font-bold text-gray-300 line-through">
                                {formatRupiah(Number(pkg.old_price))}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="px-8 pb-8 flex-grow">
                          <ul className="space-y-3 text-sm text-gray-600">
                            {pkg.package_features.slice(0, 5).map((f, i) => (
                              <li key={i} className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-secondary text-lg">check_circle</span>
                                <span>{f.feature_name}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-8 pt-0 flex flex-col gap-3">
                          <Button
                            href={`https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20tertarik%20dengan%20${encodeURIComponent(pkg.name)}`}
                            variant="primary"
                            size="lg"
                            icon="chat"
                            fullWidth
                            external
                          >
                            Pesan via WhatsApp
                          </Button>
                          <Button href={`/paket/${pkg.package_code}`} variant="outline" size="md" fullWidth>
                            Lihat Detail
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-center mt-12">
                  <Button href="/paket" variant="outline" size="lg" icon="arrow_forward">
                    Lihat Semua Paket
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-16 text-gray-400">
                <span className="material-symbols-outlined text-5xl mb-4 block">inventory_2</span>
                <p className="font-medium">Paket belum tersedia. Silakan cek kembali nanti.</p>
              </div>
            )}
          </div>
        </section>

        {/* Service Highlights */}
        <section className="py-20 bg-background-light" id="services">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
              <div className="max-w-2xl">
                <span className="text-secondary font-bold tracking-wider text-sm uppercase mb-2 block">
                  Layanan Kami
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-[#121118]">
                  Solusi untuk Setiap Kebutuhan
                </h2>
              </div>
              <Link
                href="/layanan"
                className="hidden md:flex items-center gap-2 text-primary font-bold hover:text-primary-dark transition-colors"
              >
                Lihat Semua Layanan{" "}
                <span className="material-symbols-outlined">arrow_right_alt</span>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="group relative overflow-hidden rounded-2xl aspect-[16/9] md:aspect-[2/1] cursor-pointer">
                <Image
                  src="https://placehold.co/800x400/1c0783/ffffff?text=Residential+CCTV"
                  alt="Residential CCTV"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-90" />
                <div className="absolute bottom-0 left-0 p-8">
                  <div className="mb-4 bg-white/20 backdrop-blur-sm w-fit px-3 py-1 rounded-full border border-white/30">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Rumah Tangga</span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">Paket CCTV Residensial</h3>
                  <p className="text-gray-200 max-w-md mb-6 line-clamp-2">
                    Amankan keluarga dan rumah Anda dengan kamera high-definition, night vision, dan audio dua arah.
                  </p>
                  <span className="inline-flex items-center text-white font-bold text-sm border-b-2 border-secondary pb-1 group-hover:border-white transition-colors">
                    Pelajari Selengkapnya
                  </span>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl aspect-[16/9] md:aspect-[2/1] cursor-pointer">
                <Image
                  src="https://placehold.co/800x400/0D9488/ffffff?text=Business+Security"
                  alt="Business Security"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent opacity-90" />
                <div className="absolute bottom-0 left-0 p-8">
                  <div className="mb-4 bg-white/20 backdrop-blur-sm w-fit px-3 py-1 rounded-full border border-white/30">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Bisnis &amp; Korporat</span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">Paket Keamanan Bisnis</h3>
                  <p className="text-gray-200 max-w-md mb-6 line-clamp-2">
                    Sistem terintegrasi untuk kantor, gudang, dan toko retail dengan analitik cerdas dan skalabilitas tinggi.
                  </p>
                  <span className="inline-flex items-center text-white font-bold text-sm border-b-2 border-secondary pb-1 group-hover:border-white transition-colors">
                    Pelajari Selengkapnya
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 md:hidden text-center">
              <Link href="/layanan" className="inline-flex items-center gap-2 text-primary font-bold hover:text-primary-dark transition-colors">
                Lihat Semua Layanan{" "}
                <span className="material-symbols-outlined">arrow_right_alt</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Recent Portfolio */}
        {portfolio.length > 0 && (
          <section className="py-20 lg:py-28 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                <div>
                  <span className="text-secondary font-bold tracking-wider text-sm uppercase mb-2 block">
                    Portofolio
                  </span>
                  <h2 className="text-3xl md:text-4xl font-bold text-[#121118]">
                    Proyek Terbaru Kami
                  </h2>
                </div>
                <Link
                  href="/portofolio"
                  className="hidden md:flex items-center gap-2 text-primary font-bold hover:text-primary-dark transition-colors"
                >
                  Lihat Semua Proyek
                  <span className="material-symbols-outlined">arrow_right_alt</span>
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {portfolio.map((project) => {
                  const imgUrl = getPublicUrl(project.image_path);
                  return (
                    <div
                      key={project.id}
                      className="group relative overflow-hidden rounded-2xl aspect-square bg-gray-100"
                    >
                      {imgUrl ? (
                        <Image
                          src={imgUrl}
                          alt={project.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-200">
                          <span className="material-symbols-outlined text-5xl">image</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute bottom-0 left-0 p-4 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <span className="text-[10px] font-black text-white/70 uppercase tracking-widest block mb-1">
                          {project.category}
                        </span>
                        <p className="text-sm font-bold text-white leading-tight">{project.title}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 md:hidden text-center">
                <Link href="/portofolio" className="inline-flex items-center gap-2 text-primary font-bold hover:text-primary-dark transition-colors">
                  Lihat Semua Proyek
                  <span className="material-symbols-outlined">arrow_right_alt</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Testimonials */}
        <section className="py-20 lg:py-28 bg-background-light">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-primary font-bold tracking-wider text-sm uppercase mb-2 block">
                Testimoni
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#121118] mb-4">
                Apa Kata Mereka?
              </h2>
              <p className="text-gray-600 text-lg">
                Kepercayaan pelanggan adalah prioritas utama kami. Berikut adalah
                pengalaman mereka menggunakan layanan Vens Jaya Computindo.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((t) => (
                <div
                  key={t.initials}
                  className="bg-white p-8 rounded-2xl border border-gray-100 shadow-soft flex flex-col h-full"
                >
                  <div className="flex text-yellow-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="material-symbols-outlined icon-filled text-xl">star</span>
                    ))}
                  </div>
                  <p className="text-gray-600 italic mb-8 flex-grow leading-relaxed">{t.text}</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {t.initials}
                    </div>
                    <div>
                      <h4 className="font-bold text-[#121118]">{t.name}</h4>
                      <p className="text-xs text-primary font-semibold uppercase tracking-wider">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-gradient-to-br from-primary to-primary-dark text-white relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "32px 32px" }}
          />
          <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
              Siap Meningkatkan Keamanan Anda?
            </h2>
            <p className="text-blue-100 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
              Konsultasikan kebutuhan keamanan Anda dengan tim ahli kami hari ini.
              Gratis survei lokasi dan konsultasi.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button href={WHATSAPP_URL} variant="secondary" size="lg" icon="chat" external>
                Chat WhatsApp
              </Button>
              <Button href="tel:+6285173038819" variant="ghost" size="lg" icon="call" external>
                Hubungi Kami
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
