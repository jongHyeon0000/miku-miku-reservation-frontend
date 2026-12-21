import { IMPORT_KINDS, NAMU_URL_PREFIX } from '@/app/admin/constant/adminTemplateImport';
import { HIGH_SCORE, LOGO_HIGH_SCORE } from '@/app/admin/constant/adminTemplateScore';
import type { AdminTemplateCollectJob } from '@/app/admin/interface/AdminTemplateCollectJob';
import type { AdminTemplateImportKey, AdminTemplateImportKind } from '@/app/admin/interface/AdminTemplateImportKind';
import type { AdminTemplateJsonCheck } from '@/app/admin/interface/AdminTemplateJsonCheck';
import { TEMPLATE_TYPES } from '@/app/category/template/constant/templateType';

/** JSON 항목 하나 (검사에 쓰는 칸만) */
interface JsonEntry {
  /** 이름 */
  name?: unknown;

  /** 나무위키 주소 */
  url?: unknown;

  /** 판매처 바로가기 주소 */
  site?: unknown;
}

/** 제조사, 판매처 JSON 의 묶음 하나 */
interface JsonGroup {
  /** 템플릿 이름 */
  template?: unknown;

  /** 묶음에 든 항목 이름 (makers 또는 shops) */
  [listKey: string]: unknown;
}

/** 기본 항목 이름 (서버가 넣지 않는 이름) */
const DEFAULT_NAME = '기타';

/** 이름 최대 글자 수 (서버와 같다) */
const NAME_MAX = 100;

/** 주소 최대 글자 수 (서버와 같다) */
const URL_MAX = 2000;

/** 항목 단위 글자 (오류 문구) */
const ENTRY_UNITS: Record<AdminTemplateImportKey, string> = {
  'character': '캐릭터',
  'series': '시리즈',
  'maker': '제조사',
  'shop': '판매처',
  'template-image': '템플릿',
};

/** 서버와 같은 정리: 앞뒤 공백을 지우고 연속 공백은 한 칸으로 */
const normalize = (value: unknown) => {
  if (value === undefined || value === null) {
    return '';
  }

  return String(value).trim().split(/\s+/).join(' ');
};

/** 서버와 같은 비교 값 (대소문자 무시) */
const nameKey = (value: unknown) => {
  return normalize(value).toLowerCase();
};

/** 나무위키 주소 (한글이 %XX 로 바뀐 주소도 풀어서 본다) */
const decodeUrl = (value: unknown) => {
  const url = normalize(value);

  try {
    return decodeURI(url);
  } catch {
    return url;
  }
};

/** JSON 목록의 한 칸을 항목으로 (객체가 아니면 빈 항목으로 보고 빈 이름 오류가 난다) */
const toEntry = (value: unknown): JsonEntry => {
  if (typeof value !== 'object' || value === null) {
    return {};
  }

  return value as JsonEntry;
};

/** 글자 칸인지 (빠졌으면 통과) */
const isText = (value: unknown) => {
  return value === undefined || value === null || typeof value === 'string';
};

/**
 * 서버가 읽을 수 있는 모양인지 검사한 오류 문구. 글자 칸(template, genre, name, url, site)에 글자가 아닌 값이 있거나,
 * groups 가 목록이 아니거나, 묶음의 이름 목록이 글자 목록이 아니면 서버는 항목별 문구 없이 "요청 본문을 읽을 수 없습니다"로 답한다.
 */
const checkShape = (body: Record<string, unknown>, listKey: string) => {
  const errors: string[] = [];
  const entries = (body[listKey] as unknown[]).map(toEntry);
  const groups = Array.isArray(body.groups) ? body.groups.map((rawGroup) => toEntry(rawGroup) as JsonGroup) : [];

  if (!isText(body.template) || !isText(body.genre)) {
    errors.push('template, genre에는 글자만 넣을 수 있어요.');
  }

  if (entries.some((entry) => !isText(entry.name) || !isText(entry.url) || !isText(entry.site))) {
    errors.push('name, url, site에는 글자만 넣을 수 있어요.');
  }

  if (body.groups !== undefined && !Array.isArray(body.groups)) {
    errors.push('groups에는 묶음 목록만 넣을 수 있어요.');
  }

  if (groups.some((group) => !isText(group.template))) {
    errors.push('groups 의 template에는 글자만 넣을 수 있어요.');
  }

  /* 묶음의 이름 목록은 빠졌거나, 글자만 든 목록이어야 한다 */
  const wrongMembers = groups.some((group) => {
    const members = group[listKey];

    if (members === undefined || members === null) {
      return false;
    }

    return !Array.isArray(members) || members.some((member) => typeof member !== 'string');
  });

  if (wrongMembers) {
    errors.push(`groups 의 ${listKey}에는 이름 목록만 넣을 수 있어요.`);
  }

  return errors;
};

/** 템플릿 이름 검사 (빈 값, 100자, 기타) */
const checkGroupName = (name: string, errors: string[]) => {
  if (name === '') {
    errors.push('template(템플릿 이름)이 비어 있어요.');
    return;
  }

  if (name.length > NAME_MAX) {
    errors.push(`${name}: 템플릿 이름은 ${NAME_MAX}자 이하여야 해요.`);
    return;
  }

  if (nameKey(name) === DEFAULT_NAME) {
    errors.push(`'${DEFAULT_NAME}'은 템플릿 이름으로 쓸 수 없어요.`);
  }
};

/** 항목 목록 검사 (빈 목록, 빈 이름, 100자, 기타와 '{템플릿} 기타', 같은 이름, 나무위키가 아닌 주소, http 가 아닌 사이트 주소) */
const checkEntries = (entries: JsonEntry[], groupName: string | null, unit: string, errors: string[]) => {
  const seen = new Set<string>();

  if (entries.length === 0) {
    errors.push(`${unit} 목록이 비어 있어요.`);
  }

  entries.forEach((entry) => {
    const name = normalize(entry.name);
    const wikiUrl = decodeUrl(entry.url);
    const site = normalize(entry.site);

    if (name === '') {
      errors.push(`이름이 빈 ${unit}가 있어요.`);
      return;
    }

    if (name.length > NAME_MAX) {
      errors.push(`${name}: 이름은 ${NAME_MAX}자 이하여야 해요.`);
    }

    if (nameKey(name) === DEFAULT_NAME || (groupName !== null && nameKey(name) === nameKey(`${groupName} ${DEFAULT_NAME}`))) {
      errors.push(`${name}: 기본 항목(기타)이라 넣지 않아요.`);
    }

    if (seen.has(nameKey(name))) {
      errors.push(`${name}: 같은 이름이 두 번 있어요.`);
    }

    seen.add(nameKey(name));

    if (wikiUrl !== '' && (!wikiUrl.startsWith(NAMU_URL_PREFIX) || wikiUrl.length > URL_MAX)) {
      errors.push(`${name}: 나무위키 주소(${NAMU_URL_PREFIX}...)가 아니에요.`);
    }

    if (site !== '' && (!site.startsWith('http') || site.length > URL_MAX)) {
      errors.push(`${name}: site 는 http 로 시작하는 주소여야 해요.`);
    }
  });
};

/** 제조사, 판매처의 묶음 검사 (빈 묶음, 템플릿 이름, 두 번 나온 묶음, 목록에 없는 항목, 두 묶음에 든 항목, 어느 묶음에도 없는 항목) */
const checkGroups = (rawGroups: unknown, entries: JsonEntry[], listKey: string, unit: string, errors: string[]) => {
  if (!Array.isArray(rawGroups) || rawGroups.length === 0) {
    errors.push('groups가 비어 있어요.');
    return;
  }

  const entryKeys = new Set(entries.map((entry) => nameKey(entry.name)));
  const groupKeys = new Set<string>();
  const owned = new Set<string>();

  rawGroups.map(toEntry).forEach((rawGroup) => {
    const group = rawGroup as JsonGroup;
    const groupName = normalize(group.template);
    const members = Array.isArray(group[listKey]) ? (group[listKey] as unknown[]) : [];

    checkGroupName(groupName, errors);

    if (groupKeys.has(nameKey(groupName))) {
      errors.push(`${groupName}: 묶음이 두 번 있어요.`);
      return;
    }

    groupKeys.add(nameKey(groupName));

    members.forEach((member) => {
      const name = normalize(member);

      if (!entryKeys.has(nameKey(name))) {
        errors.push(`${groupName}: ${listKey}에 없는 ${unit}예요 (${name}).`);
        return;
      }

      if (owned.has(nameKey(name))) {
        errors.push(`${name}: ${unit}는 묶음 하나에만 넣어야 해요.`);
        return;
      }

      owned.add(nameKey(name));

      if (nameKey(name) === nameKey(`${groupName} ${DEFAULT_NAME}`)) {
        errors.push(`${name}: '{템플릿} ${DEFAULT_NAME}'은 기본 항목이라 넣지 않아요.`);
      }
    });
  });

  entries.forEach((entry) => {
    const name = normalize(entry.name);

    if (name !== '' && !owned.has(nameKey(name))) {
      errors.push(`${name}: 어느 묶음에도 없어요.`);
    }
  });
};

/** 템플릿 사진만 JSON 의 종류와 주소 검사 (있는 템플릿인지는 서버가 본다) */
const checkTemplateImages = (templateType: unknown, entries: JsonEntry[], errors: string[]) => {
  if (!TEMPLATE_TYPES.some((type) => type === normalize(templateType))) {
    errors.push(`templateType 은 ${TEMPLATE_TYPES.join(', ')} 중 하나여야 해요.`);
  }

  entries.forEach((entry) => {
    const name = normalize(entry.name);

    if (name !== '' && decodeUrl(entry.url) === '') {
      errors.push(`${name}: 나무위키 주소가 필요해요.`);
    }
  });
};

/** 고른 것과 템플릿 이름으로 생성형 AI 에게 보낼 프롬프트를 만든다 */
export const toImportPrompt = (kind: AdminTemplateImportKey, templateName: string) => {
  const name = templateName || '템플릿 이름';
  const { label, rules, format } = IMPORT_KINDS[kind];

  return `'${name}' ${label} JSON을 만들어 줘.\n\n${rules}\n- 같은 이름을 두 번 넣지 마.\n- 설명 없이 아래 형식의 JSON만 답해.\n\n${format}`;
};

/**
 * 붙여넣은 JSON 을 서버(POST /api/admin/template)와 같은 규칙으로 미리 검사한다. 무엇을 넣는지는 들어 있는 목록 키(characters, makers 등)로 알아낸다.
 * 모양이 틀리면(글자 칸에 숫자나 목록 등) 서버가 본문을 읽지 못하므로, 그 문구만 먼저 보여 주고 나머지 검사는 하지 않는다.
 * 템플릿 사진만 JSON 의 이름이 실제로 있는 템플릿인지는 서버만 알 수 있어서, 시작할 때 서버 문구로 보여 준다.
 */
export const checkTemplateJson = (text: string): AdminTemplateJsonCheck => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    return { summary: '', errors: ['JSON 문법이 틀렸어요. 쉼표, 따옴표, 괄호를 확인하세요.'] };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { summary: '', errors: ['템플릿 하나({ ... })여야 해요.'] };
  }

  const body = parsed as Record<string, unknown>;

  const found = Object.entries(IMPORT_KINDS).find(([, importKind]) => Array.isArray(body[importKind.listKey]));

  if (!found) {
    return { summary: '', errors: ['무엇을 넣는 JSON인지 알 수 없어요. characters, series, makers, shops, templates 중 하나가 있어야 해요.'] };
  }

  const [key, kind] = found as [AdminTemplateImportKey, AdminTemplateImportKind];
  const shapeErrors = checkShape(body, kind.listKey);

  if (shapeErrors.length > 0) {
    return { summary: '', errors: shapeErrors };
  }

  const entries = (body[kind.listKey] as unknown[]).map(toEntry);
  const unit = ENTRY_UNITS[key];
  const templateName = normalize(body.template);
  const errors: string[] = [];
  let target = templateName;

  if (key === 'character') {
    checkGroupName(templateName, errors);

    if (nameKey(templateName) !== nameKey(body.genre)) {
      errors.push('template과 genre는 같은 이름이어야 해요.');
    }

    checkEntries(entries, templateName, unit, errors);
  }

  if (key === 'series') {
    checkGroupName(templateName, errors);
    checkEntries(entries, templateName, unit, errors);
  }

  if (key === 'maker' || key === 'shop') {
    checkEntries(entries, null, unit, errors);
    checkGroups(body.groups, entries, kind.listKey, unit, errors);
    target = Array.isArray(body.groups) ? `묶음 ${body.groups.length}개` : '';
  }

  if (key === 'template-image') {
    checkEntries(entries, null, unit, errors);
    checkTemplateImages(body.templateType, entries, errors);
    target = normalize(body.templateType);
  }

  /* 같은 문구는 한 번만 (빈 이름이 여럿이면 같은 문구가 겹친다) */
  return { summary: `${kind.label} · ${target} · ${entries.length}개`, errors: [...new Set(errors)] };
};

/** 확신 기준 점수 (서버와 같다). 캐릭터, 시리즈, 종류의 하위 사진은 8점, 로고(제조사, 판매처 하위, 템플릿 사진)는 10점 */
export const toHighScore = (job: AdminTemplateCollectJob) => {
  /* 템플릿 사진은 모두 로고다 */
  if (job.scope === 'GROUP') {
    return LOGO_HIGH_SCORE;
  }

  const logoType = job.templateType === 'MAKER' || job.templateType === 'SHOP';

  return logoType ? LOGO_HIGH_SCORE : HIGH_SCORE;
};
