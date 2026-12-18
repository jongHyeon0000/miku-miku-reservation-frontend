import { useState, type DragEvent } from 'react';

/** 놓을 자리 선을 그을 쪽. 위로 끌면 그 줄의 위, 아래로 끌면 그 줄의 아래에 들어간다 */
export type DropEdge = 'top' | 'bottom';

/** 끌 수 있는 줄 하나에 펼쳐 넣는 값 (DragRowBox 의 속성과 브라우저 끌기 이벤트) */
export interface DragRowProps {
  /** 브라우저 기본 끌기를 켠다 */
  draggable: true;

  /** 지금 끌고 있는 줄인지 */
  dragging: boolean;

  /** 놓을 자리 선을 그을 쪽. 놓을 자리가 아니면 null */
  dropEdge: DropEdge | null;

  /** 끌기 시작 */
  onDragStart: (e: DragEvent<HTMLElement>) => void;

  /** 다른 줄 위를 지날 때 */
  onDragOver: (e: DragEvent<HTMLElement>) => void;

  /** 이 줄 자리에 놓았을 때 */
  onDrop: (e: DragEvent<HTMLElement>) => void;

  /** 끌기가 끝났을 때 (놓지 않고 취소한 경우 포함) */
  onDragEnd: () => void;
}

/**
 * 줄을 끌어서 순서를 바꾸는 상태 훅 (브라우저 기본 끌기, 라이브러리 없음). 관리자 커뮤니티 탭 관리가 쓴다.
 * 순서만 들고 있고 저장은 하지 않는다. 쓰는 쪽이 changed 를 보고 저장 버튼을 켜고, 저장한 뒤 resetOrder 로 받은 순서로 돌아간다.
 * 받은 목록이 바뀌면(추가, 삭제) 바꿔 둔 순서는 지킨 채 없어진 줄은 빼고 새 줄은 맨 뒤에 붙인다.
 *
 * @param items 서버가 준 순서의 목록
 * @param getId 줄의 id 를 꺼내는 함수
 */
const useDragSort = <Item>(items: Item[], getId: (item: Item) => number) => {
  const [orderIds, setOrderIds] = useState<number[] | null>(null);
  const [dragId, setDragId] = useState<number | null>(null);
  const [overId, setOverId] = useState<number | null>(null);

  const itemIds = items.map(getId);

  /* 바꿔 둔 순서가 없으면 받은 순서 그대로 */
  let sortedIds = itemIds;

  if (orderIds !== null) {
    const keptIds = orderIds.filter((id) => itemIds.includes(id));
    const newIds = itemIds.filter((id) => !keptIds.includes(id));
    sortedIds = [...keptIds, ...newIds];
  }

  const sortedItems = sortedIds.map((id) => items[itemIds.indexOf(id)]);
  const changed = sortedIds.join() !== itemIds.join();

  const clearDrag = () => {
    setDragId(null);
    setOverId(null);
  };

  /* 끄는 줄을 놓은 줄 자리로 옮긴다 */
  const moveTo = (targetId: number) => {
    if (dragId === null || dragId === targetId) {
      return;
    }

    const nextIds = sortedIds.filter((id) => id !== dragId);
    const targetIndex = sortedIds.indexOf(targetId);
    nextIds.splice(targetIndex, 0, dragId);
    setOrderIds(nextIds);
  };

  /* 끄는 줄보다 아래 줄이면 그 줄 아래에, 위 줄이면 그 줄 위에 들어간다 */
  const toDropEdge = (id: number): DropEdge | null => {
    if (dragId === null || overId !== id || dragId === id) {
      return null;
    }

    const fromIndex = sortedIds.indexOf(dragId);
    const toIndex = sortedIds.indexOf(id);

    if (fromIndex < toIndex) {
      return 'bottom';
    }

    return 'top';
  };

  const dragRowProps = (id: number): DragRowProps => ({
    draggable: true,
    dragging: dragId === id,
    dropEdge: toDropEdge(id),
    onDragStart: (e) => {
      /* 파이어폭스는 옮길 값을 넣어야 끌기가 시작된다 */
      e.dataTransfer.setData('text/plain', String(id));
      e.dataTransfer.effectAllowed = 'move';
      setDragId(id);
    },
    onDragOver: (e) => {
      /* 기본 동작을 막아야 이 줄에 놓을 수 있다 */
      e.preventDefault();
      setOverId(id);
    },
    onDrop: (e) => {
      e.preventDefault();
      moveTo(id);
      clearDrag();
    },
    onDragEnd: clearDrag,
  });

  const resetOrder = () => {
    setOrderIds(null);
  };

  return { sortedItems, changed, dragRowProps, resetOrder };
};

export default useDragSort;
