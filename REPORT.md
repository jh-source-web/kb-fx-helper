# REPORT — 외환 창구 업무 도우미 (kb-fx-helper)

본 보고서는 저장소에 **실제로 존재하는** 문서·설정·코드를 근거로 작성했다.  
고급 기능 중 NotebookLM·Ollama는 앱 런타임 의존성이 아닌 **개발·학습 체험**으로 §6에 별도 기술했다.

**확인에 사용한 근거:** `docs/PRD.md`, `docs/TRD.md`, `docs/TASK.md`, `docs/ARCHITECTURE.md`, `docs/WORKFLOW.md`, `package.json`, `.cursor/rules/*.mdc`, `.cursor/agents/fsd-guardian.md`, `.coderabbit.yaml`, `.cursor/mcp.json`, `.env.example`, `git log --oneline`, `src/**` 구현 파일, README에 명시·접속 확인된 Vercel URL.

**git log --oneline (확인 시점):**

```
2bc513f chore: FSD/TDD 가디언 서브에이전트 추가
9f5d3d6 test: coderabbit 리뷰 테스트
b048582 feat: FX 창구 업무 도우미 초기 구현
```

---

## 1. 프로젝트 개요

출처: `docs/PRD.md` §1~2

| 항목 | 내용 |
|------|------|
| 제품명 | 외환 창구 업무 도우미 (FX Counter Assistant) |
| 배경 | 은행 외환 창구 직원은 환전 금액 계산·거래 기록 수기를 반복한다. 환율·스프레드·우대율이 복합적으로 작용해 계산 실수 가능성이 있고, 거래 기록의 체계적 관리가 필요하다. |
| 목적 | 환전 금액 계산 자동화로 업무 실수를 줄이고, 당일 거래 내역을 신속히 기록·검색할 수 있는 웹 앱을 구축한다. 아키텍처·워크플로를 표준화해 협업·유지보수를 용이하게 한다. |
| 대상 사용자 | 은행 영업점의 외환 창구 담당 직원 (대면 거래 지원) |

---

## 2. 설치 및 실행 방법

### 2.1 클론·의존성

```bash
git clone https://github.com/jh-source-web/kb-fx-helper.git
cd kb-fx-helper
npm install
```

- 패키지 매니저·스크립트: `package.json` (`react` 19, `vite`, `vitest`, `@supabase/supabase-js` 등)

### 2.2 환경 변수 (`.env.example` 기준)

루트에 `.env`를 만들고 `.env.example`을 참고한다.

| 변수 | 설명 |
|------|------|
| `VITE_SUPABASE_URL` | Supabase 프로젝트 URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon / publishable 키 |

`.env.example`에 명시된 대로 **두 값 중 하나라도 비어 있으면 localStorage만 사용**한다.  
코드상 `isSupabaseEnabled()`가 `false`이면 `useTransactions`가 localStorage 경로로 폴백한다 (`src/shared/api/supabaseClient.ts`, `src/entities/transaction`).

실시간 환율은 Frankfurter 공개 API를 사용하며 API 키가 필요 없다 (`.env.example` 주석, `src/shared/api/exchangeRateApi.ts`).

### 2.3 개발·테스트·빌드

```bash
npm run dev      # Vite 개발 서버 (기본 http://localhost:5173)
npm test         # vitest run --config vitest.config.ts
npm run build    # tsc -b && vite build
```

### 2.4 배포 URL

- Production (Vercel): [https://kb-fx-helper.vercel.app](https://kb-fx-helper.vercel.app)  
  (`README.md`에 명시, 본 작성 시점에 해당 URL 응답 확인)

---

## 3. 주요 기능 설명

| 기능 | 구현 위치 (요약) | 대응 PRD |
|------|------------------|----------|
| **환전 계산기** — 통화(USD/JPY/EUR/CNY), 매매기준율, 살/팔, 스프레드·우대율, 적용환율·원화 | `widgets/exchange-panel`, `features/calculate-exchange`, `entities/rate`, `entities/currency` | PRD §3.1 |
| **거래 기록 관리** — 등록·삭제·고객명/통화/메모 실시간 검색 | `entities/transaction`, `features/search-transaction`, `widgets/transaction-history-panel` | PRD §3.2 |
| **영속성** — 기본 localStorage, env 설정 시 Supabase | `useTransactions` + `supabaseStorage` / `loadTransactions` | PRD §3.2 데이터 지속성 (기본·확장) |
| **해외송금 비용 계산기** — 전신환 1.0%·구간 수수료·전신료 8,000원 자동 | `widgets/remittance-panel`, `features/calculate-remittance`, `entities/remittance` | PRD §3.3 (선택) |
| **CSV 내보내기 / 인쇄** | `features/export-transactions`, `TransactionHistoryPanel` (`window.print`) | 거래 기록 활용·업무 산출물 (PRD §3.2 연계) |
| **실시간 환율 조회** | `shared/api/exchangeRateApi.ts` (Frankfurter), ExchangePanel 버튼 | PRD §3.1 「선택 구현 시 실시간 환율 API」 |
| **다크모드 / 반응형** | `getInitialTheme`/`applyTheme`, Dashboard `dark:`·`md:` 레이아웃 | UI/사용성 (TRD·UI 규칙, 대시보드 조립 Task 5-1) |

---

## 4. 선택한 아키텍처(FSD)와 그 이유

출처: `docs/ARCHITECTURE.md`, `docs/TRD.md` §2, `.cursor/rules/00-architecture.mdc`, `.cursor/rules/30-testing.mdc`

### 선택 이유

- **레이어별 책임 분리:** 화면·위젯·시나리오·도메인·인프라를 나누어 변경 영향 범위를 제한한다.
- **단방향 의존성:** `app → pages → widgets → features → entities → shared`만 허용해 순환 참조와 규칙 붕괴를 막는다.
- **유지보수·협업:** Cursor Rules·가디언·문서와 같은 기준으로 사람·AI가 구조를 맞출 수 있다.

### 레이어 역할

| 레이어 | 역할 |
|--------|------|
| `app` | 전역 진입·스타일 (`src/app/App.tsx`, `main.tsx`) |
| `pages` | 라우트 화면 (`dashboard`) |
| `widgets` | 독립 대형 UI 블록 |
| `features` | 사용자 인터랙션·훅 |
| `entities` | 도메인 모델·순수 계산 |
| `shared` | api / lib / ui 등 범용 인프라 |

### 공개 API·순수 함수

- 슬라이스 외부는 **`index.ts` 공개 API**만 사용한다 (`ARCHITECTURE.md` §5).
- `entities/rate`, `entities/remittance` 계산은 UI·저장소에 의존하지 않는 **순수 함수**이며, Vitest로 TDD 검증한다 (`rate.test.ts`, `remittance.test.ts`, `applyRate.test.ts`, `30-testing.mdc`).

---

## 5. 표준 Cursor Rules와 Workflow

### 5.1 `.cursor/rules/` (4개)

| 파일 | alwaysApply / globs | 역할 |
|------|---------------------|------|
| `00-architecture.mdc` | `alwaysApply: true` | FSD 레이어·단방향 의존 강제 |
| `10-domain-fx.mdc` | `globs: src/entities/**/*.ts, src/shared/lib/**/*.ts, src/shared/config/**/*.ts` | 외환 계산·Transaction 계약 |
| `20-ui.mdc` | `globs: src/**/*.tsx, src/**/*.css` | React/Tailwind UI 규칙 |
| `30-testing.mdc` | `globs: src/**/*.test.ts` 등 | Vitest·TDD 가이드 |

### 5.2 `docs/WORKFLOW.md` 7단계 요약

1. **기획 (PRD)** — 요구·시나리오 확정  
2. **아키텍처 설계** — FSD·단방향·`index.ts`  
3. **표준 Rules 작성·공유** — `.cursor/rules/*.mdc`  
4. **엔티티·공용 순수 함수 + TDD** — RED → GREEN  
5. **조립** — features → widgets → pages → app  
6. **코드리뷰** — PR + CodeRabbit  
7. **배포** — 빌드 검수 후 Vercel  

---

## 6. 구현한 고급 기능

저장소·커밋으로 확인된 도구와, 개발 과정에서 체험한 AI 협업 확장(문서 요약·로컬 LLM)을 함께 정리한다.

### CodeRabbit 자동 코드리뷰

- **무엇:** 루트 `.coderabbit.yaml` — `language: ko-KR`, `reviews.auto_review.enabled: true`, `path_filters`로 `node_modules`/`dist`/`*.lock` 제외, `.cursor/rules`를 리뷰 instructions로 명시.
- **근거:** `.coderabbit.yaml`, 커밋 `9f5d3d6 test: coderabbit 리뷰 테스트`, `WORKFLOW.md` §6.
- **도입 이유:** PR마다 FSD·도메인·테스트 기준을 자동으로 점검해 리뷰 품질을 맞추기 위함.

### Playwright MCP (팀 공유)

- **무엇:** `.cursor/mcp.json`에 `playwright` MCP 서버 (`npx -y @playwright/mcp@latest`)를 등록.
- **근거:** `.cursor/mcp.json`.
- **도입 이유:** Cursor에서 브라우저 UI 시나리오를 공통 MCP 설정으로 재현·검증하기 위함.

### fsd-guardian Subagent

- **무엇:** `.cursor/agents/fsd-guardian.md` — FSD 단방향 의존·도메인 TDD를 지키는 전담 에이전트.
- **근거:** 해당 파일, 커밋 `2bc513f chore: FSD/TDD 가디언 서브에이전트 추가`, `WORKFLOW.md`에서 참조.
- **도입 이유:** `src/` 구조·entities 계산 변경 시 규칙 위반을 사전에 차단하기 위함.

### NotebookLM 문서 요약 / 오디오 개요

- **무엇:** `PRD.md`, `TASK.md`, `TRD.md`를 Google NotebookLM에 소스로 업로드하여 프로젝트 핵심 계산 로직과 아키텍처 규칙을 요약받고, AI 오디오 개요(두 명의 AI가 프로젝트를 설명하는 팟캐스트 형식 음성)를 생성해 문서 이해도를 높이는 데 활용함.
- **도입 이유:** 긴 스펙 문서를 빠르게 소화하고, 오디오 개요로 제품·설계 맥락을 공유하기 위함. (저장소 외부 도구 활용)

### Ollama 로컬 LLM 체험

- **무엇:** Ollama를 설치하고 `qwen2.5-coder:7b` 모델을 로컬에 받아, 클라우드 기반 AI(Cursor)와 완전 로컬에서 동작하는 오픈소스 모델 간의 응답 품질·속도 차이를 직접 비교 체험함. 네트워크 연결 없이도 기본적인 코드 설명/리뷰가 가능하다는 점을 확인함.
- **도입 이유:** 오프라인·키 없는 환경에서의 LLM 활용 가능성과 로컬 코딩 모델의 품질을 점검하기 위함. (저장소 외부 도구 활용)

### Vercel 배포

- **무엇:** GitHub 저장소 연동 Production 배포.
- **근거:** `README.md` URL, `docs/WORKFLOW.md` §7·`docs/TASK.md` Task 5-2, `https://kb-fx-helper.vercel.app` 응답 확인.
- **도입 이유:** 빌드 산출물을 고정 URL로 공유·스모크 검증하기 위함.

### Supabase 클라우드 DB 연동

- **무엇:** `@supabase/supabase-js` 클라이언트, `VITE_SUPABASE_*` env, `transactions` CRUD (`supabaseStorage`), 미설정 시 localStorage 폴백.
- **근거:** `package.json`, `.env.example`, `src/shared/api/supabaseClient.ts`, `src/entities/transaction/supabaseStorage.ts` / `useTransactions`.
- **도입 이유:** PRD 확장 요구(클라우드 영속성)를 선택적으로 켜고, 키가 없으면 기본 localStorage로 안전하게 동작시키기 위함.  
  (테이블 RLS 정책 SQL은 저장소에 없고, Supabase 대시보드에서 프로젝트별로 설정하는 운영 전제이다.)

---

## 참고 문서

| 경로 | 용도 |
|------|------|
| [docs/PRD.md](docs/PRD.md) | 제품 요구사항 |
| [docs/TRD.md](docs/TRD.md) | 기술 사양·FSD |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 아키텍처 상세 |
| [docs/TASK.md](docs/TASK.md) | Task 분해 |
| [docs/WORKFLOW.md](docs/WORKFLOW.md) | AI 협업 7단계 |
| [README.md](README.md) | 실행·배포 요약 |
