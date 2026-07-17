# [ARCHITECTURE] 외환 창구 업무 도우미 — FSD 아키텍처

본 문서는 `docs/TRD.md` 2절(디렉토리/아키텍처 구조)과 `.cursor/rules/00-architecture.mdc`를 기준으로,
프론트엔드 FSD(Feature-Sliced Design) 구조를 독립적으로 정리한다.

---

## 1. 레이어 계층

`src/` 아래는 위 → 아래 단방향 의존성만 허용한다.

```
app → pages → widgets → features → entities → shared
```

상위 레이어는 하위 레이어만 참조할 수 있다. 역방향·횡단 의존은 금지한다.

---

## 2. 의존성 규칙

| 레이어 | 참조 가능 | 참조 금지 |
|--------|-----------|-----------|
| `app` | 모든 레이어 | - |
| `pages` | widgets, features, entities, shared | app |
| `widgets` | features, entities, shared | app, pages |
| `features` | entities, shared | app, pages, widgets |
| `entities` | shared | app, pages, widgets, features |
| `shared` | 없음 | 모든 상위 레이어 |

### 금지 패턴

```typescript
// ❌ entities → features
import { useCalculate } from '@/features/calculate-exchange';

// ❌ shared → entities
import { Transaction } from '@/entities/transaction';
```

### 올바른 패턴

```typescript
// ✅ features → entities
import { calculateAppliedRate } from '@/entities/rate';

// ✅ entities → shared
import { roundTo } from '@/shared/lib';
```

---

## 3. 레이어 역할

| 레이어 | 역할 | 예시 |
|--------|------|------|
| `app` | 전역 Provider, 글로벌 CSS, 앱 진입·레이아웃 조립 | `App.tsx`, providers, styles |
| `pages` | 라우트 단위 화면 구성 | `pages/dashboard` |
| `widgets` | 독립적으로 렌더링 가능한 대형 UI 블록 | `exchange-panel`, `transaction-history-panel`, `remittance-panel` |
| `features` | 사용자 인터랙션 시나리오·훅 | `calculate-exchange`, `add-transaction`, `search-transaction`, `calculate-remittance`, `export-transactions` |
| `entities` | 도메인 모델·핵심 순수 계산 | `currency`, `rate`, `transaction`, `remittance` |
| `shared` | 범용 인프라·유틸·기초 UI | `api/`, `lib/`, `ui/`, `config/` |

---

## 4. 폴더 구조 요약

```
src/
├── app/                 # 전역 Provider, 글로벌 CSS, App.tsx
├── pages/               # 라우트 단위 화면 (dashboard/)
├── widgets/             # exchange-panel/, transaction-history-panel/, remittance-panel/
├── features/            # calculate-exchange/, add-transaction/, search-transaction/, …
├── entities/            # currency/, rate/, transaction/, remittance/
└── shared/              # api/, config/, lib/, ui/
```

프로젝트 루트의 `.cursor/rules/`는 AI·사람 공통 계약이다.

| Rule | 내용 |
|------|------|
| `00-architecture.mdc` | FSD 레이어·단방향 의존 (alwaysApply) |
| `10-domain-fx.mdc` | 외환 계산·Transaction 계약 |
| `20-ui.mdc` | React/Tailwind UI 규칙 |
| `30-testing.mdc` | Vitest·TDD 가이드 |

---

## 5. `index.ts` 공개 API 원칙

1. **슬라이스 외부에서는 공개 API만 import**한다. 슬라이스 내부 파일(`model.ts`, `ui/*.tsx` 등)을 깊은 경로로 직접 참조하지 않는다.
2. 각 슬라이스(또는 세그먼트)의 `index.ts`에서 외부에 노출할 심볼만 `export`한다.
3. 도메인 타입·순수 함수·훅의 계약이 바뀌면 `index.ts`와 이를 소비하는 상위 레이어를 함께 갱신한다.
4. `shared`는 인프라만 두고, 도메인 타입(`Transaction` 등)을 끌어오지 않는다.

```typescript
// ✅ pages → widgets 공개 API
import { ExchangePanel } from '@/widgets/exchange-panel';

// ❌ 슬라이스 내부 경로 직접 참조 (지양)
import { ExchangePanel } from '@/widgets/exchange-panel/ExchangePanel';
```

---

## 6. 관련 문서

- 요구사항: `docs/PRD.md`
- 기술 사양·폴더 원안: `docs/TRD.md` §2
- 작업 분해: `docs/TASK.md`
- AI 협업 흐름: `docs/WORKFLOW.md`
- 강제 규칙: `.cursor/rules/00-architecture.mdc`
