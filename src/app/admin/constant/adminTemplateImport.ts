import type { AdminTemplateImportKey, AdminTemplateImportKind } from '@/app/admin/interface/AdminTemplate';

/** 나무위키 문서 주소 앞부분 */
export const NAMU_URL_PREFIX = 'https://namu.wiki/w/';

/** 넣을 수 있는 것 (백엔드 tools/namu-wiki-thumb-downloader 도구 다섯 개와 같은 JSON 형식) */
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
    { "name": "유키미쿠(雪ミク)", "url": "https://namu.wiki/w/유키미쿠", "file": "snow-miku" },
    { "name": "사쿠라미쿠(桜ミク)", "url": "", "file": "sakura-miku" }
  ]
}`,
    rules: `- name 은 시리즈 이름, url 은 나무위키 문서 주소(없으면 ""), file 은 영문 파일 이름(소문자와 -)이야.`,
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
    { "name": "피규어프레소", "url": "https://namu.wiki/w/피규어프레소", "site": "https://www.figurepresso.com/", "file": "figurepresso" },
    { "name": "코믹스아트", "url": "", "site": "https://www.comics-art.co.kr/", "file": "comics-art" }
  ],
  "groups": [
    { "template": "국내 피규어샵", "shops": ["피규어프레소", "코믹스아트"] }
  ]
}`,
    rules: `- shops 에 판매처 이름, 나무위키 문서 주소(없으면 ""), 공식 사이트 주소(site), 영문 파일 이름(file)을 넣어.
- groups 의 template 이 템플릿이야. 판매처는 모두 묶음 하나에만 넣어.`,
  },
  'template-image': {
    label: '템플릿 사진만',
    listKey: 'templates',
    format: `{
  "templateType": "CHARACTER",
  "templates": [
    { "name": "홀로라이브(hololive)", "url": "https://namu.wiki/w/홀로라이브 프로덕션", "file": "hololive" }
  ]
}`,
    rules: `- name 은 이미 있는 템플릿 이름 그대로, url 은 로고가 있는 나무위키 문서, file 은 영문 파일 이름이야.
- templateType 은 CHARACTER, SERIES, MAKER, SHOP 중 하나야.`,
  },
};

/** 운영체제별 파이썬 준비 명령 */
export const PYTHON_GUIDES = {
  win: {
    label: '윈도우',
    open: '윈도우 키 + R → cmd 입력 → 엔터로 명령 프롬프트를 열어요.',
    check: 'python --version',
    install: 'winget install -e --id Python.Python.3.12',
    afterInstall: '설치가 끝나면 명령 프롬프트를 닫았다가 다시 열어야 python 이 잡혀요.',
  },
  mac: {
    label: '맥',
    open: '⌘ + Space → "터미널" 입력 → 엔터로 터미널을 열어요.',
    check: 'python3 --version',
    install: 'brew install python',
    afterInstall: 'brew 가 없으면 https://brew.sh 첫 화면의 설치 명령을 먼저 붙여넣으세요.',
  },
} as const;
