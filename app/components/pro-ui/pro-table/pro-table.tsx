import {
  type ColumnPinningState,
  flexRender,
  getCoreRowModel,
  type OnChangeFn,
  type RowSelectionState,
  useReactTable,
} from '@tanstack/react-table';
import { cn } from 'cn';
import { type CSSProperties, useMemo, useRef, useState } from 'react';

import { Spinner } from '@/components/ui/spinner';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { getPinnedCellProps, resolveColumnPinning, useScrollShadow } from './pinning';
import { createSelectionColumn, hasSelectionColumn } from './selection-column';
import type { ProTableAlign, ProTableProps, ProTableSize } from './types';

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

const EMPTY_PINNING: ColumnPinningState = {};

export function ProTable<T>({
  bordered = false,
  className,
  columnPinning,
  columns,
  data,
  emptyText = '暂无数据',
  enableMultiRowSelection = true,
  enableRowSelection = false,
  getRowId,
  loading = false,
  onColumnPinningChange,
  onRow,
  onRowSelectionChange,
  rowSelection,
  scroll,
  size = 'md',
}: ProTableProps<T>) {
  const [internalRowSelection, setInternalRowSelection] = useState<RowSelectionState>({});
  const [internalColumnPinning, setInternalColumnPinning] =
    useState<ColumnPinningState>(EMPTY_PINNING);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const isSelectionEnabled = Boolean(enableRowSelection);
  const isSingleSelect = enableMultiRowSelection === false;
  const shouldAutoInjectSelection = useMemo(
    () => isSelectionEnabled && !hasSelectionColumn(columns),
    [columns, isSelectionEnabled],
  );

  const resolvedColumns = useMemo(() => {
    if (!shouldAutoInjectSelection) return columns;
    return [createSelectionColumn<T>(isSingleSelect), ...columns];
  }, [columns, isSingleSelect, shouldAutoInjectSelection]);

  const rawColumnPinning = columnPinning ?? internalColumnPinning;
  const resolvedPinning = useMemo(
    () => resolveColumnPinning(rawColumnPinning, shouldAutoInjectSelection),
    [rawColumnPinning, shouldAutoInjectSelection],
  );

  const resolvedRowSelection = rowSelection ?? internalRowSelection;

  const handleRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    if (rowSelection === undefined) {
      setInternalRowSelection(updater);
    }
    onRowSelectionChange?.(updater);
  };

  const handleColumnPinningChange: OnChangeFn<ColumnPinningState> = (updater) => {
    if (columnPinning === undefined) {
      setInternalColumnPinning(updater);
    }
    onColumnPinningChange?.(updater);
  };

  const table = useReactTable({
    data,
    columns: resolvedColumns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: getRowId ?? ((row, index) => String((row as { id?: string | number })?.id ?? index)),
    enableRowSelection,
    enableMultiRowSelection,
    state: {
      rowSelection: resolvedRowSelection,
      columnPinning: resolvedPinning,
    },
    onRowSelectionChange: handleRowSelectionChange,
    onColumnPinningChange: handleColumnPinningChange,
  });

  const hasPinnedColumns =
    (resolvedPinning.left?.length ?? 0) > 0 || (resolvedPinning.right?.length ?? 0) > 0;
  const { canScrollLeft, canScrollRight } = useScrollShadow(scrollContainerRef, hasPinnedColumns);

  const rows = table.getRowModel().rows;
  const visibleColCount = table.getVisibleLeafColumns().length;
  const hasVerticalScroll = scroll?.y != null;

  const tableStyle: CSSProperties | undefined =
    scroll?.x !== undefined && scroll.x !== true ? { minWidth: scroll.x } : undefined;

  return (
    <div
      data-slot="pro-table"
      aria-busy={loading || undefined}
      className={cn('relative overflow-hidden rounded-md border', className)}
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
            'caption-bottom text-sm',
            scroll?.x === true ? 'w-max min-w-full' : 'w-full',
          )}
        >
          <TableHeader className={cn('bg-muted', hasVerticalScroll && 'sticky top-0 z-20')}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => {
                  const meta = header.column.columnDef.meta;
                  const align = meta?.align ?? 'left';
                  const pinnedProps = getPinnedCellProps(header.column, {
                    isHeader: true,
                    canScrollLeft,
                    canScrollRight,
                  });

                  return (
                    <TableHead
                      key={header.id}
                      data-pinned={pinnedProps.dataPinned}
                      style={pinnedProps.style}
                      className={cn(
                        SIZE_HEAD_CLASS[size],
                        ALIGN_CLASS[align],
                        bordered && 'border-r last:border-r-0',
                        pinnedProps.className,
                        meta?.headerClassName,
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={visibleColCount}
                  className="h-24 text-center text-muted-foreground"
                >
                  {emptyText}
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
                        isHeader: false,
                        canScrollLeft,
                        canScrollRight,
                      });
                      const content = flexRender(cell.column.columnDef.cell, cell.getContext());

                      let renderedContent = content;
                      if (meta?.ellipsis) {
                        const rawValue = cell.getValue();
                        const title =
                          typeof rawValue === 'string' || typeof rawValue === 'number'
                            ? String(rawValue)
                            : undefined;
                        const colSize = cell.column.columnDef.size;
                        renderedContent = (
                          <div
                            title={title}
                            style={colSize != null ? { maxWidth: colSize } : undefined}
                            className={cn('truncate', colSize == null && 'max-w-60')}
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
