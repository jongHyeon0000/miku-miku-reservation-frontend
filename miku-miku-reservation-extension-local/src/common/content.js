/**
 * 버튼을 누르면: 값 뽑기(사이트 폴더의 extractProduct) → 이미지 받기(진행 표시) → background 로 보내 앱의 상품 등록 화면 열기 → 결과 알림.
 * 사이트를 모른다. 사이트 값은 extractProduct 가 돌려준 그대로 보낸다. 알림 문구는 확정 시안 그대로.
 */

/** 실패 로그 머리 */
const LOG_PREFIX = '[미쿠미쿠예약시스템]';

/** 앱으로 보내는 값의 머리 */
const PAYLOAD_KIND = 'MIKU_QUICK_REGISTER';

/** 이미지를 동시에 받는 개수 */
const IMAGE_CONCURRENCY = 4;

/** 알림이 떠 있는 시간(ms) */
const TOAST_DONE_MS = 5000;
const TOAST_FAIL_MS = 4000;

let copying = false;

/** background 에 이미지 하나를 받아 달라고 한다 */
const fetchImage = async (url) => {
  try {
    const res = await chrome.runtime.sendMessage({ type: 'FETCH_IMAGE', url: url });
    return { url: url, dataUrl: res ? res.dataUrl : null };
  } catch (e) {
    return { url: url, dataUrl: null };
  }
};

/** 이미지 여러 개를 IMAGE_CONCURRENCY 개씩 받으며 하나 끝날 때마다 onDone 을 부른다 */
const fetchImages = async (urls, onDone) => {
  const results = new Array(urls.length);
  let next = 0;

  const worker = async () => {
    while (next < urls.length) {
      const index = next;
      next += 1;
      results[index] = await fetchImage(urls[index]);
      onDone();
    }
  };

  const workers = [];

  for (let count = 0; count < IMAGE_CONCURRENCY; count += 1) {
    workers.push(worker());
  }

  await Promise.all(workers);
  return results;
};

/** 이미지 알림 줄 */
const toImageLine = (total, failed) => {
  const line = '이미지 ' + (total - failed) + ' / ' + total + '장';

  if (failed === 0) {
    return line;
  }

  return line + ' <em>(' + failed + '장 실패, 원래 주소로 남김)</em>';
};

const showReloadToast = () => {
  showToast({
    kind: 'fail',
    title: '상품 정보를 못 읽었어요',
    lines: ['페이지를 새로고침(F5)한 뒤 다시 눌러 주세요. 아무것도 보내지 않았어요.'],
    progress: null,
    hideAfter: TOAST_FAIL_MS,
  });
};

const handleCopy = async () => {
  if (copying) {
    return;
  }

  copying = true;

  try {
    const product = await extractProduct();

    if (!product) {
      showReloadToast();
      return;
    }

    const urls = [product.thumbnailUrl].concat(product.imageUrls);
    let done = 0;

    const showProgress = () => {
      showToast({
        kind: 'progress',
        title: '이미지 받는 중 ' + done + ' / ' + urls.length,
        lines: ['대표 이미지와 공지, 설명 이미지를 받고 있어요'],
        progress: Math.round(done / urls.length * 100),
        hideAfter: null,
      });
    };

    showProgress();
    const images = await fetchImages(urls, () => {
      done += 1;
      showProgress();
    });

    const payload = {
      kind: PAYLOAD_KIND,
      source: product.source,
      pageUrl: product.pageUrl,
      data: Object.assign({}, product.data, { thumbnail: images[0], images: images.slice(1) }),
    };

    const sent = await chrome.runtime.sendMessage({ type: 'SEND_TO_APP', payload: payload });

    if (!sent || !sent.ok) {
      console.error(LOG_PREFIX, '앱으로 보내기 실패', sent ? sent.error : 'background 응답 없음');
      showReloadToast();
      return;
    }

    const failed = images.filter((image) => image.dataUrl === null).length;
    showToast({
      kind: failed > 0 ? 'warn' : 'ok',
      title: '미쿠미쿠예약시스템으로 이동했어요',
      lines: [
        '상품명, 가격, 판매처, 제조사, 구매 링크',
        product.dateLine,
        toImageLine(images.length, failed),
      ],
      progress: null,
      hideAfter: TOAST_DONE_MS,
    });
  } catch (e) {
    console.error(LOG_PREFIX, e);
    showReloadToast();
  } finally {
    copying = false;
  }
};

mountButton(handleCopy);
