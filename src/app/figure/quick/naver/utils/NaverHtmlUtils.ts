/**
 * 네이버 스마트에디터(SE) 설명 HTML → 우리 에디터(RichTextEditor)가 읽는 HTML.
 * 글(문단, 굵게), 이미지, 여러 열 이미지(그리드)만 옮긴다. 글씨 색, 배경색, 크기, 정렬, 줄 간격, 링크는 버린다(앱 기본 모양으로 보인다).
 * 이미지 주소는 네이버 원래 주소로 둔다(올린 뒤 공통 replaceImageSources 가 바꾼다).
 */

/** 이미지 주소 (지연 로딩은 data-src). 없으면 빈 글자 */
const readImageUrl = (image: Element | null): string => {
  if (!image) {
    return '';
  }

  return image.getAttribute('data-src') || image.getAttribute('src') || '';
};

/** 이미지 하나 */
const toImage = (doc: Document, naverUrl: string): HTMLImageElement => {
  const image = doc.createElement('img');
  image.setAttribute('src', naverUrl);
  return image;
};

/** 여러 열 이미지 (열 수 = 이미지 수) */
const toImageStrip = (doc: Document, naverUrls: string[]): HTMLElement => {
  const strip = doc.createElement('div');
  strip.setAttribute('data-type', 'image-strip');
  strip.setAttribute('data-cols', String(naverUrls.length));
  naverUrls.forEach((naverUrl) => strip.appendChild(toImage(doc, naverUrl)));
  return strip;
};

/** from 안의 글을 to 에 옮긴다. 굵게(b, strong)만 strong 으로 남기고 나머지 태그는 벗긴다 */
const copyText = (doc: Document, from: Node, to: Node) => {
  from.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      to.appendChild(doc.createTextNode(child.textContent ?? ''));
      return;
    }

    if (!(child instanceof Element)) {
      return;
    }

    const tag = child.tagName.toLowerCase();

    if (tag === 'br') {
      to.appendChild(doc.createElement('br'));
      return;
    }

    if (tag === 'b' || tag === 'strong') {
      const strong = doc.createElement('strong');
      copyText(doc, child, strong);
      to.appendChild(strong);
      return;
    }

    copyText(doc, child, to);
  });
};

/** 문단 하나 (글과 굵게만) */
const toParagraph = (doc: Document, paragraph: Element): HTMLElement => {
  const result = doc.createElement('p');
  copyText(doc, paragraph, result);
  return result;
};

/** 표: 칸이 이미지뿐인 줄은 여러 열 이미지로, 글이 있는 줄은 칸 안의 이미지와 문단을 차례로 */
const convertTable = (doc: Document, table: Element): HTMLElement[] => {
  return [...table.querySelectorAll('tr')].flatMap((row) => {
    const cells = [...row.querySelectorAll('td')];
    const onlyImages = cells.every((cell) => cell.querySelector('img') && !(cell.textContent ?? '').trim());

    if (onlyImages) {
      return [toImageStrip(doc, cells.map((cell) => readImageUrl(cell.querySelector('img'))))];
    }

    return cells.flatMap((cell) =>
      [...cell.querySelectorAll('p.se-text-paragraph')].map((paragraph) => {
        const image = paragraph.querySelector('img');
        return image ? toImage(doc, readImageUrl(image)) : toParagraph(doc, paragraph);
      }),
    );
  });
};

/** SE 부품 하나 → 우리 HTML 요소들. 모르는 부품(동영상, 스티커 등)은 넣지 않는다 */
const convertComponent = (doc: Document, component: Element): HTMLElement[] => {
  if (component.classList.contains('se-text')) {
    return [...component.querySelectorAll('p.se-text-paragraph')].map((paragraph) => toParagraph(doc, paragraph));
  }

  if (component.classList.contains('se-imageStrip')) {
    const naverUrls = [...component.querySelectorAll('.se-module-image img')].map(readImageUrl).filter((url) => url !== '');
    return [toImageStrip(doc, naverUrls)];
  }

  if (component.classList.contains('se-image')) {
    const naverUrl = readImageUrl(component.querySelector('.se-module-image img'));
    return naverUrl ? [toImage(doc, naverUrl)] : [];
  }

  if (component.classList.contains('se-table')) {
    return convertTable(doc, component);
  }

  return [];
};

/** 네이버 SE HTML 하나를 우리 HTML 로 바꾼다 */
export const convertNaverHtml = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const out = doc.createElement('div');

  doc.querySelectorAll('.se-component').forEach((component) => {
    convertComponent(doc, component).forEach((element) => out.appendChild(element));
  });

  return out.innerHTML;
};
