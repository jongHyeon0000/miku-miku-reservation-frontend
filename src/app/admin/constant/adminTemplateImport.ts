import type { AdminTemplateImportKey, AdminTemplateImportKind } from '@/app/admin/interface/AdminTemplateImportKind';

/** 나무위키 문서 주소 앞부분 */
export const NAMU_URL_PREFIX = 'https://namu.wiki/w/';

/** 넣을 수 있는 것 (서버 POST /api/admin/template 가 받는 JSON 형식. 파일 이름은 검토 화면에서 정하므로 file 은 받지 않는다) */
export const IMPORT_KINDS: Record<AdminTemplateImportKey, AdminTemplateImportKind> = {
  'character': {
    label: '장르·캐릭터',
    listKey: 'characters',
    format: `{
  "template": "스텔라이브",
  "genre": "스텔라이브",
  "characters": [
    { "name": "아야츠노 유니", "url": "https://namu.wiki/w/아야츠노 유니" },
    { "name": "하나요 히요리", "url": "https://namu.wiki/w/하나요 히요리" }
  ]
}`,
    rules: `- template 과 genre 는 같은 템플릿 이름으로 넣어.
- name 은 캐릭터 이름, url 은 그 캐릭터의 나무위키 문서 주소야.`,
  },
  'series': {
    label: '시리즈',
    listKey: 'series',
    format: `{
  "template": "하츠네 미쿠(初音ミク)",
  "series": [
    { "name": "유키미쿠(雪ミク)", "url": "https://namu.wiki/w/유키미쿠" },
    { "name": "사쿠라미쿠(桜ミク)", "url": "" }
  ]
}`,
    rules: `- name 은 시리즈 이름, url 은 나무위키 문서 주소(없으면 "")야.`,
  },
  'maker': {
    label: '제조사',
    listKey: 'makers',
    format: `{
  "template": "전체 제조사",
  "makers": [
    { "name": "세가(SEGA)", "url": "https://namu.wiki/w/세가" },
    { "name": "마기아츠(MAGI ARTS)", "url": "" }
  ],
  "groups": [
    { "template": "경품(プライズ)", "makers": ["세가(SEGA)"] },
    { "template": "피규어", "makers": ["마기아츠(MAGI ARTS)"] }
  ]
}`,
    rules: `- makers 에 제조사 이름과 나무위키 문서 주소(없으면 "")를 넣어. 이름 괄호 안에 영문 이름을 써.
- groups 의 template 이 템플릿이야. 제조사는 모두 묶음 하나에만 넣어.`,
  },
  'shop': {
    label: '판매처',
    listKey: 'shops',
    format: `{
  "template": "전체 판매처",
  "shops": [
    { "name": "피규어프레소", "url": "https://namu.wiki/w/피규어프레소", "site": "https://www.figurepresso.com/" },
    { "name": "코믹스아트", "url": "", "site": "https://www.comics-art.co.kr/" }
  ],
  "groups": [
    { "template": "국내 피규어샵", "shops": ["피규어프레소", "코믹스아트"] }
  ]
}`,
    rules: `- shops 에 판매처 이름, 나무위키 문서 주소(없으면 ""), 공식 사이트 주소(site)를 넣어.
- groups 의 template 이 템플릿이야. 판매처는 모두 묶음 하나에만 넣어.`,
  },
  'template-image': {
    label: '템플릿 사진만',
    listKey: 'templates',
    format: `{
  "templateType": "CHARACTER",
  "templates": [
    { "name": "홀로라이브(hololive)", "url": "https://namu.wiki/w/홀로라이브 프로덕션" }
  ]
}`,
    rules: `- name 은 이미 있는 템플릿 이름 그대로, url 은 로고가 있는 나무위키 문서야.
- templateType 은 CHARACTER, SERIES, MAKER, SHOP 중 하나야.`,
  },
};
