/**
 * 진행 상황과 결과 알림.
 * 네이버 스타일과 섞이지 않게 Shadow DOM 안에 그린다. 모양과 문구는 확정 시안 그대로.
 */

/** 알림 모양 */
const TOAST_STYLE = `
  .toast { position: fixed; left: 50%; bottom: 24px; z-index: 2147483647; width: 400px; max-width: calc(100vw - 32px);
    transform: translate(-50%, 20px); opacity: 0; transition: .25s; pointer-events: none;
    background: #1b1830; color: #f1eefc; border-radius: 10px; padding: 12px 16px; box-shadow: 0 8px 20px rgba(0,0,0,.4);
    font-family: 'Noto Sans KR', -apple-system, 'Apple SD Gothic Neo', sans-serif; font-size: 13.5px; line-height: 1.6; text-align: left; }
  .toast.show { opacity: 1; transform: translate(-50%, 0); }
  .title { font-weight: 700; display: flex; align-items: center; gap: 8px; }
  .mark { width: 18px; height: 18px; border-radius: 50%; display: none; place-items: center; font-size: 12px; color: #100e1a; }
  .ok .mark { display: grid; background: #7fd9a8; }
  .warn .mark { display: grid; background: #e8b654; }
  .fail .mark { display: grid; background: #e8735f; }
  .detail { color: #948db2; margin-top: 4px; }
  .detail em { font-style: normal; color: #e8b654; }
  .progress { height: 4px; background: #3a3260; border-radius: 2px; margin-top: 8px; overflow: hidden; }
  .progress div { height: 100%; width: 0; background: #e8b654; transition: width .15s; }
`;

/** 알림 종류별 표시 글자 */
const TOAST_MARK = { ok: '✓', warn: '!', fail: '!', progress: '' };

let toastElement = null;
let hideTimer = null;

/** 알림 상자를 처음 한 번만 만든다 */
const ensureToast = () => {
  if (toastElement && toastElement.isConnected) {
    return toastElement;
  }

  const host = document.createElement('miku-quick-register-toast');
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `<style>${TOAST_STYLE}</style>
    <div class="toast"><div class="title"><span class="mark"></span><span class="text"></span></div><div class="detail"></div><div class="progress"><div></div></div></div>`;
  document.body.appendChild(host);
  toastElement = shadow.querySelector('.toast');
  return toastElement;
};

/**
 * 알림을 띄운다.
 * kind: ok | warn | fail | progress, lines: 설명 줄(HTML), progress: 0~100 또는 null, hideAfter: 자동으로 닫을 ms 또는 null
 */
const showToast = ({ kind, title, lines, progress, hideAfter }) => {
  const toast = ensureToast();
  clearTimeout(hideTimer);

  toast.className = 'toast show ' + kind;
  toast.querySelector('.mark').textContent = TOAST_MARK[kind];
  toast.querySelector('.text').textContent = title;
  toast.querySelector('.detail').innerHTML = lines.join('<br>');

  const bar = toast.querySelector('.progress');
  bar.style.display = progress === null ? 'none' : 'block';

  if (progress !== null) {
    bar.firstElementChild.style.width = progress + '%';
  }

  if (hideAfter !== null) {
    hideTimer = setTimeout(() => toast.classList.remove('show'), hideAfter);
  }
};
