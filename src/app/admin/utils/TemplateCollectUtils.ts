import dayjs from 'dayjs';
import {
  TEMPLATE_COLLECT_ACCEPTED_KIND,
  TEMPLATE_COLLECT_BRIDGE_TIMEOUT,
  TEMPLATE_COLLECT_STALL_TIME,
  TEMPLATE_COLLECT_START_KIND,
} from '@/app/admin/constant/templateCollect';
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
 * 1.5초 안에 답이 없으면 확장 프로그램이 응답하지 않는다(없거나, 확장 프로그램만 새로고침해 이 탭과 끊김).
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

/** 진행 멈춤을 재는 시작 시각(밀리초). 마지막으로 받은 시각과 [다시 시도]를 누른 시각 중 늦은 쪽이다 */
const toStallBase = (lastReceivedAt: string, retriedAt: number | undefined) => {
  const receivedAt = dayjs(lastReceivedAt).valueOf();

  if (retriedAt === undefined) {
    return receivedAt;
  }

  return Math.max(receivedAt, retriedAt);
};

/**
 * 진행 멈춤인지. 마지막으로 받은 시각(다시 시도했으면 그 시각과 늦은 쪽)에서 1분이 지나도록 새로 받은 것이 없으면 멈춤이다.
 * 확장 프로그램이 꺼졌거나 응답하지 않음, 나무위키 허용 전, 로그인 만료, 서버 연결 실패는 서버에 기록이 남지 않아서 모두 이렇게 보인다.
 */
export const isCollectStalled = (lastReceivedAt: string | undefined, retriedAt: number | undefined, now: number) => {
  if (lastReceivedAt === undefined) {
    return false;
  }

  return now - toStallBase(lastReceivedAt, retriedAt) >= TEMPLATE_COLLECT_STALL_TIME;
};

/** 진행 멈춤 창의 지난 시간 글자 ('1분 20초') */
export const toStalledTimeText = (lastReceivedAt: string, retriedAt: number | undefined, now: number) => {
  const seconds = Math.floor((now - toStallBase(lastReceivedAt, retriedAt)) / 1000);

  return `${Math.floor(seconds / 60)}분 ${seconds % 60}초`;
};

/** 실패한 때 글자 ('오후 3:20 (5분 전)'). 1분이 안 됐으면 방금, 그 뒤로 분, 시간, 일 */
export const toFailedAtText = (failedAt: string, now: number) => {
  const failed = dayjs(failedAt);
  const minutes = Math.floor((now - failed.valueOf()) / 60000);
  const time = failed.locale('ko').format('A h:mm');

  if (minutes < 1) {
    return `${time} (방금)`;
  }

  if (minutes < 60) {
    return `${time} (${minutes}분 전)`;
  }

  if (minutes < 60 * 24) {
    return `${time} (${Math.floor(minutes / 60)}시간 전)`;
  }

  return `${time} (${Math.floor(minutes / (60 * 24))}일 전)`;
};
