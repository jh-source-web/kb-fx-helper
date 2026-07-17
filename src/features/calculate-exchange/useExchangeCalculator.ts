import { useState, useMemo } from 'react';
import { calculateAppliedRate, calculateKrwAmount } from '../../entities/rate';
import { getCurrencySpec } from '../../entities/currency';
import { fetchLiveRate } from '../../shared/api/exchangeRateApi';
import { roundTo } from '../../shared/lib';

interface ExchangeCalculatorResult {
  appliedRate: number;
  krwAmount: number;
}

const DEFAULT_CURRENCY_CODE = 'USD';

export interface UseExchangeCalculatorReturn {
  currencyCode: string;
  baseRate: number;
  isBuy: boolean;
  /** null이면 미입력(빈 칸). 계산 시에는 0%와 동일하게 취급 */
  discountRatePercent: number | null;
  foreignAmount: number;
  result: ExchangeCalculatorResult;
  /** 실시간 환율 조회 로딩 중 여부 */
  isFetchingRate: boolean;
  /** 실시간 환율 조회 실패 메시지 (없으면 null) */
  fetchError: string | null;
  setCurrencyCode: (code: string) => void;
  setBaseRate: (rate: number) => void;
  setIsBuy: (isBuy: boolean) => void;
  setDiscountRatePercent: (percent: number | null) => void;
  setForeignAmount: (amount: number) => void;
  /** Frankfurter API로 현재 통화의 실시간 환율을 조회해 baseRate에 자동 입력 */
  fetchAndSetBaseRate: () => Promise<void>;
  /** 계산 입력값을 초기값으로 되돌림 (BUY / 기본 통화 / 금액·환율 0) */
  reset: () => void;
}

/**
 * 환전 계산 상태와 실시간 계산 결과를 제공하는 훅.
 * baseRate 또는 foreignAmount가 0 이하면 결과는 { appliedRate: 0, krwAmount: 0 }.
 */
export function useExchangeCalculator(): UseExchangeCalculatorReturn {
  const [currencyCode, setCurrencyCodeState] = useState<string>(DEFAULT_CURRENCY_CODE);
  const [baseRate, setBaseRate] = useState<number>(0);
  const [isBuy, setIsBuy] = useState<boolean>(true);
  const [discountRatePercent, setDiscountRatePercent] = useState<number | null>(null);
  const [foreignAmount, setForeignAmount] = useState<number>(0);
  const [isFetchingRate, setIsFetchingRate] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  /** 통화 변경 시 이전 에러 초기화 */
  function setCurrencyCode(code: string) {
    setCurrencyCodeState(code);
    setFetchError(null);
  }

  function reset(): void {
    setCurrencyCodeState(DEFAULT_CURRENCY_CODE);
    setBaseRate(0);
    setIsBuy(true); // BUY
    setDiscountRatePercent(null);
    setForeignAmount(0);
    setIsFetchingRate(false);
    setFetchError(null);
  }

  const result = useMemo<ExchangeCalculatorResult>(() => {
    if (baseRate <= 0 || foreignAmount <= 0) {
      return { appliedRate: 0, krwAmount: 0 };
    }
    try {
      const spec = getCurrencySpec(currencyCode);
      // 미입력(null)은 우대율 0%와 동일 → 스프레드 전액 적용
      const appliedRate = calculateAppliedRate({
        baseRate,
        spreadRate: spec.spreadRate,
        discountRate: (discountRatePercent ?? 0) / 100,
        isBuy,
      });
      const krwAmount = calculateKrwAmount({
        foreignAmount,
        appliedRate,
        currencyCode,
      });
      return { appliedRate, krwAmount };
    } catch {
      return { appliedRate: 0, krwAmount: 0 };
    }
  }, [currencyCode, baseRate, isBuy, discountRatePercent, foreignAmount]);

  async function fetchAndSetBaseRate(): Promise<void> {
    setIsFetchingRate(true);
    setFetchError(null);
    try {
      const rate = await fetchLiveRate(currencyCode);
      if (rate === null) {
        setFetchError('환율 조회에 실패했습니다. 네트워크 상태를 확인하고 다시 시도해주세요.');
      } else {
        setBaseRate(roundTo(rate, 2));
      }
    } catch {
      setFetchError('예상치 못한 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsFetchingRate(false);
    }
  }

  return {
    currencyCode,
    baseRate,
    isBuy,
    discountRatePercent,
    foreignAmount,
    result,
    isFetchingRate,
    fetchError,
    setCurrencyCode,
    setBaseRate,
    setIsBuy,
    setDiscountRatePercent,
    setForeignAmount,
    fetchAndSetBaseRate,
    reset,
  };
}
