import { TEMPLATE_COLLECT_ACCEPTED_KIND, TEMPLATE_COLLECT_BRIDGE_TIMEOUT, TEMPLATE_COLLECT_START_KIND } from '@/app/admin/constant/templateCollect';
import type { TemplateCollectStartResult } from '@/app/admin/interface/TemplateCollectStartResult';
import { getAccessToken } from '@/utils/cookieUtils';

/** 확장 프로그램이 보낸 받기 요청 답 */
interface TemplateCollectAccepted {
  /** 메시지 종류 */
  kind: typeof TEMPLATE_COLLECT_ACCEPTED_KIND;

  /** 나무위키 접근을 아직 허용하지 않아 확장 프로그램 창을 띄웠는지 */
  needsPermission: boolean;
}

/** 확장 프로그램의 받기 요청 답인지 */
const isAccepted = (data: unknown): data is TemplateCollectAccepted => {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  return (data as { kind?: unknown }).kind === TEMPLATE_COLLECT_ACCEPTED_KIND;
};

/**
 * 확장 프로그램(1.1.0 이상)에 받기 작업을 받아 오라고 보낸다. 화면 메시지(window.postMessage)를 확장의 app-bridge.js 가 받아 background 에 넘긴다.
 * background 는 로그인 토큰으로 서버에 받을 주소를 묻고, 나무위키에서 받아 올리기를 끝날 때까지 되풀이한다. 같은 작업을 다시 보내도 한 번만 받는다(멈춘 받기 이어 하기).
 * 1.5초 안에 답이 없으면 확장 프로그램이 없거나 1.1.0 전 버전이다.
 */
export const requestTemplateCollect = (collectJobIds: number[]): Promise<TemplateCollectStartResult> => {
  return new Promise((resolve) => {
    const handleMessage = (e: MessageEvent) => {
      /* 같은 화면에서 온 확장 프로그램 답만 받는다 */
      const fromThisPage = e.source === window && e.origin === window.location.origin;

      if (!fromThisPage || !isAccepted(e.data)) {
        return;
      }

      finish(e.data.needsPermission ? 'needs-permission' : 'started');
    };

    const timeoutTimer = setTimeout(() => finish('no-extension'), TEMPLATE_COLLECT_BRIDGE_TIMEOUT);

    const finish = (result: TemplateCollectStartResult) => {
      clearTimeout(timeoutTimer);
      window.removeEventListener('message', handleMessage);
      resolve(result);
    };

    window.addEventListener('message', handleMessage);
    window.postMessage({ kind: TEMPLATE_COLLECT_START_KIND, collectJobIds: collectJobIds, token: getAccessToken() }, window.location.origin);
  });
};
