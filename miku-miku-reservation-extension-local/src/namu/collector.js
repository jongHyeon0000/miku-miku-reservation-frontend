/**
 * 템플릿 사진 받기 (관리자 템플릿 관리). background.js 가 importScripts 로 불러 서비스 워커 안에서 돈다.
 * 나무위키는 서버(운영, 로컬)의 요청을 막아서, 관리자 크롬의 확장 프로그램이 대신 받아 서버에 올린다. 점수, 후보 고르기, 저장은 모두 서버가 한다.
 *
 * 1. 앱 화면이 받기 작업 id 와 로그인 토큰을 보낸다(app-bridge.js → START_TEMPLATE_COLLECT).
 * 2. 나무위키 접근 권한(optional_host_permissions)이 없으면 허용 창(permission.html)을 띄우고, 허용되면 시작한다.
 * 3. 서버에 받을 주소를 묻고(pending) → 문서, 사진을 받아 → 그대로 올린다. 요청 사이 1.5초. 받을 주소가 남지 않을 때까지 되풀이한다.
 * 4. 받을 작업과 토큰은 storage.local 에 두고 30초 알람으로 이어 간다(서비스 워커가 잠들거나 브라우저를 다시 켜도 이어서 받는다).
 *
 * 앱 주소(APP_ORIGIN)와 실패 로그 머리(LOG_PREFIX)는 background.js 의 값을 쓴다. 서버 API 도 앱 주소로 부른다(로컬은 vite 프록시, 운영은 같은 도메인).
 */

/** 나무위키 문서, 사진 주소 (나중에 받는 권한) */
const NAMU_ORIGINS = ['https://namu.wiki/*', 'https://i.namu.wiki/*'];

/** 받을 작업 보관 키. { token, collectJobIds } */
const COLLECT_KEY = 'templateCollect';

/** 멈춘 받기를 이어 가는 알람 */
const COLLECT_ALARM = 'templateCollectResume';

/** 알람 간격(분). 크롬 최소 간격 30초 */
const COLLECT_ALARM_MINUTES = 0.5;

/** 나무위키 요청 사이 간격(밀리초, 파이썬 도구와 같다) */
const COLLECT_DELAY = 1500;

/** 서버가 받는 사진 최대 크기 (5MB) */
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

/** 허용 창 */
const PERMISSION_PAGE = 'src/namu/permission.html';

/** 허용 창 크기 */
const PERMISSION_WINDOW = { width: 420, height: 320 };

/** 로그인이 풀렸거나 관리자가 아님 (받기를 그만둔다) */
const AUTH_STATUSES = [401, 403];

/** 지금 받는 중인지 (같은 서비스 워커 안에서 두 번 돌지 않게) */
let collecting = false;

/** 띄운 허용 창 id (두 번 띄우지 않게) */
let permissionWindowId = null;

/** 올리기에 실패한 주소. 다시 받을 목록에 나와도 건너뛴다 (작업 id → 'document:id' | 'image:id') */
const skippedKeys = new Map();

/** 로그인이 풀린 오류 */
class CollectAuthError extends Error {}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** 보관한 받을 작업. 없으면 null */
const readCollectState = async () => {
  const stored = await chrome.storage.local.get(COLLECT_KEY);
  return stored[COLLECT_KEY] || null;
};

/** 받을 작업과 토큰, 알람을 지운다 */
const clearCollectState = async () => {
  await chrome.storage.local.remove(COLLECT_KEY);
  await chrome.alarms.clear(COLLECT_ALARM);
};

/** 끝난 작업 하나를 보관함에서 뺀다 */
const removeCollectJob = async (collectJobId) => {
  const state = await readCollectState();
  skippedKeys.delete(collectJobId);

  if (!state) {
    return;
  }

  await chrome.storage.local.set({ [COLLECT_KEY]: { ...state, collectJobIds: state.collectJobIds.filter((id) => id !== collectJobId) } });
};

/** 나무위키 접근이 허용됐는지 */
const hasNamuPermission = () => chrome.permissions.contains({ origins: NAMU_ORIGINS });

/** 서버 API 호출. 응답 본문은 { code, message, data } (본문이 없으면 null) */
const callApi = async (token, method, path, body) => {
  const headers = { Authorization: 'Bearer ' + token };
  let payload = body;

  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(APP_ORIGIN + path, { method: method, headers: headers, body: payload });

  if (AUTH_STATUSES.includes(res.status)) {
    throw new CollectAuthError('로그인이 풀렸거나 관리자가 아님: ' + res.status);
  }

  const json = await res.json().catch(() => null);

  if (json === null) {
    return { ok: false, data: null, message: String(res.status) };
  }

  return { ok: res.ok && json.code === 'OK', data: json.data, message: json.message };
};

/** 문서 하나를 받는다. 실패하면 상태 코드만 (네트워크 오류는 0) */
const fetchDocument = async (url) => {
  try {
    const res = await fetch(url, { credentials: 'omit' });

    if (!res.ok) {
      return { httpStatus: res.status };
    }

    return { httpStatus: res.status, html: await res.text() };
  } catch (e) {
    console.error(LOG_PREFIX, '문서 받기 실패', url, e);
    return { httpStatus: 0 };
  }
};

/** 사진 하나를 받는다. 실패하거나 5MB 를 넘으면 상태 코드만 (네트워크 오류는 0, 너무 크면 413) */
const fetchCandidateImage = async (url) => {
  try {
    const res = await fetch(url, { credentials: 'omit' });

    if (!res.ok) {
      return { httpStatus: res.status };
    }

    const blob = await res.blob();

    if (blob.size > IMAGE_MAX_BYTES) {
      return { httpStatus: 413 };
    }

    return { httpStatus: res.status, blob: blob };
  } catch (e) {
    console.error(LOG_PREFIX, '사진 받기 실패', url, e);
    return { httpStatus: 0 };
  }
};

/** 사진 파일 이름 (주소의 마지막 조각. 서버는 내용으로 형식을 본다) */
const toImageFileName = (url) => {
  const last = new URL(url).pathname.split('/').pop();
  return last || 'image';
};

/** 받은 문서를 올린다. 실패하면 받기 실패로 한 번 더 올리고, 그래도 안 되면 건너뛴다 */
const uploadDocument = async (token, collectJobId, page, skipped) => {
  const path = '/api/template-collect/' + collectJobId + '/items/' + page.collectItemId + '/document';
  const fetched = await fetchDocument(page.pageUrl);
  const res = await callApi(token, 'PUT', path, fetched);

  if (res.ok) {
    return;
  }

  console.error(LOG_PREFIX, '문서 올리기 실패', page.pageUrl, res.message);
  const retry = await callApi(token, 'PUT', path, { httpStatus: 0 });

  if (!retry.ok) {
    skipped.add('document:' + page.collectItemId);
  }
};

/** 받은 사진을 올린다 (multipart: file, httpStatus). 실패하면 받기 실패로 한 번 더 올리고, 그래도 안 되면 건너뛴다 */
const uploadImage = async (token, collectJobId, image, skipped) => {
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
    skipped.add('image:' + image.collectCandidateId);
  }
};

/**
 * 작업 하나의 받을 목록을 한 바퀴 받는다. 받을 것이 남지 않았으면(또는 작업이 받는 중이 아니면) true.
 * 문서를 올리면 서버가 후보 사진을 새로 만들어서, 끝날 때까지 받을 목록을 다시 묻는다.
 */
const collectRound = async (token, collectJobId) => {
  const pending = await callApi(token, 'GET', '/api/template-collect/' + collectJobId + '/pending');

  if (!pending.ok || !pending.data) {
    return true;
  }

  if (!skippedKeys.has(collectJobId)) {
    skippedKeys.set(collectJobId, new Set());
  }

  const skipped = skippedKeys.get(collectJobId);
  const documents = (pending.data.documents || []).filter((page) => !skipped.has('document:' + page.collectItemId));
  const images = (pending.data.images || []).filter((image) => !skipped.has('image:' + image.collectCandidateId));

  if (documents.length === 0 && images.length === 0) {
    return true;
  }

  for (let index = 0; index < documents.length; index += 1) {
    await uploadDocument(token, collectJobId, documents[index], skipped);
    await sleep(COLLECT_DELAY);
  }

  for (let index = 0; index < images.length; index += 1) {
    await uploadImage(token, collectJobId, images[index], skipped);
    await sleep(COLLECT_DELAY);
  }

  return false;
};

/** 보관한 작업을 앞에서부터 끝날 때까지 받는다. 권한이 없거나 이미 받는 중이면 그냥 돌아간다 */
const runCollect = async () => {
  if (collecting) {
    return;
  }

  collecting = true;

  try {
    let state = await readCollectState();

    while (state && state.collectJobIds.length > 0) {
      if (!(await hasNamuPermission())) {
        return;
      }

      const collectJobId = state.collectJobIds[0];
      const finished = await collectRound(state.token, collectJobId);

      if (finished) {
        await removeCollectJob(collectJobId);
      }

      state = await readCollectState();
    }

    /* 받을 작업이 남지 않았으면 토큰과 알람도 지운다 */
    await clearCollectState();
  } catch (e) {
    if (e instanceof CollectAuthError) {
      console.error(LOG_PREFIX, '받기 중단', e.message);
      await clearCollectState();
    } else {
      /* 네트워크 오류 등은 30초 알람이 다시 시도한다 */
      console.error(LOG_PREFIX, '받기 실패, 30초 뒤 다시 시도', e);
    }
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
 * 받기 시작 (앱 화면이 보냄). 작업 id 를 보관함에 더하고(같은 id 는 한 번만) 토큰을 새것으로 바꾼다.
 * 권한이 있으면 바로 받고 { needsPermission: false }, 없으면 허용 창을 띄우고 { needsPermission: true }.
 */
const startTemplateCollect = async (collectJobIds, token) => {
  const state = await readCollectState();
  const saved = state ? state.collectJobIds : [];
  const merged = saved.concat(collectJobIds.filter((id) => !saved.includes(id)));

  await chrome.storage.local.set({ [COLLECT_KEY]: { token: token, collectJobIds: merged } });
  await chrome.alarms.create(COLLECT_ALARM, { periodInMinutes: COLLECT_ALARM_MINUTES });

  if (!(await hasNamuPermission())) {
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
