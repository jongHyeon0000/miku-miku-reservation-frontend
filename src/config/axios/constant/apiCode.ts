/** 서버 응답 본문의 결과 코드. 성공은 OK, 실패는 서버의 에러 코드 */
export const API_CODE = {
  OK: 'OK',

  /* 사용자가 입력을 고치면 되는 서버 에러 코드 (스낵바에서 warning 으로 보여 준다. 여기 없는 실패 코드는 error) */
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  DUPLICATE_ACCOUNT: 'DUPLICATE_ACCOUNT',
  PROTECTED_CATEGORY: 'PROTECTED_CATEGORY',
  LAST_CHILD_CATEGORY: 'LAST_CHILD_CATEGORY',
  INVALID_STATUS_TRANSITION: 'INVALID_STATUS_TRANSITION',
  BAD_REQUEST: 'BAD_REQUEST',

  /* 아래 넷은 서버가 응답하지 못했을 때 프론트(toApiResponse)가 직접 채우는 코드 */
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;
