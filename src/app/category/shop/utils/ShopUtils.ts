/**
 * [상단 메뉴 판매처 패널]
 *
 * 판매처 주소: 선택 입력, http 또는 https 로 시작. 길이(2000자)는 서버가 검사한다.
 */
export const validateShopUrl = (value: string): string | undefined => {
  const trimmed = value.trim();

  if (trimmed !== '' && !/^https?:\/\//i.test(trimmed)) {
    return 'http:// 또는 https:// 로 시작하는 주소를 입력해 주세요.';
  }

  return undefined;
};
