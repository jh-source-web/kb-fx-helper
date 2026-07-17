/**
 * JPY처럼 100단위로 고시되는 통화 목록.
 * entities/currency를 직접 참조하지 않아 같은 레이어 간 의존 순환을 방지.
 */
const PER_100_CURRENCIES = ['JPY'];

export interface RemittanceCostInput {
  /** 해외 송금액 (외화 단위) */
  foreignAmount: number;
  /** 전신환매도율 (TT Selling Rate) - JPY 등은 100엔 기준 */
  ttSellingRate: number;
  /** 송금수수료 (원화) */
  transferFee: number;
  /** 전신료 (원화) */
  cableFee: number;
  /** 통화 코드 */
  currencyCode: string;
}

/**
 * 해외송금 총 원화 비용 계산 (정수 반올림).
 *
 * 총 원화 비용 = round(외화송금액 × 전신환매도율) + 송금수수료 + 전신료
 *   - JPY 등 100단위 고시 통화: 전신환매도율 ÷ 100 적용
 */
export function calculateRemittanceCost({
  foreignAmount,
  ttSellingRate,
  transferFee,
  cableFee,
  currencyCode,
}: RemittanceCostInput): number {
  const divisor = PER_100_CURRENCIES.includes(currencyCode) ? 100 : 1;
  const krwExchangeCost = Math.round(foreignAmount * (ttSellingRate / divisor));
  return krwExchangeCost + transferFee + cableFee;
}
