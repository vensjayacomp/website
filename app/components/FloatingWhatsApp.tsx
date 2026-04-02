"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

const WHATSAPP_URL =
  "https://wa.me/6285173038819?text=Halo%20Vens%20Jaya,%20saya%20ingin%20info%20paket%20CCTV";

export default function FloatingWhatsApp() {
  const [visible, setVisible] = useState(false);
  const [pulsing, setPulsing] = useState(true);

  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), 1000);
    const pulseTimer = setTimeout(() => setPulsing(false), 10000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(pulseTimer);
    };
  }, []);

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat via WhatsApp"
      // Positioned higher (bottom-24) so the live chat widget sits below at bottom-6
      className={`fixed bottom-24 right-6 z-50 bg-[#25D366] hover:bg-[#20bd5a] p-3.5 rounded-full shadow-2xl hover:shadow-green-500/40 transition-all duration-300 transform hover:scale-110 flex items-center justify-center group ${
        visible ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0"
      }`}
    >
      {/* Pulse ring */}
      {pulsing && (
        <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-40" />
      )}

      {/* WhatsApp SVG logo */}
      <Image
        src="/WhatsApp.svg"
        alt="WhatsApp"
        width={30}
        height={30}
        className="relative z-10"
        priority
      />

      {/* Tooltip */}
      <span className="absolute right-full mr-3 bg-white text-gray-800 px-3 py-2 rounded-lg text-xs font-bold shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
        Chat WhatsApp
        <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-white rotate-45" />
      </span>
    </a>
  );
}
