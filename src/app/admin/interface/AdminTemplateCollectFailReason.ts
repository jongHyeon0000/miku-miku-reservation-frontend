/** 받기 실패 종류 (서버 값). NAMU_BLOCKED 나무위키가 막음, LOOP 같은 받을 목록 3번 연속, UNKNOWN 그 밖의 오류 */
export type AdminTemplateCollectFailReason = 'NAMU_BLOCKED' | 'LOOP' | 'UNKNOWN';
