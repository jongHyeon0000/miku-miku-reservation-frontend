/**
 * 네이버 스마트스토어, 브랜드스토어의 상품 값 뽑기 (공통 content.js 가 extractProduct 를 부른다).
 * 확장은 뽑기만 하고 변환하지 않는다(날짜는 UTC 그대로, 설명 HTML 은 네이버 모양 그대로). 변환은 앱의 네이버 폴더가 한다.
 */

/** 앱이 어느 사이트 값인지 알아보는 이름 */
const PAYLOAD_SOURCE = 'NAVER';

/** 한국 시간과 UTC 의 차이(ms) */
const KST_OFFSET = 9 * 60 * 60 * 1000;


/** 스토어 주소별 API 앞부분 (스마트스토어 /i/v2, 브랜드스토어 /n/v2) */
const STORE_API_PREFIX = {
  'smartstore.naver.com': '/i/v2',
  'brand.naver.com': '/n/v2',
};

/** page-reader.js 와 주고받는 이벤트 이름 */
const PAGE_REQUEST_EVENT = 'miku-quick-register:request';
const PAGE_RESPONSE_EVENT = 'miku-quick-register:response';

/** page-reader.js 응답을 기다리는 최대 시간(ms) */
const PAGE_READ_TIMEOUT = 2000;

/** 주소 /{스토어 코드}/products/{상품 번호} 에서 상품 번호를 꺼낸다. 상품 화면이 아니면 null */
const readProductPath = () => {
  const match = location.pathname.match(/^\/[^/]+\/products\/(\d+)/);

  if (!match) {
    return null;
  }

  return { productId: match[1] };
};

/** page-reader.js 에 스토어의 channelUid 를 요청한다. 없거나 응답이 없으면 null */
const requestChannelUid = () => new Promise((resolve) => {
  const timer = setTimeout(() => {
    window.removeEventListener(PAGE_RESPONSE_EVENT, handleResponse);
    console.error(LOG_PREFIX, 'channelUid 응답 없음 (page-reader.js)');
    resolve(null);
  }, PAGE_READ_TIMEOUT);

  function handleResponse(e) {
    clearTimeout(timer);
    window.removeEventListener(PAGE_RESPONSE_EVENT, handleResponse);
    resolve(e.detail);
  }

  window.addEventListener(PAGE_RESPONSE_EVENT, handleResponse);
  window.dispatchEvent(new CustomEvent(PAGE_REQUEST_EVENT));
});

/** 같은 주소(네이버) API 를 읽는다. 실패하면 null */
const fetchStoreJson = async (url) => {
  try {
    const res = await fetch(url, { credentials: 'include' });

    if (!res.ok) {
      console.error(LOG_PREFIX, 'API 실패', res.status, url);
      return null;
    }

    return await res.json();
  } catch (e) {
    console.error(LOG_PREFIX, 'API 읽기 실패', url, e);
    return null;
  }
};

/**
 * 상품 API 로 지금 주소의 상품 값을 읽는다(네이버 화면도 부르는 API, 필드는 simpleProduct 와 같다).
 * 응답 상품 번호가 주소와 다르면(다른 스토어로 화면 안 이동해 channelUid 가 옛 값인 경우 등) null
 */
const fetchSimpleProduct = async (apiBase, productId) => {
  const body = await fetchStoreJson(apiBase + '/simple-products?ids[]=' + productId);

  if (!Array.isArray(body) || body.length === 0) {
    console.error(LOG_PREFIX, '상품 API 응답에 상품 없음', productId);
    return null;
  }

  const item = body[0];

  if (String(item.id) !== productId) {
    console.error(LOG_PREFIX, '상품 API 응답의 상품 번호가 주소와 다름', item.id, productId);
    return null;
  }

  return item;
};

/** 공지 API 의 스토어 공지(배너 영역) HTML. 없으면 '' */
const fetchNoticeHtml = async (apiBase, productId) => {
  const url = apiBase + '/products/' + productId + '/notices?agentType=PC&skipChannelNoticeFilter=true';
  const body = await fetchStoreJson(url);

  if (!body || !body.channelNotice || !body.channelNotice.editorDetailContent) {
    return '';
  }

  return body.channelNotice.editorDetailContent.renderContent || '';
};

/**
 * 화면에 그려진 상품 설명 HTML. 없으면 ''
 * 설명 API 는 화면이 열릴 때 네이버가 이미 한 번 불러서, 다시 부르면 429 로 막힌다. 그래서 화면에서 읽는다.
 * 설명 영역(.se-main-container)은 공지가 있으면 공지 다음, 없으면 첫 번째다.
 */
const readDescriptionHtml = (hasNotice) => {
  const containers = document.querySelectorAll('.se-main-container');
  const container = containers[hasNotice ? 1 : 0];

  if (!container) {
    return '';
  }

  return container.outerHTML;
};

/** UTC 날짜 글자 → 한국 시간 'YYYY-MM-DD HH:mm' (알림 표시용, JSON 에는 UTC 그대로 넣는다) */
const toKstText = (utcText) => new Date(new Date(utcText).getTime() + KST_OFFSET).toISOString().slice(0, 16).replace('T', ' ');

/** UTC 날짜 글자 → 한국 시간 'YYYY-MM' */
const toKstMonth = (utcText) => toKstText(utcText).slice(0, 7);

/** 예약마감일, 배송예정월 알림 줄 */
const toDateLine = (data) => {
  if (!data.saleEndDate && !data.deliveryEndDate) {
    return '<em>예약마감일, 배송예정월 없음 (재고 상품이라 비워 둠)</em>';
  }

  const saleEnd = data.saleEndDate ? '예약마감일 ' + toKstText(data.saleEndDate) : '<em>예약마감일 없음</em>';
  const deliveryEnd = data.deliveryEndDate ? '배송예정월 ' + toKstMonth(data.deliveryEndDate) : '<em>배송예정월 없음</em>';
  return saleEnd + ' · ' + deliveryEnd;
};

/** HTML 안 이미지 주소 목록 (지연 로딩은 data-src) */
const collectImageUrls = (html) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const urls = [];

  doc.querySelectorAll('img').forEach((image) => {
    const url = image.getAttribute('data-src') || image.getAttribute('src') || '';

    if (url.startsWith('http')) {
      urls.push(url);
    }
  });

  return urls;
};

/** 배송 예정 끝 날짜 (예약 상품이 아니면 null) */
const readDeliveryEndDate = (simpleProduct) => {
  const preOrder = simpleProduct.preOrder;

  if (!preOrder) {
    return null;
  }

  return preOrder.deliveryEndDate || null;
};

/** 제조사 이름 */
const readManufacturerName = (simpleProduct) => {
  const searchInfo = simpleProduct.naverShoppingSearchInfo;

  if (!searchInfo) {
    return null;
  }

  return searchInfo.manufacturerName || null;
};

/**
 * 이미지 받기 전까지의 값을 모두 뽑는다. 사이트 폴더마다 같은 모양으로 돌려준다:
 * { source, pageUrl, data(사이트 값), dateLine(알림의 날짜 줄), thumbnailUrl, imageUrls }
 * 실패하면 null (상품 화면이 아니거나, channelUid 를 못 읽었거나, 상품 API 가 지금 상품을 주지 않을 때)
 */
const extractProduct = async () => {
  const path = readProductPath();

  if (!path) {
    return null;
  }

  const channelUid = await requestChannelUid();

  if (!channelUid) {
    return null;
  }

  const apiBase = location.origin + STORE_API_PREFIX[location.hostname] + '/channels/' + channelUid;
  const simpleProduct = await fetchSimpleProduct(apiBase, path.productId);

  if (!simpleProduct || !simpleProduct.channel) {
    return null;
  }

  const noticeHtml = await fetchNoticeHtml(apiBase, path.productId);
  const descriptionHtml = readDescriptionHtml(noticeHtml !== '');
  const imageUrls = [...new Set(collectImageUrls(noticeHtml).concat(collectImageUrls(descriptionHtml)))];

  const data = {
    name: simpleProduct.name,
    salePrice: simpleProduct.salePrice,
    storeName: simpleProduct.channel.channelName,
    manufacturerName: readManufacturerName(simpleProduct),
    saleEndDate: simpleProduct.saleEndDate || null,
    deliveryEndDate: readDeliveryEndDate(simpleProduct),
    noticeHtml: noticeHtml,
    descriptionHtml: descriptionHtml,
  };

  return {
    source: PAYLOAD_SOURCE,
    pageUrl: location.origin + location.pathname,
    data: data,
    dateLine: toDateLine(data),
    thumbnailUrl: simpleProduct.representativeImageUrl,
    imageUrls: imageUrls,
  };
};
