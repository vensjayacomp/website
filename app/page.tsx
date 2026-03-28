import Image from "next/image";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import Button from "./components/Button";

const WHATSAPP_URL =
  "https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20ingin%20info%20paket%20CCTV";

const stats = [
  { value: "5+", label: "Tahun Pengalaman" },
  { value: "500+", label: "Proyek Selesai" },
  { value: "24/7", label: "Layanan Support" },
  { value: "100%", label: "Garansi Produk" },
];

const features = [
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

const packages = [
  {
    name: "Paket Hemat",
    brand: "Hikvision Series",
    price: "2.499",
    priceSuffix: ".000",
    priceNote: "*Sudah termasuk jasa instalasi",
    featured: false,
    features: [
      "2 Kamera Indoor 2MP Full HD",
      "DVR 4 Channel + HDD 500GB",
      "Free Kabel 20 Meter",
      "Mobile Monitoring Setup",
    ],
    waText: "Paket%20Hemat%20Hikvision",
  },
  {
    name: "Paket Bisnis",
    brand: "Dahua Smart Series",
    price: "4.850",
    priceSuffix: ".000",
    priceNote: "*Sudah termasuk jasa instalasi",
    featured: true,
    features: [
      "4 Kamera (Indoor/Outdoor) 5MP",
      "DVR 8 Channel + HDD 1TB",
      "Smart Motion Detection",
      "Audio Recording Built-in",
      "Garansi Ganti Baru 1 Tahun",
    ],
    waText: "Paket%20Bisnis%20Dahua",
  },
  {
    name: "Paket Industri",
    brand: "Hikvision ColorVu",
    price: "9.200",
    priceSuffix: ".000",
    priceNote: "*Mulai dari harga dasar",
    featured: false,
    features: [
      "8 Kamera IP ColorVu (Warna 24 Jam)",
      "NVR 16 Channel PoE + HDD 2TB",
      "Face Recognition Technology",
      "Centralized Management System",
    ],
    waText: "Paket%20Industri%20ColorVu",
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

export default function Home() {
  return (
    <>
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-12 pb-20 lg:pt-24 lg:pb-32 overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-gradient-to-bl from-blue-100/50 to-transparent rounded-full blur-3xl -z-10" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
              {/* Text Content */}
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
                  <Button
                    href={WHATSAPP_URL}
                    variant="primary"
                    size="lg"
                    icon="chat"
                    external
                  >
                    Dapatkan Penawaran Gratis
                  </Button>
                  <Button href="#packages" variant="outline" size="lg">
                    Lihat Paket
                  </Button>
                </div>

                {/* Trust Indicators */}
                <div className="flex items-center gap-6 pt-4 text-sm text-gray-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-secondary text-lg icon-filled">
                      verified
                    </span>
                    <span>Teknisi Bersertifikat</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-secondary text-lg icon-filled">
                      verified
                    </span>
                    <span>Garansi Resmi</span>
                  </div>
                </div>
              </div>

              {/* Hero Image */}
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

                {/* Decorative blurs */}
                <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-secondary/10 rounded-full blur-xl -z-10" />
                <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary/10 rounded-full blur-xl -z-10" />
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="bg-white border-y border-gray-100 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col items-center text-center gap-1"
                >
                  <span className="text-3xl md:text-4xl font-extrabold text-primary">
                    {stat.value}
                  </span>
                  <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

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
              {features.map((feature) => {
                const colorMap: Record<string, { bg: string; hoverBg: string; text: string }> = {
                  primary: {
                    bg: "bg-primary/5",
                    hoverBg: "group-hover:bg-primary",
                    text: "text-primary",
                  },
                  secondary: {
                    bg: "bg-secondary/10",
                    hoverBg: "group-hover:bg-secondary",
                    text: "text-secondary",
                  },
                  purple: {
                    bg: "bg-purple-50",
                    hoverBg: "group-hover:bg-purple-600",
                    text: "text-purple-600",
                  },
                };
                const colors = colorMap[feature.color];
                return (
                  <div
                    key={feature.title}
                    className="bg-white p-8 rounded-2xl border border-gray-100 shadow-soft hover:shadow-lg transition-all hover:-translate-y-1 group"
                  >
                    <div
                      className={`w-14 h-14 ${colors.bg} rounded-xl flex items-center justify-center ${colors.text} mb-6 ${colors.hoverBg} group-hover:text-white transition-colors`}
                    >
                      <span className="material-symbols-outlined text-3xl">
                        {feature.icon}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[#121118] mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CCTV Packages */}
        <section
          className="py-20 lg:py-28 bg-white overflow-hidden relative"
          id="packages"
        >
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
                Pilih paket yang paling sesuai dengan kebutuhan keamanan
                properti Anda.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {packages.map((pkg) => (
                <div
                  key={pkg.name}
                  className={`bg-white rounded-3xl flex flex-col group overflow-hidden transition-all ${
                    pkg.featured
                      ? "border-2 border-primary shadow-glow scale-105 relative z-10"
                      : "border border-gray-100 shadow-soft hover:shadow-xl"
                  }`}
                >
                  <div className="p-8 pb-0">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-[#121118]">
                          {pkg.name}
                        </h3>
                        <p className="text-primary font-bold text-sm">
                          {pkg.brand}
                        </p>
                      </div>
                    </div>

                    <div className="mb-8">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm font-bold text-gray-500 uppercase">
                          Rp
                        </span>
                        <span className="text-4xl font-extrabold text-primary tracking-tight">
                          {pkg.price}
                        </span>
                        <span className="text-lg font-bold text-primary">
                          {pkg.priceSuffix}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {pkg.priceNote}
                      </p>
                    </div>
                  </div>

                  <div className="px-8 pb-8 flex-grow">
                    <ul className="space-y-4 text-sm text-gray-600">
                      {pkg.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-3"
                        >
                          <span className="material-symbols-outlined text-secondary text-lg">
                            check_circle
                          </span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-8 pt-0">
                    <Button
                      href={`https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20tertarik%20dengan%20${pkg.waText}`}
                      variant="primary"
                      size="lg"
                      icon="chat"
                      fullWidth
                      external
                    >
                      Pesan via WhatsApp
                    </Button>
                  </div>
                </div>
              ))}
            </div>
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
              <a
                className="hidden md:flex items-center gap-2 text-primary font-bold hover:text-primary-dark transition-colors"
                href="/layanan"
              >
                Lihat Semua Layanan{" "}
                <span className="material-symbols-outlined">
                  arrow_right_alt
                </span>
              </a>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Residential Card */}
              <div className="group relative overflow-hidden rounded-2xl aspect-[16/9] md:aspect-[2/1] cursor-pointer">
                <Image
                  src="https://placehold.co/800x400/1c0783/ffffff?text=Residential+CCTV"
                  alt="Bright modern living room interior emphasizing residential safety"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-90" />
                <div className="absolute bottom-0 left-0 p-8">
                  <div className="mb-4 bg-white/20 backdrop-blur-sm w-fit px-3 py-1 rounded-full border border-white/30">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Rumah Tangga
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                    Paket CCTV Residensial
                  </h3>
                  <p className="text-gray-200 max-w-md mb-6 line-clamp-2">
                    Amankan keluarga dan rumah Anda dengan kamera high-definition,
                    night vision, dan audio dua arah.
                  </p>
                  <span className="inline-flex items-center text-white font-bold text-sm border-b-2 border-secondary pb-1 group-hover:border-white transition-colors">
                    Pelajari Selengkapnya
                  </span>
                </div>
              </div>

              {/* Commercial Card */}
              <div className="group relative overflow-hidden rounded-2xl aspect-[16/9] md:aspect-[2/1] cursor-pointer">
                <Image
                  src="https://placehold.co/800x400/0D9488/ffffff?text=Business+Security"
                  alt="Modern corporate office representing business security"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent opacity-90" />
                <div className="absolute bottom-0 left-0 p-8">
                  <div className="mb-4 bg-white/20 backdrop-blur-sm w-fit px-3 py-1 rounded-full border border-white/30">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Bisnis &amp; Korporat
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                    Paket Keamanan Bisnis
                  </h3>
                  <p className="text-gray-200 max-w-md mb-6 line-clamp-2">
                    Sistem terintegrasi untuk kantor, gudang, dan toko retail
                    dengan analitik cerdas dan skalabilitas tinggi.
                  </p>
                  <span className="inline-flex items-center text-white font-bold text-sm border-b-2 border-secondary pb-1 group-hover:border-white transition-colors">
                    Pelajari Selengkapnya
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 md:hidden text-center">
              <a
                className="inline-flex items-center gap-2 text-primary font-bold hover:text-primary-dark transition-colors"
                href="/layanan"
              >
                Lihat Semua Layanan{" "}
                <span className="material-symbols-outlined">
                  arrow_right_alt
                </span>
              </a>
            </div>
          </div>
        </section>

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
                      <span
                        key={i}
                        className="material-symbols-outlined icon-filled text-xl"
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <p className="text-gray-600 italic mb-8 flex-grow leading-relaxed">
                    {t.text}
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {t.initials}
                    </div>
                    <div>
                      <h4 className="font-bold text-[#121118]">{t.name}</h4>
                      <p className="text-xs text-primary font-semibold uppercase tracking-wider">
                        {t.role}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-primary to-primary-dark text-white relative overflow-hidden">
          {/* Pattern Overlay */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "radial-gradient(#ffffff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
              Siap Meningkatkan Keamanan Anda?
            </h2>
            <p className="text-blue-100 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
              Konsultasikan kebutuhan keamanan Anda dengan tim ahli kami hari
              ini. Gratis survei lokasi dan konsultasi.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                href={WHATSAPP_URL}
                variant="secondary"
                size="lg"
                icon="chat"
                external
              >
                Chat WhatsApp
              </Button>
              <Button
                href="tel:+6285173038819"
                variant="ghost"
                size="lg"
                icon="call"
                external
              >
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
