import { useState, useMemo } from 'react';
import {
  CABLE_FEE,
  calculateRemittanceCost,
  calculateTtSellingRate,
} from '../../entities/remittance';

export interface RemittanceResult {
  ttSellingRate: number;
  principalKrw: number;
  transferFee: number;
  cableFee: number;
  totalKrw: number;
}

const DEFAULT_CURRENCY_CODE = 'USD';

const EMPTY_RESULT: RemittanceResult = {
  ttSellingRate: 0,
  principalKrw: 0,
  transferFee: 0,
  cableFee: CABLE_FEE,
  totalKrw: 0,
};

export interface UseRemittanceCalculatorReturn {
  currencyCode: string;
  baseRate: number;
  /** null이면 미입력(빈 칸). 계산 시 0%와 동일 */
  discountRatePercent: number | null;
  foreignAmount: number;
  result: RemittanceResult;
  setCurrencyCode: (code: string) => void;
  setBaseRate: (rate: number) => void;
  setDiscountRatePercent: (percent: number | null) => void;
  setForeignAmount: (amount: number) => void;
  reset: () => void;
}

/**
 * 해외송금 비용 계산 훅.
 * 매매기준율·우대율·송금액으로 전신환매도율·수수료·총 출금액을 자동 산출.
 */
export function useRemittanceCalculator(): UseRemittanceCalculatorReturn {
  const [currencyCode, setCurrencyCode] = useState<string>(DEFAULT_CURRENCY_CODE);
  const [baseRate, setBaseRate] = useState<number>(0);
  const [discountRatePercent, setDiscountRatePercent] = useState<number | null>(null);
  const [foreignAmount, setForeignAmount] = useState<number>(0);

  const result = useMemo<RemittanceResult>(() => {
    if (baseRate <= 0 || foreignAmount <= 0) {
      return EMPTY_RESULT;
    }
    const ttSellingRate = calculateTtSellingRate(
      baseRate,
      (discountRatePercent ?? 0) / 100,
    );
    const cost = calculateRemittanceCost(foreignAmount, ttSellingRate, currencyCode);
    return {
      ttSellingRate,
      principalKrw: cost.principalKrw,
      transferFee: cost.transferFee,
      cableFee: cost.cableFee,
      totalKrw: cost.totalKrw,
    };
  }, [currencyCode, baseRate, discountRatePercent, foreignAmount]);

  function reset(): void {
    setCurrencyCode(DEFAULT_CURRENCY_CODE);
    setBaseRate(0);
    setDiscountRatePercent(null);
    setForeignAmount(0);
  }

  return {
    currencyCode,
    baseRate,
    discountRatePercent,
    foreignAmount,
    result,
    setCurrencyCode,
    setBaseRate,
    setDiscountRatePercent,
    setForeignAmount,
    reset,
  };
}
