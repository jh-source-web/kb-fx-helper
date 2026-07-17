import { describe, it, expect } from 'vitest'
import { applyExchangeRate, exchangeToKRW } from './applyRate'

describe('환전 계산기 (명세서 5.1)', () => {
  it('① USD 현찰 살 때 / 1,320 / 스프레드 1.75% / 우대 0% → 1,343.10', () => {
    expect(applyExchangeRate(1320, 1.75, 0, 'buy')).toBe(1343.10)
  })
  it('② 우대 70% → 1,326.93', () => {
    expect(applyExchangeRate(1320, 1.75, 70, 'buy')).toBe(1326.93)
  })
  it('③ 현찰 팔 때 → 1,296.90', () => {
    expect(applyExchangeRate(1320, 1.75, 0, 'sell')).toBe(1296.90)
  })
  it('④ JPY(100엔당) ¥100,000 환전 → 915,750원', () => {
    const rate = applyExchangeRate(900, 1.75, 0, 'buy')  // 915.75
    expect(exchangeToKRW(100_000, rate, 100)).toBe(915_750)
  })
  it('⑤ 전신환 1.0% / $1,000 → 1,333,200원', () => {
    const rate = applyExchangeRate(1320, 1.0, 0, 'buy')  // 1,333.20
    expect(exchangeToKRW(1_000, rate, 1)).toBe(1_333_200)
  })
  it('우대 100% → 적용환율 = 매매기준율', () => {
    expect(applyExchangeRate(1320, 1.75, 100, 'buy')).toBe(1320.00)
  })
})
