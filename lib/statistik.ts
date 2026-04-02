/**
 * lib/statistik.ts
 *
 * Server-side data-fetching functions for /admin/statistik.
 * Import these ONLY in Server Components or Route Handlers — never in
 * 'use client' files.  They use createServerClient() which does not persist
 * a session and is safe for server-only execution.
 */

import { createServerClient } from '@/lib/supabase';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface VisitorStats {
  totalViews: number;
  uniqueViews: number;
  growthPercent: number;      // vs previous period; positive = growth
  uniqueGrowthPercent: number;
  /** Daily buckets for the sparkline chart, oldest → newest */
  dailyCounts: number[];
}

export interface TrafficSource {
  label: string;
  percent: number;
  colorClass: string;  // Tailwind bg class consumed by the UI
}

export interface ArticleStat {
  id: string;
  title: string;
  slug: string | null;
  viewsCount: number;
  avgDurationSeconds: number;
  trendStatus: 'up' | 'flat' | 'down';
}

// ---------------------------------------------------------------------------
// Visitor Stats
// ---------------------------------------------------------------------------

/**
 * Fetch total & unique page view counts for the current window and compute
 * growth percentage vs the previous equal-length window.
 */
export async function fetchVisitorStats(days = 7): Promise<VisitorStats> {
  const supabase = createServerClient();

  const now = new Date();
  const currentStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const previousStart = new Date(currentStart.getTime() - days * 24 * 60 * 60 * 1000);

  // Fetch current period
  const { data: current, error: currErr } = await supabase
    .from('page_views')
    .select('id, is_unique, created_at')
    .gte('created_at', currentStart.toISOString())
    .lte('created_at', now.toISOString());

  if (currErr) {
    console.error('[statistik] fetchVisitorStats current:', currErr.message);
    return { totalViews: 0, uniqueViews: 0, growthPercent: 0, uniqueGrowthPercent: 0, dailyCounts: Array(days).fill(0) };
  }

  // Fetch previous period (for growth calculation)
  const { data: previous, error: prevErr } = await supabase
    .from('page_views')
    .select('id, is_unique')
    .gte('created_at', previousStart.toISOString())
    .lt('created_at', currentStart.toISOString());

  if (prevErr) {
    console.error('[statistik] fetchVisitorStats previous:', prevErr.message);
  }

  const totalViews  = current?.length ?? 0;
  const uniqueViews = current?.filter(r => r.is_unique).length ?? 0;
  const prevTotal   = previous?.length ?? 0;
  const prevUnique  = previous?.filter(r => r.is_unique).length ?? 0;

  const growthPercent = prevTotal === 0
    ? 100
    : Math.round(((totalViews - prevTotal) / prevTotal) * 100);

  const uniqueGrowthPercent = prevUnique === 0
    ? 100
    : Math.round(((uniqueViews - prevUnique) / prevUnique) * 100);

  // Build daily buckets for the sparkline (index 0 = oldest)
  const dailyCounts = Array(days).fill(0);
  (current ?? []).forEach(row => {
    const daysAgo = Math.floor((now.getTime() - new Date(row.created_at).getTime()) / (24 * 60 * 60 * 1000));
    const idx = days - 1 - daysAgo;
    if (idx >= 0 && idx < days) dailyCounts[idx]++;
  });

  return { totalViews, uniqueViews, growthPercent, uniqueGrowthPercent, dailyCounts };
}

// ---------------------------------------------------------------------------
// Traffic Sources
// ---------------------------------------------------------------------------

/**
 * Group page_views by referrer bucket and return percentage shares.
 * referrer column stores one of: 'Google' | 'Direct' | 'Social' | 'Other'
 */
export async function fetchTrafficSources(days = 7): Promise<TrafficSource[]> {
  const supabase = createServerClient();

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const { data, error } = await supabase
    .from('page_views')
    .select('referrer')
    .gte('created_at', since.toISOString());

  if (error) {
    console.error('[statistik] fetchTrafficSources:', error.message);
    return [];
  }

  const counts: Record<string, number> = {
    Google: 0,
    Direct: 0,
    Social: 0,
    Other:  0,
  };

  (data ?? []).forEach(row => {
    const key = row.referrer as string;
    if (key in counts) {
      counts[key]++;
    } else {
      counts['Other']++;
    }
  });

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return [];

  const colorMap: Record<string, string> = {
    Google: 'bg-primary',
    Direct: 'bg-secondary',
    Social: 'bg-tertiary',
    Other:  'bg-slate-300',
  };

  const labelMap: Record<string, string> = {
    Google: 'Pencarian Organik (Google)',
    Direct: 'Langsung (Direct)',
    Social: 'Media Sosial',
    Other:  'Lainnya',
  };

  return Object.entries(counts)
    .map(([key, count]) => ({
      label:      labelMap[key] ?? key,
      percent:    Math.round((count / total) * 100),
      colorClass: colorMap[key] ?? 'bg-slate-300',
    }))
    .sort((a, b) => b.percent - a.percent);
}

// ---------------------------------------------------------------------------
// Top Articles
// ---------------------------------------------------------------------------

/**
 * Returns the top N articles ordered by views_count DESC.
 * Joins article_stats → articles for the title/slug.
 * Rows where article_id IS NULL (seed data) are returned with a placeholder title.
 */
export async function fetchTopArticles(limit = 3): Promise<ArticleStat[]> {
  const supabase = createServerClient();

  // Fetch article_stats with optional article join
  const { data, error } = await supabase
    .from('article_stats')
    .select(`
      id,
      views_count,
      avg_duration_seconds,
      trend_status,
      article_id,
      articles ( id, title )
    `)
    .order('views_count', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[statistik] fetchTopArticles:', error.message);
    return [];
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((row: any) => ({
    id:                  row.id as string,
    title:               row.articles?.title ?? '(Artikel belum ditautkan)',
    slug:                null,
    viewsCount:          row.views_count as number,
    avgDurationSeconds:  row.avg_duration_seconds as number,
    trendStatus:         row.trend_status as 'up' | 'flat' | 'down',
  }));
}

// ---------------------------------------------------------------------------
// Utility
// ---------------------------------------------------------------------------

/** Format seconds as MM:SS */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

/** Format a number with thousands separator */
export function formatCount(n: number): string {
  return new Intl.NumberFormat('id-ID').format(n);
}
