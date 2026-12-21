/** 붙여넣은 JSON 검사 결과 */
export interface AdminTemplateJsonCheck {
  /** 한 줄 요약 (예: 장르·캐릭터 · 스텔라이브 · 14개) */
  summary: string;

  /** 오류 문구 목록. 없으면 사진 받기를 시작할 수 있다 */
  errors: string[];
}
