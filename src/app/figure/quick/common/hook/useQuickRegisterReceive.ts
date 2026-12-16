import { useEffect, useState } from 'react';
import { QUICK_REGISTER_READY_KIND } from '@/app/figure/quick/common/constant/quickRegister';
import type { QuickRegisterPayload } from '@/app/figure/quick/common/interface/QuickRegisterPayload';
import { isQuickRegisterPayload } from '@/app/figure/quick/common/utils/QuickRegisterUtils';

/**
 * 확장 프로그램이 보낸 상품 값을 받는 훅 (상품 등록 화면 전용).
 * 화면이 뜨면 "준비됐어요" 신호를 보내고, 확장의 app-bridge 가 보관해 둔 값을 같은 화면 메시지로 돌려준다.
 * 확장이 없거나 보낸 값이 없으면 아무 일도 없다.
 */
const useQuickRegisterReceive = () => {
  const [payload, setPayload] = useState<QuickRegisterPayload | null>(null);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      /* 같은 화면, 같은 주소에서 온 우리 값만 받는다 */
      if (e.source !== window || e.origin !== window.location.origin) {
        return;
      }

      if (!isQuickRegisterPayload(e.data)) {
        return;
      }

      setPayload(e.data);
    };

    window.addEventListener('message', handleMessage);
    window.postMessage({ kind: QUICK_REGISTER_READY_KIND }, window.location.origin);

    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return { payload };
};

export default useQuickRegisterReceive;
