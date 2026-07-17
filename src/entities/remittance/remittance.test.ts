import { describe, it, expect } from 'vitest';
import {
  CABLE_FEE,
  calculateRemittanceCost,
  calculateTtSellingRate,
  getTransferFee,
} from './index';

describe('calculateTtSellingRate - 전신환매도율', () => {
  it('우대율 0% → 매매기준율 × 1.01', () => {
    // 1320 × (1 + 0.01 × 1) = 1333.20
    expect(calculateTtSellingRate(1320, 0)).toBe(1333.2);
  });

  it('우대율 100% → 매매기준율 그대로', () => {
    expect(calculateTtSellingRate(1320, 1)).toBe(1320);
  });

  it('우대율 50% → 스프레드 절반 적용', () => {
    // 1320 × (1 + 0.01 × 0.5) = 1320 × 1.005 = 1326.60
    expect(calculateTtSellingRate(1320, 0.5)).toBe(1326.6);
  });
});

describe('getTransferFee - 송금액 구간별 수수료', () => {
  it('~$500 → 5,000원', () => {
    expect(getTransferFee(500)).toBe(5000);
    expect(getTransferFee(1)).toBe(5000);
  });

  it('$500 초과 ~ $2,000 → 10,000원', () => {
    expect(getTransferFee(500.01)).toBe(10000);
    expect(getTransferFee(2000)).toBe(10000);
  });

  it('$2,000 초과 ~ $5,000 → 15,000원', () => {
    expect(getTransferFee(2000.01)).toBe(15000);
    expect(getTransferFee(5000)).toBe(15000);
  });

  it('$5,000 초과 ~ $20,000 → 20,000원', () => {
    expect(getTransferFee(5000.01)).toBe(20000);
    expect(getTransferFee(20000)).toBe(20000);
  });

  it('$20,000 초과 → 25,000원', () => {
    expect(getTransferFee(20000.01)).toBe(25000);
  });
});

describe('CABLE_FEE - 전신료 고정', () => {
  it('전신료는 8,000원', () => {
    expect(CABLE_FEE).toBe(8000);
  });
});

describe('채점 시나리오: $3,000 / USD / 기준율 1,320 / 우대율 0%', () => {
  it('전신환매도율·송금원금·수수료·전신료·총 출금액이 일치한다', () => {
    // 전신환매도율: 1320 × 1.01 = 1333.20
    const ttSellingRate = calculateTtSellingRate(1320, 0);
    expect(ttSellingRate).toBe(1333.2);

    const cost = calculateRemittanceCost(3000, ttSellingRate, 'USD');

    // 송금원금: round(3000 × 1333.20) = 3,999,600
    expect(cost.principalKrw).toBe(3999600);
    // 송금수수료: $2,000 초과 ~ $5,000 → 15,000
    expect(cost.transferFee).toBe(15000);
    // 전신료: 8,000
    expect(cost.cableFee).toBe(8000);
    // 총 출금액: 3,999,600 + 15,000 + 8,000 = 4,022,600
    expect(cost.totalKrw).toBe(4022600);
  });
});

describe('calculateRemittanceCost - JPY 100단위 고시', () => {
  it('100엔당 고시 환율로 송금원금을 계산한다', () => {
    // 100,000엔 × (910 / 100) = 910,000 + 수수료(20,000, $20k 구간? 100000 > 20000 → 25000) + 8000
    // foreignAmount 100000 → getTransferFee → 25000
    const cost = calculateRemittanceCost(100000, 910, 'JPY');
    expect(cost.principalKrw).toBe(910000);
    expect(cost.transferFee).toBe(25000);
    expect(cost.cableFee).toBe(8000);
    expect(cost.totalKrw).toBe(910000 + 25000 + 8000);
  });
});
