/**
 * JPY처럼 100단위로 고시되는 통화 목록.
 * shared 레이어는 entities를 참조할 수 없으므로 여기에 직접 정의.
 */
const PER_100_CURRENCIES = ['JPY'];

interface FrankfurterResponse {
  rates: Record<string, number>;
}

/**
 * Frankfurter 공개 API를 통해 지정 통화의 대원화(KRW) 실시간 매매기준율을 가져옵니다.
 *
 * - 일반 통화(USD, EUR 등): "1 외화당 KRW" 그대로 반환
 * - 100단위 고시 통화(JPY 등): "1 엔당 KRW × 100"으로 변환하여 반환
 *   (이 앱은 JPY를 100엔 기준으로 표시)
 *
 * @returns 환율 값(number) 또는 실패 시 null
 */
export async function fetchLiveRate(currencyCode: string): Promise<number | null> {
  try {
    const url = `https://api.frankfurter.dev/v1/latest?from=${currencyCode}&to=KRW`;
    const response = await fetch(url);
    if (!response.ok) return null;

    const data = (await response.json()) as FrankfurterResponse;
    const rawRate = data.rates['KRW'];
    if (typeof rawRate !== 'number') return null;

    return PER_100_CURRENCIES.includes(currencyCode) ? rawRate * 100 : rawRate;
  } catch {
    return null;
  }
}
