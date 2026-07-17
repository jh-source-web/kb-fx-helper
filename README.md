# KB 외환 창구 업무 도우미 (kb-fx-helper)

은행 영업점 **외환 창구 직원**을 위한 웹 앱입니다. 환전 금액 계산을 자동화하고, 당일 거래 내역을 기록·검색하며(기본: localStorage, 확장: Supabase), 선택적으로 해외송금 비용을 산출합니다.

상세 요구사항은 [`docs/PRD.md`](docs/PRD.md)를 참고하세요.

## 기술 스택

| 구분 | 기술 |
|------|------|
| Frontend | React 19, TypeScript, Vite, TailwindCSS, Vitest |
| Backend (선택) | Supabase (PostgreSQL / Serverless) |
| 영속성 | Browser localStorage (기본) / Supabase (확장) |

출처: [`docs/TRD.md`](docs/TRD.md) §1

## 폴더 구조 요약 (FSD)

```
src/
├── app/          # 전역 Provider, 글로벌 CSS, App 진입
├── pages/        # 라우트 화면 (dashboard)
├── widgets/      # exchange-panel, transaction-history-panel, remittance-panel
├── features/     # calculate-exchange, add/search/export-transaction, calculate-remittance
├── entities/     # currency, rate, transaction, remittance
└── shared/       # api, lib, ui, config
```

레이어는 `app → pages → widgets → features → entities → shared` 단방향만 허용합니다.  
자세한 내용: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`.cursor/rules/00-architecture.mdc`](.cursor/rules/00-architecture.mdc)

## 로컬 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

## 배포 (Vercel)

- GitHub 저장소: [jh-source-web/kb-fx-helper](https://github.com/jh-source-web/kb-fx-helper)
- Production URL (Vercel): [https://kb-fx-helper.vercel.app](https://kb-fx-helper.vercel.app)  
  (프로젝트 대시보드의 실제 Production Domain과 다르면 해당 URL을 사용하세요.)

## 환경 변수

루트에 `.env`를 두고 [`.env.example`](.env.example)을 참고해 값을 채웁니다.

| 변수 | 설명 |
|------|------|
| `VITE_SUPABASE_URL` | Supabase 프로젝트 URL (없으면 거래는 localStorage만 사용) |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon / publishable 키 |

실시간 환율은 **Frankfurter 공개 API**(`shared/api/exchangeRateApi.ts`)를 사용하며 API 키가 필요 없습니다.

## 해외송금 수수료 기준 (예시)

> **이 수수료 기준은 예시이며 실제 은행 수수료와 다를 수 있습니다.**

| 송금액 (외화) | 송금수수료 |
|---------------|------------|
| ~ $500 | 5,000원 |
| $500 초과 ~ $2,000 | 10,000원 |
| $2,000 초과 ~ $5,000 | 15,000원 |
| $5,000 초과 ~ $20,000 | 20,000원 |
| $20,000 초과 | 25,000원 |

전신환 스프레드 **1.0%**, 전신료 **8,000원** 고정.

## 문서

| 문서 | 내용 |
|------|------|
| [PRD.md](docs/PRD.md) | 제품 요구사항 |
| [TRD.md](docs/TRD.md) | 기술 사양 |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | FSD 아키텍처 |
| [TASK.md](docs/TASK.md) | Task 분해 |
| [WORKFLOW.md](docs/WORKFLOW.md) | AI 협업 워크플로 |
| [prompts.md](docs/prompts.md) | AI 프롬프트 로그 |
