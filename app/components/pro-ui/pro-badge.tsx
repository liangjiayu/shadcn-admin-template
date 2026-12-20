import { cn } from 'cn';
import { X } from 'lucide-react';
import type React from 'react';

import { Badge } from '@/components/ui/badge';

/** ProBadge 支持的预设颜色列表（默认中性色 + 10 个高辨识度 Tailwind 色系） */
export const PRO_BADGE_COLORS = [
  'default',
  'red',
  'orange',
  'yellow',
  'green',
  'teal',
  'cyan',
  'blue',
  'indigo',
  'purple',
  'pink',
] as const;

/** 标签颜色 */
export type ProBadgeColor = (typeof PRO_BADGE_COLORS)[number];

/** 标签尺寸（default 对齐原生 Badge 的 h-5） */
export type ProBadgeSize = 'sm' | 'default' | 'lg';

/** 标签视觉变体 */
export type ProBadgeVariant = 'filled' | 'outlined';

export type ProBadgeProps = Omit<React.ComponentProps<typeof Badge>, 'color' | 'variant'> & {
  color?: ProBadgeColor;
  dot?: boolean;
  icon?: React.ReactNode;
  onClose?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  size?: ProBadgeSize;
  variant?: ProBadgeVariant;
};

type ColorStyleSet = {
  badge: string;
  border: string;
  dot: string;
};

/** 完整静态类名映射，确保 Tailwind JIT 扫描生成对应浅色、深色、描边与链接悬停样式 */
const COLOR_CLASS_MAP: Record<ProBadgeColor, ColorStyleSet> = {
  default: {
    badge: 'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
    border: 'border-border',
    dot: 'bg-muted-foreground',
  },
  red: {
    badge:
      'bg-red-50 text-red-700 [a]:hover:bg-red-100 dark:bg-red-500/15 dark:text-red-300 dark:[a]:hover:bg-red-500/25',
    border: 'border-red-200 dark:border-red-500/30',
    dot: 'bg-red-500 dark:bg-red-400',
  },
  orange: {
    badge:
      'bg-orange-50 text-orange-700 [a]:hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-300 dark:[a]:hover:bg-orange-500/25',
    border: 'border-orange-200 dark:border-orange-500/30',
    dot: 'bg-orange-500 dark:bg-orange-400',
  },
  yellow: {
    badge:
      'bg-yellow-50 text-yellow-700 [a]:hover:bg-yellow-100 dark:bg-yellow-500/15 dark:text-yellow-300 dark:[a]:hover:bg-yellow-500/25',
    border: 'border-yellow-200 dark:border-yellow-500/30',
    dot: 'bg-yellow-500 dark:bg-yellow-400',
  },
  green: {
    badge:
      'bg-green-50 text-green-700 [a]:hover:bg-green-100 dark:bg-green-500/15 dark:text-green-300 dark:[a]:hover:bg-green-500/25',
    border: 'border-green-200 dark:border-green-500/30',
    dot: 'bg-green-500 dark:bg-green-400',
  },
  teal: {
    badge:
      'bg-teal-50 text-teal-700 [a]:hover:bg-teal-100 dark:bg-teal-500/15 dark:text-teal-300 dark:[a]:hover:bg-teal-500/25',
    border: 'border-teal-200 dark:border-teal-500/30',
    dot: 'bg-teal-500 dark:bg-teal-400',
  },
  cyan: {
    badge:
      'bg-cyan-50 text-cyan-700 [a]:hover:bg-cyan-100 dark:bg-cyan-500/15 dark:text-cyan-300 dark:[a]:hover:bg-cyan-500/25',
    border: 'border-cyan-200 dark:border-cyan-500/30',
    dot: 'bg-cyan-500 dark:bg-cyan-400',
  },
  blue: {
    badge:
      'bg-blue-50 text-blue-700 [a]:hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:[a]:hover:bg-blue-500/25',
    border: 'border-blue-200 dark:border-blue-500/30',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  indigo: {
    badge:
      'bg-indigo-50 text-indigo-700 [a]:hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:[a]:hover:bg-indigo-500/25',
    border: 'border-indigo-200 dark:border-indigo-500/30',
    dot: 'bg-indigo-500 dark:bg-indigo-400',
  },
  purple: {
    badge:
      'bg-purple-50 text-purple-700 [a]:hover:bg-purple-100 dark:bg-purple-500/15 dark:text-purple-300 dark:[a]:hover:bg-purple-500/25',
    border: 'border-purple-200 dark:border-purple-500/30',
    dot: 'bg-purple-500 dark:bg-purple-400',
  },
  pink: {
    badge:
      'bg-pink-50 text-pink-700 [a]:hover:bg-pink-100 dark:bg-pink-500/15 dark:text-pink-300 dark:[a]:hover:bg-pink-500/25',
    border: 'border-pink-200 dark:border-pink-500/30',
    dot: 'bg-pink-500 dark:bg-pink-400',
  },
};

/** 尺寸类名映射 */
const SIZE_CLASS_MAP: Record<ProBadgeSize, string> = {
  sm: 'h-4.5 gap-1 px-1.5 text-[11px]',
  default: 'h-5 gap-1 px-2 text-xs',
  lg: 'h-6 gap-1.5 px-2.5 text-xs',
};

/** 关闭按钮尺寸映射 */
const CLOSE_SIZE_CLASS_MAP: Record<ProBadgeSize, string> = {
  sm: '-mr-0.5 size-3 [&_svg]:size-2.5',
  default: '-mr-0.5 size-3.5 [&_svg]:size-2.5',
  lg: '-mr-0.5 size-4 [&_svg]:size-3',
};

export function ProBadge({
  children,
  className,
  color = 'default',
  dot = false,
  icon,
  onClose,
  size = 'default',
  variant = 'filled',
  ...props
}: ProBadgeProps) {
  const colorStyle = COLOR_CLASS_MAP[color];

  const handleClose = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onClose?.(event);
  };

  return (
    <Badge
      variant="secondary"
      data-slot="pro-badge"
      data-color={color}
      data-size={size}
      data-variant={variant}
      className={cn(
        SIZE_CLASS_MAP[size],
        colorStyle.badge,
        variant === 'outlined' && colorStyle.border,
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          data-slot="pro-badge-dot"
          className={cn('size-1.5 shrink-0 rounded-full', colorStyle.dot)}
        />
      )}
      {icon && (
        <span
          aria-hidden="true"
          data-slot="pro-badge-icon"
          className="inline-flex shrink-0 items-center [&_svg]:pointer-events-none [&_svg]:size-[1em]"
        >
          {icon}
        </span>
      )}
      {children}
      {onClose && (
        <button
          type="button"
          aria-label="关闭"
          data-slot="pro-badge-close"
          onClick={handleClose}
          className={cn(
            'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full opacity-70 transition-opacity hover:bg-current/15 hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
            CLOSE_SIZE_CLASS_MAP[size],
          )}
        >
          <X />
        </button>
      )}
    </Badge>
  );
}
