/** 템플릿 넣기 상태 (서버 값). COLLECTING 사진 받는 중, FAILED 받기 실패, REVIEW 검토 대기, DONE 완료(받기 작업이 없어도 완료) */
export type AdminTemplateStatus = 'COLLECTING' | 'FAILED' | 'REVIEW' | 'DONE';
