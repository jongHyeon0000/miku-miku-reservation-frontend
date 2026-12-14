# 미쿠미쿠예약시스템 확장 프로그램 (로컬)

네이버 스마트스토어와 브랜드스토어의 상품 화면에서 버튼 한 번으로 상품 정보를 미쿠미쿠예약시스템의 상품 등록 화면으로 보냅니다. 이 폴더는 로컬 개발 서버(`http://localhost:5173`) 전용입니다. 운영 주소를 쓰는 확장은 별도 저장소 `miku-miku-reservation-extension`에서 관리합니다.

## 보내는 흐름

1. 상품 화면에서 버튼을 누르면 값을 뽑고 이미지를 받아 확장 안(`chrome.storage.session`)에 잠시 보관합니다.
2. 열려 있는 앱 탭을 다시 써서 상품 등록(`/figures/new`)으로 이동합니다. 그 탭이 상품 등록이나 수정 화면이면 새 탭을 엽니다. 앱 탭이 없으면 새 탭을 엽니다.
3. 로그인하지 않았으면 앱이 로그인 화면으로 보내고, 로그인 뒤 상품 등록으로 돌아옵니다.
4. 상품 등록 화면이 `{ kind: 'MIKU_QUICK_REGISTER_READY' }`를 보내면 `src/app-bridge.js`가 보관한 값을 화면에 넘기고 보관함에서 지웁니다. 보관한 값은 10분이 지나면 버립니다.

## 설치

웹스토어에 올리지 않고 압축해제 상태로 설치합니다.

1. Chrome 주소창에 `chrome://extensions`를 엽니다.
2. 오른쪽 위 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램 로드**를 눌러 이 폴더를 선택합니다.

코드를 고친 뒤에는 같은 화면에서 확장의 새로고침 버튼을 누르고, 네이버 상품 화면도 새로고침합니다.

## 동작 범위

- `smartstore.naver.com/{스토어}/products/{번호}`
- `brand.naver.com/{스토어}/products/{번호}`

버튼 위치는 다음과 같습니다.

- 넓은 화면: 구매 버튼 묶음 바로 아래
- 좁은 화면: 아래 고정 막대 안의 아이콘
- 자리를 찾지 못한 경우: 화면 오른쪽 아래

## 보내는 값

확장은 값을 뽑기만 하고 변환하지 않습니다. 날짜는 UTC 그대로, 설명 HTML은 네이버 모양 그대로 넘기며, 변환과 분류 매핑은 앱이 `source`를 보고 처리합니다.

| 필드 | 가져오는 곳 |
| --- | --- |
| `kind`, `version`, `source` | 고정 값 (`MIKU_QUICK_REGISTER`, `1`, `NAVER_SMARTSTORE`) |
| `pageUrl` | `location.origin + location.pathname` |
| `data.name`, `data.salePrice` | 상품 API의 `name`, `salePrice` |
| `data.storeCode`, `data.storeName` | 주소 첫 칸, `channel.channelName` |
| `data.manufacturerName` | `naverShoppingSearchInfo.manufacturerName` |
| `data.tags` | `seoInfo.sellerTags[].text` |
| `data.saleEndDate` | `saleEndDate` (UTC, 없으면 `null`) |
| `data.deliveryEndDate` | `preOrder.deliveryEndDate` (UTC, 없으면 `null`) |
| `data.infoRows` | 화면의 상품정보 줄 `{ 라벨: 값 }` |
| `data.noticeHtml` | 공지 API `channelNotice.editorDetailContent.renderContent` |
| `data.descriptionHtml` | 설명 API `renderContent` |
| `data.thumbnail` | `representativeImageUrl`을 받은 `{ url, dataUrl }` |
| `data.images` | 공지와 설명 안 이미지를 받은 `[{ url, dataUrl }]` (실패하면 `dataUrl: null`) |

상품 값은 상품 API(`/channels/{channelUid}/simple-products?ids[]={번호}`)로 읽습니다. `window.__QUERY_STATE__`는 페이지를 처음 불러올 때 한 번만 기록되어 스토어 안에서 화면 이동을 하면 갱신되지 않으므로 사용하지 않습니다. `channelUid`는 `window.__PRELOADED_STATE__.channel`에서 읽으며, 응답의 상품 번호가 주소와 다르면 아무것도 보내지 않고 새로고침을 안내합니다.

## 파일

| 파일 | 하는 일 |
| --- | --- |
| `manifest.json` | 확장 설정 (Manifest V3) |
| `src/page-reader.js` | 페이지 안쪽(MAIN world)에서 스토어의 `channelUid`를 읽어 넘깁니다. |
| `src/extract.js` | 상품 API, 설명, 공지, 상품정보 줄에서 값을 뽑습니다. |
| `src/button.js` | 버튼을 붙이고, 네이버가 화면을 다시 그리면 자리를 다시 맞춥니다. |
| `src/toast.js` | 진행 상황과 결과 알림을 표시합니다. |
| `src/content.js` | 버튼을 누르면 뽑기, 이미지 받기, 보내기, 알림을 차례로 실행합니다. |
| `src/background.js` | 이미지 서버(`*.pstatic.net`)에서 이미지를 받아 base64로 바꾸고, 값을 보관한 뒤 앱 탭을 엽니다. 앱 주소 상수 `APP_ORIGIN`이 있습니다. |
| `src/app-bridge.js` | 앱 화면에서 돌며, 상품 등록 화면의 준비 신호를 받으면 보관한 값을 넘깁니다. |
