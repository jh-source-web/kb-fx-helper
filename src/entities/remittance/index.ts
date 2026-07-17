import { roundTo } from '../../shared/lib';

/** JPY처럼 100단위로 고시되는 통화 목록 */
const PER_100_CURRENCIES = ['JPY'];

/** 전신환 스프레드율 1.0% (고정) */
export const TT_SPREAD_RATE = 0.01;

/** 전신료 (고정, 원화) */
export const CABLE_FEE = 8000;

export interface RemittanceCostResult {
  /** 송금원금 (원화, 정수 반올림) */
  principalKrw: number;
  /** 구간별 자동 송금수수료 */
  transferFee: number;
  /** 전신료 (고정) */
  cableFee: number;
  /** 총 출금액 */
  totalKrw: number;
}

/**
 * 전신환매도율 계산 (소수점 둘째 자리 반올림).
 * 공식: baseRate × (1 + 0.01 × (1 - discountRate))
 * @param discountRate 우대율 (0~1, 예: 0.5 = 50%)
 */
export function calculateTtSellingRate(
  baseRate: number,
  discountRate: number,
): number {
  const margin = TT_SPREAD_RATE * (1 - discountRate);
  return roundTo(baseRate * (1 + margin), 2);
}

/**
 * 송금액(외화) 구간별 송금수수료 (원화).
 * 이 기준은 예시이며 실제 은행 수수료와 다를 수 있습니다.
 */
export function getTransferFee(foreignAmount: number): number {
  if (foreignAmount <= 500) return 5000;
  if (foreignAmount <= 2000) return 10000;
  if (foreignAmount <= 5000) return 15000;
  if (foreignAmount <= 20000) return 20000;
  return 25000;
}

/**
 * 해외송금 총 출금액 계산.
 * 송금원금 = round(외화 × 전신환매도율) — 100단위 고시 통화는 /100
 * 총 출금액 = 송금원금 + getTransferFee + CABLE_FEE
 */
export function calculateRemittanceCost(
  foreignAmount: number,
  ttSellingRate: number,
  currencyCode: string,
): RemittanceCostResult {
  const divisor = PER_100_CURRENCIES.includes(currencyCode) ? 100 : 1;
  const principalKrw = Math.round(foreignAmount * (ttSellingRate / divisor));
  const transferFee = getTransferFee(foreignAmount);
  const cableFee = CABLE_FEE;

  return {
    principalKrw,
    transferFee,
    cableFee,
    totalKrw: principalKrw + transferFee + cableFee,
  };
}
