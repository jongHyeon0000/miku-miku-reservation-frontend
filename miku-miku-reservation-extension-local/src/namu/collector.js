/**
 * 템플릿 사진 받기 (관리자 템플릿 관리). background.js 가 importScripts 로 불러 서비스 워커 안에서 돈다.
 * 나무위키는 서버(운영, 로컬)의 요청을 막아서, 관리자 크롬의 확장 프로그램이 대신 받아 서버에 올린다. 점수, 후보 고르기, 저장은 모두 서버가 한다.
 * 판매처는 나무위키에서 로고를 찾지 못하면 서버가 받을 주소를 판매처 사이트로 바꿔 같은 항목을 한 번 더 받게 한다.
 *
 * 1. 앱 화면이 받기 작업 id 와 로그인 토큰을 보낸다(app-bridge.js → START_TEMPLATE_COLLECT). 한 번에 작업 하나만 받는다(줄 세우기 없음).
 * 2. 접근 권한(optional_host_permissions, 나무위키와 판매처 사이트라 모든 사이트)이 없으면 허용 창(permission.html)을 띄우고, 허용되면 시작한다.
 * 3. 서버에 받을 주소를 묻고(pending) → 문서를 전부, 사진을 전부 받아 → 그대로 올린다. 요청 사이 1.5초. 받을 주소가 남지 않을 때까지 되풀이한다.
 * 4. 받을 작업, 토큰, 건너뛴 목록은 storage.local 에 두고 30초 알람으로 이어 간다(서비스 워커가 잠들거나 브라우저를 다시 켜도 이어서 받는다).
 * 5. 나무위키가 막음(429), 같은 받을 목록 3번 연속, 그 밖의 오류는 서버에 실패를 보고하고 멈춘다.
 *    로그인 만료(401, 403)와 서버 연결 실패(5번 다시 시도한 뒤)는 보고도 같은 토큰과 서버를 써서 닿지 않으므로 보고 없이 멈춘다(앱에는 진행 멈춤).
 *
 * 앱 주소(APP_ORIGIN)와 실패 로그 머리(LOG_PREFIX)는 background.js 의 값을 쓴다. 서버 API 도 앱 주소로 부른다(로컬은 vite 프록시, 운영은 같은 도메인).
 */

/** 받기에 쓰는 접근 권한 (나중에 받는 권한). 나무위키와 판매처 사이트이고, 판매처 사이트는 사람이 넣은 주소라 모든 사이트다 */
const COLLECT_ORIGINS = ['https://*/*', 'http://*/*'];

/** 나무위키 주소 (여기서 429 를 받으면 나무위키가 막은 것이다) */
const NAMU_HOSTS = ['namu.wiki', 'i.namu.wiki'];

/** 받을 작업 보관 키. { token, collectJobId, skippedKeys, lastPendingKey, repeatCount } */
const COLLECT_KEY = 'templateCollect';

/** 멈춘 받기를 이어 가는 알람 */
const COLLECT_ALARM = 'templateCollectResume';

/** 알람 간격(분). 크롬 최소 간격 30초 */
const COLLECT_ALARM_MINUTES = 0.5;

/** 나무위키 요청 사이 간격(밀리초, 파이썬 도구와 같다). 서버 연결을 다시 시도할 때도 이만큼 쉰다 */
const COLLECT_DELAY = 1500;

/** 서버가 받는 사진 최대 크기 (5MB) */
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

/** 허용 창 */
const PERMISSION_PAGE = 'src/namu/permission.html';

/** 허용 창 크기 */
const PERMISSION_WINDOW = { width: 420, height: 320 };

/** 로그인이 풀렸거나 관리자가 아님 (받기를 그만둔다) */
const AUTH_STATUSES = [401, 403];

/** 요청이 너무 많아 막혔다는 상태 코드 (나무위키가 막음) */
const BLOCKED_STATUS = 429;

/** 같은 받을 목록이 이만큼 연속으로 나오면 같은 항목 반복으로 실패를 보고한다 */
const LOOP_LIMIT = 3;

/** 서버 연결이 안 될 때 다시 시도하는 횟수 */
const SERVER_RETRY_LIMIT = 5;

/** 실패 보고의 자세한 내용 최대 길이 (서버 fail_detail 칸 크기) */
const FAIL_DETAIL_MAX = 2000;

/** 지금 받는 중인지 (같은 서비스 워커 안에서 두 번 돌지 않게) */
let collecting = false;

/** 띄운 허용 창 id (두 번 띄우지 않게) */
let permissionWindowId = null;

/** 로그인이 풀린 오류 (보고 없이 멈춘다) */
class CollectAuthError extends Error {}

/** 서버 연결이 안 되는 오류 (보고 없이 멈춘다) */
class CollectServerError extends Error {}

/** 서버에 보고하는 실패. failReason 은 NAMU_BLOCKED, LOOP, message 는 자세한 내용 */
class CollectFailError extends Error {
  constructor(failReason, failDetail) {
    super(failDetail);
    this.failReason = failReason;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** 보관한 받을 작업. 없으면 null */
const readCollectState = async () => {
  const stored = await chrome.storage.local.get(COLLECT_KEY);
  return stored[COLLECT_KEY] || null;
};

/** 받을 작업을 보관한다 */
const saveCollectState = async (state) => {
  await chrome.storage.local.set({ [COLLECT_KEY]: state });
};

/** 받을 작업, 토큰, 건너뛴 목록, 알람을 지운다 */
const clearCollectState = async () => {
  await chrome.storage.local.remove(COLLECT_KEY);
  await chrome.alarms.clear(COLLECT_ALARM);
};

/** 올리기에 실패한 주소를 건너뛴 목록에 더한다 ('document:id' | 'image:id') */
const addSkippedKey = async (key) => {
  const state = await readCollectState();

  if (!state) {
    return;
  }

  await saveCollectState({ ...state, skippedKeys: state.skippedKeys.concat(key) });
};

/** 받기에 쓰는 접근(나무위키, 판매처 사이트)이 허용됐는지 */
const hasCollectPermission = () => chrome.permissions.contains({ origins: COLLECT_ORIGINS });

/** 나무위키 주소인지 */
const isNamuUrl = (url) => NAMU_HOSTS.includes(new URL(url).hostname);

/** 서버 API 한 번 호출. 서버가 JSON 으로 답하지 않으면(연결 실패, 프록시 오류) null */
const requestApi = async (token, method, path, body) => {
  const headers = { Authorization: 'Bearer ' + token };
  let payload = body;

  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;

  try {
    res = await fetch(APP_ORIGIN + path, { method: method, headers: headers, body: payload });
  } catch (e) {
    console.error(LOG_PREFIX, '서버 연결 실패', path, e);
    return null;
  }

  if (AUTH_STATUSES.includes(res.status)) {
    throw new CollectAuthError('로그인이 풀렸거나 관리자가 아님: ' + res.status);
  }

  const json = await res.json().catch(() => null);

  if (json === null) {
    console.error(LOG_PREFIX, '서버 응답이 JSON 이 아님', path, res.status);
    return null;
  }

  return { ok: res.ok && json.code === 'OK', data: json.data, message: json.message };
};

/** 서버 API 호출. 응답 본문은 { code, message, data }. 연결이 안 되면 1.5초씩 쉬며 5번 다시 시도하고, 그래도 안 되면 멈춘다 */
const callApi = async (token, method, path, body) => {
  for (let retry = 0; retry <= SERVER_RETRY_LIMIT; retry += 1) {
    const res = await requestApi(token, method, path, body);

    if (res !== null) {
      return res;
    }

    if (retry < SERVER_RETRY_LIMIT) {
      await sleep(COLLECT_DELAY);
    }
  }

  throw new CollectServerError('서버 연결 실패: ' + path);
};

/** 상태 줄 글자 ('429 Too Many Requests'. 크롬이 상태 글자를 주지 않으면 번호만) */
const toStatusLine = (res) => {
  if (res.statusText === '') {
    return String(res.status);
  }

  return res.status + ' ' + res.statusText;
};

/** 나무위키가 막았으면 실패로 멈춘다 (판매처 사이트의 429 는 그 항목만 받기 실패) */
const checkNamuBlocked = (url, res) => {
  if (res.status === BLOCKED_STATUS && isNamuUrl(url)) {
    throw new CollectFailError('NAMU_BLOCKED', toStatusLine(res));
  }
};

/** 문서 하나를 받는다. 실패하면 상태 코드만 (네트워크 오류는 0) */
const fetchDocument = async (url) => {
  let res;

  try {
    res = await fetch(url, { credentials: 'omit' });
  } catch (e) {
    console.error(LOG_PREFIX, '문서 받기 실패', url, e);
    return { httpStatus: 0 };
  }

  checkNamuBlocked(url, res);

  if (!res.ok) {
    return { httpStatus: res.status };
  }

  return { httpStatus: res.status, html: await res.text() };
};

/** 사진 하나를 받는다. 실패하거나 5MB 를 넘으면 상태 코드만 (네트워크 오류는 0, 너무 크면 413) */
const fetchCandidateImage = async (url) => {
  let res;

  try {
    res = await fetch(url, { credentials: 'omit' });
  } catch (e) {
    console.error(LOG_PREFIX, '사진 받기 실패', url, e);
    return { httpStatus: 0 };
  }

  checkNamuBlocked(url, res);

  if (!res.ok) {
    return { httpStatus: res.status };
  }

  const blob = await res.blob();

  if (blob.size > IMAGE_MAX_BYTES) {
    return { httpStatus: 413 };
  }

  return { httpStatus: res.status, blob: blob };
};

/** 사진 파일 이름 (주소의 마지막 조각. 서버는 내용으로 형식을 본다) */
const toImageFileName = (url) => {
  const last = new URL(url).pathname.split('/').pop();
  return last || 'image';
};

/** 받은 문서를 올린다. 실패하면 받기 실패로 한 번 더 올리고, 그래도 안 되면 건너뛴 목록에 둔다 */
const uploadDocument = async (token, collectJobId, page) => {
  const path = '/api/template-collect/' + collectJobId + '/items/' + page.collectItemId + '/document';
  const fetched = await fetchDocument(page.pageUrl);
  const res = await callApi(token, 'PUT', path, fetched);

  if (res.ok) {
    return;
  }

  console.error(LOG_PREFIX, '문서 올리기 실패', page.pageUrl, res.message);
  const retry = await callApi(token, 'PUT', path, { httpStatus: 0 });

  if (!retry.ok) {
    await addSkippedKey('document:' + page.collectItemId);
  }
};

/** 받은 사진을 올린다 (multipart: file, httpStatus). 실패하면 받기 실패로 한 번 더 올리고, 그래도 안 되면 건너뛴 목록에 둔다 */
const uploadImage = async (token, collectJobId, image) => {
  const path = '/api/template-collect/' + collectJobId + '/candidates/' + image.collectCandidateId + '/image';
  const fetched = await fetchCandidateImage(image.imageUrl);
  const form = new FormData();
  form.append('httpStatus', String(fetched.httpStatus));

  if (fetched.blob) {
    form.append('file', fetched.blob, toImageFileName(image.imageUrl));
  }

  const res = await callApi(token, 'PUT', path, form);

  if (res.ok) {
    return;
  }

  console.error(LOG_PREFIX, '사진 올리기 실패', image.imageUrl, res.message);
  const failed = new FormData();
  failed.append('httpStatus', '0');
  const retry = await callApi(token, 'PUT', path, failed);

  if (!retry.ok) {
    await addSkippedKey('image:' + image.collectCandidateId);
  }
};

/** 받을 목록 글자 (같은 목록이 되풀이되는지 견준다) */
const toPendingKey = (documents, images) => {
  const documentKeys = documents.map((page) => 'document:' + page.collectItemId);
  const imageKeys = images.map((image) => 'image:' + image.collectCandidateId);

  return documentKeys.concat(imageKeys).join(',');
};

/**
 * 작업의 받을 목록을 한 바퀴 받는다(문서를 전부 받은 뒤 사진을 전부). 받을 것이 남지 않았거나 작업이 받는 중이 아니면(취소, 실패, 다 받음) true.
 * 문서를 올리면 서버가 후보 사진을 새로 만들어서, 끝날 때까지 받을 목록을 다시 묻는다. 같은 받을 목록이 3번 연속 나오면 같은 항목 반복으로 멈춘다.
 */
const collectRound = async (state) => {
  const pending = await callApi(state.token, 'GET', '/api/template-collect/' + state.collectJobId + '/pending');

  if (!pending.ok || !pending.data) {
    return true;
  }

  const documents = (pending.data.documents || []).filter((page) => !state.skippedKeys.includes('document:' + page.collectItemId));
  const images = (pending.data.images || []).filter((image) => !state.skippedKeys.includes('image:' + image.collectCandidateId));

  if (documents.length === 0 && images.length === 0) {
    return true;
  }

  const pendingKey = toPendingKey(documents, images);
  const repeatCount = pendingKey === state.lastPendingKey ? state.repeatCount + 1 : 1;

  await saveCollectState({ ...state, lastPendingKey: pendingKey, repeatCount: repeatCount });

  if (repeatCount >= LOOP_LIMIT) {
    throw new CollectFailError('LOOP', '같은 받을 목록 3번 연속');
  }

  for (let index = 0; index < documents.length; index += 1) {
    await uploadDocument(state.token, state.collectJobId, documents[index]);
    await sleep(COLLECT_DELAY);
  }

  for (let index = 0; index < images.length; index += 1) {
    await uploadImage(state.token, state.collectJobId, images[index]);
    await sleep(COLLECT_DELAY);
  }

  return false;
};

/**
 * 받기를 멈춘다. 받을 작업과 알람을 지우고, 보고할 수 있는 실패면 서버에 보고한다(서버가 받기 실패로 바꾼다).
 * 로그인 만료와 서버 연결 실패는 보고가 닿지 않으므로 보고하지 않는다.
 */
const stopCollect = async (error) => {
  const state = await readCollectState();
  await clearCollectState();

  if (error instanceof CollectAuthError || error instanceof CollectServerError) {
    console.error(LOG_PREFIX, '받기 중단', error.message);
    return;
  }

  console.error(LOG_PREFIX, '받기 실패', error);

  if (!state) {
    return;
  }

  const failReason = error instanceof CollectFailError ? error.failReason : 'UNKNOWN';
  const failDetail = error instanceof CollectFailError ? error.message : String(error);

  try {
    await callApi(state.token, 'PATCH', '/api/template-collect/' + state.collectJobId + '/fail', {
      failReason: failReason,
      failDetail: failDetail.slice(0, FAIL_DETAIL_MAX),
    });
  } catch (e) {
    console.error(LOG_PREFIX, '실패 보고 못 함', e);
  }
};

/** 보관한 작업을 끝날 때까지 받는다. 권한이 없거나 이미 받는 중이면 그냥 돌아간다 */
const runCollect = async () => {
  if (collecting) {
    return;
  }

  collecting = true;

  try {
    let state = await readCollectState();

    while (state) {
      if (!(await hasCollectPermission())) {
        return;
      }

      const finished = await collectRound(state);

      if (finished) {
        /* 받을 것이 남지 않았으면 토큰, 건너뛴 목록, 알람도 지운다 */
        await clearCollectState();
        return;
      }

      state = await readCollectState();
    }
  } catch (e) {
    await stopCollect(e);
  } finally {
    collecting = false;
  }
};

/** 허용 창을 띄운다 (이미 떠 있으면 앞으로) */
const openPermissionWindow = async () => {
  if (permissionWindowId !== null) {
    try {
      await chrome.windows.update(permissionWindowId, { focused: true });
      return;
    } catch {
      permissionWindowId = null;
    }
  }

  const created = await chrome.windows.create({
    url: chrome.runtime.getURL(PERMISSION_PAGE),
    type: 'popup',
    width: PERMISSION_WINDOW.width,
    height: PERMISSION_WINDOW.height,
  });
  permissionWindowId = created.id;
};

/**
 * 받기 시작 (앱 화면이 보냄). 한 번에 작업 하나만 받는다(대기 없음). 여러 개가 오면 첫 작업만 받는다.
 * 다른 작업을 받는 중이면 새 요청은 무시한다(서버가 먼저 거절하므로 오지 않아야 정상). 같은 작업이면(다시 시도) 건너뛴 목록은 두고 토큰만 바꾼다.
 * 권한이 있으면 바로 받고 { needsPermission: false }, 없으면 허용 창을 띄우고 { needsPermission: true }.
 */
const startTemplateCollect = async (collectJobIds, token) => {
  const collectJobId = collectJobIds[0];
  const state = await readCollectState();
  const sameJob = state !== null && state.collectJobId === collectJobId;

  if (sameJob) {
    await saveCollectState({ ...state, token: token });
  } else if (!collecting) {
    await saveCollectState({ token: token, collectJobId: collectJobId, skippedKeys: [], lastPendingKey: null, repeatCount: 0 });
  }

  await chrome.alarms.create(COLLECT_ALARM, { periodInMinutes: COLLECT_ALARM_MINUTES });

  if (!(await hasCollectPermission())) {
    await openPermissionWindow();
    return { needsPermission: true };
  }

  runCollect();
  return { needsPermission: false };
};

/** 받기 시작 메시지가 맞는 모양인지 (작업 id 숫자 목록, 토큰 글자) */
const isStartTemplateCollect = (message) => {
  if (!Array.isArray(message.collectJobIds) || message.collectJobIds.length === 0) {
    return false;
  }

  if (!message.collectJobIds.every((id) => Number.isInteger(id))) {
    return false;
  }

  return typeof message.token === 'string' && message.token !== '';
};

chrome.windows.onRemoved.addListener((windowId) => {
  if (windowId === permissionWindowId) {
    permissionWindowId = null;
  }
});

/* 허용 창에서 허용하면 바로 받는다 */
chrome.permissions.onAdded.addListener(() => {
  runCollect();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === COLLECT_ALARM) {
    runCollect();
  }
});

chrome.runtime.onStartup.addListener(() => {
  runCollect();
});
