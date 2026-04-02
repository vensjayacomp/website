import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Browser / client-component Supabase client (singleton).
 * Uses anon key and persists session in localStorage.
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

/**
 * Factory for a browser client — use in client components that need a
 * fresh instance (e.g. hooks, utilities).
 */
export function createBrowserClient() {
  return createClient<Database>(supabaseUrl, supabaseAnonKey);
}

/**
 * Factory for a server-side client — no session persistence.
 * Use in Server Components and Route Handlers for public data fetches.
 */
export function createServerClient() {
  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Return the public CDN URL for a file in the public_assets bucket.
 * Returns null when path is empty/null (no image stored yet).
 */
export function getPublicUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const { data } = supabase.storage.from('public_assets').getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Format a numeric price as Indonesian Rupiah, e.g. 3500000 → "Rp 3.500.000"
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}
