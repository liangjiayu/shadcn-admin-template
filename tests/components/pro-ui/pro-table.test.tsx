import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProTable, type ColumnDef } from '@/components/pro-ui';

type Row = {
  id: number;
  name: string;
  role: string;
};

const columns: ColumnDef<Row, unknown>[] = [
  { accessorKey: 'name', header: '姓名', size: 160 },
  {
    accessorKey: 'role',
    header: '角色',
    cell: ({ row }) => <span>{`[${row.original.role}]`}</span>,
  },
];

const rows: Row[] = [
  { id: 1, name: '张三', role: '管理员' },
  { id: 2, name: '李四', role: '编辑' },
];

const getRowId = (row: Row) => `user-${row.id}`;

describe('ProTable', () => {
  it('renders headers, column sizes, and custom cells', () => {
    render(<ProTable columns={columns} data={rows} />);

    const nameHeader = screen.getByRole('columnheader', { name: '姓名' });
    expect(nameHeader).toHaveStyle({ width: '160px' });
    expect(screen.getByRole('columnheader', { name: '角色' })).toBeInTheDocument();

    expect(screen.getByText('张三')).toBeInTheDocument();
    expect(screen.getByText('[管理员]')).toBeInTheDocument();
    expect(screen.getByText('李四')).toBeInTheDocument();
    expect(screen.getByText('[编辑]')).toBeInTheDocument();
  });

  it('supports custom getRowId', () => {
    const { container } = render(<ProTable columns={columns} data={rows} getRowId={getRowId} />);

    expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(screen.getByText('张三')).toBeInTheDocument();
  });

  it('renders default and custom empty state spanning all columns', () => {
    const { rerender } = render(<ProTable columns={columns} data={[]} />);

    const defaultEmpty = screen.getByText('暂无数据');
    expect(defaultEmpty).toHaveAttribute('colspan', '2');

    rerender(<ProTable columns={columns} data={[]} emptyText="没有匹配的记录" />);
    const customEmpty = screen.getByText('没有匹配的记录');
    expect(customEmpty).toHaveAttribute('colspan', '2');
  });

  it('renders skeleton rows when loading with empty data', () => {
    const { container, rerender } = render(<ProTable columns={columns} data={[]} loading />);

    expect(container.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(10);
    expect(screen.queryByText('暂无数据')).not.toBeInTheDocument();

    rerender(<ProTable columns={columns} data={[]} loading skeletonRows={3} />);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(6);
  });

  it('keeps existing rows visible while reloading', () => {
    const { container } = render(<ProTable columns={columns} data={rows} loading />);

    expect(screen.getByText('张三')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(0);
  });
});
