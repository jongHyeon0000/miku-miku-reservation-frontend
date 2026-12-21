/** 점수 기준 표 한 줄 */
export interface AdminTemplateScoreRule {
  /** 평가 */
  label: string;

  /** 그렇게 매기는 이유. 없으면 빈 문자열 */
  reason: string;

  /** 점수 글자 (모두 짧은 같은 형식: +3, +1 ~ +8, −1 / 장, 9) */
  points: string;
}
