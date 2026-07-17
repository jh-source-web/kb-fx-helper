import { describe, it, expect } from 'vitest';
import { roundTo, formatKrw, parseNumericInput } from './index';

describe('roundTo - 부동소수점 보정 반올림', () => {
  it('일반 반올림 (올림)', () => {
    expect(roundTo(1.235, 2)).toBe(1.24);
  });

  it('일반 반올림 (내림)', () => {
    expect(roundTo(1.234, 2)).toBe(1.23);
  });

  it('FP 오차 보정: 1302.275 → 1302.28 (JS에서 1302.2749...로 계산될 수 있음)', () => {
    // 1300 * 1.00175 는 JS에서 1302.2749999999998로 계산될 수 있음
    const fpValue = 1300 * 1.00175;
    expect(roundTo(fpValue, 2)).toBe(1302.28);
  });

  it('FP 오차 보정: 907.875 → 907.88', () => {
    const fpValue = 900 * 1.00875;
    expect(roundTo(fpValue, 2)).toBe(907.88);
  });

  it('정수 자리수 반올림 (0자리)', () => {
    expect(roundTo(1302.5, 0)).toBe(1303);
  });

  it('음수 값 반올림', () => {
    expect(roundTo(-1.235, 2)).toBe(-1.24);
  });
});

describe('formatKrw - 원화 포맷팅', () => {
  it('기본 형식: "1,302,280원"', () => {
    expect(formatKrw(1302280)).toBe('1,302,280원');
  });

  it('1000 미만: "900원"', () => {
    expect(formatKrw(900)).toBe('900원');
  });

  it('0원', () => {
    expect(formatKrw(0)).toBe('0원');
  });

  it('천 단위 쉼표 3개: "1,000,000,000원"', () => {
    expect(formatKrw(1_000_000_000)).toBe('1,000,000,000원');
  });
});

describe('parseNumericInput - 문자열 → 숫자 변환', () => {
  it('콤마 포함 문자열 파싱: "1,302,280" → 1302280', () => {
    expect(parseNumericInput('1,302,280')).toBe(1302280);
  });

  it('순수 숫자 문자열: "1000" → 1000', () => {
    expect(parseNumericInput('1000')).toBe(1000);
  });

  it('소수점 문자열: "1302.28" → 1302.28', () => {
    expect(parseNumericInput('1302.28')).toBe(1302.28);
  });

  it('빈 문자열 → 0', () => {
    expect(parseNumericInput('')).toBe(0);
  });

  it('파싱 불가 문자열 → 0', () => {
    expect(parseNumericInput('abc')).toBe(0);
  });

  it('NaN 유발 문자열 → 0', () => {
    expect(parseNumericInput('1,2a3')).toBe(0);
  });
});
