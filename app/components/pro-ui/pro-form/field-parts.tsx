import { cn } from 'cn';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

import { InputGroupText } from '@/components/ui/input-group';

/** 判断前后缀是否存在有效渲染内容，排除空字符串与布尔值避免渲染空容器。 */
export function hasAddonContent(content: ReactNode): boolean {
  return content != null && typeof content !== 'boolean' && content !== '';
}

/** 文本或数字前后缀自动包裹 InputGroupText，其余节点按原样渲染。 */
export function renderInputAddon(content: ReactNode): ReactNode {
  return typeof content === 'string' || typeof content === 'number' ? (
    <InputGroupText>{content}</InputGroupText>
  ) : (
    content
  );
}

/** 包裹带悬浮清除按钮控件的定位容器基础类名。 */
export const CLEARABLE_GROUP_CLASS = 'group/clearable relative w-full min-w-0';

/** 悬浮或清除按钮获焦时隐藏触发器末尾图标，避免与清除按钮重叠。 */
export const CLEARABLE_HIDE_TRAILING_ICON_CLASS =
  'group-hover/clearable:[&>svg:last-of-type]:opacity-0 group-has-[[data-clear-button]:focus-visible]/clearable:[&>svg:last-of-type]:opacity-0';

type FieldClearButtonProps = {
  dataSlot: string;
  ariaLabel: string;
  onClear: () => void;
  showOnFocusWithin?: boolean;
};

/** 供 Select、DatePicker、多选 Combobox 等外部定位控件复用的悬浮清除按钮。 */
export function FieldClearButton({
  dataSlot,
  ariaLabel,
  onClear,
  showOnFocusWithin = false,
}: FieldClearButtonProps) {
  return (
    <button
      type="button"
      data-slot={dataSlot}
      data-clear-button=""
      aria-label={ariaLabel}
      onClick={onClear}
      className={cn(
        'pointer-events-none absolute top-1/2 right-1.5 flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground opacity-0 transition-opacity outline-none group-hover/clearable:pointer-events-auto group-hover/clearable:opacity-100 hover:bg-muted hover:text-foreground focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50',
        showOnFocusWithin &&
          'group-focus-within/clearable:pointer-events-auto group-focus-within/clearable:opacity-100',
      )}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  );
}
