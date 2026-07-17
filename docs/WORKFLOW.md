# [WORKFLOW] AI 협업 표준 작업 흐름

외환 창구 업무 도우미(FX Counter Assistant) 프로젝트에서 실제로 따른 AI 협업 표준 작업 흐름이다.
요구사항(`docs/PRD.md`), 기술 사양(`docs/TRD.md`), 태스크 분해(`docs/TASK.md`), Cursor Rules(`.cursor/rules`)를 기준으로 한다.

---

## 1. 기획 (PRD)

제품 목적, 대상 사용자, 기능 요구사항, 계산 시나리오를 `docs/PRD.md`에 정리한다.
환전 계산기·거래 기록·선택 기능(해외송금) 범위와 수용 기준을 먼저 고정한 뒤 구현에 들어간다.

- **사용 도구:** Cursor Chat + `@docs/PRD.md` 첨부, 필요 시 기획 문서를 함께 열어 요구사항 합의

---

## 2. 아키텍처 설계

프론트엔드는 FSD(Feature-Sliced Design)를 따른다. `docs/TRD.md` 2.1절을 기준으로 레이어·슬라이스 구조와 단방향 의존 규칙을 확정한다.

```
app → pages → widgets → features → entities → shared
```

상위 레이어는 하위 레이어만 참조한다. 슬라이스 공개 API는 `index.ts`로 export한다.
상세 폴더 배치와 역할은 `docs/TRD.md` 2.1, 구현 Task는 `docs/TASK.md` Phase 1을 참고한다.

- **사용 도구:** Cursor Chat + `@docs/TRD.md` / `@docs/TASK.md` 첨부, 아키텍처 규칙 초안은 `.cursor/rules/00-architecture.mdc`와 맞춰 작성

---

## 3. 표준 Rules 작성·공유

AI와 사람이 같은 기준을 쓰도록 `.cursor/rules/*.mdc`를 작성하고 저장소에 공유한다.

| 파일 | 역할 |
|------|------|
| `00-architecture.mdc` | FSD 레이어·단방향 의존성 (alwaysApply) |
| `10-domain-fx.mdc` | 외환 도메인 계산·Transaction 계약 |
| `20-ui.mdc` | React/Tailwind UI 작성 규칙 |
| `30-testing.mdc` | Vitest·TDD 가이드 |

Rules는 이후 Chat·Agent·서브에이전트(`fsd-guardian` 등)가 자동으로 참조하는 협업 계약이다.

- **사용 도구:** Cursor Rules 편집기 / Chat으로 `.mdc` 작성, Git으로 팀 공유

---

## 4. 엔티티·공용 순수 함수 + 테스트 (TDD)

UI보다 먼저 도메인 순수 함수와 공용 유틸을 만든다. 우선순위는 다음과 같다.

1. `entities/rate` — `calculateAppliedRate`, `calculateKrwAmount`
2. `entities/currency` — 통화 모델·단위 정보
3. `shared/lib` — 반올림·천 단위 포맷 등

**TDD 순서 (필수):**

1. **RED** — 테스트를 먼저 작성하고 `pnpm vitest run`으로 실패를 확인한다.
2. **GREEN** — 최소 구현으로 테스트를 통과시킨다.
3. 필요 시 리팩터하되 테스트는 계속 통과해야 한다.

도메인 공식·테스트 템플릿은 `.cursor/rules/10-domain-fx.mdc`, `.cursor/rules/30-testing.mdc`를 따른다.
레이어·공개 API 위반이 의심되면 `fsd-guardian` 서브에이전트로 검토한다.

- **사용 도구:** Cursor Chat/Agent + `@.cursor/rules/30-testing.mdc` 첨부, Vitest (`pnpm vitest run`), `fsd-guardian` 서브에이전트

---

## 5. 조립 (features → widgets → pages)

하위 레이어가 준비되면 상위 방향으로 쌓아올린다. (`docs/TASK.md` Phase 4–5)

1. **features** — 사용자 시나리오 연결 (`calculate-exchange`, `add-transaction`, `search-transaction`)
2. **widgets** — 대형 UI 블록 조립 (`exchange-panel`, `transaction-history-panel`)
3. **pages** — 라우트 화면 배치 (`dashboard`)
4. **app** — Provider·글로벌 스타일·`App.tsx`에서 최종 조립

각 슬라이스는 `index.ts`로만 공개하고, FSD 의존 방향을 깨지 않는다. UI는 `.cursor/rules/20-ui.mdc`를 따른다.

- **사용 도구:** Cursor Chat/Agent + `@src/...` 슬라이스 첨부, 로컬 Vite 개발 서버로 화면 확인

---

## 6. 코드리뷰

기능 단위로 브랜치를 만들고 PR을 올린다. 자동 리뷰를 반영한 뒤 머지한다.

1. 기능 단위 브랜치 생성 (예: `feature/...`)
2. GitHub Pull Request 생성
3. CodeRabbit 자동 리뷰 확인
4. 피드백 반영 → 재검토 → 머지

리뷰 시 FSD 위반·도메인 계산·테스트 누락을 우선 점검한다. 필요하면 `fsd-guardian`으로 구조 재검토한다.

- **사용 도구:** Git / GitHub CLI (`gh`), GitHub PR, CodeRabbit, Cursor Chat으로 리뷰 코멘트 반영

---

## 7. 배포

GitHub 저장소와 연동한 뒤 Vercel로 배포한다. (`docs/TASK.md` Task 5-2)

1. `pnpm build`(또는 프로젝트 빌드 스크립트)로 타입·빌드 오류 검수
2. GitHub 원격 저장소와 브랜치 동기화
3. Vercel에서 GitHub 연동·프로덕션 배포
4. 배포 URL에서 핵심 시나리오(환전 계산·거래 기록) 스모크 확인

- **사용 도구:** GitHub, Vercel, 터미널 빌드 명령 (`pnpm build`)

---

## 참고 문서·규칙

| 문서/규칙 | 용도 |
|-----------|------|
| [PRD.md](./PRD.md) | 제품 요구사항·시나리오 |
| [TRD.md](./TRD.md) | 기술 스택·FSD 구조(2.1)·구현 제약 |
| [TASK.md](./TASK.md) | Phase별 구현 Task |
| `.cursor/rules/00-architecture.mdc` | FSD 의존성 |
| `.cursor/rules/10-domain-fx.mdc` | 외환 도메인 |
| `.cursor/rules/20-ui.mdc` | UI 규칙 |
| `.cursor/rules/30-testing.mdc` | Vitest·TDD |

---

## 목적

이 문서의 목적은 **다음 작업자가 이 문서만 보고도 동일한 흐름으로 협업할 수 있도록** 하는 것이다.
기획 → 설계 → Rules → TDD → 조립 → 리뷰 → 배포 순서를 지키면, 사람·AI·도구가 같은 기준 위에서 일관되게 작업할 수 있다.
