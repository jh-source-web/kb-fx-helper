import { useTransactionSearch } from '../../features/search-transaction';
import { exportTransactionsToCsv, downloadCsv } from '../../features/export-transactions';
import type { Transaction } from '../../entities/transaction';
import { formatKrw } from '../../shared/lib';
import { Input, Button } from '../../shared/ui';

interface TransactionHistoryPanelProps {
  transactions: Transaction[];
  onRemoveTransaction: (id: string) => void;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function TransactionHistoryPanel({
  transactions,
  onRemoveTransaction,
}: TransactionHistoryPanelProps) {
  const { query, setQuery, filtered } = useTransactionSearch(transactions);

  function handleCsvDownload() {
    if (filtered.length === 0) return;
    const today = new Date().toISOString().slice(0, 10);
    downloadCsv(`fx-transactions-${today}.csv`, exportTransactionsToCsv(filtered));
  }

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden flex flex-col print:shadow-none print:border-0 print:rounded-none">

      {/* 화면용 헤더 ─ 인쇄 시 숨김 */}
      <div className="bg-slate-700 dark:bg-slate-900 px-6 py-4 flex items-center justify-between shrink-0 print:hidden">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">거래 내역</h2>
          <p className="text-slate-300 dark:text-slate-400 text-xs mt-0.5">당일 환전 거래 기록</p>
        </div>
        {transactions.length > 0 && (
          <span className="bg-slate-500 dark:bg-slate-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            {transactions.length}건
          </span>
        )}
      </div>

      {/* 인쇄 전용 헤더 */}
      <div className="hidden print:block px-6 py-4 border-b-2 border-slate-800">
        <h2 className="text-xl font-bold text-slate-900">환전 거래 내역</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          출력일시: {new Date().toLocaleString('ko-KR')}
          {query && ` / 검색 필터: "${query}"`}
          {` / 총 ${filtered.length}건`}
        </p>
      </div>

      {/* 검색 + 액션 버튼 ─ 인쇄 시 전체 숨김 */}
      <div className="px-6 pt-5 pb-3 shrink-0 space-y-3 print:hidden">
        <Input
          id="search"
          label="검색"
          type="text"
          placeholder="고객명, 통화, 메모 검색 (예: 홍길동)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex gap-2 justify-end">
          <Button
            variant="secondary"
            disabled={filtered.length === 0}
            onClick={handleCsvDownload}
            className="text-xs"
          >
            📥 CSV 다운로드
          </Button>
          <Button
            variant="secondary"
            onClick={() => window.print()}
            className="text-xs"
          >
            🖨 인쇄
          </Button>
        </div>
      </div>

      {/* 거래 목록 */}
      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-3 min-h-0 print:overflow-visible print:px-0 print:pb-0">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-3">
              <span className="text-2xl">📋</span>
            </div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">거래 내역이 없습니다</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              환전 계산기에서 거래를 추가해보세요
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              &ldquo;{query}&rdquo; 검색 결과 없음
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">다른 키워드로 다시 검색해보세요</p>
          </div>
        ) : (
          filtered.map((tx) => (
            <div
              key={tx.id}
              className={[
                'group rounded-xl border p-4 transition-colors',
                'border-slate-100 bg-slate-50 hover:border-slate-200 hover:bg-white',
                'dark:border-slate-700 dark:bg-slate-700/60 dark:hover:border-slate-600 dark:hover:bg-slate-700',
                'print:rounded-none print:border-0 print:border-b print:border-slate-200',
                'print:bg-white print:break-inside-avoid',
              ].join(' ')}
            >
              <div className="flex items-start justify-between gap-2">
                {/* 고객 정보 */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate print:text-base">
                      {tx.clientName}
                    </span>
                    <span
                      className={[
                        'shrink-0 text-xs font-semibold px-1.5 py-0.5 rounded',
                        tx.isBuy
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300'
                          : 'bg-orange-100 text-orange-700 dark:bg-orange-900/60 dark:text-orange-300',
                        'print:bg-transparent print:text-slate-700 print:border print:border-slate-400',
                      ].join(' ')}
                    >
                      {tx.isBuy ? '살 때' : '팔 때'}
                    </span>
                    <span className="shrink-0 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-200 dark:bg-slate-600 px-1.5 py-0.5 rounded print:bg-transparent print:border print:border-slate-400">
                      {tx.currencyCode}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {tx.foreignAmount.toLocaleString('ko-KR')} {tx.currencyCode}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">→</span>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {formatKrw(tx.krwAmount)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    적용환율 {tx.appliedRate.toFixed(2)}원
                  </p>

                  {tx.memo && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic truncate">
                      💬 {tx.memo}
                    </p>
                  )}

                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">
                    {formatDateTime(tx.createdAt)}
                  </p>
                </div>

                {/* 삭제 버튼 ─ 인쇄 시 숨김 */}
                <Button
                  variant="danger"
                  className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity px-2.5 py-1.5 text-xs print:hidden"
                  onClick={() => onRemoveTransaction(tx.id)}
                  title="거래 내역 삭제"
                >
                  삭제
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
