import { Metadata } from 'next';
import { Suspense } from 'react';
import {
  fetchVisitorStats,
  fetchTrafficSources,
  fetchTopArticles,
  formatDuration,
  formatCount,
} from '@/lib/statistik';
import ExportButton from './ExportButton';
import PeriodFilter from './PeriodFilter';

export const metadata: Metadata = {
  title: 'Statistik - Admin Dashboard',
};

// Revalidate every 5 minutes so numbers stay fresh without a full rebuild.
export const revalidate = 300;

interface PageProps {
  searchParams: Promise<{ days?: string }>;
}

// ---------------------------------------------------------------------------
// Trend icon helper
// ---------------------------------------------------------------------------
function TrendIcon({ status }: { status: 'up' | 'flat' | 'down' }) {
  if (status === 'up') {
    return (
      <span className="text-secondary material-symbols-outlined text-lg">
        trending_up
      </span>
    );
  }
  if (status === 'down') {
    return (
      <span className="text-red-400 material-symbols-outlined text-lg">
        trending_down
      </span>
    );
  }
  return (
    <span className="text-amber-500 material-symbols-outlined text-lg">
      trending_flat
    </span>
  );
}

// ---------------------------------------------------------------------------
// Growth badge
// ---------------------------------------------------------------------------
function GrowthBadge({ percent }: { percent: number }) {
  const isPositive = percent >= 0;
  return (
    <div
      className={`px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
        isPositive
          ? 'bg-secondary-container text-on-secondary-container'
          : 'bg-red-50 text-red-600'
      }`}
    >
      <span className="material-symbols-outlined text-xs">
        {isPositive ? 'trending_up' : 'trending_down'}
      </span>
      {isPositive ? '+' : ''}{percent}%
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sparkline bar chart
// ---------------------------------------------------------------------------
function Sparkline({ counts, colorClass }: { counts: number[]; colorClass: string }) {
  const max = Math.max(...counts, 1);
  const lastIdx = counts.length - 1;
  return (
    <div className="h-24 flex items-end gap-1.5 w-full" aria-hidden="true">
      {counts.map((c, i) => {
        const pct = Math.max(Math.round((c / max) * 95), 5);
        const isLast = i === lastIdx;
        return (
          <div
            key={i}
            style={{ height: `${pct}%` }}
            className={`w-full rounded-t-sm ${
              isLast ? `${colorClass} shadow-glow` : `${colorClass} opacity-30 group-hover:opacity-50 transition-opacity`
            }`}
          />
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default async function AdminStatistikPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const days = Math.max(1, parseInt(resolvedParams.days ?? '7', 10) || 7);

  // Parallel fetch — all three queries run simultaneously
  const [stats, sources, topArticles] = await Promise.all([
    fetchVisitorStats(days),
    fetchTrafficSources(days),
    fetchTopArticles(3),
  ]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* ── Header ── */}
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
          <Suspense
            fallback={
              <button className="cursor-pointer px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-soft opacity-50">
                <span className="material-symbols-outlined text-lg">calendar_today</span>
                {days} Hari Terakhir
              </button>
            }
          >
            <PeriodFilter currentDays={days} />
          </Suspense>
          <ExportButton />
        </div>
      </div>

      {/* ── Metric Cards Bento Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Visitors */}
        <div className="col-span-1 md:col-span-2 bg-white p-6 rounded-2xl shadow-soft border border-slate-50 group hover:shadow-xl transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-bold text-slate-500 mb-1">Total Pengunjung</p>
              <h4 className="text-4xl font-black text-indigo-950" aria-label={`${stats.totalViews} total pengunjung`}>
                {formatCount(stats.totalViews)}
              </h4>
            </div>
            <GrowthBadge percent={stats.growthPercent} />
          </div>
          <Sparkline counts={stats.dailyCounts} colorClass="bg-primary" />
          <p className="text-[10px] text-slate-400 mt-4 uppercase font-bold tracking-widest text-center">
            Tren Kunjungan {days} Hari Terakhir
          </p>
        </div>

        {/* Unique Visitors */}
        <div className="col-span-1 md:col-span-2 bg-white p-6 rounded-2xl shadow-soft border border-slate-50 group hover:shadow-xl transition-all duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-bold text-slate-500 mb-1">Pengunjung Unik</p>
              <h4 className="text-4xl font-black text-indigo-950" aria-label={`${stats.uniqueViews} pengunjung unik`}>
                {formatCount(stats.uniqueViews)}
              </h4>
            </div>
            <GrowthBadge percent={stats.uniqueGrowthPercent} />
          </div>
          <Sparkline
            counts={stats.dailyCounts.map(c => Math.round(c * 0.72))}
            colorClass="bg-secondary"
          />
          <p className="text-[10px] text-slate-400 mt-4 uppercase font-bold tracking-widest text-center">
            Data Pengguna Baru {days} Hari Terakhir
          </p>
        </div>
      </div>

      {/* ── Secondary Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Traffic Sources */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-soft border border-slate-50 flex flex-col">
          <h5 className="text-lg font-bold text-indigo-950 mb-6">Sumber Trafik</h5>
          <div className="space-y-6 flex-1">
            {sources.length === 0 ? (
              <p className="text-sm text-slate-400">Belum ada data trafik.</p>
            ) : (
              sources.map(source => (
                <div key={source.label}>
                  <div className="flex justify-between text-sm font-bold mb-2">
                    <span className="text-slate-600">{source.label}</span>
                    <span className="text-indigo-900">{source.percent}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`${source.colorClass} h-full rounded-full shadow-glow`}
                      style={{ width: `${source.percent}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <span className="text-primary text-sm font-bold">
              {sources.length > 0
                ? `Total ${formatCount(stats.totalViews)} kunjungan`
                : 'Tidak ada data'}
            </span>
          </div>
        </div>

        {/* Top Articles */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-soft border border-slate-50 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-50">
            <h5 className="text-lg font-bold text-indigo-950">Artikel Terpopuler</h5>
          </div>
          <div className="flex-1 overflow-x-auto">
            {topArticles.length === 0 ? (
              <p className="p-6 text-sm text-slate-400">Belum ada data artikel.</p>
            ) : (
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
                  {topArticles.map(article => (
                    <tr
                      key={article.id}
                      className="hover:bg-indigo-50/30 transition-colors cursor-pointer group"
                    >
                      <td className="px-6 py-4 font-bold text-indigo-900 max-w-xs truncate">
                        {article.title}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {formatCount(article.viewsCount)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {formatDuration(article.avgDurationSeconds)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <TrendIcon status={article.trendStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
