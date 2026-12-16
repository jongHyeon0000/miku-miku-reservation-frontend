# miku-miku-reservation-frontend

**예약 구매하는 굿즈(피규어 등)를 한곳에 모아 기록하는 장부 시스템의 프론트엔드**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-9-007FFF?logo=mui&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?logo=nginx&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)

- 서비스: https://miku-miku-reservation.com
- API 문서: https://miku-miku-reservation.com/swagger-ui.html
- 컴포넌트 문서(Storybook): https://storybook.miku-miku-reservation.com

## 목차

- [소개](#소개)
- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [시스템 구성](#시스템-구성)
- [폴더 구조](#폴더-구조)
- [설계 포인트](#설계-포인트)
- [배포](#배포)
- [관련 저장소](#관련-저장소)

## 소개

상품마다 어디서, 얼마에, 어떤 방식으로 샀는지와 지금 어느 단계인지를 남긴다.

상품 상태는 아래 순서로만 전이된다. 이전 단계로 되돌릴 수 없고, 전이할 때 입력한 값(예약금, 결제일, 잔금 기한 등)은 이후 수정할 수 없다. 잘못 입력한 경우 삭제 후 다시 등록한다.

```
장바구니 → 미구매 → (예약완료) → 구매완료 → 배송완료
```

## 주요 기능

| 구분 | 내용 |
|---|---|
| 상품 | 상태별 탭 목록, 분류·배송월 필터와 정렬, 상세, 등록과 수정(상세 설명은 리치 텍스트 에디터), 선택 모드 일괄 삭제·일괄 상태 변경, 상세 화면 개별 상태 전이 |
| 빠른등록 | 크롬 확장 프로그램이 쇼핑몰 상품 정보를 추출해 전달하면 상품 등록 폼 자동 입력, 분류 후보 매칭 |
| 분류 | 판매처, 종류, 시리즈, 장르·캐릭터, 제조사를 상위·하위 분류로 관리, 썸네일 지정, 템플릿 가져오기 |
| 마감 알림 | 미구매 상품의 예약 마감일이 2개월 이내면 강조 표시, 1개월 이내면 모달 알림. 예약완료 상품은 잔금 기한에 같은 규칙 적용 |
| 예산관리 | 시작일 기준 월 단위 기간, 기본 예산과 증감 내역, 결제일 기준 지출 집계, 결제 시 예산 초과 경고 |
| 커뮤니티 | 게시글 목록·상세·작성·수정, 댓글과 답글, 댓글 이미지 첨부, 작성자 프로필 |
| 알림 | 마감 임박(미구매, 예약완료), 댓글 멘션, 예산 기간 초기화 알림. 읽음 처리, 전체 읽음 |
| 계정 | 이메일 인증 가입, 로그인, 아이디 찾기, 비밀번호 재설정, 마이페이지(프로필 수정, 활동 내역, 비밀번호 변경, 탈퇴) |
| 소개 | 비로그인 사용자용 서비스 소개 화면(`/intro`), 예산관리 기능 소개 |

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| 언어, 빌드 | TypeScript, React 19, Vite |
| UI | MUI, emotion(`styled()`), motion(애니메이션), sweetalert2(확인창) |
| 라우팅, 상태 | react-router-dom, zustand |
| 서버 상태 | @tanstack/react-query |
| 폼 | react-hook-form |
| 통신 | axios, js-cookie |
| 에디터, 날짜 | Tiptap, dayjs, @mui/x-date-pickers |
| 보안 | DOMPurify (상세 설명 HTML 정화) |
| 컴포넌트 문서 | Storybook |
| 서버 | Nginx(정적 파일 제공, API 프록시), Let's Encrypt |
| 배포 | GitHub Actions |

## 시스템 구성

![시스템 구성](doc/readme/architecture.svg)

브라우저는 빌드 결과(`dist`)를 최초 1회 다운로드한 뒤 직접 렌더링하고(CSR), 데이터는 같은 도메인의 `/api`로 요청한다. 운영 환경에서는 CORS 설정이 필요 없다.

## 폴더 구조

도메인 폴더 아래에 역할별 폴더(`page`, `component`, `hook`, `service`, `interface`, `constant`, `utils`)를 둔다.

```
src
├── app
│   ├── auth            로그인, 가입, 아이디 찾기, 비밀번호 재설정
│   ├── figure          상품 목록, 상세, 등록과 수정, 상태 전이, 빠른등록(quick)
│   ├── category        분류 관리 (축별 모듈 5개 + 공통 화면 + 템플릿)
│   ├── budget          예산관리 현황, 설정, 증감, 기능 소개
│   ├── community       게시글, 댓글
│   ├── notification    알림 목록, 읽음 처리
│   ├── my-page         내 정보, 활동 내역, 비밀번호 변경, 탈퇴, 사용자 프로필
│   ├── welcome-intro   비로그인 소개 화면
│   ├── stats           통계 (준비 중)
│   ├── admin           관리자 화면 (준비 중)
│   └── common          공통 컴포넌트, 공통 스타일, 공통 훅, 검증 유틸
├── config
│   ├── axios           API 클라이언트, 응답 코드
│   ├── route           라우트 테이블과 인증 가드
│   └── theme           MUI 테마
├── store               전역 상태 (인증, UI, 상품 목록 보기 설정)
├── stories             공통 모듈 Storybook
└── utils               쿠키 등
```

빠른등록 크롬 확장 프로그램(로컬 개발용)은 저장소 루트의 `miku-miku-reservation-extension-local`에 있다.

## 설계 포인트

- **인증**: JWT를 쿠키(24시간)에 저장하고, axios 요청 인터셉터가 `Authorization: Bearer` 헤더로 첨부한다. 401/403 응답이면 쿠키와 스토어를 초기화한다. 앱 시작 시 `GET /api/auth/me`로 로그인 상태를 복원한다.
- **서비스 훅**: API 호출은 도메인별 `service/` 훅으로 모은다. 조회 훅은 react-query `useQuery`로 `{ 데이터, 로딩, refetch }`를 반환하고, 변경 훅은 결과 코드가 담긴 응답을 반환해 페이지가 `code`로 분기한다. 변경 성공 시 영향받는 쿼리 키만 무효화한다.
- **분류 축 독립 모듈**: 분류 5개 축은 서로 다른 엔티티라 축마다 타입, 훅, 쿼리 키를 분리하고, 화면 부품(`CategoryTree`)만 공유한다.
- **공통 모듈 우선**: 색, 모서리, 간격은 `theme.ts`와 `common/style`의 공통 스타일에서만 가져온다. 화면 파일에서 새로 정의하지 않고, `sx`는 ESLint로 금지한다. 공통 모듈은 Storybook 견본으로 관리한다.
- **폼 검증**: react-hook-form의 `onTouched` 동작을 그대로 쓰고, 검증 규칙과 문구는 `ValidationUtils`의 이름 있는 함수(`validateXxx`)로 관리한다.
- **상세 설명 HTML**: 에디터 결과는 `HtmlView` 한 곳에서만 DOMPurify로 정화해 렌더링한다. 에디터 이미지 `src`는 `/uploads/...` 상대 경로로 저장한다(절대 경로면 서버가 상품과 연결하지 못해 일정 시간 후 이미지를 삭제한다).
- **라우트**: `APP_ROUTES` 테이블 하나로 상단 메뉴와 인증 가드를 함께 구성한다. 로그인이 필요한 화면에 비로그인 상태로 접근하면 `/intro`로 이동하고, 로그인 후 원래 경로로 복귀한다.
- **이메일 인증 흐름 공유**: 가입, 아이디 찾기, 비밀번호 재설정이 같은 훅(`useEmailVerification`)과 인증 코드 입력 컴포넌트를 사용한다.

## 배포

`main` 브랜치에 푸시하면 GitHub Actions가 자동으로 배포한다.

![배포 흐름](doc/readme/deploy-flow.svg)

1. 화면 소스나 빌드 설정(`src/**`, `public/**`, `package.json`, `vite.config.ts`, `.env.production` 등)이 바뀐 푸시에만 실행
2. `npm ci`, `npm run build`(타입 검사 + 빌드)로 `dist/` 생성
3. SSH로 서버에 접속해 rsync로 `dist/` 동기화 (서버에만 남은 이전 파일은 삭제)
4. 사이트 응답 코드 `200` 확인

Storybook은 별도 워크플로(`deploy-storybook.yml`)로 배포한다. 공통 모듈, 견본, 테마가 바뀐 푸시에만 실행하며, `npm run build-storybook` 결과(`storybook-static/`)를 앱과 다른 도메인(`storybook.miku-miku-reservation.com`)에 동기화한다.

## 관련 저장소

| 저장소 | 설명 |
|---|---|
| [miku-miku-reservation-backend](https://github.com/jongHyeon0000/miku-miku-reservation-backend) | Spring Boot REST API 백엔드 |
| [miku-miku-reservation-extension](https://github.com/jongHyeon0000/miku-miku-reservation-extension) | 빠른등록 크롬 확장 프로그램 (운영용) |
