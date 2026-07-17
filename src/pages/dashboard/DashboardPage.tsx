import { useState, useEffect } from 'react';
import { useTransactions } from '../../entities/transaction';
import { ExchangePanel } from '../../widgets/exchange-panel';
import { TransactionHistoryPanel } from '../../widgets/transaction-history-panel';
import { RemittancePanel } from '../../widgets/remittance-panel';
import { getInitialTheme, applyTheme } from '../../shared/lib';
import type { Theme } from '../../shared/lib';

type LeftTab = 'exchange' | 'remittance';

const TAB_CONFIG: { id: LeftTab; label: string }[] = [
  { id: 'exchange', label: '환전 계산기' },
  { id: 'remittance', label: '해외송금 비용 계산기' },
];

export function DashboardPage() {
  const { transactions, addTransaction, removeTransaction } = useTransactions();
  const [activeTab, setActiveTab] = useState<LeftTab>('exchange');

  // ── 다크모드 ──────────────────────────────────────────────────
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }
  // ─────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
      {/* 상단 헤더 ─ 인쇄 시 숨김 */}
      <header className="bg-blue-800 dark:bg-blue-950 text-white px-4 py-3 shadow-md sticky top-0 z-10 print:hidden">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-yellow-400 flex items-center justify-center shrink-0">
            <span className="text-blue-900 font-extrabold text-sm leading-none">KB</span>
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold leading-tight truncate">
              외환 창구 업무 도우미
            </h1>
            <p className="text-blue-300 dark:text-blue-400 text-xs">FX Counter Assistant</p>
          </div>

          {/* 오늘 거래 건수 */}
          {transactions.length > 0 && (
            <div className="ml-auto mr-2 shrink-0 text-right">
              <p className="text-blue-300 dark:text-blue-400 text-xs">오늘 거래</p>
              <p className="text-white text-sm font-bold">{transactions.length}건</p>
            </div>
          )}

          {/* 다크모드 토글 버튼 */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
            className={[
              'ml-auto shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-lg',
              'transition-colors duration-150',
              'bg-blue-700 hover:bg-blue-600 dark:bg-blue-900 dark:hover:bg-blue-800',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400',
              transactions.length > 0 ? 'ml-0' : 'ml-auto',
            ].join(' ')}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* 메인 콘텐츠 - 모바일 1단 / md 이상 2단 / 인쇄 시 블록 */}
      <main className="max-w-6xl mx-auto px-4 py-6 md:py-8 print:px-0 print:py-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:items-start print:block">

          {/* 왼쪽: 탭 전환 영역 ─ 인쇄 시 숨김 */}
          <div className="flex flex-col gap-0 print:hidden">
            {/* 탭 바 */}
            <div className="flex rounded-t-2xl overflow-hidden border border-b-0 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
              {TAB_CONFIG.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={[
                      'flex-1 px-4 py-3 text-xs font-semibold transition-colors duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400',
                      isActive
                        ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 border-b-2 border-blue-700 dark:border-blue-400'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700',
                    ].join(' ')}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* 탭 콘텐츠 - rounded-t-none으로 탭 바와 연결 */}
            <div className="[&>div]:rounded-t-none">
              {activeTab === 'exchange' ? (
                <ExchangePanel onAddTransaction={addTransaction} />
              ) : (
                <RemittancePanel />
              )}
            </div>
          </div>

          {/* 오른쪽: 거래 내역 패널 ─ 인쇄 시 전체 너비로 확장 */}
          <div className="md:sticky md:top-[68px] md:max-h-[calc(100vh-84px)] print:static print:max-h-none">
            <TransactionHistoryPanel
              transactions={transactions}
              onRemoveTransaction={removeTransaction}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
