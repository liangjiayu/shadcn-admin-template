import { ArrowUpRight, CheckCircle2, Clock, TriangleAlert } from 'lucide-react';
import { useState } from 'react';

import {
  PRO_BADGE_COLORS,
  ProBadge,
  type ProBadgeColor,
  type ProBadgeSize,
  type ProBadgeVariant,
} from '@/components/pro-ui';
import { Button } from '@/components/ui/button';

import { ExampleCard } from '../../components/example-card';
import { SegmentedToggle, type SegmentedToggleOption } from '../../components/segmented-toggle';

const VARIANT_OPTIONS: SegmentedToggleOption<ProBadgeVariant>[] = [
  { label: 'filled', value: 'filled' },
  { label: 'outlined', value: 'outlined' },
];

const SIZE_OPTIONS: SegmentedToggleOption<ProBadgeSize>[] = [
  { label: 'sm', value: 'sm' },
  { label: 'default', value: 'default' },
  { label: 'lg', value: 'lg' },
];

type TagItem = {
  color: ProBadgeColor;
  id: string;
  label: string;
};

const INITIAL_TAGS: TagItem[] = [
  { id: 'react', label: 'React 19', color: 'cyan' },
  { id: 'tailwind', label: 'Tailwind CSS', color: 'teal' },
  { id: 'typescript', label: 'TypeScript', color: 'blue' },
  { id: 'vite', label: 'Vite', color: 'purple' },
  { id: 'vitest', label: 'Vitest', color: 'green' },
];

function PresetColorsExample() {
  const [variant, setVariant] = useState<ProBadgeVariant>('filled');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">变体</span>
        <SegmentedToggle onChange={setVariant} options={VARIANT_OPTIONS} value={variant} />
      </div>

      <div className="flex flex-wrap gap-2">
        {PRO_BADGE_COLORS.map((color) => (
          <ProBadge color={color} key={color} variant={variant}>
            {color}
          </ProBadge>
        ))}
      </div>
    </div>
  );
}

function IconDotSizeExample() {
  const [size, setSize] = useState<ProBadgeSize>('default');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">尺寸</span>
        <SegmentedToggle onChange={setSize} options={SIZE_OPTIONS} value={size} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ProBadge color="teal" dot size={size}>
          运行中
        </ProBadge>
        <ProBadge color="yellow" dot size={size} variant="outlined">
          待审核
        </ProBadge>
        <ProBadge color="red" dot size={size}>
          异常
        </ProBadge>
        <ProBadge color="green" icon={<CheckCircle2 />} size={size}>
          已完成
        </ProBadge>
        <ProBadge color="blue" icon={<Clock />} size={size} variant="outlined">
          处理中
        </ProBadge>
        <ProBadge color="orange" icon={<TriangleAlert />} size={size}>
          需关注
        </ProBadge>
        <ProBadge color="indigo" render={<a href="#link" />} size={size}>
          查看详情
          <ArrowUpRight className="size-[1em]" />
        </ProBadge>
      </div>
    </div>
  );
}

function ClosableExample() {
  const [tags, setTags] = useState<TagItem[]>(INITIAL_TAGS);

  const handleRemove = (id: string) => {
    setTags((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <ProBadge color={tag.color} key={tag.id} onClose={() => handleRemove(tag.id)}>
            {tag.label}
          </ProBadge>
        ))}
        {tags.length === 0 && <span className="text-sm text-muted-foreground">标签已全部移除</span>}
      </div>

      {tags.length < INITIAL_TAGS.length && (
        <Button onClick={() => setTags(INITIAL_TAGS)} size="sm" variant="outline">
          重置标签
        </Button>
      )}
    </div>
  );
}

export default function ProBadgeExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard
        title="预设颜色与变体"
        description="基于 Badge 胶囊圆角封装，内置默认中性色与 10 个高辨识度 Tailwind 色系，支持 filled 与 outlined 两种变体及深色模式。"
      >
        <PresetColorsExample />
      </ExampleCard>

      <ExampleCard
        title="圆点、图标、尺寸与链接"
        description="支持状态圆点、前置图标、三档尺寸以及透传 Badge 的 render 多态渲染。"
      >
        <IconDotSizeExample />
      </ExampleCard>

      <ExampleCard
        title="可关闭标签"
        description="传入 onClose 即显示关闭按钮，由调用方受控管理移除逻辑。"
      >
        <ClosableExample />
      </ExampleCard>
    </div>
  );
}
