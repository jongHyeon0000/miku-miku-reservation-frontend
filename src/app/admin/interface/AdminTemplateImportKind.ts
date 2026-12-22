/** 넣을 수 있는 것 */
export type AdminTemplateImportKey = 'character' | 'series' | 'maker' | 'shop' | 'template-image';

/** 넣을 것 하나의 이름, JSON 목록 키, 형식, 프롬프트 규칙 */
export interface AdminTemplateImportKind {
  /** 고르는 칸 이름 */
  label: string;

  /** JSON 안 항목 목록 키 (characters, series 등). 이 키로 무엇을 넣는지 알아낸다 */
  listKey: string;

  /** JSON 형식 예시 */
  format: string;

  /** 프롬프트 규칙 줄 */
  rules: string;
}
