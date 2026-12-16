import { useEffect, useState } from 'react';
import useReadTemplateImportPreview from '@/app/category/template/service/useReadTemplateImportPreview';
import { QUICK_REGISTER_AXES } from '@/app/figure/quick/common/constant/quickRegister';
import useQuickRegisterReceive from '@/app/figure/quick/common/hook/useQuickRegisterReceive';
import type { FigureFormOptions } from '@/app/figure/interface/form/FigureFormOptions';
import type { QuickRegisterAnswer, QuickRegisterPicks, QuickRegisterQuestion } from '@/app/figure/quick/common/interface/QuickRegisterFlow';
import type { QuickRegisterProduct } from '@/app/figure/quick/common/interface/QuickRegisterPayload';
import { planQuickRegister, toEtcPicks, toQuickProduct } from '@/app/figure/quick/common/utils/QuickRegisterUtils';
import { API_CODE } from '@/config/axios/constant/apiCode';

interface UseQuickRegisterParams {
  /** 분류 선택지 */
  options: FigureFormOptions;

  /** 마지막 팝업까지 고른 뒤 (물을 축이 없으면 바로) */
  onFinish: (product: QuickRegisterProduct, picks: QuickRegisterPicks) => void;
}

/**
 * 빠른등록 후보 팝업 순서 훅 (상품 등록 화면 전용).
 * 확장이 보낸 값이 오면 공통 상품 값으로 바꾸고, 템플릿 미리보기를 읽어 축마다 후보를 정한 뒤, 물을 축만 차례로 팝업에 띄워 고른 것을 모은다.
 * 마지막 답을 받으면 onFinish 로 넘긴다. 취소하면 넘기지 않는다.
 */
const useQuickRegister = ({ options, onFinish }: UseQuickRegisterParams) => {
  const { payload } = useQuickRegisterReceive();
  const { fetchReadTemplateImportPreview } = useReadTemplateImportPreview();
  const [product, setProduct] = useState<QuickRegisterProduct | null>(null);
  const [questions, setQuestions] = useState<QuickRegisterQuestion[]>([]);
  const [step, setStep] = useState<number>(0);
  const [picks, setPicks] = useState<QuickRegisterPicks>({});

  useEffect(() => {
    if (!payload) {
      return;
    }

    const plan = async () => {
      const received = toQuickProduct(payload);

      /* 축마다 아직 내 목록에 없는 템플릿 항목 (읽지 못하면 내 분류만 본다) */
      const previews = await Promise.all(QUICK_REGISTER_AXES.map((axis) => fetchReadTemplateImportPreview(axis.templateType)));
      const templateGroups = previews.map((res, index) => {
        if (res.code === API_CODE.OK && res.data) {
          return res.data.added;
        }

        console.error('[빠른등록] 템플릿 미리보기 읽기 실패', QUICK_REGISTER_AXES[index].templateType, res.code, res.message);
        return [];
      });
      const planned = planQuickRegister(received, options, templateGroups);

      if (planned.questions.length === 0) {
        onFinish(received, planned.picks);
        return;
      }

      setProduct(received);
      setPicks(planned.picks);
      setQuestions(planned.questions);
    };

    plan();
    /* 값이 도착했을 때 한 번만 */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload]);

  const handleAnswer = (answer: QuickRegisterAnswer) => {
    if (!product || answer.action === 'cancel') {
      setQuestions([]);
      return;
    }

    const axis = questions[step].axis;
    const axisPicks = answer.action === 'skip' ? toEtcPicks(options, axis) : answer.picked;
    const nextPicks = { ...picks, [axis.key]: axisPicks };

    if (step < questions.length - 1) {
      setPicks(nextPicks);
      setStep(step + 1);
      return;
    }

    setQuestions([]);
    onFinish(product, nextPicks);
  };

  const question = step < questions.length ? questions[step] : null;
  const isLast = step === questions.length - 1;

  return { question, isLast, handleAnswer };
};

export default useQuickRegister;
