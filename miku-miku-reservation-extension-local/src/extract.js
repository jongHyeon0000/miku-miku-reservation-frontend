/**
 * 상품 값 뽑기.
 * 확장은 뽑기만 하고 변환하지 않는다(날짜는 UTC 그대로, 설명 HTML 은 네이버 모양 그대로). 변환은 앱이 source 를 보고 한다.
 */

/** 앱으로 보내는 값의 머리 */
const PAYLOAD_KIND = 'MIKU_QUICK_REGISTER';
const PAYLOAD_VERSION = 1;
const PAYLOAD_SOURCE = 'NAVER_SMARTSTORE';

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

/** 상품정보 줄을 찾는 기준 라벨 (이 라벨이 있는 묶음이 상품정보 줄 묶음) */
const INFO_ANCHOR_LABEL = '상품번호';

/** 주소 /{스토어 코드}/products/{상품 번호} 에서 값을 꺼낸다. 상품 화면이 아니면 null */
const readProductPath = () => {
  const match = location.pathname.match(/^\/([^/]+)\/products\/(\d+)/);

  if (!match) {
    return null;
  }

  return { storeCode: match[1], productId: match[2] };
};

/** page-reader.js 에 스토어의 channelUid 를 요청한다. 없거나 응답이 없으면 null */
const requestChannelUid = () => new Promise((resolve) => {
  const timer = setTimeout(() => {
    window.removeEventListener(PAGE_RESPONSE_EVENT, handleResponse);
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
      return null;
    }

    return await res.json();
  } catch (e) {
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
    return null;
  }

  const item = body[0];

  if (String(item.id) !== productId) {
    return null;
  }

  return item;
};

/** 설명 API 의 HTML. 없으면 '' */
const fetchDescriptionHtml = async (apiBase, productId, simpleProduct) => {
  const url = apiBase + '/products/' + productId + '/contents/' + simpleProduct.productNo + '/PC?isResponsive=true';
  const body = await fetchStoreJson(url);

  if (!body || !body.renderContent) {
    return '';
  }

  return body.renderContent;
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

/** 글자만 있는 가장 안쪽 요소 중 글자가 label 과 같은 것 */
const findLabelElement = (label) => {
  const candidates = document.querySelectorAll('body *');

  for (const element of candidates) {
    if (element.children.length === 0 && element.textContent.trim() === label) {
      return element;
    }
  }

  return null;
};

/**
 * 화면의 상품정보 줄(제조사, 모델명, 시리즈, 작품테마 …)을 { 라벨: 값 } 으로 읽는다.
 * class 이름이 해시라서 '상품번호' 라벨 글자로 줄 묶음을 찾는다.
 */
const readInfoRows = () => {
  const anchor = findLabelElement(INFO_ANCHOR_LABEL);
  const rows = {};

  if (!anchor || !anchor.parentElement || !anchor.parentElement.parentElement) {
    return rows;
  }

  const container = anchor.parentElement.parentElement;

  for (const row of container.children) {
    const parts = row.innerText.split('\n').map((part) => part.trim()).filter((part) => part !== '');

    if (parts.length < 2) {
      continue;
    }

    rows[parts[0]] = parts.slice(1).join(' ');
  }

  return rows;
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

/** 태그 목록 → 글자 배열 */
const readTags = (simpleProduct) => {
  const seoInfo = simpleProduct.seoInfo;

  if (!seoInfo || !Array.isArray(seoInfo.sellerTags)) {
    return [];
  }

  return seoInfo.sellerTags.map((tag) => tag.text);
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
 * 이미지 받기 전까지의 값을 모두 뽑는다.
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

  const descriptionHtml = await fetchDescriptionHtml(apiBase, path.productId, simpleProduct);
  const noticeHtml = await fetchNoticeHtml(apiBase, path.productId);
  const imageUrls = [...new Set(collectImageUrls(noticeHtml).concat(collectImageUrls(descriptionHtml)))];

  return {
    pageUrl: location.origin + location.pathname,
    data: {
      name: simpleProduct.name,
      salePrice: simpleProduct.salePrice,
      storeCode: path.storeCode,
      storeName: simpleProduct.channel.channelName,
      manufacturerName: readManufacturerName(simpleProduct),
      tags: readTags(simpleProduct),
      saleEndDate: simpleProduct.saleEndDate || null,
      deliveryEndDate: readDeliveryEndDate(simpleProduct),
      infoRows: readInfoRows(),
      noticeHtml: noticeHtml,
      descriptionHtml: descriptionHtml,
    },
    thumbnailUrl: simpleProduct.representativeImageUrl,
    imageUrls: imageUrls,
  };
};
