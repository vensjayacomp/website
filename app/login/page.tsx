import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Admin Login - Vens Jaya Computindo',
  description: 'Login ke Admin Panel Vens Jaya Computindo',
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-surface-container flex flex-col md:flex-row">
      {/* Left Column - Image & Branding */}
      <div className="hidden md:flex md:w-1/2 bg-primary relative overflow-hidden flex-col justify-between p-12 lg:p-20">
        {/* Background Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1558002038-1055907df827?w=1600&q=80"
            alt="CCTV Security Infrastructure"
            fill
            className="object-cover opacity-20 mix-blend-overlay"
            priority
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/80 to-primary/40" />
        </div>

        {/* Brand Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg overflow-hidden p-2">
            <Image
              src="/logo.png"
              alt="Vens Jaya Logo"
              width={48}
              height={48}
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">Vens Jaya</h1>
            <p className="text-[10px] tracking-widest uppercase text-white/70 font-bold mt-0.5">Computindo</p>
          </div>
        </div>

        {/* Tagline */}
        <div className="relative z-10 max-w-md mt-20">
          <h2 className="text-4xl font-black text-white leading-tight mb-6">
            Pusat Kendali.<br />
            <span className="text-secondary">Aman &amp; Terintegrasi.</span>
          </h2>
          <p className="text-white/80 text-lg leading-relaxed">
            Akses dashboard admin untuk mengelola metrik, paket, dan konten dengan mudah dan efisien.
          </p>
        </div>
      </div>

      {/* Right Column - Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-white relative">
        {/* Mobile Header (Only visible on small screens) */}
        <div className="absolute top-8 left-8 flex md:hidden items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-md overflow-hidden p-1.5">
            <Image
              src="/logo.png"
              alt="Vens Jaya Logo"
              width={40}
              height={40}
              className="object-contain"
            />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-indigo-900">Vens Jaya</span>
        </div>

        <div className="w-full max-w-md mt-12 md:mt-0">
          <div className="mb-10 text-center md:text-left">
            <h2 className="text-3xl font-black text-indigo-900 mb-3 tracking-tight">Selamat Datang</h2>
            <p className="text-slate-500 font-medium">Silakan masukkan kredensial Anda untuk masuk ke panel admin.</p>
          </div>

          <form className="space-y-6" action="/admin/statistik">
            {/* Email Field */}
            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
                Alamat Email
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  mail
                </span>
                <input
                  id="email"
                  type="email"
                  placeholder="admin@vensjaya.com"
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium text-slate-700 outline-none"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center pl-1 pr-1">
                <label htmlFor="password" className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Kata Sandi
                </label>
                <a href="#" className="text-xs font-bold text-primary hover:text-indigo-900 transition-colors">
                  Lupa Sandi?
                </a>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  lock
                </span>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium text-slate-700 outline-none"
                />
                <button 
                  type="button" 
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors cursor-pointer"
                  title="Toggle password visibility"
                >
                  <span className="material-symbols-outlined text-sm">visibility_off</span>
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-3 py-1">
              <input 
                id="remember" 
                type="checkbox" 
                className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/50 cursor-pointer"
              />
              <label htmlFor="remember" className="text-sm font-medium text-slate-600 cursor-pointer select-none">
                Ingat perangkat ini
              </label>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              className="w-full py-4 px-6 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-3 hover:-translate-y-1 hover:shadow-glow transition-all active:translate-y-0 cursor-pointer group mt-4"
            >
              <span>Masuk ke Dashboard</span>
              <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
          </form>

          {/* Footer inside form area */}
          <div className="mt-12 text-center flex flex-col items-center">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary transition-colors mb-6 cursor-pointer">
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Kembali ke Beranda
            </Link>
            <p className="text-xs font-medium text-slate-400">
              &copy; {new Date().getFullYear()} Vens Jaya Computindo. <br className="hidden max-sm:block" /> All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
