import Image from 'next/image';
import type { Database } from '@/lib/database.types';

type AdminProfile = Database['public']['Tables']['admin_profiles']['Row'];

interface AdminTopNavProps {
  profile?: AdminProfile | null;
}

export default function AdminTopNav({ profile }: AdminTopNavProps) {
  return (
    <header className="sticky top-0 w-full z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm flex justify-between items-center h-16 px-8">
      <div className="flex items-center flex-1 max-w-xl">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -tracking-y-1/2 -translate-y-1/2 text-slate-400 text-xl">
            search
          </span>
          <input
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20"
            placeholder="Search files, packages, or data..."
            type="text"
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="w-10 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-50 rounded-full transition-colors relative cursor-pointer">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-white"></span>
        </button>
        <button className="w-10 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-50 rounded-full transition-colors cursor-pointer">
          <span className="material-symbols-outlined">help_outline</span>
        </button>
        <div className="h-8 w-px bg-slate-200 mx-2"></div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-indigo-900">
              {profile?.full_name ?? 'Admin'}
            </p>
            <p className="text-[10px] text-slate-500 capitalize">
              {profile?.role ?? 'admin'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full border-2 border-white shadow-sm bg-primary flex items-center justify-center text-white font-bold text-sm">
            {(profile?.full_name ?? 'A').charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
