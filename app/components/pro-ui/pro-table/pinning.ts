import type { Column, ColumnPinningState } from '@tanstack/react-table';
import { cn } from 'cn';
import { type CSSProperties, type RefObject, useEffect, useState } from 'react';

import { SELECTION_COLUMN_ID } from './types';

type ScrollShadowState = {
  canScrollLeft: boolean;
  canScrollRight: boolean;
};

const SCROLL_TOLERANCE = 1;

/** 监听横向滚动容器的左右溢出状态，用于按需渲染固定列边缘阴影 */
export function useScrollShadow(
  containerRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
): ScrollShadowState {
  const [shadow, setShadow] = useState<ScrollShadowState>({
    canScrollLeft: false,
    canScrollRight: false,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!enabled || !el) {
      setShadow((prev) =>
        prev.canScrollLeft || prev.canScrollRight
          ? { canScrollLeft: false, canScrollRight: false }
          : prev,
      );
      return;
    }

    const update = () => {
      const canScrollLeft = el.scrollLeft > SCROLL_TOLERANCE;
      const canScrollRight = el.scrollLeft + el.clientWidth < el.scrollWidth - SCROLL_TOLERANCE;
      setShadow((prev) =>
        prev.canScrollLeft === canScrollLeft && prev.canScrollRight === canScrollRight
          ? prev
          : { canScrollLeft, canScrollRight },
      );
    };

    update();
    el.addEventListener('scroll', update, { passive: true });

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(update);
      observer.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [containerRef, enabled]);

  return shadow;
}

/** 当自动注入选择列且存在左固定列时，将选择列自动补位到左固定首位，防止被业务列反超 */
export function resolveColumnPinning(
  columnPinning: ColumnPinningState,
  autoInjectedSelection: boolean,
): ColumnPinningState {
  if (!autoInjectedSelection) return columnPinning;

  const left = columnPinning.left ?? [];
  const right = columnPinning.right ?? [];
  if (
    left.length === 0 ||
    left.includes(SELECTION_COLUMN_ID) ||
    right.includes(SELECTION_COLUMN_ID)
  ) {
    return columnPinning;
  }

  return {
    ...columnPinning,
    left: [SELECTION_COLUMN_ID, ...left],
  };
}

type PinnedCellOptions = {
  canScrollLeft: boolean;
  canScrollRight: boolean;
  isHeader: boolean;
};

/** 计算固定列（或普通带宽度列）的粘性定位样式、背景覆盖与边缘阴影类名 */
export function getPinnedCellProps<T>(
  column: Column<T, unknown>,
  { canScrollLeft, canScrollRight, isHeader }: PinnedCellOptions,
): {
  className: string;
  dataPinned?: 'left' | 'right';
  style?: CSSProperties;
} {
  const pinned = column.getIsPinned();

  if (!pinned) {
    const size = column.columnDef.size;
    return {
      className: '',
      style: size != null ? { width: size } : undefined,
    };
  }

  const colSize = column.getSize();
  const isLastLeft = pinned === 'left' && column.getIsLastColumn('left');
  const isFirstRight = pinned === 'right' && column.getIsFirstColumn('right');

  const style: CSSProperties = {
    position: 'sticky',
    left: pinned === 'left' ? column.getStart('left') : undefined,
    right: pinned === 'right' ? column.getAfter('right') : undefined,
    width: colSize,
    minWidth: colSize,
    maxWidth: colSize,
  };

  const className = cn(
    isHeader
      ? 'z-30 bg-muted'
      : 'z-10 bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted',
    isLastLeft &&
      canScrollLeft &&
      'after:pointer-events-none after:absolute after:top-0 after:-right-3 after:bottom-0 after:w-3 after:shadow-[inset_10px_0_8px_-8px_rgba(0,0,0,0.12)] dark:after:shadow-[inset_10px_0_8px_-8px_rgba(0,0,0,0.45)]',
    isFirstRight &&
      canScrollRight &&
      'before:pointer-events-none before:absolute before:top-0 before:bottom-0 before:-left-3 before:w-3 before:shadow-[inset_-10px_0_8px_-8px_rgba(0,0,0,0.12)] dark:before:shadow-[inset_-10px_0_8px_-8px_rgba(0,0,0,0.45)]',
  );

  return {
    className,
    dataPinned: pinned,
    style,
  };
}
