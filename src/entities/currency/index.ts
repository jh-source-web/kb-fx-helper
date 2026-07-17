export interface CurrencySpec {
  code: string;
  label: string;
  spreadRate: number;
  /** true: 100단위 고시 통화 (JPY 등), false: 1단위 통화 */
  isPer100: boolean;
}

export const CURRENCIES: CurrencySpec[] = [
  { code: 'USD', label: '미국 달러 (USD)', spreadRate: 0.0175, isPer100: false },
  { code: 'JPY', label: '일본 엔 (JPY)',   spreadRate: 0.0175, isPer100: true  },
  { code: 'EUR', label: '유로 (EUR)',       spreadRate: 0.0175, isPer100: false },
  { code: 'CNY', label: '중국 위안 (CNY)', spreadRate: 0.0175, isPer100: false },
];

/**
 * 통화 코드로 CurrencySpec을 조회.
 * 존재하지 않는 코드면 에러를 throw.
 */
export function getCurrencySpec(code: string): CurrencySpec {
  const spec = CURRENCIES.find((c) => c.code === code);
  if (!spec) {
    throw new Error(`지원하지 않는 통화 코드입니다: "${code}"`);
  }
  return spec;
}
