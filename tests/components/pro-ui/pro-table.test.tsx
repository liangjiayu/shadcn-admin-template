import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import {
  ProTable,
  ProTableView,
  SELECTION_COLUMN_ID,
  createSelectionColumn,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from '@/components/pro-ui';

type RowItem = {
  id: number;
  name: string;
  role: string;
  bio: string;
  score: number;
};

const baseColumns: ColumnDef<RowItem>[] = [
  { accessorKey: 'name', header: '姓名', size: 160 },
  {
    accessorKey: 'role',
    header: '角色',
    cell: ({ row }) => <span>{`[${row.original.role}]`}</span>,
  },
  { accessorKey: 'score', header: '分数', size: 100 },
];

const rows: RowItem[] = [
  { id: 10, name: '张三', role: '管理员', bio: '负责系统权限与核心配置维护', score: 86 },
  { id: 20, name: '李四', role: '编辑', bio: '负责内容审核与发布流程', score: 98 },
  { id: 30, name: '王五', role: '访客', bio: '只读权限成员', score: 72 },
];

function ControlledSelectionDemo() {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({ '10': true });
  const columns = [createSelectionColumn<RowItem>(), ...baseColumns];

  return (
    <div>
      <div data-testid="selected-keys">{Object.keys(rowSelection).join(',')}</div>
      <ProTable
        columns={columns}
        data={rows}
        getRowId={(row) => String(row.id)}
        state={{ rowSelection }}
        onRowSelectionChange={setRowSelection}
      />
    </div>
  );
}

function ManualSortingDemo() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const columns: ColumnDef<RowItem>[] = [
    { accessorKey: 'name', header: '姓名' },
    { accessorKey: 'score', header: '分数', enableSorting: true },
  ];

  return (
    <div>
      <div data-testid="sorting-state">{JSON.stringify(sorting)}</div>
      <ProTable
        columns={columns}
        data={rows}
        manualSorting
        state={{ sorting }}
        onSortingChange={setSorting}
      />
    </div>
  );
}

function CustomTableViewDemo() {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({ score: false });
  const table = useReactTable({
    data: rows.slice(0, 1),
    columns: baseColumns,
    getCoreRowModel: getCoreRowModel(),
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility,
  });

  return (
    <div>
      <button type="button" onClick={() => setColumnVisibility({ score: true })}>
        显示分数
      </button>
      <ProTableView table={table} />
    </div>
  );
}

describe('ProTable', () => {
  it('renders headers, column sizes, custom cells, grouped header colSpan, and default index row id', () => {
    const groupedColumns: ColumnDef<RowItem>[] = [
      {
        id: 'basic',
        header: '基础信息',
        columns: [
          { accessorKey: 'name', header: '姓名', size: 160 },
          {
            accessorKey: 'role',
            header: '角色',
            cell: ({ row }) => <span>{`[${row.original.role}]`}</span>,
          },
        ],
      },
      { accessorKey: 'score', header: '分数', size: 100 },
    ];

    const { container } = render(
      <ProTable columns={groupedColumns} data={rows} onRow={(row) => ({ id: `row-${row.id}` })} />,
    );

    const groupHeader = screen.getByRole('columnheader', { name: '基础信息' });
    expect(groupHeader).toHaveAttribute('colspan', '2');

    const nameHeader = screen.getByRole('columnheader', { name: '姓名' });
    expect(nameHeader).toHaveStyle({ width: '160px' });

    const bodyRows = container.querySelectorAll('tbody tr');
    expect(bodyRows).toHaveLength(3);
    // 跟随 TanStack 默认行 ID（索引字符串）
    expect(bodyRows[0]).toHaveAttribute('id', 'row-0');
    expect(screen.getByText('[管理员]')).toBeInTheDocument();
  });

  it('supports column meta align, ellipsis with native title, and custom classes', () => {
    const columns: ColumnDef<RowItem>[] = [
      {
        accessorKey: 'name',
        header: '姓名',
        meta: { headerClassName: 'custom-th', className: 'custom-td' },
      },
      {
        accessorKey: 'bio',
        header: '简介',
        size: 120,
        meta: { ellipsis: true },
      },
      {
        accessorKey: 'score',
        header: '分数',
        meta: { align: 'right' },
      },
    ];

    render(<ProTable columns={columns} data={rows.slice(0, 1)} />);

    const nameTh = screen.getByRole('columnheader', { name: '姓名' });
    expect(nameTh).toHaveClass('custom-th');
    expect(screen.getByText('张三').closest('td')).toHaveClass('custom-td');

    const scoreTh = screen.getByRole('columnheader', { name: '分数' });
    expect(scoreTh).toHaveClass('text-right');
    expect(screen.getByText('86').closest('td')).toHaveClass('text-right');

    const bioText = screen.getByText('负责系统权限与核心配置维护');
    expect(bioText).toHaveClass('truncate');
    expect(bioText).toHaveAttribute('title', '负责系统权限与核心配置维护');
    expect(bioText).toHaveStyle({ maxWidth: '120px' });
  });

  it('disables sorting by default, enables per-column sorting, and supports defaultColumn override', async () => {
    const user = userEvent.setup();
    const columns: ColumnDef<RowItem>[] = [
      { accessorKey: 'name', header: '姓名' },
      { accessorKey: 'score', header: '分数', enableSorting: true },
    ];

    const { container, unmount } = render(<ProTable columns={columns} data={rows} />);

    // 未声明 enableSorting 的列默认关闭排序
    const nameTh = screen.getByRole('columnheader', { name: '姓名' });
    expect(within(nameTh).queryByRole('button')).not.toBeInTheDocument();

    const scoreTh = screen.getByRole('columnheader', { name: '分数' });
    const sortBtn = within(scoreTh).getByRole('button', { name: '分数' });

    const getOrder = () =>
      Array.from(container.querySelectorAll('tbody tr')).map((tr) => tr.children[0].textContent);

    expect(getOrder()).toEqual(['张三', '李四', '王五']);

    // TanStack 对数字列首次点击默认降序，第二次升序，第三次还原
    await user.click(sortBtn);
    expect(scoreTh).toHaveAttribute('aria-sort', 'descending');
    expect(getOrder()).toEqual(['李四', '张三', '王五']);

    await user.click(sortBtn);
    expect(scoreTh).toHaveAttribute('aria-sort', 'ascending');
    expect(getOrder()).toEqual(['王五', '张三', '李四']);

    await user.click(sortBtn);
    expect(scoreTh).not.toHaveAttribute('aria-sort');
    expect(getOrder()).toEqual(['张三', '李四', '王五']);

    unmount();

    // 通过 defaultColumn 可整表开启默认排序
    render(<ProTable columns={columns} data={rows} defaultColumn={{ enableSorting: true }} />);
    const nextNameTh = screen.getByRole('columnheader', { name: '姓名' });
    expect(within(nextNameTh).getByRole('button', { name: '姓名' })).toBeInTheDocument();
  });

  it('supports manualSorting without mutating row order on the client', async () => {
    const user = userEvent.setup();
    const { container } = render(<ManualSortingDemo />);

    const scoreTh = screen.getByRole('columnheader', { name: '分数' });
    await user.click(within(scoreTh).getByRole('button', { name: '分数' }));

    expect(screen.getByTestId('sorting-state')).toHaveTextContent('[{"id":"score","desc":true}]');
    const order = Array.from(container.querySelectorAll('tbody tr')).map(
      (tr) => tr.children[0].textContent,
    );
    expect(order).toEqual(['张三', '李四', '王五']);
  });

  it('supports explicit createSelectionColumn with multi-select, indeterminate, disabled rows, and no row click bubbling', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const columns = [createSelectionColumn<RowItem>(), ...baseColumns];

    render(
      <ProTable
        columns={columns}
        data={rows}
        enableRowSelection={(row) => row.original.id !== 20}
        onRow={(row) => ({ onClick: () => onRowClick(row.original.id) })}
      />,
    );

    const selectAll = screen.getByRole('checkbox', { name: '全选' });
    const rowCheckboxes = screen.getAllByRole('checkbox', { name: '选择当前行' });
    expect(rowCheckboxes).toHaveLength(3);
    expect(rowCheckboxes[1]).toHaveAttribute('aria-disabled', 'true');

    await user.click(rowCheckboxes[0]);
    expect(rowCheckboxes[0]).toHaveAttribute('aria-checked', 'true');
    expect(rowCheckboxes[0].closest('tr')).toHaveAttribute('data-state', 'selected');
    expect(selectAll).toHaveAttribute('aria-checked', 'mixed');
    expect(onRowClick).not.toHaveBeenCalled();

    await user.click(selectAll);
    expect(rowCheckboxes[0]).toHaveAttribute('aria-checked', 'true');
    expect(rowCheckboxes[1]).toHaveAttribute('aria-checked', 'false');
    expect(rowCheckboxes[2]).toHaveAttribute('aria-checked', 'true');
    expect(selectAll).toHaveAttribute('aria-checked', 'true');

    await user.click(selectAll);
    expect(rowCheckboxes[0]).toHaveAttribute('aria-checked', 'false');
    expect(rowCheckboxes[2]).toHaveAttribute('aria-checked', 'false');
  });

  it('supports controlled rowSelection and single-row radio mode via native TableOptions', async () => {
    const user = userEvent.setup();

    const { unmount } = render(<ControlledSelectionDemo />);
    const checkboxes = screen.getAllByRole('checkbox', { name: '选择当前行' });
    expect(checkboxes[0]).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('selected-keys')).toHaveTextContent('10');

    await user.click(checkboxes[2]);
    expect(screen.getByTestId('selected-keys')).toHaveTextContent('10,30');
    unmount();

    const radioColumns = [createSelectionColumn<RowItem>({ id: 'pick', size: 52 }), ...baseColumns];
    render(<ProTable columns={radioColumns} data={rows} enableMultiRowSelection={false} />);

    expect(screen.queryByRole('checkbox', { name: '全选' })).not.toBeInTheDocument();
    const radios = screen.getAllByRole('radio', { name: '选择当前行' });
    expect(radios).toHaveLength(3);

    await user.click(radios[0]);
    expect(radios[0]).toHaveAttribute('aria-checked', 'true');
    await user.click(radios[1]);
    expect(radios[0]).toHaveAttribute('aria-checked', 'false');
    expect(radios[1]).toHaveAttribute('aria-checked', 'true');
  });

  it('supports explicit columnPinning with selection column and scroll x/y', () => {
    const columns: ColumnDef<RowItem>[] = [
      createSelectionColumn<RowItem>(),
      { id: 'name', accessorKey: 'name', header: '姓名', size: 140 },
      { id: 'bio', accessorKey: 'bio', header: '简介', size: 240 },
      { id: 'role', accessorKey: 'role', header: '角色', size: 120 },
    ];

    const { container, rerender } = render(
      <ProTable
        columns={columns}
        data={rows.slice(0, 1)}
        initialState={{
          columnPinning: { left: [SELECTION_COLUMN_ID, 'name'], right: ['role'] },
        }}
        scroll={{ x: 960, y: 240 }}
      />,
    );

    const headers = screen.getAllByRole('columnheader');
    expect(headers[0]).toHaveAttribute('data-pinned', 'left');
    expect(headers[0]).toHaveStyle({ position: 'sticky', left: '0px', width: '44px' });

    expect(headers[1]).toHaveTextContent('姓名');
    expect(headers[1]).toHaveAttribute('data-pinned', 'left');
    expect(headers[1]).toHaveStyle({ position: 'sticky', left: '44px', width: '140px' });

    expect(headers[2]).not.toHaveAttribute('data-pinned');
    expect(headers[3]).toHaveAttribute('data-pinned', 'right');
    expect(headers[3]).toHaveStyle({ position: 'sticky', right: '0px', width: '120px' });

    const scrollContainer = container.querySelector('[data-slot="table-container"]');
    const table = container.querySelector('table');
    const thead = container.querySelector('thead');
    expect(scrollContainer).toHaveStyle({ maxHeight: '240px' });
    expect(scrollContainer).toHaveClass('overflow-y-auto');
    expect(table).toHaveStyle({ minWidth: '960px' });
    expect(thead).toHaveClass('sticky', 'top-0');

    rerender(<ProTable columns={columns} data={rows.slice(0, 1)} scroll={{ x: true }} />);
    expect(table).toHaveClass('w-max', 'min-w-full');
  });

  it('supports size, bordered, and onRow className merging', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();

    render(
      <ProTable
        columns={baseColumns}
        data={rows.slice(0, 1)}
        size="sm"
        bordered
        onRow={(row) => ({
          className: 'cursor-pointer custom-row',
          onClick: () => onRowClick(row.original.name),
        })}
      />,
    );

    const nameTh = screen.getByRole('columnheader', { name: '姓名' });
    expect(nameTh).toHaveClass('h-8', 'text-xs', 'border-r');

    const bodyRow = screen.getByText('张三').closest('tr')!;
    expect(bodyRow).toHaveClass('group/row', 'cursor-pointer', 'custom-row');

    const firstCell = within(bodyRow).getByText('张三').closest('td');
    expect(firstCell).toHaveClass('px-2', 'py-1.5', 'text-xs', 'border-r');

    await user.click(bodyRow);
    expect(onRowClick).toHaveBeenCalledWith('张三');
  });

  it('renders ui/empty by default, supports custom empty node, hides empty while loading, and shows loading overlay', () => {
    const { container, rerender } = render(
      <ProTable columns={[createSelectionColumn<RowItem>(), ...baseColumns]} data={[]} />,
    );

    const emptyCell = container.querySelector('tbody td');
    expect(emptyCell).toHaveAttribute('colspan', '4');
    expect(container.querySelector('[data-slot="empty"]')).toBeInTheDocument();
    expect(screen.getByText('暂无数据')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="pro-table-loading"]')).not.toBeInTheDocument();

    rerender(<ProTable columns={baseColumns} data={[]} empty="没有匹配的记录" />);
    expect(screen.getByText('没有匹配的记录').closest('td')).toHaveAttribute('colspan', '3');

    rerender(<ProTable columns={baseColumns} data={[]} empty="没有匹配的记录" loading />);
    expect(screen.queryByText('没有匹配的记录')).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="empty"]')).not.toBeInTheDocument();
    expect(container.querySelector('tbody td')).toHaveClass('h-36');
    expect(container.querySelector('[data-slot="pro-table"]')).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('[data-slot="pro-table-loading"]')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();

    rerender(<ProTable columns={baseColumns} data={rows} loading />);
    expect(screen.getByText('张三')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="pro-table-loading"]')).toBeInTheDocument();
  });

  it('renders default emptyCell placeholder for empty values while preserving 0, false, and custom cells', () => {
    type NullableRow = {
      id: number;
      emptyStr: string;
      nullable: string | null;
      missing?: string;
      zero: number;
      flag: boolean;
      custom: string | null;
    };

    const nullableColumns: ColumnDef<NullableRow>[] = [
      { accessorKey: 'emptyStr', header: '空串', meta: { ellipsis: true } },
      { accessorKey: 'nullable', header: '空值' },
      { accessorKey: 'missing', header: '未定义' },
      { accessorKey: 'zero', header: '零' },
      { accessorKey: 'flag', header: '布尔' },
      { accessorKey: 'custom', header: '自定义', cell: () => null },
    ];

    const nullableRows: NullableRow[] = [
      { id: 1, emptyStr: '', nullable: null, zero: 0, flag: false, custom: null },
    ];

    const { container, rerender } = render(
      <ProTable columns={nullableColumns} data={nullableRows} />,
    );

    const cells = Array.from(container.querySelectorAll('tbody td'));
    expect(cells[0]).toHaveTextContent('-');
    expect(cells[0].querySelector('div')).not.toHaveAttribute('title');
    expect(cells[1]).toHaveTextContent('-');
    expect(cells[2]).toHaveTextContent('-');
    expect(cells[3]).toHaveTextContent('0');
    expect(cells[4]).toHaveTextContent('false');
    expect(cells[5]).toHaveTextContent('');

    rerender(<ProTable columns={nullableColumns} data={nullableRows} emptyCell="--" />);
    expect(container.querySelectorAll('tbody td')[1]).toHaveTextContent('--');

    rerender(<ProTable columns={nullableColumns} data={nullableRows} emptyCell={null} />);
    expect(container.querySelectorAll('tbody td')[1]).toHaveTextContent('');
  });

  it('renders tfoot summary row only when footer is defined and data is non-empty, supporting sticky bottom and pinning', () => {
    const { container: noFooterContainer, unmount } = render(
      <ProTable columns={baseColumns} data={rows} />,
    );
    expect(noFooterContainer.querySelector('tfoot')).not.toBeInTheDocument();
    unmount();

    const footerColumns: ColumnDef<RowItem>[] = [
      { id: 'name', accessorKey: 'name', header: '姓名', footer: '合计', size: 120 },
      { id: 'role', accessorKey: 'role', header: '角色', size: 120 },
      {
        id: 'score',
        accessorKey: 'score',
        header: '分数',
        footer: ({ table }) =>
          table.getRowModel().rows.reduce((sum, r) => sum + r.original.score, 0),
        size: 100,
        meta: { align: 'right' },
      },
    ];

    const { container, rerender } = render(
      <ProTable
        columns={footerColumns}
        data={rows}
        initialState={{ columnPinning: { left: ['name'], right: ['score'] } }}
        scroll={{ x: 600, y: 200 }}
      />,
    );

    const tfoot = container.querySelector('tfoot');
    expect(tfoot).toBeInTheDocument();
    expect(tfoot).toHaveClass('sticky', 'bottom-0');

    const footerCells = Array.from(tfoot!.querySelectorAll('td'));
    expect(footerCells[0]).toHaveTextContent('合计');
    expect(footerCells[0]).toHaveAttribute('data-pinned', 'left');
    expect(footerCells[0]).toHaveStyle({ position: 'sticky', left: '0px' });

    expect(footerCells[2]).toHaveTextContent('256');
    expect(footerCells[2]).toHaveAttribute('data-pinned', 'right');
    expect(footerCells[2]).toHaveClass('text-right');

    rerender(<ProTable columns={footerColumns} data={[]} />);
    expect(container.querySelector('tfoot')).not.toBeInTheDocument();
  });

  it('allows composing ProTableView directly with external useReactTable instance', async () => {
    const user = userEvent.setup();
    render(<CustomTableViewDemo />);

    expect(screen.queryByRole('columnheader', { name: '分数' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '显示分数' }));
    expect(screen.getByRole('columnheader', { name: '分数' })).toBeInTheDocument();
  });
});
