[TRD] 외환 창구 업무 도우미 기술 사양서 (Technical Requirements Document)

1. 기술 스택 (Tech Stack)

  - Frontend: React 19, TypeScript, Vite, TailwindCSS, Vitest (테스트)

  - Backend (Optional): Node.js, Express (또는 Supabase를 활용한 PostgreSQL/Serverless

    백엔드)

  - Database: Browser localStorage (기본) / PostgreSQL (Supabase 연동 시)

2. 디렉토리 및 아키텍처 구조 (Folder Structure)

2.1. 프론트엔드 폴더 구조 (FSD 아키텍처)

프론트엔드는 기능 중심 레이어 구조로, 상위 레이어가 하위 레이어만 참조할 수 있는 단방향 의존성 규칙을 가집니다.

frontend/

├── .cursor/

│   ├── mcp.json                    # 팀 공용 MCP 설정

│   └── rules/                      # 표준 Cursor Rules 파일군

│       ├── 00-architecture.mdc     # FSD 레이어 및 의존성 강제 규칙 (alwaysApply)

│       ├── 10-domain-fx.mdc        # 외환 도메인 계산 규칙 (entities/shared/lib)

│       ├── 20-ui.mdc               # UI 컴포넌트 작성 규칙

│       └── 30-testing.mdc          # Vitest 단위 테스트 가이드

├── docs/

│   ├── [PRD.md](http://PRD.md)                      # 요구사항 정의서

│   ├── [ARCHITECTURE.md](http://ARCHITECTURE.md)             # 아키텍처 설계 문서

│   ├── [WORKFLOW.md](http://WORKFLOW.md)                 # 작업 흐름 문서

│   └── [prompts.md](http://prompts.md)                  # 프롬프트 기록

├── public/

├── src/

│   ├── app/                        # 전역 설정, 프로바이더, 글로벌 CSS 파일

│   │   ├── providers/              # Theme, Query 등 상태 관리 프로바이더

│   │   ├── styles/                 # TailwindCSS 전역 스타일 설정

│   │   └── App.tsx                 # 애플리케이션 진입점 및 레이아웃 조립

│   ├── pages/                      # 라우트 단위 화면 구성

│   │   └── dashboard/              # 외환 대시보드 페이지

│   ├── widgets/                    # 독립적으로 렌더링 가능한 대형 UI 블록

│   │   ├── exchange-panel/         # 환전 계산 위젯 (UI 및 이벤트 조립)

│   │   └── transaction-history-panel/ # 거래 내역 기록 및 조회 위젯

│   ├── features/                   # 사용자 인터랙션 중심의 시나리오 단위

│   │   ├── calculate-exchange/     # 환전 금액 계산 로직 연결 및 제어

│   │   ├── add-transaction/        # 신규 거래 기록 추가 액션

│   │   └── search-transaction/     # 거래 기록 키워드 검색/필터 필드

│   ├── entities/                   # 도메인 모델, 핵심 계산 함수 및 엔티티

│   │   ├── currency/               # 통화 모델 사양 정의 및 단위 정보

│   │   ├── rate/                   # 환율 계산 순수 함수

│   │   └── transaction/            # 거래 내역 데이터 인터페이스 정의

│   └── shared/                     # 재사용 가능한 범용 인프라/유틸 모음

│       ├── api/                    # 외부 환율 API 연동 클라이언트 (Axios 등)

│       ├── config/                 # 통화별 스프레드 상수 설정 파일

│       ├── lib/                    # 천 단위 쉼표 포맷팅 및 올림/버림 처리 유틸

│       └── ui/                     # 디자인 시스템 공용 기초 컴포넌트 (Button, Input 등)

├── package.json

├── vite.config.ts

├── tailwind.config.js

└── tsconfig.json

2.2. 백엔드 폴더 구조 (Layered Architecture)

역할 분담과 유지보수의 이점을 확보하기 위해 라우터, 컨트롤러, 서비스, 영속성 계층으로 나누어 구축합니다.

backend/

├── src/

│   ├── config/                     # 데이터베이스 연결 및 전역 환경 변수 관리

│   │   └── db.ts                   # 데이터베이스 인스턴스 초기 설정

│   ├── models/                     # 데이터베이스 테이블 스키마 정의 (엔티티)

│   │   └── transaction.model.ts    # 거래 내역 데이터 스키마 정의

│   ├── repositories/               # 영속성 계층 (DB 직접 접근 및 쿼리 실행)

│   │   └── transaction.repository.ts

│   ├── services/                   # 비즈니스 로직 및 계산 정합성 검증

│   │   └── transaction.service.ts  # 비즈니스 예외 처리 및 트랜잭션 단위 실행

│   ├── controllers/                # HTTP 요청 파싱 및 응답 제어

│   │   └── transaction.controller.ts

│   ├── routes/                     # API 엔드포인트 라우팅 매핑

│   │   ├── index.ts                # 통합 라우터 설정

│   │   └── transaction.routes.ts   # 거래 관련 라우트 설정

│   ├── middlewares/                # 공통 인터셉터 및 보안 장치

│   │   ├── auth.middleware.ts      # 사용자 인증 확인

│   │   └── error.middleware.ts     # 전역 에러 가로채기 및 핸들러

│   └── app.ts                      # Express 애플리케이션 생성 및 미들웨어 등록

├── tests/                          # 통합 테스트 및 API 단위 테스트 파일

│   └── transaction.test.ts

├── package.json

└── tsconfig.json

3. 데이터 모델 및 API 인터페이스 정의

3.1. 거래 기록 데이터 모델 (TypeScript Definition)

export interface Transaction {

  id: string;            // UUID 고유 식별자

  clientName: string;    // 고객명

  currencyCode: string;  // 통화 코드 (USD, JPY, EUR, CNY 등)

  foreignAmount: number; // 외화 금액

  appliedRate: number;   // 적용 환율 (소수점 둘째 자리 반올림)

  krwAmount: number;     // 최종 원화 금액 (원화 단위 정수 반올림)

  isBuy: boolean;        // 거래 구분 (true: 현찰 살 때, false: 현찰 팔 때)

  memo?: string;         // 메모 (선택사항)

  createdAt: string;     // 거래 일시 (ISO 8601 String)

}

3.2. REST API 규격서 (백엔드 연동용)

1) 거래 내역 전체 조회

  - Method / Route: GET /api/transactions

  - Query Params: query (고객명/통화/메모 키워드 검색용, 선택사항)

  - Response (200 OK):

    [

      {

        "id": "e0e2d53b-9e4a-4d9f-9c0b-cf83a2fbcf4d",

        "clientName": "이몽룡",

        "currencyCode": "USD",

        "foreignAmount": 1000,

        "appliedRate": 1302.28,

        "krwAmount": 1302280,

        "isBuy": true,

        "memo": "영업점 첫 환전 고객",

        "createdAt": "2026-07-13T23:50:00.000Z"

      }

    ]

2) 거래 내역 신규 등록

  - Method / Route: POST /api/transactions

  - Request Body:

    {

      "clientName": "이몽룡",

      "currencyCode": "USD",

      "foreignAmount": 1000,

      "appliedRate": 1302.28,

      "krwAmount": 1302280,

      "isBuy": true,

      "memo": "영업점 첫 환전 고객"

    }

  - Response (201 Created): 생성 완료된 Transaction 객체 반환

3) 거래 내역 삭제

  - Method / Route: DELETE /api/transactions/:id

  - Response (200 OK 또는 204 No Content): 삭제 결과 반환

4. 품질 보증 및 테스트 전략 (Vitest)

돈을 취급하는 시스템 특성상 연산 오류를 최소화하기 위해 Vitest 기반의 테스트 코드를 사전에 작성(TDD)하여 검증을 거칩니다.

4.1. 테스트 대상 영역

1.  entities/rate 내부의 계산 함수 검증 (calculateAppliedRate, calculateKrwAmount)

2.  shared/lib 내부 포맷터 검증 (천 단위 반올림 처리 유틸리티)

4.2. 핵심 회귀 테스트 케이스 예시

import { describe, it, expect } from 'vitest';

import { calculateAppliedRate, calculateKrwAmount } from './entities/rate';

describe('외환 도메인 계산 유틸 검증', () => {

  it('USD 현찰 매입 시 90% 우대율 계산 검증 (Scenario 3)', () => {

    const appliedRate = calculateAppliedRate({

      baseRate: 1300.00,

      spreadRate: 0.0175,

      discountRate: 0.90,

      isBuy: true

    });

    // 마진: 0.0175 * 0.1 = 0.00175

    // 적용 환율: 1300 * 1.00175 = 1302.275 -> 1302.28

    expect(appliedRate).toBe(1302.28);

    const krwAmount = calculateKrwAmount({

      foreignAmount: 1000,

      appliedRate,

      currencyCode: 'USD'

    });

    expect(krwAmount).toBe(1302280);

  });

  it('JPY 100엔당 고시 환율 적용 계산 검증 (Scenario A)', () => {

    const appliedRate = calculateAppliedRate({

      baseRate: 900.00,

      spreadRate: 0.0175,

      discountRate: 0.50,

      isBuy: true

    });

    // 마진: 0.0175 * 0.5 = 0.00875

    // 적용 환율: 900 * 1.00875 = 907.875 -> 907.88

    expect(appliedRate).toBe(907.88);

    const krwAmount = calculateKrwAmount({

      foreignAmount: 10000,

      appliedRate,

      currencyCode: 'JPY'

    });

    // JPY 금액 계산: 10000 * (907.88 / 100) = 90788

    expect(krwAmount).toBe(90788);

  });

});

