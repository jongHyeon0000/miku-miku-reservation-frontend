/**
 * 버튼을 누르면: 값 뽑기 → 이미지 받기(진행 표시) → background 로 보내 앱의 상품 등록 화면 열기 → 결과 알림.
 * 알림 문구는 확정 시안 그대로.
 */

/** 이미지를 동시에 받는 개수 */
const IMAGE_CONCURRENCY = 4;

/** 한국 시간과 UTC 의 차이(ms) */
const KST_OFFSET = 9 * 60 * 60 * 1000;

/** 알림이 떠 있는 시간(ms) */
const TOAST_DONE_MS = 5000;
const TOAST_FAIL_MS = 4000;

let copying = false;

/** UTC 날짜 글자 → 한국 시간 'YYYY-MM-DD HH:mm' (알림 표시용, JSON 에는 UTC 그대로 넣는다) */
const toKstText = (utcText) => new Date(new Date(utcText).getTime() + KST_OFFSET).toISOString().slice(0, 16).replace('T', ' ');

/** UTC 날짜 글자 → 한국 시간 'YYYY-MM' */
const toKstMonth = (utcText) => toKstText(utcText).slice(0, 7);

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

/** 예약마감일, 배송예정월 알림 줄 */
const toDateLine = (data) => {
  if (!data.saleEndDate && !data.deliveryEndDate) {
    return '<em>예약마감일, 배송예정월 없음 (재고 상품이라 비워 둠)</em>';
  }

  const saleEnd = data.saleEndDate ? '예약마감일 ' + toKstText(data.saleEndDate) : '<em>예약마감일 없음</em>';
  const deliveryEnd = data.deliveryEndDate ? '배송예정월 ' + toKstMonth(data.deliveryEndDate) : '<em>배송예정월 없음</em>';
  return saleEnd + ' · ' + deliveryEnd;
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
      version: PAYLOAD_VERSION,
      source: PAYLOAD_SOURCE,
      pageUrl: product.pageUrl,
      data: Object.assign({}, product.data, { thumbnail: images[0], images: images.slice(1) }),
    };

    const sent = await chrome.runtime.sendMessage({ type: 'SEND_TO_APP', payload: payload });

    if (!sent || !sent.ok) {
      showReloadToast();
      return;
    }

    const failed = images.filter((image) => image.dataUrl === null).length;
    showToast({
      kind: failed > 0 ? 'warn' : 'ok',
      title: '미쿠미쿠예약시스템으로 이동했어요',
      lines: [
        '상품명, 가격, 판매처, 제조사, 구매 링크',
        toDateLine(product.data),
        toImageLine(images.length, failed),
      ],
      progress: null,
      hideAfter: TOAST_DONE_MS,
    });
  } catch (e) {
    console.error('[미쿠미쿠예약시스템]', e);
    showReloadToast();
  } finally {
    copying = false;
  }
};

mountButton(handleCopy);
