import dayjs, { type Dayjs } from 'dayjs';
import type { UseFormReturn } from 'react-hook-form';
import type { TemplateImportGroup, TemplateImportItemsTarget } from '@/app/category/template/interface/TemplateImportPreview';
import {
  QUICK_REGISTER_AXES,
  QUICK_REGISTER_KIND,
  QUICK_REGISTER_MIN_WORD_LENGTH,
  QUICK_REGISTER_SOURCES,
  type QuickRegisterAxisKey,
} from '@/app/figure/quick/common/constant/quickRegister';
import type { FigureFormOptions } from '@/app/figure/interface/form/FigureFormOptions';
import type { FigureFormValues } from '@/app/figure/interface/form/FigureFormValues';
import type { FigurePickItem } from '@/app/figure/interface/form/FigurePickItem';
import type { QuickRegisterAxis, QuickRegisterCandidate, QuickRegisterPicks, QuickRegisterQuestion } from '@/app/figure/quick/common/interface/QuickRegisterFlow';
import type { QuickRegisterPayload, QuickRegisterProduct } from '@/app/figure/quick/common/interface/QuickRegisterPayload';
import { toPickItems } from '@/app/figure/utils/FigureUtils';
import { toNaverQuickProduct } from '@/app/figure/quick/naver/utils/NaverUtils';

/** 글을 걸린 낱말과 나머지로 나눈 조각 (hit 이면 칠한다) */
interface HighlightPart {
  /** 조각 글자 */
  text: string;

  /** 걸린 낱말인지 */
  hit: boolean;
}

/** 한국 시간과 UTC 의 차이(ms) */
const KST_OFFSET = 9 * 60 * 60 * 1000;

/** 낱말을 나누는 기준: 띄어쓰기, 문장 부호, 기호 */
const WORD_SEPARATOR = /[\s\p{P}\p{S}]+/u;

/** 괄호와 그 안의 글 (일본어, 영어 병기) */
const BRACKET_TEXT = /\(.*?\)/g;

/** 기타 항목 이름 ('기타', '{상위} 기타'). 낱말로 걸리면 안 되므로 후보에서 뺀다 */
const ETC_NAME = /(^|\s)기타$/;

/** 띄어쓰기를 빼고 영문을 소문자로 */
const normalize = (text: string): string => text.replace(/\s+/g, '').toLowerCase();

/** 상품 값에서 후보를 찾을 낱말 (2글자 이상, 중복 없이) */
const toSearchWords = (text: string): string[] => {
  const words = text
    .toLowerCase()
    .split(WORD_SEPARATOR)
    .filter((word) => word.length >= QUICK_REGISTER_MIN_WORD_LENGTH);
  return [...new Set(words)];
};

/** 축마다 후보를 찾을 상품 값 (장르·캐릭터, 종류, 시리즈는 상품명, 판매처는 판매처 이름, 제조사는 제조사 이름) */
const toAxisSourceText = (axisKey: QuickRegisterAxisKey, product: QuickRegisterProduct): string => {
  if (axisKey === 'shop') {
    return product.storeName;
  }

  if (axisKey === 'maker') {
    return product.makerName ?? '';
  }

  return product.name;
};

/** 괄호 병기를 뺀 이름 전체가 상품 값에 그대로 있으면 미리 체크한다 */
const isPreChecked = (name: string, normalizedText: string): boolean => {
  const baseName = normalize(name.replace(BRACKET_TEXT, ''));
  return baseName.length > 0 && normalizedText.includes(baseName);
};

/**
 * 축 하나의 후보: 상품 값의 낱말(2글자 이상)이 이름 안에 들어 있는 내 분류와 템플릿 항목 (기타는 뺀다).
 * 미리 체크할 후보를 앞에 둔다.
 */
const findCandidates = (sourceText: string, mine: FigurePickItem[], templateGroups: TemplateImportGroup[]): QuickRegisterCandidate[] => {
  const words = toSearchWords(sourceText);
  const normalizedText = normalize(sourceText);
  const isHit = (name: string) => !ETC_NAME.test(name) && words.some((word) => normalize(name).includes(word));

  const mineCandidates = mine
    .filter((item) => isHit(item.name))
    .map((item): QuickRegisterCandidate => ({ ...item, source: 'mine', preChecked: isPreChecked(item.name, normalizedText) }));
  const templateCandidates = templateGroups.flatMap((group) =>
    group.items
      .filter((item) => isHit(item.name))
      .map(
        (item): QuickRegisterCandidate => ({
          id: item.id,
          name: item.name,
          groupName: group.groupName,
          thumbnailUrl: item.thumbnailUrl,
          isDefault: false,
          source: 'template',
          preChecked: isPreChecked(item.name, normalizedText),
        }),
      ),
  );

  const candidates = [...mineCandidates, ...templateCandidates];

  return [...candidates.filter((candidate) => candidate.preChecked), ...candidates.filter((candidate) => !candidate.preChecked)];
};

/** 그 축의 기본 '기타 › 기타' */
export const toEtcPicks = (options: FigureFormOptions, axis: QuickRegisterAxis): QuickRegisterCandidate[] => {
  return toPickItems(options[axis.optionsKey])
    .filter((item) => item.isDefault)
    .map((item): QuickRegisterCandidate => ({ ...item, source: 'mine', preChecked: false }));
};

/** 고른 분류 중 템플릿에서 가져올 id */
const toTemplateIds = (candidates: QuickRegisterCandidate[] = []): number[] => {
  return candidates.filter((candidate) => candidate.source === 'template').map((candidate) => candidate.id);
};

/** 고른 분류의 id 목록 */
const toIds = (candidates: QuickRegisterCandidate[] = []): number[] => candidates.map((candidate) => candidate.id);

/** 고른 분류의 첫 id. 없으면 null */
const toFirstId = (candidates: QuickRegisterCandidate[] = []): number | null => (candidates.length > 0 ? candidates[0].id : null);

/**
 * 축마다 후보를 찾아, 바로 정할 축(후보 없음 → 기타, 내 분류 하나뿐 → 그것)과 팝업으로 물을 축을 나눈다.
 * templateGroups: 축 순서대로 그 종류의 아직 내 목록에 없는 템플릿 항목
 */
export const planQuickRegister = (product: QuickRegisterProduct, options: FigureFormOptions, templateGroups: TemplateImportGroup[][]) => {
  const picks: QuickRegisterPicks = {};
  const questions: QuickRegisterQuestion[] = [];

  QUICK_REGISTER_AXES.forEach((axis, index) => {
    const sourceText = toAxisSourceText(axis.key, product);
    const candidates = findCandidates(sourceText, toPickItems(options[axis.optionsKey]), templateGroups[index]);

    if (candidates.length === 0) {
      picks[axis.key] = toEtcPicks(options, axis);
      return;
    }

    if (candidates.length === 1 && candidates[0].source === 'mine') {
      picks[axis.key] = candidates;
      return;
    }

    questions.push({ axis: axis, candidates: candidates, sourceText: sourceText });
  });

  return { picks, questions };
};

/** 고른 분류 중 템플릿 항목을 import-items 요청 모양으로 (템플릿 항목이 없는 축은 뺀다) */
export const toImportTargets = (picks: QuickRegisterPicks): TemplateImportItemsTarget[] => {
  return QUICK_REGISTER_AXES.map((axis) => ({ templateType: axis.templateType, ids: toTemplateIds(picks[axis.key]) })).filter(
    (target) => target.ids.length > 0,
  );
};

/** 가져오기에 실패했을 때: 템플릿 항목을 고른 축은 기타로 */
export const toEtcForTemplatePicks = (picks: QuickRegisterPicks, options: FigureFormOptions): QuickRegisterPicks => {
  const next = { ...picks };

  for (const axis of QUICK_REGISTER_AXES) {
    if (toTemplateIds(picks[axis.key]).length > 0) {
      next[axis.key] = toEtcPicks(options, axis);
    }
  }

  return next;
};

/** 상품 값과 고른 분류를 폼에 넣는다 (날짜가 없으면 비움) */
export const fillQuickRegisterForm = (form: UseFormReturn<FigureFormValues>, product: QuickRegisterProduct, picks: QuickRegisterPicks) => {
  const options = { shouldDirty: true, shouldValidate: true };

  form.setValue('name', product.name, options);
  form.setValue('price', String(product.price), options);
  form.setValue('purchaseLink', product.pageUrl, options);
  form.setValue('reservationDeadline', product.deadline, options);
  form.setValue('deliveryMonth', product.deliveryMonth, options);
  form.setValue('characterIds', toIds(picks.character), options);
  form.setValue('seriesIds', toIds(picks.series), options);
  form.setValue('productTypeId', toFirstId(picks.productType), options);
  form.setValue('shopId', toFirstId(picks.shop), options);
  form.setValue('makerId', toFirstId(picks.maker), options);
};

/** 후보 이름에 걸린 낱말 (팝업에서 칠할 낱말) */
export const collectHitWords = (sourceText: string, candidates: QuickRegisterCandidate[]): string[] => {
  const names = candidates.map((candidate) => normalize(candidate.name));
  return toSearchWords(sourceText).filter((word) => names.some((name) => name.includes(word)));
};

/** UTC 시각 글자 → 한국 시간의 날짜 (Dayjs, 그날 0시) */
export const toKstDay = (utcText: string): Dayjs => {
  const kst = new Date(Date.parse(utcText) + KST_OFFSET);
  return dayjs(kst.toISOString().slice(0, 10));
};

/** data URL → File (대표 이미지와 설명 이미지를 기존 업로드 흐름에 넣는다) */
export const dataUrlToFile = (dataUrl: string, fileName: string): File => {
  const [header, base64] = dataUrl.split(',');
  const mimeType = header.replace('data:', '').replace(';base64', '');
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  const extension = mimeType.split('/')[1] ?? 'jpg';
  return new File([bytes], `${fileName}.${extension}`, { type: mimeType });
};

/** 사이트 값 → 공통 상품 값 (사이트마다 자기 폴더의 변환을 쓴다) */
export const toQuickProduct = (payload: QuickRegisterPayload): QuickRegisterProduct => {
  switch (payload.source) {
    case 'NAVER':
      return toNaverQuickProduct(payload.pageUrl, payload.data);
  }
};

/** 이미지 주소를 바꾼다 (원래 주소 → 올린 '/uploads/...' 주소). 표에 없는 주소는 그대로 둔다 */
export const replaceImageSources = (html: string, uploaded: Map<string, string>): string => {
  const doc = new DOMParser().parseFromString(html, 'text/html');

  doc.querySelectorAll('img').forEach((image) => {
    const next = uploaded.get(image.getAttribute('src') ?? '');

    if (next) {
      image.setAttribute('src', next);
    }
  });

  return doc.body.innerHTML;
};

/** 확장이 보낸 값인지 확인한다 (kind, 사이트, 상품 주소, 상품명) */
export const isQuickRegisterPayload = (value: unknown): value is QuickRegisterPayload => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const payload = value as Partial<QuickRegisterPayload>;

  const knownSource = QUICK_REGISTER_SOURCES.some((source) => source === payload.source);

  if (payload.kind !== QUICK_REGISTER_KIND || !knownSource) {
    return false;
  }

  return typeof payload.pageUrl === 'string' && typeof payload.data?.name === 'string';
};

/** 글을 낱말이 걸린 조각과 나머지 조각으로 나눈다 (영문 대소문자 무시, 앞에서부터 가장 먼저 걸리는 낱말) */
export const splitByWords = (text: string, words: string[]): HighlightPart[] => {
  const lower = text.toLowerCase();
  const parts: HighlightPart[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const hits = words
      .map((word) => ({ word: word, index: lower.indexOf(word, cursor) }))
      .filter((hit) => hit.index >= 0)
      .sort((left, right) => left.index - right.index);

    if (hits.length === 0) {
      parts.push({ text: text.slice(cursor), hit: false });
      break;
    }

    const first = hits[0];

    if (first.index > cursor) {
      parts.push({ text: text.slice(cursor, first.index), hit: false });
    }

    parts.push({ text: text.slice(first.index, first.index + first.word.length), hit: true });
    cursor = first.index + first.word.length;
  }

  return parts;
};
