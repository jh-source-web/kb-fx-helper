import { describe, it, expect } from 'vitest';
import {
  roundTo,
  formatKrw,
  parseNumericInput,
  clampNumber,
  hasValidRateAndAmount,
} from './index';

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

  it('문자·특수문자는 무시하고 숫자만 반영: "12abc34" → 1234', () => {
    expect(parseNumericInput('12abc34')).toBe(1234);
  });

  it('특수문자 섞인 입력: "1,3@02.2#8" → 1302.28', () => {
    expect(parseNumericInput('1,3@02.2#8')).toBe(1302.28);
  });

  it('문자만 입력 → 0 (앱 크래시 없이 빈 값 처리)', () => {
    expect(parseNumericInput('abc')).toBe(0);
    expect(parseNumericInput('$$$')).toBe(0);
  });

  it('음수 부호 유지: "-10" → -10', () => {
    expect(parseNumericInput('-10')).toBe(-10);
  });

  it('중복 소수점은 첫 번째만 유지: "12.3.4" → 12.34', () => {
    expect(parseNumericInput('12.3.4')).toBe(12.34);
  });
});

describe('clampNumber - 범위 제한', () => {
  it('우대율 -10 → 0으로 clamp', () => {
    expect(clampNumber(-10, 0, 100)).toBe(0);
  });

  it('우대율 150 → 100으로 clamp', () => {
    expect(clampNumber(150, 0, 100)).toBe(100);
  });

  it('범위 안 값은 그대로', () => {
    expect(clampNumber(50, 0, 100)).toBe(50);
  });

  it('경계값 0·100은 그대로', () => {
    expect(clampNumber(0, 0, 100)).toBe(0);
    expect(clampNumber(100, 0, 100)).toBe(100);
  });

  it('NaN → min 반환', () => {
    expect(clampNumber(Number.NaN, 0, 100)).toBe(0);
  });
});

describe('hasValidRateAndAmount - 빈 값·0·음수 검증', () => {
  it('양수 환율·금액이면 true', () => {
    expect(hasValidRateAndAmount(1540, 500)).toBe(true);
  });

  it('환율 0이면 false', () => {
    expect(hasValidRateAndAmount(0, 500)).toBe(false);
  });

  it('금액 0이면 false', () => {
    expect(hasValidRateAndAmount(1540, 0)).toBe(false);
  });

  it('환율 음수이면 false', () => {
    expect(hasValidRateAndAmount(-100, 500)).toBe(false);
  });

  it('금액 음수이면 false', () => {
    expect(hasValidRateAndAmount(1540, -1)).toBe(false);
  });

  it('둘 다 비어 있으면(0) false', () => {
    expect(hasValidRateAndAmount(0, 0)).toBe(false);
  });
});
