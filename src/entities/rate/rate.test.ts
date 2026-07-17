import { describe, it, expect } from 'vitest';
import { calculateAppliedRate, calculateKrwAmount } from './index';

describe('calculateAppliedRate - 적용환율 계산', () => {
  it('[Scenario 3] USD 현찰 살 때, 우대율 90% → 1302.28', () => {
    // 마진: 0.0175 × (1 - 0.9) = 0.00175
    // 적용환율: 1300 × (1 + 0.00175) = 1302.275 → 1302.28
    const result = calculateAppliedRate({
      baseRate: 1300,
      spreadRate: 0.0175,
      discountRate: 0.9,
      isBuy: true,
    });
    expect(result).toBe(1302.28);
  });

  it('[Scenario A] JPY 현찰 살 때, 우대율 50% → 907.88', () => {
    // 마진: 0.0175 × (1 - 0.5) = 0.00875
    // 적용환율: 900 × (1 + 0.00875) = 907.875 → 907.88
    const result = calculateAppliedRate({
      baseRate: 900,
      spreadRate: 0.0175,
      discountRate: 0.5,
      isBuy: true,
    });
    expect(result).toBe(907.88);
  });

  it('[현찰 팔 때] USD, 우대율 0% → 1277.25', () => {
    // 마진: 0.0175 × (1 - 0) = 0.0175
    // 적용환율(팔 때): 1300 × (1 - 0.0175) = 1300 × 0.9825 = 1277.25
    const result = calculateAppliedRate({
      baseRate: 1300,
      spreadRate: 0.0175,
      discountRate: 0,
      isBuy: false,
    });
    expect(result).toBe(1277.25);
  });

  it('[현찰 팔 때] EUR, 우대율 50% → appliedRate 계산', () => {
    // 마진: 0.0175 × 0.5 = 0.00875
    // 적용환율(팔 때): 1200 × (1 - 0.00875) = 1200 × 0.99125 = 1189.50
    const result = calculateAppliedRate({
      baseRate: 1200,
      spreadRate: 0.0175,
      discountRate: 0.5,
      isBuy: false,
    });
    expect(result).toBe(1189.5);
  });

  it('우대율 100% (스프레드 0) → 기준율 그대로 반환', () => {
    const result = calculateAppliedRate({
      baseRate: 1300,
      spreadRate: 0.0175,
      discountRate: 1.0,
      isBuy: true,
    });
    expect(result).toBe(1300);
  });
});

describe('calculateKrwAmount - 원화 환산', () => {
  it('[USD] 1,000달러 × 1302.28 = 1,302,280원', () => {
    const result = calculateKrwAmount({
      foreignAmount: 1000,
      appliedRate: 1302.28,
      currencyCode: 'USD',
    });
    expect(result).toBe(1302280);
  });

  it('[JPY] 10,000엔 × (907.88 / 100) = 90,788원', () => {
    // JPY는 100엔 기준 고시환율이므로 /100 처리
    const result = calculateKrwAmount({
      foreignAmount: 10000,
      appliedRate: 907.88,
      currencyCode: 'JPY',
    });
    expect(result).toBe(90788);
  });

  it('[EUR] 500유로 × 1189.50 = 594,750원', () => {
    const result = calculateKrwAmount({
      foreignAmount: 500,
      appliedRate: 1189.5,
      currencyCode: 'EUR',
    });
    expect(result).toBe(594750);
  });

  it('[CNY] 결과를 정수로 반올림', () => {
    const result = calculateKrwAmount({
      foreignAmount: 300,
      appliedRate: 185.55,
      currencyCode: 'CNY',
    });
    // 300 × 185.55 = 55665
    expect(result).toBe(55665);
  });

  it('[JPY] 소수점 결과를 정수 반올림', () => {
    // 777 × (500.50 / 100) = 777 × 5.005 = 3888.885 → 3889
    const result = calculateKrwAmount({
      foreignAmount: 777,
      appliedRate: 500.5,
      currencyCode: 'JPY',
    });
    expect(result).toBe(3889);
  });
});
