import { useState, useMemo } from 'react';
import type { Transaction } from '../../entities/transaction';

interface UseTransactionSearchReturn {
  query: string;
  setQuery: (q: string) => void;
  filtered: Transaction[];
}

/**
 * 거래 내역 실시간 검색 필터 훅.
 * clientName / currencyCode / memo 필드를 대소문자 구분 없이 필터링.
 */
export function useTransactionSearch(
  transactions: Transaction[],
): UseTransactionSearchReturn {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (tx) =>
        tx.clientName.toLowerCase().includes(q) ||
        tx.currencyCode.toLowerCase().includes(q) ||
        (tx.memo?.toLowerCase().includes(q) ?? false),
    );
  }, [transactions, query]);

  return { query, setQuery, filtered };
}
