import { useState } from 'react';
import { useExchangeCalculator } from '../../features/calculate-exchange';
import type { AddTransactionInput } from '../../features/add-transaction';
import { CURRENCIES } from '../../entities/currency';
import {
  clampNumber,
  formatKrw,
  hasValidRateAndAmount,
  parseNumericInput,
} from '../../shared/lib';
import { Button, Input, Select } from '../../shared/ui';
import type { SelectOption } from '../../shared/ui';

interface ExchangePanelProps {
  onAddTransaction: (tx: AddTransactionInput) => void;
}

const TRADE_TYPE_OPTIONS: SelectOption[] = [
  { value: 'buy', label: '현찰 살 때 (매입)' },
  { value: 'sell', label: '현찰 팔 때 (매도)' },
];

const CURRENCY_OPTIONS: SelectOption[] = CURRENCIES.map((c) => ({
  value: c.code,
  label: c.label,
}));

const INVALID_INPUT_MESSAGE = '매매기준율과 금액을 올바르게 입력해주세요';

export function ExchangePanel({ onAddTransaction }: ExchangePanelProps) {
  const calc = useExchangeCalculator();
  const [clientName, setClientName] = useState('');
  const [memo, setMemo] = useState('');

  const inputsValid = hasValidRateAndAmount(calc.baseRate, calc.foreignAmount);
  const hasResult = inputsValid && calc.result.appliedRate > 0 && calc.result.krwAmount > 0;
  const canSubmit = hasResult && clientName.trim().length > 0;

  function handleAddTransaction() {
    if (!canSubmit) return;
    onAddTransaction({
      clientName: clientName.trim(),
      currencyCode: calc.currencyCode,
      foreignAmount: calc.foreignAmount,
      appliedRate: calc.result.appliedRate,
      krwAmount: calc.result.krwAmount,
      isBuy: calc.isBuy,
      memo: memo.trim() || undefined,
    });
    calc.reset();
    setClientName('');
    setMemo('');
  }

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      {/* 헤더 */}
      <div className="bg-blue-700 dark:bg-blue-900 px-6 py-4">
        <h2 className="text-lg font-bold text-white tracking-tight">환전 계산기</h2>
        <p className="text-blue-200 dark:text-blue-300 text-xs mt-0.5">현찰 매입·매도 환율을 자동 계산합니다</p>
      </div>

      <div className="p-6 space-y-5">
        {/* 통화 & 거래구분 */}
        <div className="grid grid-cols-2 gap-4">
          <Select
            id="currency"
            label="통화"
            options={CURRENCY_OPTIONS}
            value={calc.currencyCode}
            onChange={(e) => calc.setCurrencyCode(e.target.value)}
          />
          <Select
            id="tradeType"
            label="거래구분"
            options={TRADE_TYPE_OPTIONS}
            value={calc.isBuy ? 'buy' : 'sell'}
            onChange={(e) => calc.setIsBuy(e.target.value === 'buy')}
          />
        </div>

        {/* 매매기준율 */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="baseRate"
              className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase"
            >
              매매기준율 (원)
            </label>
            <Button
              variant="secondary"
              disabled={calc.isFetchingRate}
              onClick={() => void calc.fetchAndSetBaseRate()}
              className="text-xs px-2.5 py-1.5"
            >
              {calc.isFetchingRate ? '조회중…' : '실시간 환율 조회'}
            </Button>
          </div>
          <Input
            id="baseRate"
            type="text"
            inputMode="decimal"
            placeholder="예) 1300.00  (직접 입력하거나 위 버튼으로 자동 완성)"
            value={calc.baseRate === 0 ? '' : String(calc.baseRate)}
            onChange={(e) => calc.setBaseRate(parseNumericInput(e.target.value))}
          />
          {calc.fetchError && (
            <p className="text-xs text-red-500 dark:text-red-400 mt-0.5">{calc.fetchError}</p>
          )}
        </div>

        {/* 우대율 & 환전금액 */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            id="discountRate"
            label="우대율 (%)"
            type="text"
            inputMode="decimal"
            placeholder="0 ~ 100"
            value={calc.discountRatePercent === null ? '' : String(calc.discountRatePercent)}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw.trim() === '') {
                calc.setDiscountRatePercent(null);
                return;
              }
              calc.setDiscountRatePercent(
                clampNumber(parseNumericInput(raw), 0, 100),
              );
            }}
          />
          <Input
            id="foreignAmount"
            label="환전금액 (외화)"
            type="text"
            inputMode="decimal"
            placeholder="예) 10000"
            value={calc.foreignAmount === 0 ? '' : String(calc.foreignAmount)}
            onChange={(e) => calc.setForeignAmount(parseNumericInput(e.target.value))}
          />
        </div>

        {/* 계산 결과 */}
        <div
          className={[
            'rounded-xl border-2 px-5 py-4 transition-colors duration-200',
            hasResult
              ? 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/60'
              : 'border-dashed border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-700/40',
          ].join(' ')}
        >
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-3">
            계산 결과
          </p>
          {hasResult ? (
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">적용환율</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
                  {`${calc.result.appliedRate.toFixed(2)}원`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">원화금액</p>
                <p className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
                  {formatKrw(calc.result.krwAmount)}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-center text-amber-700 dark:text-amber-300 py-2">
              {INVALID_INPUT_MESSAGE}
            </p>
          )}
        </div>

        {/* 구분선 */}
        <hr className="border-slate-100 dark:border-slate-700" />

        {/* 고객명 & 메모 */}
        <Input
          id="clientName"
          label="고객명"
          type="text"
          placeholder="홍길동"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
        />
        <Input
          id="memo"
          label="메모 (선택)"
          type="text"
          placeholder="참고사항 입력"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
        />

        {/* 제출 버튼 */}
        <Button
          variant="primary"
          fullWidth
          disabled={!canSubmit}
          onClick={handleAddTransaction}
        >
          거래 내역 추가
        </Button>
      </div>
    </div>
  );
}
