import { useState } from 'react';

import {
  ProPagination,
  type ProPaginationAlign,
  type ProPaginationSize,
} from '@/components/pro-ui';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { ExampleCard } from '../../components/example-card';
import { SegmentedToggle, type SegmentedToggleOption } from '../../components/segmented-toggle';

const SIZE_OPTIONS: SegmentedToggleOption<ProPaginationSize>[] = [
  { label: '默认', value: 'default' },
  { label: '紧凑', value: 'sm' },
];

const ALIGN_OPTIONS: SegmentedToggleOption<ProPaginationAlign>[] = [
  { label: '左', value: 'left' },
  { label: '中', value: 'center' },
  { label: '右', value: 'right' },
];

function BasicExample() {
  const [state, setState] = useState({ current: 1, pageSize: 10 });

  return (
    <ProPagination
      current={state.current}
      onChange={(current, pageSize) => setState({ current, pageSize })}
      pageSize={state.pageSize}
      total={85}
    />
  );
}

function QuickJumperExample() {
  const [state, setState] = useState({ current: 12, pageSize: 20 });

  return (
    <ProPagination
      current={state.current}
      onChange={(current, pageSize) => setState({ current, pageSize })}
      pageSize={state.pageSize}
      pageSizeOptions={[20, 50, 100, 200]}
      showQuickJumper
      showTotal={(total) => `共 ${total} 条`}
      total={1280}
    />
  );
}

function AppearanceExample() {
  const [state, setState] = useState({ current: 3, pageSize: 10 });
  const [size, setSize] = useState<ProPaginationSize>('default');
  const [align, setAlign] = useState<ProPaginationAlign>('right');
  const [showTotal, setShowTotal] = useState(true);
  const [showSizeChanger, setShowSizeChanger] = useState(true);
  const [disabled, setDisabled] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">尺寸</span>
          <SegmentedToggle options={SIZE_OPTIONS} value={size} onChange={setSize} />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">对齐</span>
          <SegmentedToggle options={ALIGN_OPTIONS} value={align} onChange={setAlign} />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Label className="cursor-pointer gap-2 font-normal">
            <Switch size="sm" checked={showTotal} onCheckedChange={setShowTotal} />
            总数
          </Label>
          <Label className="cursor-pointer gap-2 font-normal">
            <Switch size="sm" checked={showSizeChanger} onCheckedChange={setShowSizeChanger} />
            条数切换
          </Label>
          <Label className="cursor-pointer gap-2 font-normal">
            <Switch size="sm" checked={disabled} onCheckedChange={setDisabled} />
            禁用
          </Label>
        </div>
      </div>

      <ProPagination
        align={align}
        current={state.current}
        disabled={disabled}
        onChange={(current, pageSize) => setState({ current, pageSize })}
        pageSize={state.pageSize}
        showSizeChanger={showSizeChanger}
        showTotal={showTotal}
        size={size}
        total={120}
      />
    </div>
  );
}

export default function ProPaginationExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard title="基础用法" description="默认展示总数、页码与每页条数切换。">
        <BasicExample />
      </ExampleCard>

      <ExampleCard
        title="快速跳页与自定义"
        description="开启快速跳页，自定义每页条数选项与总数文案。"
      >
        <QuickJumperExample />
      </ExampleCard>

      <ExampleCard title="外观与状态" description="支持尺寸、对齐方式、模块显隐及禁用态。">
        <AppearanceExample />
      </ExampleCard>
    </div>
  );
}
