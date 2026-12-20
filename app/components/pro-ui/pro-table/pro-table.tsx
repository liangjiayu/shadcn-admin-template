import {
  type CellContext,
  getCoreRowModel as defaultGetCoreRowModel,
  getSortedRowModel as defaultGetSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useRef } from 'react';

import { ProTableView } from './table-view';
import type { ProTableProps } from './types';

export function ProTable<T>({
  bordered,
  className,
  empty,
  emptyCell = '-',
  loading,
  onRow,
  scroll,
  size,
  getCoreRowModel,
  getSortedRowModel,
  ...tableOptions
}: ProTableProps<T>) {
  const shouldUseClientSorting =
    !tableOptions.manualSorting && tableOptions.enableSorting !== false;

  // TanStack Table 仅在 columns 引用变化时重建列实例，通过 ref 保证 emptyCell 动态更新生效
  const emptyCellRef = useRef(emptyCell);
  emptyCellRef.current = emptyCell;

  const defaultCell = ({ renderValue }: CellContext<T, unknown>) => {
    const value = renderValue();
    if (value === null || value === undefined || value === '') {
      return emptyCellRef.current;
    }
    return typeof value === 'string' || typeof value === 'number'
      ? value
      : (value.toString?.() ?? null);
  };

  const table = useReactTable({
    ...tableOptions,
    defaultColumn: {
      enableSorting: false,
      cell: defaultCell,
      ...tableOptions.defaultColumn,
    },
    getCoreRowModel: getCoreRowModel ?? defaultGetCoreRowModel(),
    getSortedRowModel:
      getSortedRowModel ?? (shouldUseClientSorting ? defaultGetSortedRowModel() : undefined),
  });

  return (
    <ProTableView
      table={table}
      bordered={bordered}
      className={className}
      empty={empty}
      loading={loading}
      onRow={onRow}
      scroll={scroll}
      size={size}
    />
  );
}
