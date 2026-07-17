import { isSupabaseEnabled, supabase } from '../../shared/api/supabaseClient';
import type { AddTransactionInput, Transaction } from './types';

/** Supabase transactions 테이블 행 (snake_case) */
interface TransactionRow {
  id: string;
  client_name: string;
  currency_code: string;
  foreign_amount: number;
  applied_rate: number;
  krw_amount: number;
  is_buy: boolean;
  memo: string | null;
  created_at: string;
}

function rowToTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    clientName: row.client_name,
    currencyCode: row.currency_code,
    foreignAmount: row.foreign_amount,
    appliedRate: row.applied_rate,
    krwAmount: row.krw_amount,
    isBuy: row.is_buy,
    memo: row.memo ?? undefined,
    createdAt: row.created_at,
  };
}

function inputToRow(input: AddTransactionInput) {
  return {
    client_name: input.clientName,
    currency_code: input.currencyCode,
    foreign_amount: input.foreignAmount,
    applied_rate: input.appliedRate,
    krw_amount: input.krwAmount,
    is_buy: input.isBuy,
    memo: input.memo ?? null,
  };
}

/** transactions 테이블에서 전체 조회 (created_at 내림차순) */
export async function fetchTransactionsFromSupabase(): Promise<Transaction[]> {
  if (!isSupabaseEnabled() || !supabase) {
    throw new Error('Supabase is not enabled');
  }

  const { data, error } = await supabase
    .from('transactions')
    .select(
      'id, client_name, currency_code, foreign_amount, applied_rate, krw_amount, is_buy, memo, created_at',
    )
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data as TransactionRow[] | null)?.map(rowToTransaction) ?? [];
}

/** 신규 행 insert 후 생성된 행 반환 */
export async function insertTransactionToSupabase(
  input: AddTransactionInput,
): Promise<Transaction> {
  if (!isSupabaseEnabled() || !supabase) {
    throw new Error('Supabase is not enabled');
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert(inputToRow(input))
    .select(
      'id, client_name, currency_code, foreign_amount, applied_rate, krw_amount, is_buy, memo, created_at',
    )
    .single();

  if (error) throw error;
  return rowToTransaction(data as TransactionRow);
}

/** id로 행 삭제 */
export async function deleteTransactionFromSupabase(id: string): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) {
    throw new Error('Supabase is not enabled');
  }

  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw error;
}
