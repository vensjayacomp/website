"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Button from "./Button";

const WHATSAPP_URL =
  "https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20ingin%20info%20paket%20CCTV";

const navLinks = [
  { label: "Beranda", href: "/" },
  // { label: "Produk & Portofolio", href: "/produk" },
  { label: "Paket CCTV", href: "/paket" },
  { label: "Layanan", href: "/layanan" },
  { label: "Tentang Kami", href: "/tentang" },
  { label: "Berita", href: "/news" },
  { label: "Kontak", href: "/kontak" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-soft border-b border-gray-100"
          : "bg-white/95 backdrop-blur-md border-b border-gray-100"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-glow overflow-hidden transition-transform group-hover:scale-105">
              <Image
                src="/logo.png"
                alt="Vens Jaya Computindo"
                width={28}
                height={28}
                className="object-contain"
                unoptimized
              />
            </div>
            <div className="flex flex-col">
              <h1 className="text-primary font-bold text-lg leading-tight tracking-tight">
                Vens Jaya
              </h1>
              <span className="text-xs font-medium text-gray-500 uppercase tracking-widest">
                Computindo
              </span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-semibold transition-all relative py-2 ${
                    isActive
                      ? "text-primary"
                      : "text-gray-600 hover:text-primary"
                  }`}
                >
                  {link.label}
                  <div
                    className={`absolute bottom-0 left-0 h-0.5 bg-primary transition-all duration-300 ${
                      isActive ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                  {/* Hover effect for non-active links */}
                  {!isActive && (
                    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <button className="hidden sm:flex text-xs font-bold text-gray-500 hover:text-primary border border-gray-200 rounded px-2 py-1 transition-colors cursor-pointer">
              ID | EN
            </button>

            <div className="hidden sm:block">
              <Button
                href={WHATSAPP_URL}
                variant="primary"
                size="sm"
                icon="arrow_forward"
                external
              >
                Dapatkan Penawaran
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 text-gray-600 hover:text-primary transition-colors cursor-pointer"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <span className="material-symbols-outlined text-2xl">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 pb-6 pt-2 bg-white border-t border-gray-100 space-y-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`block px-4 py-3 text-sm font-semibold rounded-lg transition-colors ${
                  isActive
                    ? "text-primary bg-primary/5"
                    : "text-gray-600 hover:text-primary hover:bg-primary/5"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-4 px-4">
            <Button
              href={WHATSAPP_URL}
              variant="primary"
              size="md"
              icon="chat"
              fullWidth
              external
            >
              Dapatkan Penawaran
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
