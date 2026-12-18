import { IMPORT_KINDS, NAMU_URL_PREFIX, PYTHON_GUIDES } from '@/app/admin/constant/adminTemplateImport';
import { SAMPLE_TEMPLATE_NAMES } from '@/app/admin/constant/adminTemplateSample';
import type { AdminTemplateImportKey, AdminTemplateJsonCheck } from '@/app/admin/interface/AdminTemplate';

/** JSON 항목 하나 (검사에 쓰는 칸만) */
interface JsonEntry {
  /** 이름 */
  name?: string;

  /** 나무위키 주소 */
  url?: string;
}

/** 지금 PC 의 운영체제 (파이썬 설치 창이 처음 고를 탭) */
export const detectOs = (): keyof typeof PYTHON_GUIDES => {
  return navigator.userAgent.includes('Windows') ? 'win' : 'mac';
};

/** 고른 것과 템플릿 이름으로 Claude 에게 보낼 프롬프트를 만든다 */
export const toImportPrompt = (kind: AdminTemplateImportKey, templateName: string) => {
  const name = templateName || '템플릿 이름';
  const { label, rules, format } = IMPORT_KINDS[kind];

  return `'${name}' ${label} JSON을 만들어 줘.\n\n${rules}\n- 같은 이름을 두 번 넣지 마.\n- 설명 없이 아래 형식의 JSON만 답해.\n\n${format}`;
};

/** 오류 하나로 끝난 검사 결과 */
const toFailed = (message: string): AdminTemplateJsonCheck => {
  return { templateName: '', summary: '', itemCount: 0, errors: [message] };
};

/**
 * 붙여넣은 JSON 을 파이썬 도구가 시작 전에 막는 것과 똑같이 검사한다 (문법, 목록, 빈 이름, 같은 이름, 나무위키가 아닌 주소).
 * 무엇을 넣는지는 들어 있는 목록 키(characters, makers 등)로 알아낸다.
 */
export const checkTemplateJson = (text: string): AdminTemplateJsonCheck => {
  let parsed: Record<string, unknown>;

  try {
    parsed = JSON.parse(text);
  } catch {
    return toFailed('JSON 문법이 틀렸어요. 쉼표, 따옴표, 괄호를 확인하세요.');
  }

  const kind = Object.values(IMPORT_KINDS).find((importKind) => Array.isArray(parsed[importKind.listKey]));

  if (!kind) {
    return toFailed('무엇을 넣는 JSON인지 알 수 없어요. characters, series, makers, shops, templates 중 하나가 있어야 해요.');
  }

  const entries: JsonEntry[] = parsed[kind.listKey] as JsonEntry[];
  const names = entries.map((entry) => (entry.name ?? '').trim());
  const duplicated = names.filter((name, index) => name !== '' && names.indexOf(name) !== index);
  const notNamu = entries.filter((entry) => entry.url && !entry.url.startsWith(NAMU_URL_PREFIX)).map((entry) => entry.name);
  const errors: string[] = [];

  if (names.includes('')) {
    errors.push('이름이 빈 항목이 있어요.');
  }

  if (duplicated.length > 0) {
    errors.push(`같은 이름이 두 번 있어요: ${[...new Set(duplicated)].join(', ')}`);
  }

  if (notNamu.length > 0) {
    errors.push(`나무위키 주소가 아니에요: ${notNamu.join(', ')}`);
  }

  const templateName = typeof parsed.template === 'string' ? parsed.template : kind.label;
  const target = SAMPLE_TEMPLATE_NAMES.includes(templateName) ? '기존 템플릿에 추가' : '새 템플릿';

  return { templateName, summary: `${kind.label} · ${templateName} · ${entries.length}개 · ${target}`, itemCount: entries.length, errors };
};
