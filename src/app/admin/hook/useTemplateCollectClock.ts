import { useEffect, useState } from 'react';

/**
 * 사진 받기의 지금 시각 훅 (진행 멈춤 판단, 진행 멈춤 창의 지난 시간 글자용)
 * enabled 인 동안 1초마다 지금 시각(밀리초)을 새로 준다. 서버 진행은 바뀌지 않아도 멈춤 시간은 흘러야 해서 따로 센다.
 */
const useTemplateCollectClock = (enabled: boolean) => {
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [enabled]);

  return now;
};

export default useTemplateCollectClock;
