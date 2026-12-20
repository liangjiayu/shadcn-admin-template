import { flexRender } from '@tanstack/react-table';
import { cn } from 'cn';
import { Inbox } from 'lucide-react';
import { type CSSProperties, useRef } from 'react';

import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Spinner } from '@/components/ui/spinner';
import {
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { getPinnedCellProps, useScrollShadow } from './pinning';
import { SortableHeader } from './sorting';
import type { ProTableAlign, ProTableSize, ProTableViewProps } from './types';

/** 尺寸密度对应的表头样式 */
const SIZE_HEAD_CLASS: Record<ProTableSize, string> = {
  sm: 'h-8 px-2 text-xs',
  md: 'h-10 px-3 text-sm',
  lg: 'h-12 px-4 text-sm',
};

/** 尺寸密度对应的单元格样式 */
const SIZE_CELL_CLASS: Record<ProTableSize, string> = {
  sm: 'px-2 py-1.5 text-xs',
  md: 'px-3 py-2.5 text-sm',
  lg: 'px-4 py-3.5 text-sm',
};

/** 对齐方式对应的文本对齐类名 */
const ALIGN_CLASS: Record<ProTableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

function DefaultEmpty() {
  return (
    <Empty className="gap-2 py-8">
      <EmptyHeader className="gap-1.5">
        <EmptyMedia variant="icon" className="mb-0">
          <Inbox />
        </EmptyMedia>
        <EmptyTitle className="font-normal text-muted-foreground">暂无数据</EmptyTitle>
      </EmptyHeader>
    </Empty>
  );
}

export function ProTableView<T>({
  bordered = false,
  className,
  empty,
  loading = false,
  onRow,
  scroll,
  size = 'md',
  table,
}: ProTableViewProps<T>) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const columnPinning = table.getState().columnPinning;
  const hasPinnedColumns =
    (columnPinning.left?.length ?? 0) > 0 || (columnPinning.right?.length ?? 0) > 0;
  const { canScrollLeft, canScrollRight } = useScrollShadow(scrollContainerRef, hasPinnedColumns);

  const rows = table.getRowModel().rows;
  const visibleColCount = Math.max(1, table.getVisibleLeafColumns().length);
  const hasVerticalScroll = scroll?.y != null;
  const footerGroups = table.getFooterGroups();
  const hasFooter = footerGroups.some((group) =>
    group.headers.some((header) => !header.isPlaceholder && header.column.columnDef.footer != null),
  );

  const tableStyle: CSSProperties | undefined =
    scroll?.x !== undefined && scroll.x !== true ? { minWidth: scroll.x } : undefined;

  return (
    <div
      data-slot="pro-table"
      aria-busy={loading || undefined}
      className={cn(
        '@container relative overflow-hidden rounded-lg border',
        hasPinnedColumns && 'bg-(--pro-table-bg,var(--background))',
        className,
      )}
    >
      <div
        ref={scrollContainerRef}
        data-slot="table-container"
        style={hasVerticalScroll ? { maxHeight: scroll.y } : undefined}
        className={cn('relative w-full overflow-x-auto', hasVerticalScroll && 'overflow-y-auto')}
      >
        <table
          data-slot="table"
          style={tableStyle}
          className={cn(
            'caption-bottom border-separate border-spacing-0 text-sm',
            scroll?.x === true ? 'w-max min-w-full' : 'w-full',
          )}
        >
          <TableHeader
            className={cn(
              'bg-muted [&_th]:border-b [&_tr]:border-b-0',
              hasVerticalScroll && 'sticky top-0 z-20',
            )}
          >
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => {
                  const meta = header.column.columnDef.meta;
                  const align = meta?.align ?? 'left';
                  const pinnedProps =
                    header.colSpan === 1
                      ? getPinnedCellProps(header.column, {
                          section: 'header',
                          canScrollLeft,
                          canScrollRight,
                        })
                      : undefined;

                  const canSort = !header.isPlaceholder && header.column.getCanSort();
                  const sorted = canSort ? header.column.getIsSorted() : false;
                  const ariaSort =
                    sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined;

                  const headerContent = header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext());

                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan > 1 ? header.colSpan : undefined}
                      aria-sort={ariaSort}
                      data-pinned={pinnedProps?.dataPinned}
                      style={pinnedProps?.style}
                      className={cn(
                        SIZE_HEAD_CLASS[size],
                        ALIGN_CLASS[align],
                        bordered && 'border-r last:border-r-0',
                        pinnedProps?.className,
                        meta?.headerClassName,
                      )}
                    >
                      {canSort ? (
                        <SortableHeader header={header}>{headerContent}</SortableHeader>
                      ) : (
                        headerContent
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody className="[&_td]:border-b [&_tr]:border-b-0 [&_tr:last-child_td]:border-b-0">
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={visibleColCount}
                  className={cn(
                    'text-center text-muted-foreground',
                    loading
                      ? 'h-36 p-0'
                      : empty === undefined || scroll?.x != null
                        ? 'p-0'
                        : 'h-24',
                  )}
                >
                  {loading ? null : scroll?.x != null ? (
                    <div
                      className={cn(
                        'sticky left-0 w-[100cqi]',
                        empty !== undefined && 'flex h-24 items-center justify-center px-2',
                      )}
                    >
                      {empty !== undefined ? empty : <DefaultEmpty />}
                    </div>
                  ) : empty !== undefined ? (
                    empty
                  ) : (
                    <DefaultEmpty />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => {
                const rowProps = onRow?.(row);
                const isSelected = row.getIsSelected();

                return (
                  <TableRow
                    key={row.id}
                    {...rowProps}
                    data-state={isSelected ? 'selected' : undefined}
                    className={cn('group/row', rowProps?.className)}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const meta = cell.column.columnDef.meta;
                      const align = meta?.align ?? 'left';
                      const pinnedProps = getPinnedCellProps(cell.column, {
                        section: 'body',
                        canScrollLeft,
                        canScrollRight,
                      });
                      const content = flexRender(cell.column.columnDef.cell, cell.getContext());

                      let renderedContent = content;
                      if (meta?.ellipsis) {
                        const rawValue = cell.getValue();
                        const title =
                          (typeof rawValue === 'string' && rawValue !== '') ||
                          typeof rawValue === 'number'
                            ? String(rawValue)
                            : undefined;
                        const colSize = cell.column.columnDef.size;
                        renderedContent = (
                          <div
                            title={title}
                            style={colSize != null ? { maxWidth: colSize } : undefined}
                            className={cn(
                              'truncate',
                              colSize == null && 'max-w-60',
                              align === 'center' && 'mx-auto',
                              align === 'right' && 'ml-auto',
                            )}
                          >
                            {content}
                          </div>
                        );
                      }

                      return (
                        <TableCell
                          key={cell.id}
                          data-pinned={pinnedProps.dataPinned}
                          style={pinnedProps.style}
                          className={cn(
                            SIZE_CELL_CLASS[size],
                            ALIGN_CLASS[align],
                            bordered && 'border-r last:border-r-0',
                            pinnedProps.className,
                            meta?.className,
                          )}
                        >
                          {renderedContent}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })
            )}
          </TableBody>

          {hasFooter && rows.length > 0 ? (
            <TableFooter
              className={cn(
                'border-t-0 bg-muted font-medium [&_tr]:border-b-0 [&_tr:first-child_td]:border-t [&_tr:not(:last-child)_td]:border-b',
                hasVerticalScroll && 'sticky bottom-0 z-20',
              )}
            >
              {footerGroups.map((footerGroup) => (
                <TableRow key={footerGroup.id} className="hover:bg-transparent">
                  {footerGroup.headers.map((header) => {
                    const meta = header.column.columnDef.meta;
                    const align = meta?.align ?? 'left';
                    const pinnedProps =
                      header.colSpan === 1
                        ? getPinnedCellProps(header.column, {
                            section: 'footer',
                            canScrollLeft,
                            canScrollRight,
                          })
                        : undefined;

                    return (
                      <TableCell
                        key={header.id}
                        colSpan={header.colSpan > 1 ? header.colSpan : undefined}
                        data-pinned={pinnedProps?.dataPinned}
                        style={pinnedProps?.style}
                        className={cn(
                          SIZE_CELL_CLASS[size],
                          ALIGN_CLASS[align],
                          bordered && 'border-r last:border-r-0',
                          pinnedProps?.className,
                          meta?.className,
                        )}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.footer, header.getContext())}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableFooter>
          ) : null}
        </table>
      </div>

      {loading ? (
        <div
          data-slot="pro-table-loading"
          className="absolute inset-0 z-40 flex items-center justify-center bg-background/60 backdrop-blur-[1px]"
        >
          <Spinner className="size-5 text-muted-foreground" />
        </div>
      ) : null}
    </div>
  );
}
