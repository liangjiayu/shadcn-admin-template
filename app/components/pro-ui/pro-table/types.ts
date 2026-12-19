import type {
  ColumnDef,
  ColumnPinningState,
  OnChangeFn,
  Row,
  RowData,
  RowSelectionState,
} from '@tanstack/react-table';
import type React from 'react';

/** 自动注入的选择列默认 ID */
export const SELECTION_COLUMN_ID = 'select';

/** 列对齐方式 */
export type ProTableAlign = 'left' | 'center' | 'right';

/** 表格尺寸密度 */
export type ProTableSize = 'sm' | 'md' | 'lg';

/** 表格横纵滚动配置 */
export type ProTableScroll = {
  /** 横向最小宽度（触发横向滚动）；true 表示按内容自然撑开 */
  x?: number | string | true;
  /** 纵向最大高度（超出后内部滚动并自动吸顶表头） */
  y?: number | string;
};

/** 扩展到 TanStack ColumnMeta 的列级展示配置 */
export type ProTableColumnMeta = {
  /** 单元格对齐方式，默认 'left' */
  align?: ProTableAlign;
  /** 自定义表体单元格类名 */
  className?: string;
  /** 是否单行省略超长文本，基础文本/数字自动附加原生 title 提示 */
  ellipsis?: boolean;
  /** 自定义表头单元格类名 */
  headerClassName?: string;
};

declare module '@tanstack/react-table' {
  // TypeScript 模块声明合并要求使用 interface
  interface ColumnMeta<TData extends RowData, TValue> extends ProTableColumnMeta {}
}

export type ProTableProps<T> = {
  bordered?: boolean;
  className?: string;
  columnPinning?: ColumnPinningState;
  columns: ColumnDef<T, any>[];
  data: T[];
  emptyText?: React.ReactNode;
  enableMultiRowSelection?: boolean | ((row: Row<T>) => boolean);
  enableRowSelection?: boolean | ((row: Row<T>) => boolean);
  getRowId?: (row: T, index: number) => string;
  loading?: boolean;
  onColumnPinningChange?: OnChangeFn<ColumnPinningState>;
  onRow?: (row: Row<T>) => React.ComponentProps<'tr'>;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  rowSelection?: RowSelectionState;
  scroll?: ProTableScroll;
  size?: ProTableSize;
};
