import { describe, it, expect } from 'vitest';
import { calculateRemittanceCost } from './index';

describe('calculateRemittanceCost - 해외송금 총 원화 비용 계산', () => {
  it('[USD] 1,000달러 송금 / 전신환매도율 1310 / 수수료 5,000 / 전신료 8,000 → 1,323,000원', () => {
    // 환전 비용: 1000 × 1310.00 = 1,310,000
    // 총 비용: 1,310,000 + 5,000 + 8,000 = 1,323,000
    const result = calculateRemittanceCost({
      foreignAmount: 1000,
      ttSellingRate: 1310.00,
      transferFee: 5000,
      cableFee: 8000,
      currencyCode: 'USD',
    });
    expect(result).toBe(1323000);
  });

  it('[JPY] 100,000엔 송금 / 전신환매도율 910 (100엔당) / 수수료 5,000 / 전신료 8,000 → 923,000원', () => {
    // 환전 비용: 100000 × (910.00 / 100) = 100000 × 9.10 = 910,000
    // 총 비용: 910,000 + 5,000 + 8,000 = 923,000
    const result = calculateRemittanceCost({
      foreignAmount: 100000,
      ttSellingRate: 910.00,
      transferFee: 5000,
      cableFee: 8000,
      currencyCode: 'JPY',
    });
    expect(result).toBe(923000);
  });

  it('[EUR] 500유로 송금 / 전신환매도율 1450.50 / 수수료 10,000 / 전신료 5,000 → 740,250원', () => {
    // 환전 비용: round(500 × 1450.50) = 725,250
    // 총 비용: 725,250 + 10,000 + 5,000 = 740,250
    const result = calculateRemittanceCost({
      foreignAmount: 500,
      ttSellingRate: 1450.50,
      transferFee: 10000,
      cableFee: 5000,
      currencyCode: 'EUR',
    });
    expect(result).toBe(740250);
  });

  it('[JPY] 소수점 환전 비용도 정수 반올림 처리', () => {
    // 환전 비용: round(33333 × (900.33 / 100)) = round(33333 × 9.0033) = round(300106.9989) = 300107
    // 총 비용: 300107 + 3000 + 2000 = 305107
    const result = calculateRemittanceCost({
      foreignAmount: 33333,
      ttSellingRate: 900.33,
      transferFee: 3000,
      cableFee: 2000,
      currencyCode: 'JPY',
    });
    expect(result).toBe(305107);
  });

  it('수수료/전신료가 0이면 환전 비용만 반환', () => {
    // round(200 × 1300) = 260,000
    const result = calculateRemittanceCost({
      foreignAmount: 200,
      ttSellingRate: 1300,
      transferFee: 0,
      cableFee: 0,
      currencyCode: 'USD',
    });
    expect(result).toBe(260000);
  });
});
