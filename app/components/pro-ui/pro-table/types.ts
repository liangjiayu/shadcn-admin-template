import type { Row, RowData, Table, TableOptions } from '@tanstack/react-table';
import type React from 'react';

/** 选择列默认 ID */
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

/** 纯视图层组件属性，消费 TanStack Table 实例 */
export type ProTableViewProps<T> = {
  bordered?: boolean;
  className?: string;
  empty?: React.ReactNode;
  loading?: boolean;
  onRow?: (row: Row<T>) => React.ComponentProps<'tr'>;
  scroll?: ProTableScroll;
  size?: ProTableSize;
  table: Table<T>;
};

/** 开箱即用表格属性：原生继承 TanStack TableOptions，叠加视图层配置 */
export type ProTableProps<T> = Omit<TableOptions<T>, 'getCoreRowModel'> & {
  /** 空值单元格占位内容（仅作用于未自定义 cell 且值为 null / undefined / '' 的单元格），默认 '-'，传 null 关闭 */
  emptyCell?: React.ReactNode;
  getCoreRowModel?: TableOptions<T>['getCoreRowModel'];
} & Omit<ProTableViewProps<T>, 'table'>;
