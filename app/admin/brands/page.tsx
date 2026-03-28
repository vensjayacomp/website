'use client';

import { useState } from 'react';
import Image from 'next/image';

interface Brand {
  id: string;
  name: string;
  logo: string;
  addedAt: string;
}

export default function BrandManagerPage() {
  const [brands, setBrands] = useState<Brand[]>([
    { id: '1', name: 'Hikvision', logo: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=100&q=80', addedAt: '24 Oct 2024' },
    { id: '2', name: 'Dahua', logo: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=100&q=80', addedAt: '20 Oct 2024' },
    { id: '3', name: 'Uniview', logo: 'https://images.unsplash.com/photo-1555861496-06666c8981751?w=100&q=80', addedAt: '18 Oct 2024' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandLogo, setNewBrandLogo] = useState('');

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName) return;

    const newBrand: Brand = {
      id: Math.random().toString(36).substr(2, 9),
      name: newBrandName,
      logo: newBrandLogo || 'https://placehold.co/100x100/1c0783/ffffff?text=' + newBrandName.charAt(0),
      addedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };

    setBrands([newBrand, ...brands]);
    setNewBrandName('');
    setNewBrandLogo('');
    setIsModalOpen(false);
  };

  const handleDeleteBrand = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus brand ini?')) {
      setBrands(brands.filter(b => b.id !== id));
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <p className="text-[12px] tracking-widest uppercase font-bold text-primary mb-1">
            Brand Assets
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-indigo-950">Brand Manager</h2>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-glow flex items-center gap-2 hover:-translate-y-1 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined">add</span>
          Add New Brand
        </button>
      </div>

      {/* Brand List Table */}
      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-lg font-bold text-indigo-950">Available Brands</h3>
          <div className="relative w-full max-w-xs">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
            <input 
              type="text" 
              placeholder="Search brands..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Brand Logo</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Brand Name</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Date Added</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {brands.map((brand) => (
                <tr key={brand.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 p-2 shadow-sm overflow-hidden relative">
                      <Image 
                        src={brand.logo} 
                        alt={brand.name} 
                        fill 
                        className="object-contain"
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-indigo-950">{brand.name}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-xs font-medium text-slate-500">{brand.addedAt}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-slate-400 hover:text-primary cursor-pointer transition-colors">
                        <span className="material-symbols-outlined text-sm">edit</span>
                      </button>
                      <button 
                        onClick={() => handleDeleteBrand(brand.id)}
                        className="p-2 text-slate-400 hover:text-error cursor-pointer transition-colors"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {brands.length === 0 && (
          <div className="p-20 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-slate-300 text-4xl">branding_watermark</span>
            </div>
            <p className="text-slate-400 font-medium">No brands found. Add your first brand to get started!</p>
          </div>
        )}

        <div className="p-6 bg-slate-50/50 border-t border-slate-100 text-[10px] items-center flex justify-between">
          <p className="font-bold text-slate-400 uppercase tracking-widest">Total Brands: {brands.length}</p>
        </div>
      </div>

      {/* Add Brand Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-indigo-950/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative z-10 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-indigo-950 text-xl">Register New Brand</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAddBrand} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Brand Name</label>
                <input 
                  type="text" 
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  placeholder="Enter brand name..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium transition-all"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Logo Asset</label>
                  <div 
                    className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center text-center hover:border-primary/50 hover:bg-slate-50 transition-all cursor-pointer group bg-slate-50/50 h-[100px]"
                    onClick={() => alert('Mock: Opening system file picker...')}
                  >
                    <span className="material-symbols-outlined text-slate-300 text-xl mb-1 group-hover:text-primary transition-colors">upload_file</span>
                    <p className="font-bold text-slate-700 text-[10px]">Upload Logo</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Preview</label>
                  <div className="h-[100px] bg-white rounded-xl shadow-inner border border-slate-100 p-3 relative overflow-hidden flex items-center justify-center">
                      {newBrandLogo ? (
                        <Image src={newBrandLogo} alt="Preview" fill className="object-contain p-2" />
                      ) : (
                        <span className="material-symbols-outlined text-slate-100 text-4xl">branding_watermark</span>
                      )}
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-3.5 bg-primary text-white rounded-xl font-bold shadow-glow hover:-translate-y-1 transition-all active:translate-y-0 cursor-pointer mt-2"
              >
                Create Brand Asset
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
