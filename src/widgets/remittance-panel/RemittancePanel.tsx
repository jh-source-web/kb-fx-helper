import { useRemittanceCalculator } from '../../features/calculate-remittance';
import { CURRENCIES } from '../../entities/currency';
import {
  clampNumber,
  formatKrw,
  hasValidRateAndAmount,
  parseNumericInput,
} from '../../shared/lib';
import { Input, Select } from '../../shared/ui';
import type { SelectOption } from '../../shared/ui';

const CURRENCY_OPTIONS: SelectOption[] = CURRENCIES.map((c) => ({
  value: c.code,
  label: c.label,
}));

const INVALID_INPUT_MESSAGE = '매매기준율과 금액을 올바르게 입력해주세요';

export function RemittancePanel() {
  const calc = useRemittanceCalculator();
  const inputsValid = hasValidRateAndAmount(calc.baseRate, calc.foreignAmount);
  const hasResult = inputsValid && calc.result.totalKrw > 0;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="bg-emerald-700 dark:bg-emerald-900 px-6 py-4">
        <h2 className="text-lg font-bold text-white tracking-tight">해외송금 비용 계산기</h2>
        <p className="text-emerald-200 dark:text-emerald-300 text-xs mt-0.5">
          전신환매도율·송금수수료·전신료를 자동 반영한 총 출금액을 계산합니다
        </p>
      </div>

      <div className="p-6 space-y-5">
        <Select
          id="rm-currency"
          label="송금 통화"
          options={CURRENCY_OPTIONS}
          value={calc.currencyCode}
          onChange={(e) => calc.setCurrencyCode(e.target.value)}
        />

        <Input
          id="rm-baseRate"
          label="매매기준율 (원)"
          type="text"
          inputMode="decimal"
          placeholder="예) 1320.00"
          hint={
            CURRENCIES.find((c) => c.code === calc.currencyCode)?.isPer100
              ? '※ 100단위 고시 통화 — 100엔(위안 등)당 환율을 입력하세요'
              : undefined
          }
          value={calc.baseRate === 0 ? '' : String(calc.baseRate)}
          onChange={(e) => calc.setBaseRate(parseNumericInput(e.target.value))}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            id="rm-discountRate"
            label="우대율 (%)"
            type="text"
            inputMode="decimal"
            placeholder="0 ~ 100"
            value={
              calc.discountRatePercent === null
                ? ''
                : String(calc.discountRatePercent)
            }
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
            id="rm-amount"
            label="송금액 (외화)"
            type="text"
            inputMode="decimal"
            placeholder="예) 3000"
            value={calc.foreignAmount === 0 ? '' : String(calc.foreignAmount)}
            onChange={(e) => calc.setForeignAmount(parseNumericInput(e.target.value))}
          />
        </div>

        <div
          className={[
            'rounded-xl border-2 px-5 py-4 transition-colors duration-200',
            hasResult
              ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/60'
              : 'border-dashed border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-700/40',
          ].join(' ')}
        >
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-3">
            송금 비용 내역
          </p>

          {hasResult ? (
            <>
              <div className="space-y-2 mb-3 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span>전신환매도율</span>
                  <span className="font-semibold tabular-nums">
                    {calc.result.ttSellingRate.toFixed(2)}원
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>송금원금</span>
                  <span className="font-semibold tabular-nums">
                    {formatKrw(calc.result.principalKrw)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>송금수수료 (자동)</span>
                  <span className="font-semibold tabular-nums">
                    {formatKrw(calc.result.transferFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>전신료 (고정)</span>
                  <span className="font-semibold tabular-nums">
                    {formatKrw(calc.result.cableFee)}
                  </span>
                </div>
                <hr className="border-emerald-200 dark:border-emerald-700 my-1" />
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  총 출금액
                </span>
                <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">
                  {formatKrw(calc.result.totalKrw)}
                </span>
              </div>
            </>
          ) : (
            <p className="text-sm text-center text-amber-700 dark:text-amber-300 py-2">
              {INVALID_INPUT_MESSAGE}
            </p>
          )}
        </div>

        <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
          이 수수료 기준은 예시이며 실제 은행 수수료와 다를 수 있습니다
        </p>
      </div>
    </div>
  );
}
