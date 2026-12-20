import { cn } from 'cn';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PaginationEllipsis } from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

/** 分页水平对齐方式 */
export type ProPaginationAlign = 'left' | 'center' | 'right';

/** 分页尺寸 */
export type ProPaginationSize = 'default' | 'sm';

export type ProPaginationProps = {
  align?: ProPaginationAlign;
  className?: string;
  current: number;
  disabled?: boolean;
  hideOnSinglePage?: boolean;
  onChange?: (page: number, pageSize: number) => void;
  pageSize: number;
  pageSizeOptions?: number[];
  showQuickJumper?: boolean;
  showSizeChanger?: boolean;
  showTotal?: boolean | ((total: number, range: [number, number]) => React.ReactNode);
  size?: ProPaginationSize;
  total: number;
};

/** 默认每页条数选项 */
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

/** 对齐方式到 flex 主轴类名映射 */
const ALIGN_CLASS_MAP: Record<ProPaginationAlign, string> = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
};

const defaultShowTotal = (total: number, [start, end]: [number, number]) =>
  `第 ${start}-${end} 条/总共 ${total} 条`;

type PageItem = number | 'prev-ellipsis' | 'next-ellipsis';

/** 生成固定最多 7 个槽位的页码序列，避免翻页时按钮区域宽度抖动 */
function buildPageItems(current: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, 'next-ellipsis', totalPages];
  }
  if (current >= totalPages - 3) {
    return [
      1,
      'prev-ellipsis',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [1, 'prev-ellipsis', current - 1, current, current + 1, 'next-ellipsis', totalPages];
}

export function ProPagination({
  align = 'right',
  className,
  current,
  disabled = false,
  hideOnSinglePage = false,
  onChange,
  pageSize,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  showQuickJumper = false,
  showSizeChanger = true,
  showTotal = true,
  size = 'default',
  total,
}: ProPaginationProps) {
  const [jumpValue, setJumpValue] = useState('');

  const safeTotal = Math.max(0, total);
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(safeTotal / safePageSize));
  const page = Math.min(Math.max(1, current), totalPages);

  if (hideOnSinglePage && totalPages <= 1) return null;

  const isSmall = size === 'sm';
  const start = safeTotal === 0 ? 0 : (page - 1) * safePageSize + 1;
  const end = Math.min(safeTotal, page * safePageSize);
  const items = buildPageItems(page, totalPages);
  const prevDisabled = disabled || page <= 1;
  const nextDisabled = disabled || page >= totalPages;

  const normalizedPageSizeOptions = pageSizeOptions.includes(safePageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, safePageSize].toSorted((a, b) => a - b);

  const goTo = (target: number) => {
    if (disabled) return;
    const next = Math.min(Math.max(1, target), totalPages);
    if (next === page) return;
    onChange?.(next, safePageSize);
  };

  const handlePageSizeChange = (nextSize: number) => {
    if (disabled || !Number.isFinite(nextSize) || nextSize === safePageSize) return;
    onChange?.(1, nextSize);
  };

  const handleJumpCommit = () => {
    if (disabled) return;
    const trimmed = jumpValue.trim();
    setJumpValue('');
    if (!trimmed) return;
    const parsed = Number.parseInt(trimmed, 10);
    if (Number.isNaN(parsed)) return;
    goTo(parsed);
  };

  const totalContent =
    showTotal === false
      ? null
      : typeof showTotal === 'function'
        ? showTotal(safeTotal, [start, end])
        : defaultShowTotal(safeTotal, [start, end]);

  return (
    <nav
      aria-label="分页导航"
      data-slot="pro-pagination"
      data-size={size}
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-2',
        isSmall ? 'text-xs' : 'text-sm',
        ALIGN_CLASS_MAP[align],
        className,
      )}
    >
      {totalContent !== null ? (
        <span className="text-muted-foreground tabular-nums">{totalContent}</span>
      ) : null}

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size={isSmall ? 'icon-sm' : 'icon'}
          aria-label="上一页"
          disabled={prevDisabled}
          onClick={() => goTo(page - 1)}
          className="text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft />
        </Button>

        {items.map((item, idx) => {
          if (item === 'prev-ellipsis' || item === 'next-ellipsis') {
            return (
              <PaginationEllipsis
                key={`${item}-${idx}`}
                className={cn('text-muted-foreground', isSmall && 'size-7')}
              />
            );
          }

          const isActive = item === page;
          return (
            <Button
              key={item}
              type="button"
              variant={isActive ? 'outline' : 'ghost'}
              size={size}
              data-slot="pro-pagination-page"
              data-active={isActive || undefined}
              aria-current={isActive ? 'page' : undefined}
              disabled={disabled}
              onClick={() => goTo(item)}
              className={cn(
                'min-w-8 px-1.5 tabular-nums',
                isSmall && 'min-w-7 text-xs',
                !isActive && 'font-normal',
              )}
            >
              {item}
            </Button>
          );
        })}

        <Button
          type="button"
          variant="ghost"
          size={isSmall ? 'icon-sm' : 'icon'}
          aria-label="下一页"
          disabled={nextDisabled}
          onClick={() => goTo(page + 1)}
          className="text-muted-foreground hover:text-foreground"
        >
          <ChevronRight />
        </Button>
      </div>

      {showSizeChanger ? (
        <Select
          items={normalizedPageSizeOptions.map((n) => ({ value: String(n), label: `${n} 条/页` }))}
          value={String(safePageSize)}
          disabled={disabled}
          onValueChange={(v) => handlePageSizeChange(Number(v))}
        >
          <SelectTrigger
            size={size}
            className={cn('min-w-28 tabular-nums', isSmall && 'min-w-25 text-xs')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" className="w-auto min-w-(--anchor-width) rounded-lg">
            <SelectGroup>
              {normalizedPageSizeOptions.map((n) => (
                <SelectItem
                  key={n}
                  value={String(n)}
                  className={cn(
                    'rounded-md py-1.5 pr-7 pl-2 tabular-nums',
                    isSmall && 'py-1 text-xs',
                  )}
                >
                  {n} 条/页
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ) : null}

      {showQuickJumper ? (
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span>跳至</span>
          <Input
            type="text"
            inputMode="numeric"
            aria-label="跳转页码"
            value={jumpValue}
            disabled={disabled}
            onChange={(e) => setJumpValue(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleJumpCommit();
              }
            }}
            onBlur={handleJumpCommit}
            className={cn(
              'w-12 px-2 text-center text-foreground tabular-nums',
              isSmall && 'h-7 w-10 rounded-md px-1.5 text-xs md:text-xs',
            )}
          />
          <span>页</span>
        </div>
      ) : null}
    </nav>
  );
}
