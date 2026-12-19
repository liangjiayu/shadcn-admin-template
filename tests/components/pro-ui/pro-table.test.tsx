import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import {
  ProTable,
  SELECTION_COLUMN_ID,
  type ColumnDef,
  type RowSelectionState,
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
];

const rows: RowItem[] = [
  { id: 1, name: '张三', role: '管理员', bio: '负责系统权限与核心配置维护', score: 98 },
  { id: 2, name: '李四', role: '编辑', bio: '负责内容审核与发布流程', score: 86 },
  { id: 3, name: '王五', role: '访客', bio: '只读权限成员', score: 72 },
];

function ControlledSelectionDemo() {
  const [selection, setSelection] = useState<RowSelectionState>({ '1': true });
  return (
    <div>
      <div data-testid="selected-keys">{Object.keys(selection).join(',')}</div>
      <ProTable
        columns={baseColumns}
        data={rows}
        enableRowSelection
        rowSelection={selection}
        onRowSelectionChange={setSelection}
      />
    </div>
  );
}

describe('ProTable', () => {
  it('renders headers, column sizes, custom cells, and custom getRowId', () => {
    const { container } = render(
      <ProTable columns={baseColumns} data={rows} getRowId={(row) => `user-${row.id}`} />,
    );

    const nameHeader = screen.getByRole('columnheader', { name: '姓名' });
    expect(nameHeader).toHaveStyle({ width: '160px' });
    expect(screen.getByRole('columnheader', { name: '角色' })).toBeInTheDocument();

    expect(container.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(screen.getByText('张三')).toBeInTheDocument();
    expect(screen.getByText('[管理员]')).toBeInTheDocument();
  });

  it('supports column meta align, ellipsis with native title, and custom cell classes', () => {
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
    expect(screen.getByText('98').closest('td')).toHaveClass('text-right');

    const bioText = screen.getByText('负责系统权限与核心配置维护');
    expect(bioText).toHaveClass('truncate');
    expect(bioText).toHaveAttribute('title', '负责系统权限与核心配置维护');
    expect(bioText).toHaveStyle({ maxWidth: '120px' });
  });

  it('supports uncontrolled multi-row selection with indeterminate and disabled rows', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();

    render(
      <ProTable
        columns={baseColumns}
        data={rows}
        enableRowSelection={(row) => row.original.id !== 2}
        onRow={(row) => ({ onClick: () => onRowClick(row.original.id) })}
      />,
    );

    const selectAll = screen.getByRole('checkbox', { name: '全选' });
    const rowCheckboxes = screen.getAllByRole('checkbox', { name: '选择当前行' });
    expect(rowCheckboxes).toHaveLength(3);
    expect(rowCheckboxes[1]).toHaveAttribute('aria-disabled', 'true');

    // 选择单行：表头进入半选态，且点击复选框不冒泡触发行点击
    await user.click(rowCheckboxes[0]);
    expect(rowCheckboxes[0]).toHaveAttribute('aria-checked', 'true');
    expect(rowCheckboxes[0].closest('tr')).toHaveAttribute('data-state', 'selected');
    expect(selectAll).toHaveAttribute('aria-checked', 'mixed');
    expect(onRowClick).not.toHaveBeenCalled();

    // 点击全选：选中所有可选行，禁用行保持未选中
    await user.click(selectAll);
    expect(rowCheckboxes[0]).toHaveAttribute('aria-checked', 'true');
    expect(rowCheckboxes[1]).toHaveAttribute('aria-checked', 'false');
    expect(rowCheckboxes[2]).toHaveAttribute('aria-checked', 'true');
    expect(selectAll).toHaveAttribute('aria-checked', 'true');

    // 再次点击全选：清空选中
    await user.click(selectAll);
    expect(rowCheckboxes[0]).toHaveAttribute('aria-checked', 'false');
    expect(rowCheckboxes[2]).toHaveAttribute('aria-checked', 'false');
  });

  it('supports controlled rowSelection state', async () => {
    const user = userEvent.setup();

    render(<ControlledSelectionDemo />);
    const rowCheckboxes = screen.getAllByRole('checkbox', { name: '选择当前行' });
    expect(rowCheckboxes[0]).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('selected-keys')).toHaveTextContent('1');

    await user.click(rowCheckboxes[2]);
    expect(screen.getByTestId('selected-keys')).toHaveTextContent('1,3');
  });

  it('supports single-row radio selection and hides select-all checkbox', async () => {
    const user = userEvent.setup();

    render(
      <ProTable
        columns={baseColumns}
        data={rows}
        enableRowSelection
        enableMultiRowSelection={false}
      />,
    );

    expect(screen.queryByRole('checkbox', { name: '全选' })).not.toBeInTheDocument();
    const radios = screen.getAllByRole('radio', { name: '选择当前行' });
    expect(radios).toHaveLength(3);

    await user.click(radios[0]);
    expect(radios[0]).toHaveAttribute('aria-checked', 'true');
    expect(radios[1]).toHaveAttribute('aria-checked', 'false');

    await user.click(radios[1]);
    expect(radios[0]).toHaveAttribute('aria-checked', 'false');
    expect(radios[1]).toHaveAttribute('aria-checked', 'true');
  });

  it('does not auto-inject selection column when user provides custom select column', () => {
    const customColumns: ColumnDef<RowItem>[] = [
      {
        id: SELECTION_COLUMN_ID,
        header: '自定义选择',
        cell: () => <span>custom-sel</span>,
      },
      ...baseColumns,
    ];

    render(<ProTable columns={customColumns} data={rows.slice(0, 1)} enableRowSelection />);

    expect(screen.getByRole('columnheader', { name: '自定义选择' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader')).toHaveLength(3);
    expect(screen.queryByRole('checkbox', { name: '全选' })).not.toBeInTheDocument();
  });

  it('supports columnPinning and auto-pins injected selection column before left pinned columns', () => {
    const columns: ColumnDef<RowItem>[] = [
      { id: 'name', accessorKey: 'name', header: '姓名', size: 140 },
      { id: 'bio', accessorKey: 'bio', header: '简介', size: 240 },
      { id: 'role', accessorKey: 'role', header: '角色', size: 120 },
    ];

    render(
      <ProTable
        columns={columns}
        data={rows.slice(0, 1)}
        enableRowSelection
        columnPinning={{ left: ['name'], right: ['role'] }}
      />,
    );

    const headers = screen.getAllByRole('columnheader');
    // 自动将 select 列置于左固定首位（left: 0），紧随其后的 name 列 left 为 44px
    expect(headers[0]).toHaveAttribute('data-pinned', 'left');
    expect(headers[0]).toHaveStyle({ position: 'sticky', left: '0px', width: '44px' });

    expect(headers[1]).toHaveTextContent('姓名');
    expect(headers[1]).toHaveAttribute('data-pinned', 'left');
    expect(headers[1]).toHaveStyle({ position: 'sticky', left: '44px', width: '140px' });

    expect(headers[2]).toHaveTextContent('简介');
    expect(headers[2]).not.toHaveAttribute('data-pinned');

    expect(headers[3]).toHaveTextContent('角色');
    expect(headers[3]).toHaveAttribute('data-pinned', 'right');
    expect(headers[3]).toHaveStyle({ position: 'sticky', right: '0px', width: '120px' });
  });

  it('supports scroll x and y with sticky header', () => {
    const { container, rerender } = render(
      <ProTable columns={baseColumns} data={rows} scroll={{ x: 960, y: 240 }} />,
    );

    const scrollContainer = container.querySelector('[data-slot="table-container"]');
    const table = container.querySelector('table');
    const thead = container.querySelector('thead');

    expect(scrollContainer).toHaveStyle({ maxHeight: '240px' });
    expect(scrollContainer).toHaveClass('overflow-y-auto');
    expect(table).toHaveStyle({ minWidth: '960px' });
    expect(thead).toHaveClass('sticky', 'top-0');

    rerender(<ProTable columns={baseColumns} data={rows} scroll={{ x: true }} />);
    expect(table).toHaveClass('w-max', 'min-w-full');
  });

  it('supports size, bordered, and onRow props with className merging', async () => {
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

  it('renders empty state spanning all visible columns and unified spinner overlay when loading', () => {
    const { container, rerender } = render(
      <ProTable columns={baseColumns} data={[]} enableRowSelection />,
    );

    const defaultEmpty = screen.getByText('暂无数据');
    expect(defaultEmpty).toHaveAttribute('colspan', '3');
    expect(container.querySelector('[data-slot="pro-table-loading"]')).not.toBeInTheDocument();

    // 空数据加载态：空态保留 + Spinner 遮罩覆盖
    rerender(<ProTable columns={baseColumns} data={[]} emptyText="没有匹配的记录" loading />);
    expect(screen.getByText('没有匹配的记录')).toHaveAttribute('colspan', '2');
    expect(container.querySelector('[data-slot="pro-table"]')).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('[data-slot="pro-table-loading"]')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();

    // 有数据刷新加载态：旧行保持可见 + Spinner 遮罩覆盖
    rerender(<ProTable columns={baseColumns} data={rows} loading />);
    expect(screen.getByText('张三')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="pro-table-loading"]')).toBeInTheDocument();
  });
});
