/**
 * 미쿠미쿠예약시스템 앱 화면에서 도는 스크립트.
 * 상품 등록 화면이 "준비됐어요"(MIKU_QUICK_REGISTER_READY)를 보내면, background 에 보관된 상품 값을 받아 화면에 건넨다.
 * 앱 스크립트보다 먼저 듣고 있어야 해서 manifest 에서 document_start 로 띄운다.
 */

/** 앱과 주고받는 메시지 종류 */
const READY_KIND = 'MIKU_QUICK_REGISTER_READY';

window.addEventListener('message', async (e) => {
  /* 같은 화면이 보낸 준비 신호만 받는다 */
  if (e.source !== window || !e.data || e.data.kind !== READY_KIND) {
    return;
  }

  const payload = await chrome.runtime.sendMessage({ type: 'TAKE_PAYLOAD' });

  if (!payload) {
    return;
  }

  window.postMessage(payload, location.origin);
});
