import type { Transaction } from '../../entities/transaction';

const CSV_HEADERS = [
  '고객명',
  '통화',
  '거래구분',
  '외화금액',
  '적용환율',
  '원화금액',
  '메모',
  '등록일시',
];

/**
 * 셀 값에 콤마·줄바꿈·큰따옴표가 포함된 경우 RFC 4180에 맞게 이스케이프.
 */
function escapeCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDateTimeForCsv(iso: string): string {
  return new Date(iso).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/**
 * Transaction 배열을 CSV 문자열로 변환.
 * UTF-8 BOM은 downloadCsv 쪽에서 붙이므로 여기서는 순수 CSV 내용만 반환.
 */
export function exportTransactionsToCsv(transactions: Transaction[]): string {
  const rows = transactions.map((tx) => [
    escapeCell(tx.clientName),
    escapeCell(tx.currencyCode),
    escapeCell(tx.isBuy ? '살 때' : '팔 때'),
    String(tx.foreignAmount),
    tx.appliedRate.toFixed(2),
    String(tx.krwAmount),
    escapeCell(tx.memo ?? ''),
    escapeCell(formatDateTimeForCsv(tx.createdAt)),
  ]);

  return [CSV_HEADERS.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

/**
 * CSV 문자열을 브라우저에서 파일로 다운로드.
 * 엑셀 한글 호환을 위해 UTF-8 BOM(\ufeff)을 앞에 붙임.
 */
export function downloadCsv(filename: string, csvContent: string): void {
  const BOM = '\ufeff';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
