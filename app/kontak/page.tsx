'use client';

import { useState } from 'react';
import Image from 'next/image';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import FloatingWhatsApp from '../components/FloatingWhatsApp';
import { supabase } from '@/lib/supabase';
import type { Database, Enums } from '@/lib/database.types';

type PropertyType = Enums<'contact_property_type'>;

const PROPERTY_TYPES: PropertyType[] = [
  'Rumah Tinggal',
  'Kantor / Bisnis',
  'Area Industri / Gudang',
  'Fasilitas Umum',
];

export default function KontakPage() {
  const [fullName, setFullName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('Rumah Tinggal');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !message.trim()) {
      setError('Nama lengkap dan pesan wajib diisi.');
      return;
    }
    setSubmitting(true);
    setError(null);

    const { error: insertError } = await supabase.from('contact_inquiries').insert({
      full_name: fullName.trim(),
      whatsapp_number: whatsappNumber.trim() || null,
      property_type: propertyType,
      message: message.trim(),
    });

    if (insertError) {
      setError('Gagal mengirim pesan. Silakan coba lagi atau hubungi kami via WhatsApp.');
    } else {
      setSubmitted(true);
      setFullName('');
      setWhatsappNumber('');
      setMessage('');
    }
    setSubmitting(false);
  };

  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Header */}
      <section className="bg-primary pt-24 pb-48 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-white rotate-12 translate-x-1/2" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6">Hubungi Tim Ahli Kami</h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Kami siap melayani konsultasi, instalasi, dan perawatan sistem keamanan Anda. Hubungi kami kapan saja melalui saluran di bawah ini.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="relative z-20 -mt-24 pb-24 px-4">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12">
          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-gray-100">
            <h2 className="text-2xl font-extrabold text-gray-900 mb-8">Kirim Pesan Langsung</h2>

            {submitted ? (
              <div className="flex flex-col items-center justify-center py-16 gap-6 text-center">
                <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-secondary text-4xl">check_circle</span>
                </div>
                <h3 className="text-2xl font-extrabold text-gray-900">Pesan Terkirim!</h3>
                <p className="text-gray-500 max-w-sm">
                  Terima kasih, <strong>{fullName || 'Anda'}</strong>! Tim kami akan segera menghubungi Anda melalui WhatsApp yang diberikan.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 text-sm font-bold text-primary hover:underline cursor-pointer"
                >
                  Kirim pesan lagi
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-2xl text-sm font-medium text-red-600">
                    {error}
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Nama Lengkap *</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Masukkan nama Anda"
                      required
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Nomor WhatsApp</label>
                    <input
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="Contoh: 081234..."
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Tipe Properti</label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm appearance-none"
                  >
                    {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Pesan / Kebutuhan *</label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Jelaskan kebutuhan sistem keamanan Anda..."
                    required
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm resize-none"
                  />
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  icon={submitting ? undefined : 'send'}
                  fullWidth
                  className="py-5"
                  disabled={submitting}
                >
                  {submitting ? 'Mengirim…' : 'Kirim Penawaran Sekarang'}
                </Button>
              </form>
            )}
          </div>

          {/* Contact Info Cards */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-gray-100 flex flex-col gap-8">
              <h3 className="text-xl font-extrabold text-gray-900">Informasi Kantor</h3>

              <div className="flex gap-5">
                <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary text-2xl">location_on</span>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-bold text-gray-900">Head Office</p>
                  <p className="text-sm text-gray-500 leading-relaxed italic">Jl. Teknologi No. 88, Jakarta Selatan, Indonesia 12345</p>
                </div>
              </div>

              <div className="flex gap-5">
                <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary text-2xl">mail</span>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-bold text-gray-900">Email Support</p>
                  <p className="text-sm text-gray-500 leading-relaxed italic">info@vensjaya.com</p>
                </div>
              </div>

              <div className="flex gap-5">
                <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary text-2xl">call</span>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-bold text-gray-900">Phone / WhatsApp</p>
                  <p className="text-sm text-gray-500 leading-relaxed italic">+62 851 7303 8819</p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50 flex gap-4">
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-primary/5 hover:text-primary transition-all cursor-pointer">
                  <span className="material-symbols-outlined text-xl">share</span>
                </div>
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-primary/5 hover:text-primary transition-all cursor-pointer">
                  <span className="material-symbols-outlined text-xl">public</span>
                </div>
              </div>
            </div>

            <div className="bg-secondary rounded-[2.5rem] p-8 shadow-xl text-white flex flex-col gap-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 scale-150 transform transition-transform group-hover:scale-[2] duration-700">
                <span className="material-symbols-outlined text-6xl">chat</span>
              </div>
              <h3 className="text-xl font-extrabold relative z-10">Respon Tercepat</h3>
              <p className="text-white/80 relative z-10 text-sm italic">Dapatkan jawaban instan melalui chat WhatsApp kami untuk konsultasi teknis &amp; ketersediaan stok.</p>
              <Button
                href="https://wa.me/6285173038819"
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white hover:text-secondary group"
                icon="chat"
                external
              >
                Chat via WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-24 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="relative aspect-video md:aspect-3/1 rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white">
            <Image
              src="https://placehold.co/1200x400/1c0783/ffffff?text=Google+Maps+Placeholder"
              alt="Office Location Map"
              fill
              className="object-cover"
              unoptimized
            />
            <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
              <Button href="https://maps.google.com" variant="primary" icon="map" size="lg" external>
                Buka di Google Maps
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </main>
  );
}
