/**
 * 버튼 붙이기 (확정 시안 A안).
 * - 넓은 폭: 구매 버튼 묶음 바로 아래에 묶음 폭으로 한 줄
 * - 좁은 폭: 네이버 아래 고정 막대 안에 아이콘
 * - 자리를 못 찾으면: 오른쪽 아래에 떠 있음 (네이버의 떠 있는 버튼 왼쪽)
 * 네이버가 화면을 다시 그리면 자리를 다시 찾는다.
 */

/** 버튼 글자 */
const BUTTON_LABEL = '미쿠미쿠예약시스템';

/** 구매 버튼으로 보는 글자 */
const BUY_BUTTON_TEXTS = ['구매하기', '예약구매'];

/** 구매 버튼 묶음을 알아보는 글자 (구매 버튼과 같은 묶음에 있다) */
const BUY_GROUP_TEXT = '장바구니';

/** 버튼 모양 (inline: 묶음 아래 한 줄, icon: 아래 막대 아이콘, float: 떠 있음) */
const BUTTON_STYLE = `
  :host { all: initial; }
  :host([data-mode="inline"]) { display: block; margin-top: 8px; }
  :host([data-mode="icon"]) { display: flex; flex: none; width: 44px; align-self: stretch; }
  :host([data-mode="float"]) { position: fixed; right: 72px; bottom: 16px; z-index: 2147483646; }
  button { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; height: 100%;
    background: #1b1830; color: #e8b654; border: 1px solid #e8b654; border-radius: 6px; padding: 12px 16px; cursor: pointer;
    font-family: 'Noto Sans KR', -apple-system, 'Apple SD Gothic Neo', sans-serif; font-size: 14px; font-weight: 700; line-height: 1.4; }
  button:hover { background: #241f3d; }
  img { width: 18px; height: 18px; }
  :host([data-mode="icon"]) button { padding: 0; }
  :host([data-mode="icon"]) .label { display: none; }
  :host([data-mode="float"]) button { border-radius: 999px; box-shadow: 0 6px 16px rgba(0,0,0,.35); }
`;

/** 화면에 보이는 요소인지 */
const isVisible = (element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden';

/** 고정(fixed) 막대 안에 있는지 */
const isInFixedBar = (element) => {
  let node = element;

  while (node && node !== document.body) {
    if (getComputedStyle(node).position === 'fixed') {
      return true;
    }

    node = node.parentElement;
  }

  return false;
};

/** 화면에 보이는 구매 버튼들 */
const findBuyButtons = () => {
  const candidates = document.querySelectorAll('button, a');
  return [...candidates].filter((element) => {
    const text = element.textContent.replace(/\s/g, '');
    return BUY_BUTTON_TEXTS.includes(text) && isVisible(element);
  });
};

/** 구매 버튼에서 위로 올라가며 '장바구니'까지 함께 든 첫 묶음 */
const findBuyGroup = (buyButton) => {
  let node = buyButton.parentElement;

  while (node && node !== document.body) {
    if (node.textContent.includes(BUY_GROUP_TEXT)) {
      return node;
    }

    node = node.parentElement;
  }

  return null;
};

/** 아래 막대에서 아이콘 버튼들 바로 뒤, 첫 글자 버튼 앞 자리 */
const findBarSlot = (buyButton) => {
  let row = buyButton.parentElement;

  while (row && row !== document.body) {
    const children = [...row.children];
    const hasIcon = children.some((child) => child.textContent.trim() === '');

    if (children.length >= 2 && hasIcon) {
      const firstText = children.find((child) => child.textContent.trim() !== '');
      return { row: row, before: firstText };
    }

    row = row.parentElement;
  }

  return null;
};

/** 지금 화면에서 버튼이 있어야 할 자리 */
const findTarget = () => {
  const buyButtons = findBuyButtons();
  const barButton = buyButtons.find((element) => isInFixedBar(element));

  if (barButton) {
    const slot = findBarSlot(barButton);

    if (slot) {
      return { mode: 'icon', row: slot.row, before: slot.before };
    }
  }

  const panelButton = buyButtons.find((element) => !isInFixedBar(element));

  if (panelButton) {
    const group = findBuyGroup(panelButton);

    if (group) {
      return { mode: 'inline', group: group };
    }
  }

  return { mode: 'float' };
};

/** 버튼이 이미 그 자리에 있는지 */
const isPlaced = (host, target) => {
  if (!host.isConnected || host.dataset.mode !== target.mode) {
    return false;
  }

  if (target.mode === 'icon') {
    return host.parentElement === target.row && host.nextElementSibling === target.before;
  }

  if (target.mode === 'inline') {
    return host.previousElementSibling === target.group;
  }

  return host.parentElement === document.body;
};

/** 버튼(호스트 요소)을 만든다 */
const createButtonHost = (onClick) => {
  const host = document.createElement('miku-quick-register-button');
  const shadow = host.attachShadow({ mode: 'open' });
  const iconUrl = chrome.runtime.getURL('icons/icon-48.png');
  shadow.innerHTML = `<style>${BUTTON_STYLE}</style>
    <button type="button" title="${BUTTON_LABEL}"><img src="${iconUrl}" alt=""><span class="label">${BUTTON_LABEL}</span></button>`;
  shadow.querySelector('button').addEventListener('click', (e) => {
    /* 네이버 쪽 클릭 처리로 번지지 않게 */
    e.preventDefault();
    e.stopPropagation();
    onClick();
  });
  return host;
};

/** 상품 화면이면 버튼을 붙이고, 네이버가 화면을 바꿀 때마다 자리를 다시 맞춘다 */
const mountButton = (onClick) => {
  const host = createButtonHost(onClick);
  let scheduled = false;

  const place = () => {
    scheduled = false;

    if (!readProductPath()) {
      host.remove();
      return;
    }

    const target = findTarget();

    if (isPlaced(host, target)) {
      return;
    }

    host.dataset.mode = target.mode;

    if (target.mode === 'icon') {
      target.row.insertBefore(host, target.before);
      return;
    }

    if (target.mode === 'inline') {
      target.group.after(host);
      return;
    }

    document.body.appendChild(host);
  };

  const schedulePlace = () => {
    if (scheduled) {
      return;
    }

    scheduled = true;
    requestAnimationFrame(place);
  };

  new MutationObserver(schedulePlace).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', schedulePlace);
  place();
};
