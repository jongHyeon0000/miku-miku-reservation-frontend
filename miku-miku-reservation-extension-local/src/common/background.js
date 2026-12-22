/**
 * background (service worker).
 * 1. 이미지 받기: 네이버 페이지에서 이미지 서버(pstatic.net)로 직접 요청하면 CORS 에 막혀서, host_permissions 를 가진 background 가 받아 data URL(base64)로 돌려준다.
 * 2. 앱으로 보내기: 상품 값을 잠시 보관하고 앱의 상품 등록 화면을 연다. 화면이 준비되면(app-bridge.js) 값을 넘기고 보관함에서 지운다.
 * 3. 템플릿 사진 받기(관리자): 앱 화면이 보낸 받기 작업을 나무위키(판매처는 판매처 사이트까지)에서 받아 서버에 올린다. 내용은 src/namu/collector.js.
 */

/** 앱 주소. 이 폴더(-local)는 로컬 개발 서버 고정 */
const APP_ORIGIN = 'http://localhost:5173';

/** 상품 등록 화면 경로 */
const REGISTER_PATH = '/figures/new';

/** 입력 중인 화면(상품 등록, 수정). 이 화면의 탭은 다시 쓰지 않고 새 탭을 연다 */
const EDITING_PATH = /^\/figures\/(new|\d+\/edit)/;

/** 실패 로그 머리 (서비스 워커 콘솔에 찍힌다) */
const LOG_PREFIX = '[미쿠미쿠예약시스템]';

/** 템플릿 사진 받기 (APP_ORIGIN, LOG_PREFIX 를 쓴다) */
importScripts('/src/namu/collector.js');

/** 보관함 키 */
const PAYLOAD_KEY = 'quickRegisterPayload';

/** 보관한 값을 넘겨줄 수 있는 시간(분). 로그인을 거쳐도 충분한 시간이고, 지나면 지운다 */
const PAYLOAD_TTL_MINUTES = 10;

/** 보관한 값을 지우는 알람 이름 */
const PAYLOAD_ALARM = 'quickRegisterPayloadExpire';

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
      console.error(LOG_PREFIX, '이미지 받기 실패', res.status, url);
      return null;
    }

    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const buffer = await res.arrayBuffer();
    return 'data:' + contentType + ';base64,' + toBase64(buffer);
  } catch (e) {
    console.error(LOG_PREFIX, '이미지 받기 실패', url, e);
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

/**
 * 보관한 값을 지운다. 지우는 때: 앱이 꺼낼 때, 10분 알람, 브라우저 시작.
 * 키가 하나라 새 값을 보관하면 앞의 값은 덮어써진다.
 */
const clearPayload = () => chrome.storage.local.remove(PAYLOAD_KEY);

/** 값을 보관하고(이미지가 많으면 10MB 를 넘어 local + unlimitedStorage) 10분 뒤 지울 알람을 건 뒤 상품 등록 화면을 연다 */
const sendToApp = async (payload) => {
  await chrome.storage.local.set({ [PAYLOAD_KEY]: { payload: payload, savedAt: Date.now() } });
  await chrome.alarms.create(PAYLOAD_ALARM, { delayInMinutes: PAYLOAD_TTL_MINUTES });
  await openRegister();
};

/** 보관한 값을 한 번만 꺼낸다. 없거나 오래됐으면 null */
const takePayload = async () => {
  const stored = await chrome.storage.local.get(PAYLOAD_KEY);
  const entry = stored[PAYLOAD_KEY];
  await clearPayload();

  /* 보관한 값이 없는 것은 확장 없이 상품 등록을 연 보통의 경우라 남기지 않는다 */
  if (!entry) {
    return null;
  }

  if (Date.now() - entry.savedAt > PAYLOAD_TTL_MINUTES * 60 * 1000) {
    console.error(LOG_PREFIX, '보관한 값이 10분이 지나 버림');
    return null;
  }

  return entry.payload;
};

/** 앱 화면에서 온 메시지인지 */
const isFromApp = (sender) => {
  if (!sender.url) {
    return false;
  }

  return new URL(sender.url).origin === APP_ORIGIN;
};

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === PAYLOAD_ALARM) {
    clearPayload();
  }
});

chrome.runtime.onStartup.addListener(clearPayload);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'FETCH_IMAGE') {
    fetchImage(message.url).then((dataUrl) => sendResponse({ dataUrl: dataUrl }));
    /* 응답을 비동기로 보낸다는 표시 */
    return true;
  }

  if (message.type === 'SEND_TO_APP') {
    sendToApp(message.payload).then(
      () => sendResponse({ ok: true }),
      (e) => {
        console.error(LOG_PREFIX, '보관함 저장 또는 앱 탭 열기 실패', e);
        /* 네이버 탭 콘솔에도 남기도록 실패 문구를 돌려준다 */
        sendResponse({ ok: false, error: String(e) });
      },
    );
    return true;
  }

  if (message.type === 'TAKE_PAYLOAD') {
    takePayload().then((payload) => sendResponse(payload));
    return true;
  }

  if (message.type === 'START_TEMPLATE_COLLECT') {
    /* 앱 화면(app-bridge.js)에서 온 맞는 모양의 받기 시작만 받는다 */
    if (!isFromApp(sender) || !isStartTemplateCollect(message)) {
      return false;
    }

    startTemplateCollect(message.collectJobIds, message.token).then(
      (result) => sendResponse(result),
      (e) => {
        console.error(LOG_PREFIX, '템플릿 사진 받기 시작 실패', e);
        sendResponse({ needsPermission: false });
      },
    );
    return true;
  }

  return false;
});
