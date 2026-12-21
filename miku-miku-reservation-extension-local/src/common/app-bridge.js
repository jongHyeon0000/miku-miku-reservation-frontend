/**
 * 미쿠미쿠예약시스템 앱 화면에서 도는 스크립트. 앱 화면과 background 사이를 잇는다.
 * 1. 상품 등록 화면이 "준비됐어요"(MIKU_QUICK_REGISTER_READY)를 보내면, background 에 보관된 상품 값을 받아 화면에 건넨다.
 * 2. 관리자 템플릿 관리가 받기 시작(MIKU_TEMPLATE_COLLECT_START)을 보내면 background 에 넘기고, 받았다는 답(MIKU_TEMPLATE_COLLECT_ACCEPTED)을 화면에 돌려준다.
 *    화면은 1.5초 안에 답이 없으면 확장 프로그램이 없거나 1.1.0 전 버전으로 본다.
 * 앱 스크립트보다 먼저 듣고 있어야 해서 manifest 에서 document_start 로 띄운다.
 */

/** 앱과 주고받는 메시지 종류 */
const READY_KIND = 'MIKU_QUICK_REGISTER_READY';
const COLLECT_START_KIND = 'MIKU_TEMPLATE_COLLECT_START';
const COLLECT_ACCEPTED_KIND = 'MIKU_TEMPLATE_COLLECT_ACCEPTED';

/** 보관한 상품 값을 화면에 건넨다 */
const deliverPayload = async () => {
  const payload = await chrome.runtime.sendMessage({ type: 'TAKE_PAYLOAD' });

  if (!payload) {
    return;
  }

  window.postMessage(payload, location.origin);
};

/** 받기 시작을 background 에 넘기고 답을 화면에 돌려준다 */
const startTemplateCollect = async (data) => {
  const result = await chrome.runtime.sendMessage({ type: 'START_TEMPLATE_COLLECT', collectJobIds: data.collectJobIds, token: data.token });
  window.postMessage({ kind: COLLECT_ACCEPTED_KIND, needsPermission: Boolean(result && result.needsPermission) }, location.origin);
};

window.addEventListener('message', (e) => {
  /* 같은 화면이 보낸 우리 메시지만 받는다 */
  if (e.source !== window || !e.data) {
    return;
  }

  if (e.data.kind === READY_KIND) {
    deliverPayload();
    return;
  }

  if (e.data.kind === COLLECT_START_KIND) {
    startTemplateCollect(e.data);
  }
});
