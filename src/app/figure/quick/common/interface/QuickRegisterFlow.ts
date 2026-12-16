import type { TemplateType } from '@/app/category/template/constant/templateType';
import type { QuickRegisterAxisKey } from '@/app/figure/quick/common/constant/quickRegister';
import type { FigureFormOptions } from '@/app/figure/interface/form/FigureFormOptions';
import type { FigurePickItem } from '@/app/figure/interface/form/FigurePickItem';

/** 빠른등록 분류 축 하나 */
export interface QuickRegisterAxis {
  /** 축 이름 */
  key: QuickRegisterAxisKey;

  /** 화면에 보이는 이름 */
  label: string;

  /** 이 축을 채우는 템플릿 종류 */
  templateType: TemplateType;

  /** 여러 개를 고르는 축인지 (장르·캐릭터, 시리즈) */
  multiple: boolean;

  /** 분류 선택지에서 이 축의 그룹 목록 */
  optionsKey: keyof FigureFormOptions;
}

/** 분류 후보 한 건 (분류 선택 창의 한 건에 출처를 더한 것) */
export interface QuickRegisterCandidate extends FigurePickItem {
  /** 어디서 온 후보인지 (mine: 이미 등록된 내 분류, template: 템플릿에만 있음) */
  source: 'mine' | 'template';

  /** 괄호 병기를 뺀 이름 전체가 상품 값에 그대로 들어 있어 미리 체크할지 */
  preChecked: boolean;
}

/** 축 하나를 묻는 후보 팝업 */
export interface QuickRegisterQuestion {
  /** 묻는 축 */
  axis: QuickRegisterAxis;

  /** 후보 */
  candidates: QuickRegisterCandidate[];

  /** 후보를 찾은 상품 값 (상품명, 스토어 이름, 제조사 이름 중 이 축이 쓰는 것) */
  sourceText: string;
}

/** 후보 팝업의 답 */
export interface QuickRegisterAnswer {
  /** import: 체크한 것을 넣음, skip: 이 축은 기타, cancel: 빠른등록을 멈춤 (아무것도 가져오지 않음) */
  action: 'import' | 'skip' | 'cancel';

  /** 체크한 후보 */
  picked: QuickRegisterCandidate[];
}

/** 축마다 고른 분류 */
export type QuickRegisterPicks = Partial<Record<QuickRegisterAxisKey, QuickRegisterCandidate[]>>;
