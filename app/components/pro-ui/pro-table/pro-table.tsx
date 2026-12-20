import {
  getCoreRowModel as defaultGetCoreRowModel,
  getSortedRowModel as defaultGetSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';

import { ProTableView } from './table-view';
import type { ProTableProps } from './types';

export function ProTable<T>({
  bordered,
  className,
  empty,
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

  const table = useReactTable({
    ...tableOptions,
    defaultColumn: {
      enableSorting: false,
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
