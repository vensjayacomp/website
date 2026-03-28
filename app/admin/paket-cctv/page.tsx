import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Manajemen Paket CCTV - Admin Dashboard',
};

export default function AdminPaketCCTVPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <p className="text-[12px] tracking-widest uppercase font-bold text-indigo-600 mb-1">
            Management Portal
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-indigo-950">Paket CCTV</h2>
        </div>
        <Link 
          href="/admin/paket-cctv/tambah"
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-glow flex items-center gap-2 hover:-translate-y-1 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined">add</span>
          Add New Package
        </Link>
      </div>

      {/* Bento Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 flex items-center gap-5 translate-y-0 hover:-translate-y-1 transition-transform cursor-pointer group">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
            <span className="material-symbols-outlined">inventory_2</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Total SKU</p>
            <p className="text-2xl font-bold text-indigo-950">25 Packages</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 flex items-center gap-5 translate-y-0 hover:-translate-y-1 transition-transform cursor-pointer group">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-secondary group-hover:text-white transition-colors">
            <span className="material-symbols-outlined">verified</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Top Brand</p>
            <p className="text-2xl font-bold text-indigo-950">Hikvision</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 flex items-center gap-5 translate-y-0 hover:-translate-y-1 transition-transform cursor-pointer group">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-colors">
            <span className="material-symbols-outlined">error</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Low Stock</p>
            <p className="text-2xl font-bold text-indigo-950">2 Items</p>
          </div>
        </div>
      </div>

      {/* Management Table Section */}
      <div className="bg-white rounded-2xl shadow-soft overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-indigo-950">Active Inventory</h3>
          <div className="flex gap-2">
            <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer">
              <span className="material-symbols-outlined">filter_list</span>
            </button>
            <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer">
              <span className="material-symbols-outlined">sort</span>
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500">Brand & Package Name</th>
                <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500">Price (IDR)</th>
                <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500">Features</th>
                <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500 text-center">Status</th>
                <th className="px-6 py-4 text-[12px] font-bold uppercase tracking-widest text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Row 1 */}
              <tr className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-black text-xs">HK</div>
                    <div>
                      <p className="font-bold text-indigo-950">Hikvision Smart Home</p>
                      <p className="text-xs text-slate-400">ID: PKG-001-HK</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 font-bold text-indigo-950">2.450.000</td>
                <td className="px-6 py-5">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-secondary" title="4 Channels"></span>
                    <span className="w-2 h-2 rounded-full bg-secondary" title="1080p"></span>
                    <span className="w-2 h-2 rounded-full bg-secondary" title="App Link"></span>
                    <span className="w-2 h-2 rounded-full bg-slate-200" title="Night Vision"></span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex justify-center">
                    <div className="relative inline-flex items-center cursor-pointer">
                      <input className="sr-only peer" type="checkbox" defaultChecked />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 cursor-pointer"><span className="material-symbols-outlined text-xl">edit</span></button>
                    <button className="p-2 text-slate-400 hover:text-error cursor-pointer"><span className="material-symbols-outlined text-xl">delete</span></button>
                  </div>
                </td>
              </tr>
              {/* Row 2 */}
              <tr className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center text-teal-700 font-black text-xs">DH</div>
                    <div>
                      <p className="font-bold text-indigo-950">Dahua Biz-Pro</p>
                      <p className="text-xs text-slate-400">ID: PKG-002-DH</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 font-bold text-indigo-950">8.900.000</td>
                <td className="px-6 py-5">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-secondary"></span>
                    <span className="w-2 h-2 rounded-full bg-secondary"></span>
                    <span className="w-2 h-2 rounded-full bg-secondary"></span>
                    <span className="w-2 h-2 rounded-full bg-secondary"></span>
                    <span className="w-2 h-2 rounded-full bg-secondary"></span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex justify-center">
                    <div className="relative inline-flex items-center cursor-pointer">
                      <input className="sr-only peer" type="checkbox" defaultChecked />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 cursor-pointer"><span className="material-symbols-outlined text-xl">edit</span></button>
                    <button className="p-2 text-slate-400 hover:text-error cursor-pointer"><span className="material-symbols-outlined text-xl">delete</span></button>
                  </div>
                </td>
              </tr>
              {/* Row 3 */}
              <tr className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 font-black text-xs">UN</div>
                    <div>
                      <p className="font-bold text-indigo-950">Uniview Factory Elite</p>
                      <p className="text-xs text-slate-400">ID: PKG-003-UN</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 font-bold text-indigo-950">24.500.000</td>
                <td className="px-6 py-5">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-secondary"></span>
                    <span className="w-2 h-2 rounded-full bg-secondary"></span>
                    <span className="w-2 h-2 rounded-full bg-secondary"></span>
                    <span className="w-2 h-2 rounded-full bg-secondary"></span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex justify-center">
                    <div className="relative inline-flex items-center cursor-pointer">
                      <input className="sr-only peer" type="checkbox" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 cursor-pointer"><span className="material-symbols-outlined text-xl">edit</span></button>
                    <button className="p-2 text-slate-400 hover:text-error cursor-pointer"><span className="material-symbols-outlined text-xl">delete</span></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="p-6 bg-slate-50 flex justify-between items-center text-sm text-slate-500 font-medium">
          <p>Showing 3 of 25 packages</p>
          <div className="flex gap-2">
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 transition-colors cursor-pointer">1</button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 transition-colors cursor-pointer">2</button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 transition-colors cursor-pointer">3</button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-sm">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
