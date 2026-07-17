import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** supabase-js는 프로젝트 루트 URL을 기대하므로 /rest/v1 접미사를 제거한다. */
function normalizeSupabaseUrl(url: string): string {
  return url.replace(/\/rest\/v1\/?$/i, '').replace(/\/$/, '');
}

const supabaseUrl =
  rawUrl && rawUrl.trim() !== '' ? normalizeSupabaseUrl(rawUrl.trim()) : '';
const supabaseAnonKey = anonKey?.trim() ?? '';

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

/** Supabase 환경 변수가 설정되어 클라이언트를 사용할 수 있는지 여부 */
export function isSupabaseEnabled(): boolean {
  return supabase !== null;
}
