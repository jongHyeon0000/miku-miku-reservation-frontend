/**
 * 네이버 페이지 안쪽(MAIN world)에서 도는 스크립트.
 * 확장의 보통 content script 는 페이지 변수를 직접 읽지 못해서,
 * 요청 이벤트를 받으면 이 스크립트가 스토어의 channelUid 를 읽어 돌려준다.
 *
 * __PRELOADED_STATE__ 는 페이지를 처음 불러올 때 한 번 찍힌 값이라 화면 안 이동으로는 갱신되지 않는다.
 * 같은 스토어 안에서는 channelUid 가 바뀌지 않으므로 이 값만 쓰고, 상품 값은 API 로 읽는다.
 */
(() => {
  /** 요청과 응답 이벤트 이름 */
  const REQUEST_EVENT = 'miku-quick-register:request';
  const RESPONSE_EVENT = 'miku-quick-register:response';

  /** 스토어의 channelUid. 없으면 null */
  const readChannelUid = () => {
    const preloaded = window.__PRELOADED_STATE__;

    if (!preloaded || !preloaded.channel) {
      return null;
    }

    return preloaded.channel.channelUid || null;
  };

  window.addEventListener(REQUEST_EVENT, () => {
    window.dispatchEvent(new CustomEvent(RESPONSE_EVENT, { detail: readChannelUid() }));
  });
})();
