/**
 * 나무위키와 판매처 사이트 접근 허용 창 (collector.js 가 권한이 없을 때 띄운다). 판매처 사이트는 사람이 넣은 주소라 모든 사이트를 묻는다.
 * 크롬은 권한을 확장 프로그램 자기 화면에서 버튼을 누를 때만 물을 수 있어서 이 창이 필요하다("Permissions must be requested from inside a user gesture").
 * 허용하면 background 의 permissions.onAdded 가 받기를 시작하고 창은 닫힌다.
 */

/** 받기에 쓰는 접근 권한 (manifest 의 optional_host_permissions, collector.js 의 COLLECT_ORIGINS 와 같다) */
const COLLECT_ORIGINS = ['https://*/*', 'http://*/*'];

document.getElementById('allow').addEventListener('click', async () => {
  const granted = await chrome.permissions.request({ origins: COLLECT_ORIGINS });

  if (granted) {
    window.close();
    return;
  }

  document.getElementById('result').textContent = '허용하지 않으면 사진을 받을 수 없어요. 다시 누르면 다시 물어요.';
});
