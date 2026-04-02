'use client';

import { useRouter, useSearchParams } from 'next/navigation';

const PERIODS = [
  { label: '7 Hari Terakhir',  value: '7'  },
  { label: '14 Hari Terakhir', value: '14' },
  { label: '30 Hari Terakhir', value: '30' },
];

interface PeriodFilterProps {
  currentDays: number;
}

/**
 * PeriodFilter — client island.
 * Writes `?days=N` into the URL, which triggers the Server Component parent
 * to re-fetch Supabase data with the new range.  No page reload required.
 */
export default function PeriodFilter({ currentDays }: PeriodFilterProps) {
  const router       = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('days', value);
    router.push(`?${params.toString()}`);
  };

  const activeLabel = PERIODS.find(p => p.value === String(currentDays))?.label ?? '7 Hari Terakhir';

  return (
    <div className="relative group">
      <button
        id="period-filter-btn"
        className="cursor-pointer px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-slate-50 transition-colors shadow-soft"
        aria-haspopup="listbox"
      >
        <span className="material-symbols-outlined text-lg">calendar_today</span>
        {activeLabel}
        <span className="material-symbols-outlined text-sm text-slate-400">expand_more</span>
      </button>

      {/* Dropdown */}
      <ul
        role="listbox"
        className="absolute right-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-xl z-10 overflow-hidden opacity-0 invisible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-150"
      >
        {PERIODS.map(period => (
          <li key={period.value}>
            <button
              role="option"
              aria-selected={String(currentDays) === period.value}
              onClick={() => handleChange(period.value)}
              className={`w-full text-left px-4 py-2.5 text-sm font-semibold transition-colors
                ${String(currentDays) === period.value
                  ? 'bg-primary/10 text-primary'
                  : 'text-slate-700 hover:bg-slate-50'
                }`}
            >
              {period.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
