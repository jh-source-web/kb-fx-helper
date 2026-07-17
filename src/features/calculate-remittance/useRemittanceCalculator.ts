import { useState, useMemo } from 'react';
import { calculateRemittanceCost } from '../../entities/remittance';

interface RemittanceResult {
  /** 환전 비용을 포함한 총 원화 비용 */
  totalKrwCost: number;
}

export interface UseRemittanceCalculatorReturn {
  currencyCode: string;
  ttSellingRate: number;
  foreignAmount: number;
  transferFee: number;
  cableFee: number;
  result: RemittanceResult;
  setCurrencyCode: (code: string) => void;
  setTtSellingRate: (rate: number) => void;
  setForeignAmount: (amount: number) => void;
  setTransferFee: (fee: number) => void;
  setCableFee: (fee: number) => void;
}

/**
 * 해외송금 비용 계산 상태 관리 훅.
 * ttSellingRate 또는 foreignAmount가 0 이하이면 totalKrwCost = 0.
 */
export function useRemittanceCalculator(): UseRemittanceCalculatorReturn {
  const [currencyCode, setCurrencyCode] = useState<string>('USD');
  const [ttSellingRate, setTtSellingRate] = useState<number>(0);
  const [foreignAmount, setForeignAmount] = useState<number>(0);
  const [transferFee, setTransferFee] = useState<number>(0);
  const [cableFee, setCableFee] = useState<number>(0);

  const result = useMemo<RemittanceResult>(() => {
    if (ttSellingRate <= 0 || foreignAmount <= 0) {
      return { totalKrwCost: 0 };
    }
    const totalKrwCost = calculateRemittanceCost({
      foreignAmount,
      ttSellingRate,
      transferFee,
      cableFee,
      currencyCode,
    });
    return { totalKrwCost };
  }, [currencyCode, ttSellingRate, foreignAmount, transferFee, cableFee]);

  return {
    currencyCode,
    ttSellingRate,
    foreignAmount,
    transferFee,
    cableFee,
    result,
    setCurrencyCode,
    setTtSellingRate,
    setForeignAmount,
    setTransferFee,
    setCableFee,
  };
}
