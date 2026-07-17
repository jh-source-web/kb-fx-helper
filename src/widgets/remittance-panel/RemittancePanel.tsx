import { useRemittanceCalculator } from '../../features/calculate-remittance';
import { CURRENCIES } from '../../entities/currency';
import { formatKrw, parseNumericInput } from '../../shared/lib';
import { Input, Select } from '../../shared/ui';
import type { SelectOption } from '../../shared/ui';

const CURRENCY_OPTIONS: SelectOption[] = CURRENCIES.map((c) => ({
  value: c.code,
  label: c.label,
}));

export function RemittancePanel() {
  const calc = useRemittanceCalculator();
  const hasResult = calc.result.totalKrwCost > 0;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      {/* 헤더 */}
      <div className="bg-emerald-700 dark:bg-emerald-900 px-6 py-4">
        <h2 className="text-lg font-bold text-white tracking-tight">해외송금 비용 계산기</h2>
        <p className="text-emerald-200 dark:text-emerald-300 text-xs mt-0.5">
          송금수수료·전신료를 포함한 총 원화 비용을 계산합니다
        </p>
      </div>

      <div className="p-6 space-y-5">
        {/* 통화 */}
        <Select
          id="rm-currency"
          label="송금 통화"
          options={CURRENCY_OPTIONS}
          value={calc.currencyCode}
          onChange={(e) => calc.setCurrencyCode(e.target.value)}
        />

        {/* 전신환매도율 */}
        <Input
          id="rm-ttRate"
          label="전신환매도율 (TT Selling Rate, 원)"
          type="number"
          min="0"
          step="0.01"
          placeholder="예) 1310.00"
          hint={
            CURRENCIES.find((c) => c.code === calc.currencyCode)?.isPer100
              ? '※ 100단위 고시 통화 — 100엔(위안 등)당 환율을 입력하세요'
              : undefined
          }
          value={calc.ttSellingRate === 0 ? '' : String(calc.ttSellingRate)}
          onChange={(e) => calc.setTtSellingRate(parseNumericInput(e.target.value))}
        />

        {/* 송금액 */}
        <Input
          id="rm-amount"
          label="송금액 (외화)"
          type="number"
          min="0"
          step="1"
          placeholder="예) 1000"
          value={calc.foreignAmount === 0 ? '' : String(calc.foreignAmount)}
          onChange={(e) => calc.setForeignAmount(parseNumericInput(e.target.value))}
        />

        {/* 수수료 행 */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            id="rm-transferFee"
            label="송금수수료 (원)"
            type="number"
            min="0"
            step="100"
            placeholder="예) 5000"
            value={calc.transferFee === 0 ? '' : String(calc.transferFee)}
            onChange={(e) => calc.setTransferFee(parseNumericInput(e.target.value))}
          />
          <Input
            id="rm-cableFee"
            label="전신료 (원)"
            type="number"
            min="0"
            step="100"
            placeholder="예) 8000"
            value={calc.cableFee === 0 ? '' : String(calc.cableFee)}
            onChange={(e) => calc.setCableFee(parseNumericInput(e.target.value))}
          />
        </div>

        {/* 비용 내역 + 결과 */}
        <div
          className={[
            'rounded-xl border-2 px-5 py-4 transition-colors duration-200',
            hasResult
              ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/60'
              : 'border-dashed border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-700/40',
          ].join(' ')}
        >
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-3">
            총 원화 비용
          </p>

          {hasResult ? (
            <>
              {/* 비용 상세 */}
              <div className="space-y-1.5 mb-3 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex justify-between">
                  <span>환전 비용</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {formatKrw(
                      calc.result.totalKrwCost - calc.transferFee - calc.cableFee,
                    )}
                  </span>
                </div>
                {calc.transferFee > 0 && (
                  <div className="flex justify-between">
                    <span>송금수수료</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {formatKrw(calc.transferFee)}
                    </span>
                  </div>
                )}
                {calc.cableFee > 0 && (
                  <div className="flex justify-between">
                    <span>전신료</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {formatKrw(calc.cableFee)}
                    </span>
                  </div>
                )}
                <hr className="border-emerald-200 dark:border-emerald-700 my-1" />
              </div>

              {/* 합계 */}
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">합계</span>
                <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
                  {formatKrw(calc.result.totalKrwCost)}
                </span>
              </div>
            </>
          ) : (
            <p className="text-slate-400 dark:text-slate-500 text-sm text-center py-2">—</p>
          )}
        </div>

        {!hasResult && (
          <p className="text-center text-xs text-slate-400 dark:text-slate-500">
            전신환매도율과 송금액을 입력하면 자동으로 계산됩니다
          </p>
        )}
      </div>
    </div>
  );
}
