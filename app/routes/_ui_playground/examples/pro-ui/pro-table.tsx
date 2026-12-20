import { getCoreRowModel, getFilteredRowModel, useReactTable } from '@tanstack/react-table';
import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

import {
  ProTable,
  ProTableView,
  SELECTION_COLUMN_ID,
  createSelectionColumn,
  toast,
  type ColumnDef,
  type ProTableSize,
  type RowSelectionState,
  type VisibilityState,
} from '@/components/pro-ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { ExampleCard } from '../../components/example-card';
import { SegmentedToggle, type SegmentedToggleOption } from '../../components/segmented-toggle';

type Member = {
  id: number;
  name: string;
  department: string;
  role: string;
  email: string;
  bio: string;
  score: number;
  status: 'active' | 'disabled';
  updatedAt: string;
};

const members: Member[] = [
  {
    id: 1,
    name: '张三',
    department: '平台架构组',
    role: '管理员',
    email: 'zhangsan@example.com',
    bio: '负责后台基础框架设计与核心组件库演进，推进工程规范落地。',
    score: 96,
    status: 'active',
    updatedAt: '2026-12-18 10:24',
  },
  {
    id: 2,
    name: '李四',
    department: '产品研发组',
    role: '前端开发',
    email: 'lisi@example.com',
    bio: '专注复杂表格与表单交互体验优化，负责任务中心模块开发。',
    score: 88,
    status: 'active',
    updatedAt: '2026-12-17 16:40',
  },
  {
    id: 3,
    name: '王五',
    department: '质量保障组',
    role: '测试工程师',
    email: 'wangwu@example.com',
    bio: '维护自动化测试与回归流水线，保障核心业务稳定交付。',
    score: 82,
    status: 'disabled',
    updatedAt: '2026-12-15 09:15',
  },
  {
    id: 4,
    name: '赵六',
    department: '数据平台组',
    role: '后端开发',
    email: 'zhaoliu@example.com',
    bio: '负责 OpenAPI 接口治理与高并发查询性能调优。',
    score: 91,
    status: 'active',
    updatedAt: '2026-12-14 19:02',
  },
  {
    id: 5,
    name: '钱七',
    department: '设计系统组',
    role: '交互设计师',
    email: 'qianqi@example.com',
    bio: '制定深浅双主题视觉规范与组件可用性准则。',
    score: 94,
    status: 'active',
    updatedAt: '2026-12-12 14:30',
  },
  {
    id: 6,
    name: '孙八',
    department: '运维安全组',
    role: 'SRE',
    email: 'sunba@example.com',
    bio: '负责集群监控告警与权限审计系统建设。',
    score: 89,
    status: 'active',
    updatedAt: '2026-12-10 11:50',
  },
];

const previewMembers = members.slice(0, 4);
const basicMembers: Member[] = previewMembers.map((item, idx) =>
  idx === 2 ? { ...item, bio: '' } : item,
);
const emptyMembers: Member[] = [];

const basicColumns: ColumnDef<Member>[] = [
  { accessorKey: 'name', header: '姓名', size: 100 },
  { accessorKey: 'department', header: '部门', size: 120 },
  {
    accessorKey: 'bio',
    header: '简介',
    size: 220,
    meta: { ellipsis: true },
  },
  {
    accessorKey: 'score',
    header: '绩效分',
    size: 100,
    meta: { align: 'right' },
  },
  {
    accessorKey: 'status',
    header: '状态',
    size: 90,
    meta: { align: 'center' },
    cell: ({ row }) => (
      <Badge variant={row.original.status === 'active' ? 'secondary' : 'outline'}>
        {row.original.status === 'active' ? '正常' : '停用'}
      </Badge>
    ),
  },
];

const sortableColumns: ColumnDef<Member>[] = basicColumns.map((col) =>
  'accessorKey' in col && (col.accessorKey === 'name' || col.accessorKey === 'score')
    ? { ...col, enableSorting: true }
    : col,
);

function BasicAndSortingExample() {
  return <ProTable columns={sortableColumns} data={basicMembers} />;
}

const SELECTION_MODE_OPTIONS: SegmentedToggleOption<'checkbox' | 'radio'>[] = [
  { label: '多选', value: 'checkbox' },
  { label: '单选', value: 'radio' },
];

const selectionColumns: ColumnDef<Member>[] = [createSelectionColumn<Member>(), ...basicColumns];

function SelectionExample() {
  const [mode, setMode] = useState<'checkbox' | 'radio'>('checkbox');
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({ '1': true });

  const switchMode = (nextMode: 'checkbox' | 'radio') => {
    setMode(nextMode);
    setRowSelection({});
  };

  const selectedIds = Object.keys(rowSelection).filter((key) => rowSelection[key]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedToggle options={SELECTION_MODE_OPTIONS} value={mode} onChange={switchMode} />
        <div className="text-sm text-muted-foreground">
          已选 ID：{selectedIds.length > 0 ? selectedIds.join(', ') : '无'}
        </div>
      </div>

      <ProTable
        columns={selectionColumns}
        data={previewMembers}
        enableMultiRowSelection={mode === 'checkbox'}
        enableRowSelection={(row) => row.original.status !== 'disabled'}
        getRowId={(row) => String(row.id)}
        onRowSelectionChange={setRowSelection}
        state={{ rowSelection }}
      />
    </div>
  );
}

const pinningColumns: ColumnDef<Member>[] = [
  createSelectionColumn<Member>(),
  { id: 'name', accessorKey: 'name', header: '姓名', footer: '合计', size: 110 },
  {
    id: 'department',
    accessorKey: 'department',
    header: '部门',
    footer: ({ table }) => `${table.getRowModel().rows.length} 人`,
    size: 130,
  },
  { id: 'role', accessorKey: 'role', header: '角色', size: 120 },
  { id: 'email', accessorKey: 'email', header: '邮箱', size: 200 },
  { id: 'bio', accessorKey: 'bio', header: '简介', size: 240, meta: { ellipsis: true } },
  {
    id: 'score',
    accessorKey: 'score',
    header: '绩效分',
    footer: ({ table }) => {
      const rows = table.getRowModel().rows;
      const avg = rows.reduce((sum, r) => sum + r.original.score, 0) / rows.length;
      return `均分 ${avg.toFixed(1)}`;
    },
    size: 100,
    meta: { align: 'right' },
  },
  { id: 'updatedAt', accessorKey: 'updatedAt', header: '更新时间', size: 160 },
  {
    id: 'actions',
    header: '操作',
    size: 100,
    meta: { align: 'center' },
    cell: ({ row }) => (
      <div className="flex items-center justify-center gap-2 text-primary">
        <button
          type="button"
          className="cursor-pointer hover:underline"
          onClick={() => toast.info(`编辑「${row.original.name}」`)}
        >
          编辑
        </button>
      </div>
    ),
  },
];

function PinningAndScrollExample() {
  return (
    <ProTable
      columns={pinningColumns}
      data={members}
      getRowId={(row) => String(row.id)}
      initialState={{
        columnPinning: { left: [SELECTION_COLUMN_ID, 'name'], right: ['actions'] },
      }}
      scroll={{ x: 1200, y: 260 }}
    />
  );
}

const SIZE_OPTIONS: SegmentedToggleOption<ProTableSize>[] = [
  { label: '紧凑', value: 'sm' },
  { label: '默认', value: 'md' },
  { label: '宽松', value: 'lg' },
];

function AppearanceExample() {
  const [size, setSize] = useState<ProTableSize>('md');
  const [bordered, setBordered] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);
  const [clickedName, setClickedName] = useState('');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">尺寸</span>
          <SegmentedToggle options={SIZE_OPTIONS} value={size} onChange={setSize} />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Label className="cursor-pointer gap-2 font-normal">
            <Switch size="sm" checked={bordered} onCheckedChange={setBordered} />
            边框
          </Label>
          <Label className="cursor-pointer gap-2 font-normal">
            <Switch size="sm" checked={loading} onCheckedChange={setLoading} />
            加载态
          </Label>
          <Label className="cursor-pointer gap-2 font-normal">
            <Switch size="sm" checked={showEmpty} onCheckedChange={setShowEmpty} />
            空数据
          </Label>
        </div>

        {clickedName ? (
          <span className="ml-auto text-sm text-muted-foreground">最近点击行：{clickedName}</span>
        ) : null}
      </div>

      <ProTable
        bordered={bordered}
        columns={basicColumns}
        data={showEmpty ? emptyMembers : previewMembers}
        loading={loading}
        onRow={(row) => ({
          className: 'cursor-pointer',
          onClick: () => setClickedName(row.original.name),
        })}
        size={size}
      />
    </div>
  );
}

function CustomTableViewExample() {
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const table = useReactTable({
    data: members,
    columns: basicColumns,
    enableSorting: false,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: { globalFilter, columnVisibility },
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
  });

  const visibleCount = table.getVisibleLeafColumns().length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Input
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="搜索姓名、部门或简介..."
          className="max-w-64"
        />

        <DropdownMenu>
          <DropdownMenuTrigger render={<Button type="button" variant="outline" size="sm" />}>
            <SlidersHorizontal />
            列设置
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuGroup>
              <DropdownMenuLabel>显示列</DropdownMenuLabel>
              {table
                .getAllLeafColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  const visible = column.getIsVisible();
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={visible}
                      disabled={visible && visibleCount <= 1}
                      onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                    >
                      {typeof column.columnDef.header === 'string'
                        ? column.columnDef.header
                        : column.id}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ProTableView table={table} />
    </div>
  );
}

export default function ProTableExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard
        title="基础用法与排序"
        description="支持按列开启排序、列对齐、超长省略与空值占位。"
      >
        <BasicAndSortingExample />
      </ExampleCard>

      <ExampleCard title="行选择" description="支持多选、单选及按条件禁用指定行。">
        <SelectionExample />
      </ExampleCard>

      <ExampleCard
        title="固定列、固定表头与合计行"
        description="支持左右列固定、表头吸顶与表尾吸底合计，横向滚动时显示边缘阴影。"
      >
        <PinningAndScrollExample />
      </ExampleCard>

      <ExampleCard title="外观与状态" description="支持密度、边框、加载遮罩、空态及行点击交互。">
        <AppearanceExample />
      </ExampleCard>

      <ExampleCard
        title="自定义组合（ProTableView）"
        description="通过 ProTableView 接入自定义工具栏，组合搜索过滤与列显隐。"
      >
        <CustomTableViewExample />
      </ExampleCard>
    </div>
  );
}
