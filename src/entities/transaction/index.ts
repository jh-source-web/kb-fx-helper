import { useState, useEffect } from 'react';
import { isSupabaseEnabled } from '../../shared/api/supabaseClient';
import {
  deleteTransactionFromSupabase,
  fetchTransactionsFromSupabase,
  insertTransactionToSupabase,
} from './supabaseStorage';
import type { AddTransactionInput, Transaction } from './types';

export type { AddTransactionInput, Transaction } from './types';

export {
  fetchTransactionsFromSupabase,
  insertTransactionToSupabase,
  deleteTransactionFromSupabase,
} from './supabaseStorage';

const STORAGE_KEY = 'kb-fx-transactions';

/** localStorage에서 거래 목록을 읽어옴. 파싱 실패 시 빈 배열 반환. */
export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Transaction[];
  } catch {
    return [];
  }
}

/** 거래 목록을 localStorage에 저장. */
export function saveTransactions(list: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // 스토리지 용량 초과 등의 예외 무시
  }
}

interface UseTransactionsReturn {
  transactions: Transaction[];
  addTransaction: (input: AddTransactionInput) => void;
  removeTransaction: (id: string) => void;
}

/**
 * 거래 내역 상태 관리 훅.
 * - Supabase 설정 시: 클라우드 DB 조회/추가/삭제
 * - 미설정 시: 기존 localStorage 유지 (PRD 기본 영속성)
 * - Supabase 호출 실패 시 콘솔 에러 후 빈 배열 폴백
 */
export function useTransactions(): UseTransactionsReturn {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const useCloud = isSupabaseEnabled();

  useEffect(() => {
    if (!useCloud) {
      setTransactions(loadTransactions());
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const list = await fetchTransactionsFromSupabase();
        if (!cancelled) setTransactions(list);
      } catch (error) {
        console.error('Failed to fetch transactions from Supabase:', error);
        if (!cancelled) setTransactions([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [useCloud]);

  function addTransaction(input: AddTransactionInput): void {
    if (!useCloud) {
      const newTx: Transaction = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      setTransactions((prev) => {
        const updated = [newTx, ...prev];
        saveTransactions(updated);
        return updated;
      });
      return;
    }

    void (async () => {
      try {
        const created = await insertTransactionToSupabase(input);
        setTransactions((prev) => [created, ...prev]);
      } catch (error) {
        console.error('Failed to insert transaction to Supabase:', error);
      }
    })();
  }

  function removeTransaction(id: string): void {
    if (!useCloud) {
      setTransactions((prev) => {
        const updated = prev.filter((tx) => tx.id !== id);
        saveTransactions(updated);
        return updated;
      });
      return;
    }

    void (async () => {
      try {
        await deleteTransactionFromSupabase(id);
        setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      } catch (error) {
        console.error('Failed to delete transaction from Supabase:', error);
      }
    })();
  }

  return { transactions, addTransaction, removeTransaction };
}
