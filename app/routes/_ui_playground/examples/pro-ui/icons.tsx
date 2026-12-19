import { cn } from 'cn';
import { type ComponentType, useEffect, useRef, useState } from 'react';

import {
  AppleIcon,
  CircleAlertFilledIcon,
  CircleCheckFilledIcon,
  CircleInfoFilledIcon,
  CircleXFilledIcon,
  FigmaIcon,
  GithubIcon,
  GoogleIcon,
  type IconProps,
  WechatIcon,
  XIcon,
} from '@/components/icons';
import { toast } from '@/components/pro-ui';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { ExampleCard } from '../../components/example-card';

type IconItem = {
  Component: ComponentType<IconProps>;
  name: string;
};

const iconItems: IconItem[] = [
  { name: 'AppleIcon', Component: AppleIcon },
  { name: 'CircleAlertFilledIcon', Component: CircleAlertFilledIcon },
  { name: 'CircleCheckFilledIcon', Component: CircleCheckFilledIcon },
  { name: 'CircleInfoFilledIcon', Component: CircleInfoFilledIcon },
  { name: 'CircleXFilledIcon', Component: CircleXFilledIcon },
  { name: 'FigmaIcon', Component: FigmaIcon },
  { name: 'GithubIcon', Component: GithubIcon },
  { name: 'GoogleIcon', Component: GoogleIcon },
  { name: 'WechatIcon', Component: WechatIcon },
  { name: 'XIcon', Component: XIcon },
];

function OverviewExample() {
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (name: string) => {
    try {
      await navigator.clipboard.writeText(name);
      setCopiedName(name);
      toast.success(`已复制 ${name}`);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopiedName(null), 1500);
    } catch {
      toast.error('复制失败，请手动复制');
    }
  };

  return (
    <div className="flex flex-wrap gap-2.5">
      {iconItems.map(({ name, Component }) => {
        const copied = copiedName === name;
        return (
          <Tooltip key={name}>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label={`复制 ${name}`}
                  onClick={() => handleCopy(name)}
                  className={cn(
                    'flex size-14 items-center justify-center rounded-lg bg-muted/60 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring',
                    copied && 'bg-muted ring-1 ring-primary/40',
                  )}
                >
                  <Component />
                </button>
              }
            />
            <TooltipContent side="bottom">{copied ? `已复制 ${name}` : name}</TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}

function SizeExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <GoogleIcon size={16} />
      <GoogleIcon size={20} />
      <GoogleIcon />
      <GoogleIcon size={32} />
    </div>
  );
}

function ColorExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <GithubIcon />
      <GithubIcon className="text-muted-foreground" />
      <GithubIcon className="text-primary" />
      <GithubIcon className="text-destructive" />
      <GithubIcon className="text-emerald-600 dark:text-emerald-400" />
    </div>
  );
}

export default function IconsExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard id="overview" title="图标总览" description="悬停查看组件名，点击即可复制。">
        <OverviewExample />
      </ExampleCard>
      <ExampleCard id="size" title="尺寸" description="通过 size 属性调整图标大小（默认 24）。">
        <SizeExample />
      </ExampleCard>
      <ExampleCard
        id="color"
        title="颜色与主题"
        description="单色图标基于 currentColor，通过文字颜色类即可控制并自动适配深浅色主题。"
      >
        <ColorExample />
      </ExampleCard>
    </div>
  );
}
