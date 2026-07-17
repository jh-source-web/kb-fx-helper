import { describe, it, expect } from 'vitest';
import { calculateAppliedRate, calculateKrwAmount } from './index';

const CASH_SPREAD = 0.0175;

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

describe('우대율 경계값 (0% / 100%)', () => {
  it('우대율 0% → 스프레드 전액 적용 (적용환율 = 매매기준율 × (1 + 1.75%))', () => {
    // 마진: 0.0175 × (1 - 0) = 0.0175
    // 적용환율: 1540 × 1.0175 = 1566.95
    const appliedRate = calculateAppliedRate({
      baseRate: 1540,
      spreadRate: CASH_SPREAD,
      discountRate: 0,
      isBuy: true,
    });
    expect(appliedRate).toBe(1566.95);
  });

  it('우대율 100% → 적용환율 = 매매기준율', () => {
    // 마진: 0.0175 × (1 - 1) = 0 → 기준율 그대로
    const appliedRate = calculateAppliedRate({
      baseRate: 1540,
      spreadRate: CASH_SPREAD,
      discountRate: 1,
      isBuy: true,
    });
    expect(appliedRate).toBe(1540);
  });

  it('우대율 100% (팔 때)도 적용환율 = 매매기준율', () => {
    const appliedRate = calculateAppliedRate({
      baseRate: 1540,
      spreadRate: CASH_SPREAD,
      discountRate: 1,
      isBuy: false,
    });
    expect(appliedRate).toBe(1540);
  });
});

describe('채점 시나리오 ①~④ (현찰 스프레드 1.75%)', () => {
  it('① USD 현찰 살 때, 매매기준율 1540.00, 우대율 0%, $500 → 1566.95 / 783,475원', () => {
    // 마진: 0.0175 × (1 - 0) = 0.0175
    // 적용환율: 1540 × (1 + 0.0175) = 1566.95
    const appliedRate = calculateAppliedRate({
      baseRate: 1540.0,
      spreadRate: CASH_SPREAD,
      discountRate: 0,
      isBuy: true,
    });
    expect(appliedRate).toBe(1566.95);

    // 원화: round(500 × 1566.95) = 783,475
    const krwAmount = calculateKrwAmount({
      foreignAmount: 500,
      appliedRate,
      currencyCode: 'USD',
    });
    expect(krwAmount).toBe(783475);
  });

  it('② USD 현찰 살 때, 매매기준율 1540.00, 우대율 80%, $500 → 1545.39 / 772,695원', () => {
    // 마진: 0.0175 × (1 - 0.8) = 0.0035
    // 적용환율: 1540 × (1 + 0.0035) = 1545.39
    const appliedRate = calculateAppliedRate({
      baseRate: 1540.0,
      spreadRate: CASH_SPREAD,
      discountRate: 0.8,
      isBuy: true,
    });
    expect(appliedRate).toBe(1545.39);

    // 원화: round(500 × 1545.39) = 772,695
    const krwAmount = calculateKrwAmount({
      foreignAmount: 500,
      appliedRate,
      currencyCode: 'USD',
    });
    expect(krwAmount).toBe(772695);
  });

  it('③ USD 현찰 팔 때, 매매기준율 1540.00, 우대율 0%, $500 → 1513.05 / 756,525원', () => {
    // 마진: 0.0175 × (1 - 0) = 0.0175
    // 적용환율: 1540 × (1 - 0.0175) = 1513.05
    const appliedRate = calculateAppliedRate({
      baseRate: 1540.0,
      spreadRate: CASH_SPREAD,
      discountRate: 0,
      isBuy: false,
    });
    expect(appliedRate).toBe(1513.05);

    // 원화: round(500 × 1513.05) = 756,525
    const krwAmount = calculateKrwAmount({
      foreignAmount: 500,
      appliedRate,
      currencyCode: 'USD',
    });
    expect(krwAmount).toBe(756525);
  });

  it('④ JPY 현찰 살 때, 매매기준율 980.00(100엔당), 우대율 0%, ¥100,000 → 997.15 / 997,150원', () => {
    // 마진: 0.0175 × (1 - 0) = 0.0175
    // 적용환율: 980 × (1 + 0.0175) = 997.15
    const appliedRate = calculateAppliedRate({
      baseRate: 980.0,
      spreadRate: CASH_SPREAD,
      discountRate: 0,
      isBuy: true,
    });
    expect(appliedRate).toBe(997.15);

    // 원화: round(100000 × (997.15 / 100)) = 997,150
    const krwAmount = calculateKrwAmount({
      foreignAmount: 100000,
      appliedRate,
      currencyCode: 'JPY',
    });
    expect(krwAmount).toBe(997150);
  });
});
