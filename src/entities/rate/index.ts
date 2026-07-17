import { roundTo } from '../../shared/lib';

export interface AppliedRateInput {
  baseRate: number;
  spreadRate: number;
  discountRate: number;
  isBuy: boolean;
}

export interface KrwAmountInput {
  foreignAmount: number;
  appliedRate: number;
  currencyCode: string;
}

/** JPY처럼 100단위로 고시되는 통화 목록 */
const PER_100_CURRENCIES = ['JPY'];

/**
 * 적용환율 계산 (소수점 둘째 자리 반올림)
 *
 * 현찰 살 때: baseRate × (1 + spreadRate × (1 - discountRate))
 * 현찰 팔 때: baseRate × (1 - spreadRate × (1 - discountRate))
 */
export function calculateAppliedRate({
  baseRate,
  spreadRate,
  discountRate,
  isBuy,
}: AppliedRateInput): number {
  const margin = spreadRate * (1 - discountRate);
  const multiplier = isBuy ? 1 + margin : 1 - margin;
  return roundTo(baseRate * multiplier, 2);
}

/**
 * 원화 금액 계산 (정수 반올림)
 *
 * 일반 통화: foreignAmount × appliedRate
 * JPY(100단위 고시): foreignAmount × (appliedRate / 100)
 */
export function calculateKrwAmount({
  foreignAmount,
  appliedRate,
  currencyCode,
}: KrwAmountInput): number {
  const divisor = PER_100_CURRENCIES.includes(currencyCode) ? 100 : 1;
  return Math.round(foreignAmount * (appliedRate / divisor));
}

export { applyExchangeRate, exchangeToKRW } from './applyRate';
