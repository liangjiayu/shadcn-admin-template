import { useState } from 'react';

import {
  ProTable,
  type ColumnDef,
  type ProTableSize,
  type RowSelectionState,
} from '@/components/pro-ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { ExampleCard } from '../../components/example-card';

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
    size: 90,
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

function BasicExample() {
  return <ProTable columns={basicColumns} data={members.slice(0, 4)} />;
}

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
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={mode === 'checkbox' ? 'default' : 'outline'}
            onClick={() => switchMode('checkbox')}
          >
            多选（Checkbox）
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'radio' ? 'default' : 'outline'}
            onClick={() => switchMode('radio')}
          >
            单选（Radio）
          </Button>
        </div>
        <div className="text-sm text-muted-foreground">
          已选 ID：{selectedIds.length > 0 ? selectedIds.join(', ') : '无'}
        </div>
      </div>

      <ProTable
        columns={basicColumns}
        data={members.slice(0, 4)}
        enableRowSelection={(row) => row.original.status !== 'disabled'}
        enableMultiRowSelection={mode === 'checkbox'}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
      />
    </div>
  );
}

const pinningColumns: ColumnDef<Member>[] = [
  { id: 'name', accessorKey: 'name', header: '姓名', size: 110 },
  { id: 'department', accessorKey: 'department', header: '部门', size: 130 },
  { id: 'role', accessorKey: 'role', header: '角色', size: 120 },
  { id: 'email', accessorKey: 'email', header: '邮箱', size: 200 },
  { id: 'bio', accessorKey: 'bio', header: '简介', size: 240, meta: { ellipsis: true } },
  { id: 'score', accessorKey: 'score', header: '绩效分', size: 90, meta: { align: 'right' } },
  { id: 'updatedAt', accessorKey: 'updatedAt', header: '更新时间', size: 160 },
  {
    id: 'actions',
    header: '操作',
    size: 100,
    meta: { align: 'center' },
    cell: () => (
      <div className="flex items-center justify-center gap-2 text-primary">
        <button type="button" className="hover:underline">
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
      enableRowSelection
      columnPinning={{ left: ['name'], right: ['actions'] }}
      scroll={{ x: 1150, y: 240 }}
    />
  );
}

const SIZE_OPTIONS: { label: string; value: ProTableSize }[] = [
  { label: '紧凑 (sm)', value: 'sm' },
  { label: '默认 (md)', value: 'md' },
  { label: '宽松 (lg)', value: 'lg' },
];

function AppearanceExample() {
  const [size, setSize] = useState<ProTableSize>('md');
  const [bordered, setBordered] = useState(true);
  const [loading, setLoading] = useState(false);
  const [clickedName, setClickedName] = useState<string>('');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {SIZE_OPTIONS.map((item) => (
          <Button
            key={item.value}
            type="button"
            size="sm"
            variant={size === item.value ? 'default' : 'outline'}
            onClick={() => setSize(item.value)}
          >
            {item.label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant={bordered ? 'default' : 'outline'}
          onClick={() => setBordered((v) => !v)}
        >
          边框：{bordered ? '开' : '关'}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={loading ? 'default' : 'outline'}
          onClick={() => setLoading((v) => !v)}
        >
          加载态：{loading ? '开' : '关'}
        </Button>
        {clickedName ? (
          <span className="text-sm text-muted-foreground">最近点击行：{clickedName}</span>
        ) : null}
      </div>

      <ProTable
        columns={basicColumns}
        data={members.slice(0, 4)}
        size={size}
        bordered={bordered}
        loading={loading}
        onRow={(row) => ({
          className: 'cursor-pointer',
          onClick: () => setClickedName(row.original.name),
        })}
      />
    </div>
  );
}

export default function ProTableExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard
        id="basic"
        title="基础用法"
        description="基于 TanStack ColumnDef，通过 column.meta 配置列对齐与超长省略。"
      >
        <BasicExample />
      </ExampleCard>

      <ExampleCard
        id="selection"
        title="行选择"
        description="采用 TanStack rowSelection 状态模型，支持多选、单选及行禁用（停用成员不可选）。"
      >
        <SelectionExample />
      </ExampleCard>

      <ExampleCard
        id="pinning-scroll"
        title="固定列与固定表头"
        description="通过 columnPinning 固定左右列，配合 scroll 实现横向/纵向滚动与边缘阴影。"
      >
        <PinningAndScrollExample />
      </ExampleCard>

      <ExampleCard
        id="appearance"
        title="外观与交互"
        description="支持 size 密度切换、bordered 边框、loading 遮罩及 onRow 行事件。"
      >
        <AppearanceExample />
      </ExampleCard>
    </div>
  );
}
