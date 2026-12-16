import type { UseFormReturn } from 'react-hook-form';
import useImportTemplateItems from '@/app/category/template/service/useImportTemplateItems';
import type { ThumbnailChange } from '@/app/common/interface/ThumbnailChange';
import useUploadEditorImage from '@/app/common/service/useUploadEditorImage';
import FigureQuickCandidateDialog from '@/app/figure/quick/common/component/FigureQuickCandidateDialog';
import useQuickRegister from '@/app/figure/quick/common/hook/useQuickRegister';
import type { FigureFormOptions } from '@/app/figure/interface/form/FigureFormOptions';
import type { FigureFormValues } from '@/app/figure/interface/form/FigureFormValues';
import type { QuickRegisterPicks } from '@/app/figure/quick/common/interface/QuickRegisterFlow';
import type { QuickRegisterProduct } from '@/app/figure/quick/common/interface/QuickRegisterPayload';
import {
  dataUrlToFile,
  fillQuickRegisterForm,
  replaceImageSources,
  toEtcForTemplatePicks,
  toImportTargets,
} from '@/app/figure/quick/common/utils/QuickRegisterUtils';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

interface FigureQuickRegisterProps {
  /** 상품 폼 */
  form: UseFormReturn<FigureFormValues>;

  /** 분류 선택지 */
  options: FigureFormOptions;

  /** 대표 이미지를 바꿀 때 */
  onThumbnailChange: (thumbnail: ThumbnailChange) => void;

  /** 폼에 값을 넣은 뒤 (입력칸과 에디터를 다시 그린다) */
  onFilled: () => void;
}

/**
 * 빠른등록 (상품 등록 화면에만). 화면에 따로 그리는 것은 없고 후보 팝업만 띄운다.
 * 다 고르면 템플릿 항목을 한 번에 가져오고 폼을 채운 뒤, 설명 이미지를 올려 설명을 넣는다.
 */
const FigureQuickRegister = ({ form, options, onThumbnailChange, onFilled }: FigureQuickRegisterProps) => {
  const showResult = useUiStore((state) => state.showResult);
  const { fetchImportTemplateItems } = useImportTemplateItems();
  const { fetchUploadEditorImage } = useUploadEditorImage();

  /** 고른 템플릿 항목을 한 번에 가져온다. 실패하면 아무것도 들어가지 않았으므로 템플릿을 고른 축은 기타로 */
  const importPicks = async (picks: QuickRegisterPicks): Promise<QuickRegisterPicks> => {
    const targets = toImportTargets(picks);

    if (targets.length === 0) {
      return picks;
    }

    const res = await fetchImportTemplateItems(targets);

    if (res.code === API_CODE.OK) {
      return picks;
    }

    showResult(res);
    return toEtcForTemplatePicks(picks, options);
  };

  /** 받아 온 이미지를 서버에 올리고, 설명의 이미지 주소를 올린 주소로 바꾼다 (못 올린 이미지는 원래 주소) */
  const uploadDescription = async (product: QuickRegisterProduct): Promise<string> => {
    const uploaded = new Map<string, string>();

    for (let index = 0; index < product.images.length; index += 1) {
      const image = product.images[index];

      if (!image.dataUrl) {
        continue;
      }

      const res = await fetchUploadEditorImage(dataUrlToFile(image.dataUrl, `quick-register-${index + 1}`));

      if (res.code === API_CODE.OK && res.data) {
        uploaded.set(image.url, res.data.url);
        continue;
      }

      console.error('[빠른등록] 설명 이미지 올리기 실패 (원래 주소로 둠)', image.url, res.code, res.message);
    }

    return replaceImageSources(product.descriptionHtml, uploaded);
  };

  const handleFinish = async (product: QuickRegisterProduct, picks: QuickRegisterPicks) => {
    fillQuickRegisterForm(form, product, await importPicks(picks));

    const thumbnailDataUrl = product.thumbnail.dataUrl;

    if (thumbnailDataUrl) {
      onThumbnailChange({ type: 'upload', file: dataUrlToFile(thumbnailDataUrl, 'quick-register-thumbnail'), previewUrl: thumbnailDataUrl });
    }

    onFilled();

    form.setValue('description', await uploadDescription(product), { shouldDirty: true });
    onFilled();
  };

  const { question, isLast, handleAnswer } = useQuickRegister({ options, onFinish: handleFinish });

  if (!question) {
    return null;
  }

  return <FigureQuickCandidateDialog key={question.axis.key} question={question} isLast={isLast} onAnswer={handleAnswer} />;
};

export default FigureQuickRegister;
