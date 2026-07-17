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
