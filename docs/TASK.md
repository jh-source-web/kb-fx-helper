외환 창구 업무 도우미 - 개발 Task 목록 (Task Breakdown)

[Phase 1] 환경 설정 및 아키텍처 구조화 (Setup & Architecture)

Task 1-1. 프로젝트 초기화 및 기술 스택 설정

  - 난이도: 3 / 10

  - 설명: React 19 + TypeScript + Vite 환경을 구축하고 TailwindCSS를 설정합니다.

    FSD(Feature-Sliced Design) 디렉토리 구조를 생성합니다.

  - Sub-Task 목록:

    1.  Vite를 통한 React + TS 프로젝트 생성 및 TailwindCSS 플러그인 설정

    2.  FSD 레이어별 (app, pages, widgets, features, entities, shared) 기본 폴더 및

        index.ts 공개 API 구조 생성

Task 1-2. Cursor Rules 및 표준 협업 문서 작성

  - 난이도: 4 / 10

  - 설명: AI 협업을 위한 표준 규칙(cursor/rules/*.mdc)과 프로젝트 표준 문서(docs/[PRD.md](http://PRD.md),

    docs/[ARCHITECTURE.md](http://ARCHITECTURE.md), docs/[WORKFLOW.md](http://WORKFLOW.md))를 작성합니다.

  - Sub-Task 목록:

    1.  00-architecture.mdc(FSD 규칙) 및 10-domain-fx.mdc(도메인 계산 규칙) 작성

    2.  20-ui.mdc(UI 규칙) 및 30-testing.mdc(TDD/Vitest 규칙) 작성

    3.  docs/ 하위에 요구사항 정의서 및 아키텍처 설계 문서 편찬

[Phase 2] 도메인 모델 및 핵심 계산 로직 구현 (Entities & TDD)

Task 2-1. 외환 계산 도메인 순수 함수 구현 및 단위 테스트 (TDD)

  - 난이도: 6 / 10

  - 설명: 환율 계산 및 100단위 통화(JPY) 처리 규칙을 담은 순수 함수를 작성하고 Vitest로 검증합니다.

  - Sub-Task 목록:

    1.  entities/rate 폴더 내에 calculateAppliedRate(적용환율 계산) 순수 함수 작성

    2.  일반 통화 및 100엔 기준 통화(JPY)의 calculateKrwAmount(원화 환산) 순수 함수 작성

    3.  Vitest 기반 단위 테스트 코드(rate.test.ts) 작성 및 테스트 통과 확인

[Phase 3] 공유 인프라 및 UI 컴포넌트 개발 (Shared Layer)

Task 3-1. 공용 UI 컴포넌트 및 포맷터 유틸 구축

  - 난이도: 5 / 10

  - 설명: 애플리케이션 전반에서 사용될 디자인 시스템의 기초 컴포넌트와 천 단위 콤마 포맷팅 유틸리티를 구현합니다.

  - Sub-Task 목록:

    1.  shared/lib/에 숫자 천 단위 콤마 및 통화 포맷팅 유틸 함수 구현

    2.  shared/ui/에 재사용 가능한 기본 Button, Input, Select 컴포넌트 구현

    3.  shared/config/에 통화별 기본 스프레드 상수 설정

[Phase 4] 기능 및 위젯 구현 (Features & Widgets Layer)

Task 4-1. [Feature] 환전 계산 기능 및 위젯 구현

  - 난이도: 7 / 10

  - 설명: 사용자의 입력을 받아 환전 계산 도메인 로직과 연결하고, 실시간으로 계산 결과를 반영하는 환전 패널 위젯을 구현합니다.

  - Sub-Task 목록:

    1.  통화, 매매기준율, 거래 구분(살 때/팔 때), 우대율, 외화 금액을 받는 입력 폼 구현

        (features/calculate-exchange)

    2.  입력 값 변화에 따라 entities/rate의 순수 함수를 호출하여 결과값을 실시간 렌더링하는

        widgets/exchange-panel 구성

Task 4-2. [Feature] 거래 기록 상태 관리 및 로컬 저장소 동기화 구현

  - 난이도: 7 / 10

  - 설명: 계산된 거래 내역을 상태에 추가하고, 브라우저 localStorage를 통해 새로고침 후에도 유지되도록 영속화 로직을 구현합니다.

  - Sub-Task 목록:

    1.  entities/transaction 내 거래 내역 인터페이스 정의 및 초기 상태 설정

    2.  localStorage 연동 훅(Hook) 또는 저장·조회 유틸 함수 구현

    3.  거래 내역 추가 및 삭제 액션(features/add-transaction) 구현

Task 4-3. [Feature] 거래 내역 실시간 검색 필터 및 위젯 구현

  - 난이도: 6 / 10

  - 설명: 저장된 거래 내역 리스트를 고객명, 통화, 메모 기준으로 실시간 필터링하여 보여주는 검색 위젯을 구현합니다.

  - Sub-Task 목록:

    1.  키워드 입력에 따른 실시간 필터링 로직 구현 (features/search-transaction)

    2.  거래 내역 리스트 출력, 삭제 버튼, 검색 UI를 결합한 widgets/transaction-history-panel 구현

[Phase 5] 대시보드 조립 및 배포 준비 (Pages, App & Deployment)

Task 5-1. 대시보드 페이지 조립 및 전역 스타일 통합

  - **난이도: 4 / 10`

  - 설명: 구현된 두 개의 위젯(exchange-panel, transaction-history-panel)을 대시보드

    페이지(pages/dashboard)에 배치하고 전체 레이아웃을 마감합니다.

  - Sub-Task 목록:

    1.  pages/dashboard/ 레이아웃 컴포넌트 구성 및 위젯 배치

    2.  TailwindCSS를 활용한 반응형 대시보드 디자인 정돈

    3.  app/App.tsx에서 대시보드 페이지 렌더링 및 최종 구동 확인

Task 5-2. 빌드 최적화 및 배포 설정 (선택 확장)

  - **난이도: 5 / 10`

  - 설명: 프로덕션 빌드 시 에러 여부를 점검하고, Vercel 등의 플랫폼에 배포할 수 있도록 설정을 마무리합니다.

  - Sub-Task 목록:

    1.  npm run build 실행 시 TypeScript 타입 에러 및 Vite 빌드 경고 검수

    2.  Vercel 배포 환경 설정 또는 로컬 빌드 산출물 최종 점검

