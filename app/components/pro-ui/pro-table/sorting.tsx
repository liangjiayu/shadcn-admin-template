import type { Header } from '@tanstack/react-table';
import { cn } from 'cn';
import type React from 'react';

type SortableHeaderProps<T> = {
  children: React.ReactNode;
  header: Header<T, unknown>;
};

/** 为可排序表头提供紧凑点击热区及上下实心双三角指示器 */
export function SortableHeader<T>({ children, header }: SortableHeaderProps<T>) {
  const sorted = header.column.getIsSorted();

  return (
    <button
      type="button"
      onClick={header.column.getToggleSortingHandler()}
      className="group/sort -mx-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-1.5 py-1 transition-colors outline-none hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span>{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 10 14"
        className="h-3.5 w-2.5 shrink-0"
        fill="currentColor"
      >
        <path
          d="M5 1.5L8.5 5.5H1.5L5 1.5Z"
          className={cn(
            'transition-colors',
            sorted === 'asc'
              ? 'text-primary'
              : 'text-muted-foreground/35 group-hover/sort:text-muted-foreground/65',
          )}
        />
        <path
          d="M5 12.5L8.5 8.5H1.5L5 12.5Z"
          className={cn(
            'transition-colors',
            sorted === 'desc'
              ? 'text-primary'
              : 'text-muted-foreground/35 group-hover/sort:text-muted-foreground/65',
          )}
        />
      </svg>
    </button>
  );
}
