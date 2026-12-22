# miku-miku-reservation-extension-local

**쇼핑몰 상품 페이지의 상품 정보를 추출해 미쿠미쿠예약시스템 상품 등록으로 전달하는 크롬 확장 프로그램 (로컬)**

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Chrome Extension](https://img.shields.io/badge/Chrome%20Extension-MV3-4285F4?logo=googlechrome&logoColor=white)
![Version](https://img.shields.io/badge/version-1.1.0-e8b654)

- 연동 대상: 로컬 개발 서버 `http://localhost:5173`
- 운영용 확장 프로그램: [miku-miku-reservation-extension](https://github.com/jongHyeon0000/miku-miku-reservation-extension)

## 목차

- [설치](#설치)
- [소개](#소개)
- [구조](#구조)
- [공통 모듈](#공통-모듈)
- [네이버 모듈](#네이버-모듈)
- [템플릿 사진 받기](#템플릿-사진-받기)
- [권한](#권한)
- [릴리스](#릴리스)
- [문제 해결](#문제-해결)
- [관련 저장소](#관련-저장소)

## 설치

### 요구 사항

- PC용 Chrome 또는 Chromium 기반 브라우저
- 미쿠미쿠예약시스템 계정
- 앱(`http://localhost:5173`)과 백엔드(`localhost:8080`) 실행 상태

### 설치 방법

Chrome 웹 스토어에 등록하지 않은 확장 프로그램이므로 압축해제된 확장 프로그램으로 로드한다.

1. Chrome 주소창에 `chrome://extensions` 입력
2. 우측 상단 **개발자 모드** 활성화
3. 좌측 상단 **압축해제된 확장 프로그램을 로드합니다** 클릭
4. `manifest.json`이 있는 폴더(이 폴더) 선택
5. 확장 프로그램 목록에 **[LOCAL ONLY] 미쿠미쿠예약시스템**이 표시되면 설치 완료
6. (선택) 주소창 우측 확장 프로그램 아이콘에서 고정

### 설치 확인

1. 네이버 스마트스토어 상품 페이지 새로고침
2. 구매 버튼 아래에 **미쿠미쿠예약시스템** 버튼 표시 확인
3. 버튼 클릭 시 앱의 상품 등록 페이지가 열리고 항목이 자동 입력되는지 확인

### 업데이트

1. 폴더를 새 버전으로 교체 (릴리스 파일은 같은 경로에 압축 해제)
2. `chrome://extensions`에서 확장 프로그램의 새로고침 버튼 클릭
3. 열려 있는 상품 페이지 새로고침 (기존 페이지에는 이전 버전의 콘텐츠 스크립트가 남아 있음)

### 삭제

`chrome://extensions`에서 확장 프로그램의 **삭제** 클릭. 임시 저장 데이터도 함께 삭제된다.

## 소개

예약 구매 상품을 장부에 등록할 때 상품명, 가격, 일정, 상세 설명을 수동으로 입력하는 과정을 줄이기 위한 확장 프로그램.
상품 페이지에 등록 버튼을 삽입하고, 클릭 시 상품 정보와 이미지를 수집해 앱의 상품 등록 폼에 자동 입력한다.

| 자동 입력 항목 | 내용 |
|---|---|
| 기본 정보 | 상품명, 판매가, 판매처, 제조사, 구매 링크 |
| 일정 | 예약 마감일, 발매월 |
| 이미지 | 대표 이미지 → 썸네일, 공지·상세 설명 이미지 → 설명 에디터 |
| 상세 설명 | 공지 + 상세 설명을 앱 에디터 HTML로 변환 |
| 분류 | 판매처, 제조사, 종류, 시리즈, 장르·캐릭터 후보 매칭 후 축별 선택 팝업 |

지원 사이트: 네이버 스마트스토어, 브랜드스토어

## 구조

공통 모듈과 사이트별 모듈을 분리한 구조. 사이트가 추가되어도 공통 모듈은 수정하지 않는다.

```
miku-miku-reservation-extension-local
├── manifest.json            확장 프로그램 설정 (Manifest V3), 사이트별 콘텐츠 스크립트 등록
├── icons                    확장 프로그램 아이콘 (16, 32, 48, 128)
├── doc/readme               README 이미지
└── src
    ├── common               공통 모듈 (사이트 무관)
    │   ├── content.js         버튼 클릭 처리: 추출 → 이미지 수집 → 앱 전달 → 결과 알림
    │   ├── button.js          상품 페이지에 등록 버튼 삽입
    │   ├── toast.js           진행 상태, 결과 토스트 알림
    │   ├── background.js      서비스 워커: 이미지 수집, 임시 저장, 상품 등록 페이지 열기, 템플릿 사진 받기 연결
    │   └── app-bridge.js      앱 페이지에 주입되어 저장 데이터, 템플릿 사진 받기 시작 전달
    ├── naver                네이버 모듈
    │   ├── page-reader.js     페이지 컨텍스트(MAIN world)에서 channelUid 조회
    │   └── extract.js         상품 정보 추출 (extractProduct)
    └── namu                 나무위키 모듈 (관리자 템플릿 사진 받기)
        ├── collector.js       서비스 워커에서 받을 목록 조회, 문서·사진 받기, 서버 업로드 반복
        ├── permission.html    나무위키와 판매처 사이트 접근 허용 창
        └── permission.js      허용 버튼 처리 (chrome.permissions.request)
```

공통 모듈과 사이트별 모듈의 인터페이스는 `extractProduct` 하나. 공통 모듈 `content.js`는 반환값을 가공하지 않고 그대로 전달한다.

| 반환 필드 | 내용 |
|---|---|
| `source` | 사이트 식별자 (`NAVER`). 앱이 사이트별 변환 모듈을 선택하는 기준 |
| `pageUrl` | 구매 링크 |
| `data` | 사이트 원본 데이터 (변환하지 않음) |
| `dateLine` | 완료 알림에 표시할 일정 문구 |
| `thumbnailUrl` | 대표 이미지 URL |
| `imageUrls` | 공지·상세 설명 이미지 URL 목록 |

추출에 실패하면 `null`을 반환하고, 공통 모듈이 새로고침 안내를 표시한다.

### 사이트 추가 (예: 타오바오)

| 작업 | 대상 |
|---|---|
| 위 인터페이스와 같은 형태로 `extractProduct` 구현 | 확장 프로그램 `src/taobao/extract.js` |
| 해당 사이트 URL에 콘텐츠 스크립트 등록 (공통 `toast.js` → 사이트 `extract.js` → 공통 `button.js`, `content.js` 순서) | 확장 프로그램 `manifest.json` |
| 이미지 서버 도메인을 `host_permissions`에 추가 | 확장 프로그램 `manifest.json` |
| 사이트 데이터 → 공통 상품 데이터 변환 모듈 구현 | 앱 `src/app/figure/quick/taobao` |
| 지원 사이트 목록에 식별자 추가 | 앱 `QUICK_REGISTER_SOURCES` |

공통 모듈(`src/common`)과 앱의 빠른등록 공통 처리는 수정하지 않는다.

## 공통 모듈

![빠른등록 시퀀스 다이어그램](doc/readme/sequence.svg)

### 처리 흐름

1. **상품 정보 추출**: 버튼 클릭 시 사이트별 모듈의 `extractProduct` 호출
2. **이미지 수집**: 서비스 워커가 대표 이미지와 상세 설명 이미지를 최대 4건씩 병렬 요청해 base64로 인코딩. 상품 페이지에서 이미지 서버로 직접 요청하면 CORS 정책에 막히므로 `host_permissions`를 가진 서비스 워커에서 처리
3. **임시 저장**: 상품 정보와 이미지를 `chrome.storage.local`에 저장하고 10분 만료 알람 등록
4. **상품 등록 페이지 열기**: 열려 있는 앱 탭을 재사용해 `/figures/new`로 이동. 해당 탭이 상품 등록·수정 중이거나 앱 탭이 없으면 새 탭 생성
5. **앱으로 전달**: 상품 등록 페이지가 수신 준비 메시지(`MIKU_QUICK_REGISTER_READY`)를 보내면 `app-bridge.js`가 저장 데이터를 조회해 `postMessage`로 전달한 뒤 삭제. 동일 출처(origin) 간에만 송수신
6. **앱 데이터 처리**: 사이트 데이터 → 공통 상품 데이터 변환, 분류 후보 선택, 폼 자동 입력, 상세 설명 이미지 업로드

로그인 상태가 아니면 앱이 로그인 페이지로 이동시키고, 로그인 후 상품 등록 페이지로 복귀해 같은 흐름을 이어 간다.

### 전달 데이터 형식

```js
{
  kind: 'MIKU_QUICK_REGISTER',
  source: 'NAVER',
  pageUrl: 'https://smartstore.naver.com/{스토어}/products/{상품번호}',
  data: {
    ...사이트 원본 데이터,
    thumbnail: { url, dataUrl },
    images: [{ url, dataUrl }]   // 수집 실패 이미지는 dataUrl: null (원본 URL 유지)
  }
}
```

### 임시 저장 데이터 관리

이미지가 많으면 10MB를 넘기 때문에 `storage.local` + `unlimitedStorage`를 사용한다. 데이터가 남지 않도록 아래 시점에 삭제한다.

- 앱이 데이터를 조회한 직후
- 저장 후 10분 경과 (로그인 과정을 거쳐도 충분한 시간)
- 브라우저 재시작
- 새 데이터 저장 (기존 데이터 덮어쓰기)

### 토스트 알림

| 상태 | 표시 내용 |
|---|---|
| 진행 중 | 이미지 수집 건수와 진행률 |
| 성공 | 자동 입력 항목, 일정, 이미지 수집 건수 |
| 일부 이미지 실패 | 성공 내용 + 실패 건수 (해당 이미지는 원본 URL 유지) |
| 실패 | 새로고침 안내 (데이터 전달하지 않음) |

### 오류 로그

정상 처리 시에는 로그를 남기지 않고, 오류 발생 지점에서만 `[미쿠미쿠예약시스템]` 접두어로 한 줄을 출력한다.

| 오류 | 출력 위치 |
|---|---|
| 상품 정보 추출 (API 응답 코드, channelUid 응답 없음, 상품번호 불일치) | 상품 페이지 콘솔 |
| 이미지 수집, 임시 저장, 저장 시간 만료 | `chrome://extensions`의 서비스 워커 콘솔 |
| 임시 저장, 상품 등록 페이지 열기 | 상품 페이지 콘솔에도 함께 출력 |

## 네이버 모듈

### 대상 URL

- `https://smartstore.naver.com/{스토어}/products/{상품번호}`
- `https://brand.naver.com/{스토어}/products/{상품번호}`

### 버튼 위치

| 화면 | 위치 |
|---|---|
| PC 너비 | 구매 버튼 영역 바로 아래 |
| 좁은 너비 | 하단 고정 바 안의 아이콘 |
| 위치를 찾지 못한 경우 | 화면 우측 하단 고정 |

네이버가 페이지를 다시 렌더링하면 버튼 위치를 재배치한다.

### 추출 항목

| 필드 | 출처 |
|---|---|
| `name`, `salePrice` | 상품 API |
| `storeName` | 상품 API `channel.channelName` |
| `manufacturerName` | 상품 API `naverShoppingSearchInfo.manufacturerName` |
| `saleEndDate` | 상품 API `saleEndDate` (UTC, 없으면 `null`) |
| `deliveryEndDate` | 상품 API `preOrder.deliveryEndDate` (UTC, 없으면 `null`) |
| `noticeHtml` | 공지 API `channelNotice.editorDetailContent.renderContent` |
| `descriptionHtml` | 상세 설명 DOM `.se-main-container` (공지가 있으면 두 번째, 없으면 첫 번째) |
| `thumbnailUrl` | 상품 API `representativeImageUrl` |

상품 API: `/channels/{channelUid}/simple-products?ids[]={상품번호}`

### 추출 방식

- **channelUid**: 콘텐츠 스크립트는 페이지의 `window` 객체에 접근할 수 없으므로, `page-reader.js`가 페이지 컨텍스트에서 `window.__PRELOADED_STATE__.channel`을 조회해 전달한다.
- **상품 정보는 상품 API로 조회**: `window.__QUERY_STATE__`는 최초 로드 시에만 기록되어, 스토어 내에서 다른 상품으로 이동하면 이전 상품 데이터가 남는다.
- **상품번호 검증**: API 응답의 상품번호가 URL과 다르면 전달하지 않고 새로고침을 안내한다.
- **상세 설명은 DOM에서 추출**: 상세 설명 API는 페이지 로드 시 네이버가 이미 호출하므로, 재호출하면 429(Too Many Requests)가 발생한다.

### 앱 측 데이터 변환

앱의 `src/app/figure/quick/naver`에서 처리한다.

- 일정: UTC → 한국 시간. `saleEndDate`는 예약 마감일, `deliveryEndDate`는 해당 월을 발매월로 사용
- 상세 설명: 공지 + 상세 설명의 네이버 스마트에디터(SE) HTML → 앱 에디터 HTML. 텍스트는 굵게 서식만 유지하고, 이미지·다열 이미지·표 내부 이미지와 텍스트는 순서대로 변환하며, 동영상·스티커 등 지원하지 않는 컴포넌트는 제외

## 템플릿 사진 받기

관리자 템플릿 관리(앱 `/admin/templates`) 전용 기능. 나무위키는 서버의 요청을 막기 때문에 관리자 크롬의 확장 프로그램이 문서와 사진을 대신 받아 서버에 올린다. 점수 계산, 후보 선택, 저장은 서버가 한다.

### 처리 흐름

1. **받기 시작**: 앱이 받기 작업을 만든 뒤 `MIKU_TEMPLATE_COLLECT_START`(받기 작업 id, 로그인 토큰)를 보내면 `app-bridge.js`가 서비스 워커에 전달하고 `MIKU_TEMPLATE_COLLECT_ACCEPTED`로 응답한다. 앱은 1.5초 안에 응답이 없으면 확장 프로그램이 응답하지 않는다고 판단한다(없거나, 확장 프로그램만 새로고침해 앱 탭과 끊김). 한 번에 작업 하나만 받는다(대기 없음). 다른 작업을 받는 중에 온 시작은 무시하고, 같은 작업이면 토큰만 바꾼다
2. **권한 확인**: 나무위키와 판매처 사이트 접근 권한이 없으면 허용 창(`src/namu/permission.html`)을 띄운다. 크롬은 확장 프로그램 화면의 버튼 클릭으로만 권한을 요청할 수 있다. 허용하면 바로 받기 시작
3. **받기 반복**: 서버에 받을 목록(`/api/template-collect/{작업 id}/pending`)을 조회해 문서는 HTML 그대로(`/document`), 사진은 파일 그대로(`/image`, 5MB 초과는 실패 처리) 올린다. 한 바퀴에서 문서를 전부 받은 뒤 사진을 전부 받는다. 요청 간격 1.5초. 문서를 올리면 서버가 후보 사진을 추가하므로 목록이 빌 때까지 반복. 판매처는 나무위키에서 로고를 못 찾으면 서버가 받을 주소를 판매처 사이트로 바꿔 한 번 더 받는다
4. **이어 받기**: 작업 id, 토큰, 올리기에 실패해 건너뛴 항목을 `chrome.storage.local`에 저장하고 30초 알람으로 이어 간다. 서비스 워커가 종료되거나 브라우저를 재시작해도 남은 작업을 이어 받고, 끝나면 토큰과 함께 삭제
5. **실패 보고**: 나무위키가 막음(429), 같은 받을 목록 3번 연속, 그 밖의 오류는 서버에 실패를 보고하고(`/api/template-collect/{작업 id}/fail`, 실패 종류와 오류 원문) 작업을 삭제한다. 앱에는 받기 실패로 보인다
6. **중단**: 서버가 401, 403을 응답하거나(로그인 만료, 다른 사람의 작업) 서버 연결이 5번 다시 시도해도 안 되면 보고 없이 작업과 토큰을 삭제하고 중단한다. 앱에는 1분 뒤 진행 멈춤으로 보이고, 진행 창의 [다시 시도]가 받기 시작을 다시 보낸다

## 권한

| 권한 | 용도 |
|---|---|
| `storage` | 앱으로 전달할 데이터 임시 저장, 템플릿 사진 받기 작업과 관리자 로그인 토큰 보관 |
| `unlimitedStorage` | 10MB를 넘는 이미지 데이터 저장 |
| `alarms` | 저장 10분 후 데이터 삭제, 템플릿 사진 받기 이어 가기(30초) |
| `https://*.pstatic.net/*` | 네이버 이미지 서버에서 이미지 수집 |
| `http://localhost:5173/*` | 앱 탭 조회, 앱 페이지에 `app-bridge.js` 주입 |
| `https://*/*`, `http://*/*` (나중에 받는 권한) | 템플릿 사진 받기. 나무위키(`namu.wiki`, `i.namu.wiki`)와 판매처 사이트(사람이 넣은 주소라 도메인이 정해져 있지 않음)의 문서와 사진. 관리자가 처음 받기를 시작할 때 허용 창에서 요청하며(크롬이 "모든 웹사이트의 데이터 읽기 및 변경"을 안내), 빠른등록만 쓰면 요청하지 않는다(설치, 업데이트 때 권한 안내 없음) |

쿠키와 방문 기록에는 접근하지 않는다. 로그인 토큰은 관리자가 템플릿 사진 받기를 시작할 때 앱이 전달한 것만 보관하고, 받기가 끝나면 삭제한다.

## 릴리스

이 폴더는 로컬 개발용으로 릴리스 대상이 아니다. 릴리스는 운영용 저장소에서 아래 절차로 진행한다.

### 버전 규칙

`manifest.json`의 `version`과 Git 태그 `v{version}`을 일치시킨다.

| 변경 내용 | 버전 | 예 |
|---|---|---|
| 지원 사이트 추가, 전달 데이터 형식 변경 | Minor | `1.0.0` → `1.1.0` |
| 버그 수정, 문구 수정 | Patch | `1.0.0` → `1.0.1` |

전달 데이터 형식이 바뀌면 같은 형식을 처리하는 앱을 먼저 배포한다.

### 릴리스 설치

1. [Releases](https://github.com/jongHyeon0000/miku-miku-reservation-extension/releases/latest)에서 최신 버전의 `miku-miku-reservation-extension-v{version}.zip` 다운로드
2. 압축 해제 후 [설치 방법](#설치-방법) 4번에서 해당 폴더 선택
3. 기존 설치가 있으면 [업데이트](#업데이트) 절차 진행

### 릴리스 배포

1. `manifest.json`의 `version` 수정
2. 확장 프로그램 파일만 압축 (`doc`, `README.md` 제외)

   ```bash
   zip -r miku-miku-reservation-extension-v1.0.0.zip manifest.json icons src
   ```

3. 태그 생성 및 릴리스 등록

   ```bash
   gh release create v1.0.0 miku-miku-reservation-extension-v1.0.0.zip --title "v1.0.0" --notes "변경 내용"
   ```

## 문제 해결

| 증상 | 조치 |
|---|---|
| 버튼이 표시되지 않음 | 상품 페이지 URL(`/products/{상품번호}`)과 확장 프로그램 활성화 여부 확인 후 새로고침. 확장 프로그램을 업데이트했다면 상품 페이지도 새로고침 |
| "상품 정보를 못 읽었어요" | 스토어 내에서 페이지를 이동한 경우 새로고침 후 재시도. 반복되면 상품 페이지 콘솔의 `[미쿠미쿠예약시스템]` 로그 확인 |
| 상품 등록 페이지가 열리지 않음 | 앱 접속 가능 여부 확인 (로컬은 `npm run dev`). 서비스 워커 콘솔 로그 확인 |
| 로그인 페이지로 이동됨 | 로그인 후 상품 등록 페이지로 복귀하며 자동 입력. 10분이 지나면 데이터가 삭제되므로 버튼 재클릭 |
| 일부 이미지 수집 실패 | 해당 이미지는 원본 URL 유지. 서비스 워커 콘솔에서 실패한 URL 확인 |
| 템플릿 사진 받기가 진행되지 않음 | 앱 진행 창의 [다시 시도]를 누르고, 허용 창이 뜨면 [허용]. 그래도 멈춰 있으면 앱 탭을 새로고침한 뒤 다시 누른다. 서비스 워커 콘솔의 `[미쿠미쿠예약시스템]` 로그 확인 |

## 관련 저장소

| 저장소 | 설명 |
|---|---|
| [miku-miku-reservation-frontend](https://github.com/jongHyeon0000/miku-miku-reservation-frontend) | React + TypeScript 프론트엔드 (이 폴더를 포함한 저장소) |
| [miku-miku-reservation-backend](https://github.com/jongHyeon0000/miku-miku-reservation-backend) | Spring Boot REST API 백엔드 |
| [miku-miku-reservation-extension](https://github.com/jongHyeon0000/miku-miku-reservation-extension) | 운영용 크롬 확장 프로그램 |
