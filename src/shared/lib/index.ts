/**
 * 부동소수점 오차를 보정하는 반올림 유틸 (round half away from zero).
 *
 * 단순 Math.round(x * 10^n) / 10^n 은 두 가지 문제가 있음:
 *   1) FP 오차: 1300 * 1.00175 → 1302.2749...로 계산돼 1302.27이 나올 수 있음
 *   2) 음수: Math.round(-1.5) = -1 (JS는 +Infinity 방향) → 금융 표준과 다름
 *
 * 해결: 절댓값에 toPrecision(15)로 잡음 제거 후 Math.round, 부호 복원.
 */
export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  const sign = value < 0 ? -1 : 1;
  return sign * Math.round(+(Math.abs(value) * factor).toPrecision(15)) / factor;
}

/**
 * 정수(원) 값을 "1,302,280원" 형태의 문자열로 변환.
 */
export function formatKrw(value: number): string {
  return `${value.toLocaleString('ko-KR')}원`;
}

/**
 * 콤마가 포함된 문자열을 숫자로 안전하게 변환.
 * 숫자·소수점·콤마(및 선행 부호)만 허용하고 그 외 문자는 무시(제거)한다.
 * 파싱 불가·빈 값이면 0을 반환.
 */
export function parseNumericInput(value: string): number {
  const withoutCommas = value.replace(/,/g, '');
  const negative = /^\s*-/.test(withoutCommas);
  // 숫자·소수점만 남김 (문자·특수문자 무시)
  let cleaned = withoutCommas.replace(/[^\d.]/g, '');
  const firstDot = cleaned.indexOf('.');
  if (firstDot !== -1) {
    cleaned =
      cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '');
  }
  if (cleaned === '' || cleaned === '.') return 0;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return 0;
  return negative ? -parsed : parsed;
}

/**
 * 값을 [min, max] 범위로 제한 (우대율 0~100 등).
 */
export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * 매매기준율(또는 전신환매도율)과 외화 금액이 계산 가능한 양수인지.
 */
export function hasValidRateAndAmount(rate: number, amount: number): boolean {
  return rate > 0 && amount > 0;
}


// ─── 테마 유틸리티 ─────────────────────────────────────────────

export type Theme = 'light' | 'dark';

const THEME_KEY = 'kb-fx-theme';

/**
 * 저장된 테마가 있으면 반환, 없으면 OS 기본 설정으로 결정.
 */
export function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // localStorage 접근 불가(SSR 등) 시 무시
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * html 요소에 .dark 클래스를 토글하고 localStorage에 저장.
 */
export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // 무시
  }
}
