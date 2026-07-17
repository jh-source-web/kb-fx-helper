# prompts.md — AI 협업 주요 프롬프트 로그

이 문서는 `git log`·커밋 메시지·파일 변경 내역과 `docs/TASK.md` Phase를 근거로,
외환 창구 업무 도우미(kb-fx-helper)에서 AI와 협업할 때 사용했을 법한 **핵심 프롬프트를 커밋/기능 단위로 재구성**한 기록이다.

> 실제 Chat 원문을 그대로 옮긴 것이 아니라, 커밋·Task·현재 코드베이스를 바탕으로 복원한 로그이다.

---

## 커밋 히스토리 요약

| 커밋 | 메시지 |
|------|--------|
| `b048582` | feat: FX 창구 업무 도우미 초기 구현 |
| `9f5d3d6` | test: coderabbit 리뷰 테스트 |
| `2bc513f` | chore: FSD/TDD 가디언 서브에이전트 추가 |

초기 구현 커밋(`b048582`)에 Task 1-1~5-1 및 확장 기능(실시간 환율, CSV/인쇄, 다크모드, 해외송금)이 한꺼번에 포함되어 있다. 아래는 Task 단위로 프롬프트를 재구성한 것이다.

---

## Task 1-1 — 프로젝트 초기화·FSD 골격

**근거:** `b048582` — Vite/React/TS/Tailwind, `src/{app,pages,widgets,features,entities,shared}` 레이어 생성

**핵심 프롬프트 (재구성):**

> `docs/TRD.md`와 `docs/TASK.md` Task 1-1을 참고해서 React 19 + TypeScript + Vite + TailwindCSS 프로젝트를 초기화하고, FSD 레이어(app → pages → widgets → features → entities → shared) 폴더와 각 슬라이스 `index.ts` 공개 API 골격을 만들어줘.

---

## Task 1-2 — Cursor Rules·표준 문서

**근거:** `b048582` — `.cursor/rules/00~30-*.mdc`, `docs/PRD.md`, `docs/TRD.md`, `docs/TASK.md`

**핵심 프롬프트 (재구성):**

> `.cursor/rules`에 00-architecture / 10-domain-fx / 20-ui / 30-testing mdc를 작성하고, docs에 PRD·TRD·TASK를 맞춰 정리해줘. FSD 단방향 의존과 외환 계산 TDD 규칙을 alwaysApply/글로브에 맞게 넣어줘.

---

## Task 2-1 — entities/rate TDD

**근거:** `b048582` — `src/entities/rate/index.ts`, `rate.test.ts`, `shared/lib` 반올림

**핵심 프롬프트 (재구성):**

> `docs/PRD.md` 계산 공식과 `.cursor/rules/10-domain-fx.mdc`, `30-testing.mdc`를 따라 `calculateAppliedRate` / `calculateKrwAmount`를 TDD로 구현하고 Vitest로 Scenario A·JPY 100엔 단위까지 통과시켜줘.

---

## Task 3-1 — shared UI·포맷터

**근거:** `b048582` — `shared/ui/{Button,Input,Select}`, `shared/lib` (`formatKrw`, `roundTo`, `parseNumericInput`)

**핵심 프롬프트 (재구성):**

> shared/ui에 Button·Input·Select를 만들고, shared/lib에 천 단위 원화 포맷과 부동소수점 보정 반올림 유틸을 추가한 뒤 단위 테스트도 작성해줘.

---

## Task 4-1 — 환전 계산 feature·widget

**근거:** `b048582` — `features/calculate-exchange`, `widgets/exchange-panel`

**핵심 프롬프트 (재구성):**

> useExchangeCalculator 훅으로 통화·매매기준율·살/팔·우대율·외화금액을 받아 entities/rate를 호출하고, ExchangePanel 위젯에서 실시간 결과를 보여줘. FSD상 features는 widgets를 import하면 안 돼.

---

## Task 4-2 — 거래 기록·localStorage

**근거:** `b048582` — `entities/transaction` (`useTransactions`, load/save)

**핵심 프롬프트 (재구성):**

> Transaction 인터페이스는 도메인 규칙대로 유지하고, localStorage에 거래 목록을 저장·조회·추가·삭제하는 useTransactions를 entities/transaction에 구현해줘. PRD의 기본 영속성은 localStorage야.

---

## Task 4-3 — 검색·거래 내역 위젯

**근거:** `b048582` — `features/search-transaction`, `widgets/transaction-history-panel`

**핵심 프롬프트 (재구성):**

> 고객명·통화·메모 키워드로 실시간 필터하는 useTransactionSearch와, 목록·삭제 UI를 갖춘 TransactionHistoryPanel을 만들어줘.

---

## Task 5-1 — 대시보드 조립

**근거:** `b048582` — `pages/dashboard/DashboardPage.tsx`, 앱 진입점

**핵심 프롬프트 (재구성):**

> ExchangePanel과 TransactionHistoryPanel을 pages/dashboard에 배치하고 Tailwind로 반응형 레이아웃을 마감해줘. 거래 추가/삭제는 페이지에서 훅 상태를 내려주는 방식으로 연결해줘.

---

## 확장: 실시간 환율 API

**근거:** `b048582` — `shared/api/exchangeRateApi.ts`, ExchangePanel「실시간 환율 조회」

**핵심 프롬프트 (재구성):**

> Frankfurter API로 선택 통화의 KRW 매매기준율을 가져와 baseRate에 채우는 fetchLiveRate를 shared/api에 두고, ExchangePanel에서 호출해줘. JPY는 100엔 고시로 환산해줘.

---

## 확장: CSV 다운로드·인쇄

**근거:** `b048582` — `features/export-transactions`, TransactionHistoryPanel 버튼

**핵심 프롬프트 (재구성):**

> 필터된 거래 목록을 CSV로 내보내고 브라우저 인쇄할 수 있게 features/export-transactions와 위젯 버튼을 추가해줘.

---

## 확장: 다크모드

**근거:** `b048582` — `shared/lib` 테마 유틸, 대시보드 토글, Tailwind `dark:` 클래스

**핵심 프롬프트 (재구성):**

> localStorage에 테마를 저장하는 getInitialTheme/applyTheme를 두고 헤더에서 라이트/다크를 전환해줘. UI는 dark: 변형을 지원해야 해.

---

## 확장: 해외송금 비용 계산기

**근거:** `b048582` — `entities/remittance`, `features/calculate-remittance`, `widgets/remittance-panel`

**핵심 프롬프트 (재구성):**

> PRD 선택 기능인 해외송금 비용 계산기를 FSD에 맞게 추가해줘. 전신환매도율·수수료·전신료를 반영한 총 원화 비용을 탭 UI로 제공하고 Vitest로 검증해줘.

---

## 커밋 `9f5d3d6` — CodeRabbit 리뷰 테스트

**근거:** README 1줄 변경, 메시지 `test: coderabbit 리뷰 테스트`

**핵심 프롬프트 (재구성):**

> CodeRabbit 자동 리뷰가 동작하는지 확인하려고 README에 테스트용 변경을 커밋·PR 해줘.

---

## 커밋 `2bc513f` — FSD/TDD 가디언 서브에이전트

**근거:** `.cursor/agents/fsd-guardian.md` 추가

**핵심 프롬프트 (재구성):**

> FSD 단방향 의존과 entities/rate·shared/lib TDD를 지키며 도메인/구조 작업을 검토·구현하는 fsd-guardian 서브에이전트를 `.cursor/agents`에 등록해줘.

---

## 후속 협업(워킹 트리 확장 작업)에서 자주 쓴 프롬프트 유형

초기 커밋 이후 로컬에서 이어진 AI 협업(Supabase 연동, 입력 검증, 송금 수수료 자동 산정, 채점용 `applyExchangeRate` 래퍼 등)에서 반복된 패턴:

1. **문서 첨부:** `@docs/PRD.md` `@docs/TRD.md` `@.cursor/rules` 를 붙이고 FSD/도메인 규칙을 지키라고 명시
2. **검증 요구:** `npm test` / `npm run dev` / Playwright로 시나리오 수치 일치 확인
3. **가디언:** `entities/rate`·레이어 이동 시 fsd-guardian 활용
4. **채점 호환:** 퍼센트 단위 인자를 받는 `applyExchangeRate` / `exchangeToKRW` 래퍼 추가

---

## 참고

- 작업 흐름 원문: `docs/WORKFLOW.md`
- Task 분해: `docs/TASK.md`
- 아키텍처: `docs/ARCHITECTURE.md`
