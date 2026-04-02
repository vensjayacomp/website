'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  const links = [
    { name: 'Statistics', href: '/admin/statistik', icon: 'leaderboard' },
    { name: 'Live Chat', href: '/admin/chat', icon: 'forum' },
    { name: 'Paket CCTV', href: '/admin/paket-cctv', icon: 'videocam' },
    { name: 'Brands', href: '/admin/brands', icon: 'branding_watermark' },
    { name: 'Articles', href: '/admin/artikel', icon: 'auto_awesome' },
    { name: 'Media Library', href: '/admin/media', icon: 'perm_media' },
    { name: 'Invoices', href: '#', icon: 'receipt_long' },
    { name: 'Quotations', href: '#', icon: 'request_quote' },
    { name: 'Letters of Delivery', href: '#', icon: 'local_shipping' },
  ];

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 flex flex-col bg-slate-50 border-r border-slate-200 z-50">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3 cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-soft overflow-hidden p-1.5 border border-slate-100">
            <Image
              src="/logo.png"
              alt="Vens Jaya Logo"
              width={40}
              height={40}
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-indigo-900">Vens Jaya</h1>
            <p className="text-[10px] tracking-widest uppercase text-slate-500 font-bold">Security Solutions</p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-1 mt-4">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 border-r-4 border-indigo-700 font-bold'
                  : 'text-slate-500 hover:text-indigo-600 hover:bg-slate-100 font-medium'
              }`}
            >
              <span className="material-symbols-outlined">{link.icon}</span>
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 mt-auto">
        <button className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:-translate-y-1 transition-transform shadow-soft">
          <span className="material-symbols-outlined text-sm">add_chart</span>
          Generate Report
        </button>
      </div>
      <div className="px-4 py-6 border-t border-slate-200 space-y-1 mt-4">
        <Link href="#" className="flex items-center gap-3 px-4 py-2 text-slate-500 hover:text-indigo-600 transition-colors">
          <span className="material-symbols-outlined text-lg">settings</span>
          <span className="text-sm font-medium">Settings</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 hover:text-error transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">logout</span>
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
