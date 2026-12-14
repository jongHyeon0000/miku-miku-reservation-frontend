/**
 * background (service worker).
 * 1. 이미지 받기: 네이버 페이지에서 이미지 서버(pstatic.net)로 직접 요청하면 CORS 에 막혀서, host_permissions 를 가진 background 가 받아 data URL(base64)로 돌려준다.
 * 2. 앱으로 보내기: 상품 값을 잠시 보관하고 앱의 상품 등록 화면을 연다. 화면이 준비되면(app-bridge.js) 값을 넘기고 보관함에서 지운다.
 */

/** 앱 주소. 이 폴더(-local)는 로컬 개발 서버 고정 */
const APP_ORIGIN = 'http://localhost:5173';

/** 상품 등록 화면 경로 */
const REGISTER_PATH = '/figures/new';

/** 입력 중인 화면(상품 등록, 수정). 이 화면의 탭은 다시 쓰지 않고 새 탭을 연다 */
const EDITING_PATH = /^\/figures\/(new|\d+\/edit)/;

/** 보관함 키 */
const PAYLOAD_KEY = 'quickRegisterPayload';

/** 보관한 값을 넘겨줄 수 있는 시간(ms). 로그인을 거쳐도 충분한 시간이고, 지나면 버린다 */
const PAYLOAD_TTL = 10 * 60 * 1000;

/** btoa 에 한 번에 넘기는 바이트 수 (너무 길면 인자 개수 제한에 걸린다) */
const CHUNK_SIZE = 0x8000;

/** ArrayBuffer → base64 글자 */
const toBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';

  for (let offset = 0; offset < bytes.length; offset += CHUNK_SIZE) {
    const chunk = bytes.subarray(offset, offset + CHUNK_SIZE);
    binary += String.fromCharCode.apply(null, chunk);
  }

  return btoa(binary);
};

/** 이미지 하나를 받아 data URL 로. 실패하면 null */
const fetchImage = async (url) => {
  try {
    const res = await fetch(url);

    if (!res.ok) {
      return null;
    }

    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const buffer = await res.arrayBuffer();
    return 'data:' + contentType + ';base64,' + toBase64(buffer);
  } catch (e) {
    return null;
  }
};

/** 다시 쓸 앱 탭. 입력 중인 화면의 탭은 고르지 않는다. 없으면 null */
const findReusableTab = async () => {
  const tabs = await chrome.tabs.query({ url: APP_ORIGIN + '/*' });
  const reusable = tabs.find((tab) => !EDITING_PATH.test(new URL(tab.url).pathname));
  return reusable || null;
};

/** 앱의 상품 등록 화면을 띄운다 (탭을 다시 쓰거나 새로 연다) */
const openRegister = async () => {
  const url = APP_ORIGIN + REGISTER_PATH;
  const tab = await findReusableTab();

  if (!tab) {
    await chrome.tabs.create({ url: url });
    return;
  }

  await chrome.tabs.update(tab.id, { url: url, active: true });
  await chrome.windows.update(tab.windowId, { focused: true });
};

/** 값을 보관하고 상품 등록 화면을 연다 */
const sendToApp = async (payload) => {
  await chrome.storage.session.set({ [PAYLOAD_KEY]: { payload: payload, savedAt: Date.now() } });
  await openRegister();
};

/** 보관한 값을 한 번만 꺼낸다. 없거나 오래됐으면 null */
const takePayload = async () => {
  const stored = await chrome.storage.session.get(PAYLOAD_KEY);
  const entry = stored[PAYLOAD_KEY];
  await chrome.storage.session.remove(PAYLOAD_KEY);

  if (!entry || Date.now() - entry.savedAt > PAYLOAD_TTL) {
    return null;
  }

  return entry.payload;
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'FETCH_IMAGE') {
    fetchImage(message.url).then((dataUrl) => sendResponse({ dataUrl: dataUrl }));
    /* 응답을 비동기로 보낸다는 표시 */
    return true;
  }

  if (message.type === 'SEND_TO_APP') {
    sendToApp(message.payload).then(() => sendResponse({ ok: true }), () => sendResponse({ ok: false }));
    return true;
  }

  if (message.type === 'TAKE_PAYLOAD') {
    takePayload().then((payload) => sendResponse(payload));
    return true;
  }

  return false;
});
