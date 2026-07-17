import { useState, useEffect } from 'react';

export interface Transaction {
  id: string;            // crypto.randomUUID()
  clientName: string;
  currencyCode: string;
  foreignAmount: number;
  appliedRate: number;   // 소수점 둘째 자리 반올림
  krwAmount: number;     // 원화 정수 반올림
  isBuy: boolean;        // true: 현찰 살 때, false: 현찰 팔 때
  memo?: string;
  createdAt: string;     // ISO 8601
}

/** ExchangePanel 등 외부에서 거래를 추가할 때 넘기는 입력 타입 (id/createdAt 제외) */
export type AddTransactionInput = Omit<Transaction, 'id' | 'createdAt'>;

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
 * - 마운트 시 localStorage에서 초기 데이터 로드
 * - addTransaction: id/createdAt을 자동 생성하여 목록 앞에 추가 후 저장
 * - removeTransaction: id로 항목 삭제 후 저장
 */
export function useTransactions(): UseTransactionsReturn {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    setTransactions(loadTransactions());
  }, []);

  function addTransaction(input: AddTransactionInput): void {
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
  }

  function removeTransaction(id: string): void {
    setTransactions((prev) => {
      const updated = prev.filter((tx) => tx.id !== id);
      saveTransactions(updated);
      return updated;
    });
  }

  return { transactions, addTransaction, removeTransaction };
}
