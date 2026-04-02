import Image from "next/image";
import Link from "next/link";

const companyLinks = [
  { label: "Tentang Kami", href: "/tentang" },
  { label: "Hubungi Kami", href: "/kontak" },
  { label: "Produk & Portofolio", href: "/produk" },
  { label: "Berita", href: "/news" },
  { label: "Kebijakan Privasi", href: "#" },
];

const serviceLinks = [
  { label: "Paket CCTV Hemat", href: "/paket" },
  { label: "Sistem Keamanan Kantor", href: "/layanan" },
  { label: "Maintenance & Perbaikan", href: "/layanan" },
  { label: "Akses Kontrol", href: "/layanan" },
];

const contactInfo = [
  {
    icon: "location_on",
    text: "Jl. Teknologi No. 88, Jakarta Selatan, Indonesia 12345",
    href: null,
  },
  {
    icon: "mail",
    text: "info@vensjaya.com",
    href: "mailto:info@vensjaya.com",
  },
  {
    icon: "phone_iphone",
    text: "+62 851 7303 8819",
    href: "tel:+6285173038819",
  },
];

const socialLinks = [
  { icon: "social_leaderboard", href: "#", label: "Facebook" },
  { icon: "photo_camera", href: "#", label: "Instagram" },
  { icon: "play_circle", href: "#", label: "YouTube" },
];

export default function Footer() {
  return (
    <footer className="bg-background-dark text-white pt-16 pb-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-white rounded flex items-center justify-center overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="Vens Jaya Computindo"
                  width={20}
                  height={20}
                  className="object-contain invert"
                />
              </div>
              <span className="font-bold text-lg">Vens Jaya</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Penyedia solusi keamanan terdepan di Indonesia. Melindungi apa yang
              paling berharga bagi Anda dengan teknologi dan integritas.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label={social.label}
                >
                  <span className="material-symbols-outlined">
                    {social.icon}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-bold text-white mb-6">Perusahaan</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="hover:text-secondary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service Links */}
          <div>
            <h4 className="font-bold text-white mb-6">Layanan</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="hover:text-secondary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-bold text-white mb-6">Kontak</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              {contactInfo.map((item) => (
                <li key={item.icon} className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-secondary shrink-0">
                    {item.icon}
                  </span>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="hover:text-white transition-colors"
                    >
                      {item.text}
                    </a>
                  ) : (
                    <span>{item.text}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-500 text-center md:text-left">
            © {new Date().getFullYear()} Vens Jaya Computindo. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
