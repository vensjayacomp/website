import Image from "next/image";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Button from "../components/Button";
import FloatingWhatsApp from "../components/FloatingWhatsApp";

const services = [
  {
    title: "Instalasi & Setup Sistem CCTV",
    description: "Kami menyediakan layanan instalasi kamera CCTV profesional untuk berbagai skala properti, dari rumah tinggal hingga area industri luas.",
    benefits: [
      "Penempatan kamera strategis (Blindspot-free)",
      "Pemasangan kabel yang rapi dan aman",
      "Koneksi ke smartphone via aplikasi",
      "Training penggunaan sistem dasar",
    ],
    image: "https://placehold.co/800x600/1c0783/ffffff?text=CCTV+Installation",
    reverse: false,
  },
  {
    title: "Maintenance & Troubleshooting",
    description: "Pastikan sistem keamanan Anda selalu dalam kondisi terbaik. Kami melayani perbaikan unit rusak, pembersihan lensa, dan pengecekan harddisk berkala.",
    benefits: [
      "Pembersihan lensa & unit eksternal",
      "Update firmware terbaru untuk keamanan data",
      "Pengecekan integritas rekaman video",
      "Optimasi sudut pandang kamera",
    ],
    image: "https://placehold.co/800x600/0D9488/ffffff?text=CCTV+Maintenance",
    reverse: true,
  },
  {
    title: "Sistem Keamanan Akses Kontrol",
    description: "Kelola siapa yang dapat masuk ke ruangan Anda dengan sistem sidik jari, kartu, atau face recognition terbaru.",
    benefits: [
      "Integrasi door lock otomatis",
      "Laporan log masuk dan keluar",
      "Manajemen akses per-pengguna",
      "Alarm peringatan akses ilegal",
    ],
    image: "https://placehold.co/800x600/1c0783/ffffff?text=Access+Control",
    reverse: false,
  },
];

const values = [
  {
    icon: "engineering",
    title: "Teknisi Tersertifikasi",
    desc: "Seluruh tim kami memiliki sertifikasi resmi dari brand terkemuka (Hikvision/Dahua).",
  },
  {
    icon: "verified_user",
    title: "Jaminan Garansi",
    desc: "Setiap instalasi mendapatkan garansi purna jual selama 1 tahun penuh.",
  },
  {
    icon: "local_shipping",
    title: "Respon Cepat",
    desc: "Layanan on-site tersedia dalam 24 jam untuk kondisi darurat sistem mati.",
  },
];

export default function LayananPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative py-24 bg-gray-50 flex flex-col items-center text-center overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 -z-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 items-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-soft border border-gray-100">
              <span className="text-xs font-extrabold text-primary uppercase tracking-widest">Layanan Solusi Keamanan</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-[1.1]">
              Layanan Profesional untuk <br />
              <span className="text-primary">Ketenangan Anda</span>
            </h1>
            <p className="text-lg text-gray-500 max-w-2xl">
              Dari instalasi baru hingga pemeliharaan rutin, tim teknis kami siap memberikan solusi keamanan berbasis teknologi terkini.
            </p>
            <div className="flex gap-4">
              <Button href="/kontak" variant="primary" size="lg" icon="calendar_today">Jadwalkan Survei</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Services */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-32">
          {services.map((service, i) => (
            <div key={i} className={`flex flex-col lg:items-center lg:flex-row gap-12 lg:gap-24 ${service.reverse ? 'lg:flex-row-reverse' : ''}`}>
              <div className="flex-1">
                <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white group">
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
              <div className="flex-1 flex flex-col gap-6">
                <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
                  {service.title}
                </h2>
                <p className="text-lg text-gray-600 leading-relaxed">
                  {service.description}
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {service.benefits.map((benefit, j) => (
                    <div key={j} className="flex gap-3 items-center bg-gray-50 p-3 rounded-xl border border-gray-100 shadow-sm">
                      <span className="material-symbols-outlined text-primary text-xl">check_circle</span>
                      <span className="text-sm font-bold text-gray-700">{benefit}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Button variant="outline" icon="chat" href="https://wa.me/6285173038819">Tanya Detail Layanan</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Us Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center max-w-2xl mx-auto flex flex-col gap-4">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">Standar Kerja Tinggi</h2>
            <p className="text-gray-500">Kami tidak hanya memasang kamera, kami memastikan investasi keamanan Anda berfungsi optimal setiap saat.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((v, i) => (
              <div key={i} className="flex flex-col items-center text-center p-10 bg-white rounded-3xl border border-gray-100 shadow-soft hover:shadow-xl transition-all">
                <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6">
                  <span className="material-symbols-outlined text-3xl font-bold">{v.icon}</span>
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-3">{v.title}</h4>
                <p className="text-gray-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto bg-primary rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden text-white shadow-glow">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white opacity-5 rounded-full blur-[120px]" />
          <div className="relative z-10 flex flex-col gap-8 items-center">
            <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">Siap Melindungi Aset Anda?</h2>
            <p className="text-xl text-white/80 max-w-2xl">Mulai konsultasi hari ini dan dapatkan survei lokasi GRATIS dalam wilayah tertentu.</p>
            <Button variant="secondary" size="lg" icon="chat" href="https://wa.me/6285173038819">Hubungi Tim Sekarang</Button>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
