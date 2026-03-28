import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Statistik - Admin Dashboard',
};

export default function AdminStatistikPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="flex justify-between items-end">
        <div>
          <span className="text-[12px] tracking-[0.2em] uppercase font-bold text-primary opacity-70">
            Ringkasan Performa
          </span>
          <h3 className="text-3xl font-extrabold text-indigo-900 tracking-tight mt-1">
            Statistik Kunjungan
          </h3>
        </div>
        <div className="flex gap-2">
          <button className="cursor-pointer px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-slate-50 transition-colors shadow-soft">
            <span className="material-symbols-outlined text-lg">calendar_today</span>
            7 Hari Terakhir
          </button>
          <button className="cursor-pointer px-4 py-2 bg-primary text-on-primary rounded-xl text-sm font-semibold shadow-glow hover:-translate-y-0.5 transition-transform">
            Ekspor PDF
          </button>
        </div>
      </div>

      {/* Metric Cards Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Visitors */}
        <div className="col-span-1 md:col-span-2 bg-white p-6 rounded-2xl shadow-soft border border-slate-50 group hover:shadow-xl transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-bold text-slate-500 mb-1">Total Pengunjung</p>
              <h4 className="text-4xl font-black text-indigo-950">24,592</h4>
            </div>
            <div className="px-2 py-1 bg-secondary-container text-on-secondary-container rounded-lg text-xs font-bold flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">trending_up</span>
              +12.5%
            </div>
          </div>
          <div className="h-24 flex items-end gap-1.5 w-full">
            <div className="w-full bg-indigo-50 h-[30%] rounded-t-sm group-hover:bg-indigo-100 transition-colors"></div>
            <div className="w-full bg-indigo-50 h-[45%] rounded-t-sm group-hover:bg-indigo-100 transition-colors"></div>
            <div className="w-full bg-indigo-50 h-[35%] rounded-t-sm group-hover:bg-indigo-100 transition-colors"></div>
            <div className="w-full bg-indigo-50 h-[60%] rounded-t-sm group-hover:bg-indigo-100 transition-colors"></div>
            <div className="w-full bg-indigo-50 h-[55%] rounded-t-sm group-hover:bg-indigo-100 transition-colors"></div>
            <div className="w-full bg-indigo-50 h-[80%] rounded-t-sm group-hover:bg-indigo-100 transition-colors"></div>
            <div className="w-full bg-primary h-[95%] rounded-t-sm shadow-glow"></div>
          </div>
          <p className="text-[10px] text-slate-400 mt-4 uppercase font-bold tracking-widest text-center">
            Tren Kunjungan Mingguan
          </p>
        </div>
        
        {/* Unique Visitors */}
        <div className="col-span-1 md:col-span-2 bg-white p-6 rounded-2xl shadow-soft border border-slate-50 group hover:shadow-xl transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-bold text-slate-500 mb-1">Pengunjung Unik</p>
              <h4 className="text-4xl font-black text-indigo-950">18,204</h4>
            </div>
            <div className="px-2 py-1 bg-secondary-container text-on-secondary-container rounded-lg text-xs font-bold flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">trending_up</span>
              +8.2%
            </div>
          </div>
          <div className="h-24 flex items-end gap-1.5 w-full">
            <div className="w-full bg-teal-50 h-[40%] rounded-t-sm group-hover:bg-teal-100 transition-colors"></div>
            <div className="w-full bg-teal-50 h-[35%] rounded-t-sm group-hover:bg-teal-100 transition-colors"></div>
            <div className="w-full bg-teal-50 h-[65%] rounded-t-sm group-hover:bg-teal-100 transition-colors"></div>
            <div className="w-full bg-teal-50 h-[50%] rounded-t-sm group-hover:bg-teal-100 transition-colors"></div>
            <div className="w-full bg-teal-50 h-[70%] rounded-t-sm group-hover:bg-teal-100 transition-colors"></div>
            <div className="w-full bg-secondary h-[85%] rounded-t-sm"></div>
            <div className="w-full bg-teal-50 h-[60%] rounded-t-sm group-hover:bg-teal-100 transition-colors"></div>
          </div>
          <p className="text-[10px] text-slate-400 mt-4 uppercase font-bold tracking-widest text-center">
            Data Pengguna Baru
          </p>
        </div>
      </div>

      {/* Secondary Row: Traffic Sources and Articles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Traffic Sources */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-soft border border-slate-50 flex flex-col">
          <h5 className="text-lg font-bold text-indigo-950 mb-6">Sumber Trafik</h5>
          <div className="space-y-6 flex-1">
            <div>
              <div className="flex justify-between text-sm font-bold mb-2">
                <span className="text-slate-600">Pencarian Organik (Google)</span>
                <span className="text-indigo-900">45%</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-primary h-full w-[45%] rounded-full shadow-glow"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm font-bold mb-2">
                <span className="text-slate-600">Langsung (Direct)</span>
                <span className="text-indigo-900">30%</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-secondary h-full w-[30%] rounded-full"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm font-bold mb-2">
                <span className="text-slate-600">Media Sosial</span>
                <span className="text-indigo-900">18%</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-tertiary h-full w-[18%] rounded-full"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm font-bold mb-2">
                <span className="text-slate-600">Lainnya</span>
                <span className="text-indigo-900">7%</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-slate-300 h-full w-[7%] rounded-full"></div>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <a className="text-primary text-sm font-bold hover:underline cursor-pointer">
              Lihat Detail Sumber →
            </a>
          </div>
        </div>

        {/* Top Articles */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-soft border border-slate-50 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-50">
            <h5 className="text-lg font-bold text-indigo-950">Artikel Terpopuler</h5>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left bg-white">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold tracking-widest text-slate-500">
                <tr>
                  <th className="px-6 py-4">Judul Artikel</th>
                  <th className="px-6 py-4 text-center">Tayangan</th>
                  <th className="px-6 py-4 text-center">Durasi Rata-rata</th>
                  <th className="px-6 py-4 text-right">Trend</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-50">
                <tr className="hover:bg-indigo-50/30 transition-colors cursor-pointer group">
                  <td className="px-6 py-4 font-bold text-indigo-900">
                    Tips Memilih Kamera CCTV Terbaik 2024
                  </td>
                  <td className="px-6 py-4 text-center">4,203</td>
                  <td className="px-6 py-4 text-center">03:24</td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-secondary material-symbols-outlined text-lg">
                      trending_up
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-indigo-50/30 transition-colors cursor-pointer group">
                  <td className="px-6 py-4 font-bold text-indigo-900">
                    Panduan Instalasi Smart Home Security
                  </td>
                  <td className="px-6 py-4 text-center">3,891</td>
                  <td className="px-6 py-4 text-center">05:12</td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-secondary material-symbols-outlined text-lg">
                      trending_up
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-indigo-50/30 transition-colors cursor-pointer group">
                  <td className="px-6 py-4 font-bold text-indigo-900">
                    Perbedaan Analog vs IP Camera
                  </td>
                  <td className="px-6 py-4 text-center">2,445</td>
                  <td className="px-6 py-4 text-center">02:45</td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-amber-500 material-symbols-outlined text-lg">
                      trending_flat
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-indigo-50/30 transition-colors cursor-pointer group">
                  <td className="px-6 py-4 font-bold text-indigo-900">
                    Layanan Maintenance Vens Jaya
                  </td>
                  <td className="px-6 py-4 text-center">1,902</td>
                  <td className="px-6 py-4 text-center">01:58</td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-secondary material-symbols-outlined text-lg">
                      trending_up
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
