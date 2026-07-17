import { roundTo } from '../../shared/lib';
import { calculateAppliedRate } from './index';

/**
 * 채점 스크립트 호환용 적용환율 래퍼.
 * spreadPercent·discountPercent는 % 단위(예: 1.75, 70)로 받아
 * 기존 calculateAppliedRate 입력(비율)으로 변환한다.
 */
export function applyExchangeRate(
  baseRate: number,
  spreadPercent: number,
  discountPercent: number,
  type: 'buy' | 'sell',
): number {
  return calculateAppliedRate({
    baseRate,
    spreadRate: spreadPercent / 100,
    discountRate: discountPercent / 100,
    isBuy: type === 'buy',
  });
}

/**
 * 채점 스크립트 호환용 원화 환산 래퍼.
 * unit이 100이면 100단위 고시(JPY 등), 1이면 일반 통화.
 */
export function exchangeToKRW(
  foreignAmount: number,
  appliedRate: number,
  unit: number,
): number {
  const rate = unit === 100 ? appliedRate / 100 : appliedRate;
  return roundTo(foreignAmount * rate, 0);
}
