import { cn } from 'cn';
import { XIcon } from 'lucide-react';
import type * as React from 'react';
import { useEffect, useRef, useState } from 'react';

import {
  CircleAlertFilledIcon,
  CircleCheckFilledIcon,
  CircleInfoFilledIcon,
  CircleXFilledIcon,
} from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

/** ProAlert 支持的语义类型列表 */
export const PRO_ALERT_TYPES = ['info', 'success', 'warning', 'error'] as const;

/** 警告提示语义类型 */
export type ProAlertType = (typeof PRO_ALERT_TYPES)[number];

export type ProAlertProps = Omit<React.ComponentProps<typeof Alert>, 'title' | 'variant'> & {
  action?: React.ReactNode;
  afterClose?: () => void;
  closable?: boolean;
  closeIcon?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  onClose?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  showIcon?: boolean;
  title?: React.ReactNode;
  type?: ProAlertType;
};

type AlertStatus = 'open' | 'closing' | 'closed';

type TypeStyleSet = {
  container: string;
  icon: string;
};

/** 完整静态类名映射，确保 Tailwind JIT 生成浅色与深色主题样式 */
const TYPE_STYLE_MAP: Record<ProAlertType, TypeStyleSet> = {
  info: {
    container:
      'border-blue-200 bg-blue-50 text-foreground dark:border-blue-500/30 dark:bg-blue-500/10',
    icon: 'text-blue-500 dark:text-blue-400',
  },
  success: {
    container:
      'border-green-200 bg-green-50 text-foreground dark:border-green-500/30 dark:bg-green-500/10',
    icon: 'text-green-500 dark:text-green-400',
  },
  warning: {
    container:
      'border-amber-200 bg-amber-50 text-foreground dark:border-amber-500/30 dark:bg-amber-500/10',
    icon: 'text-amber-500 dark:text-amber-400',
  },
  error: {
    container: 'border-red-200 bg-red-50 text-foreground dark:border-red-500/30 dark:bg-red-500/10',
    icon: 'text-red-500 dark:text-red-400',
  },
};

/** 语义类型与默认实心图标映射 */
const DEFAULT_ICON_MAP: Record<ProAlertType, React.ReactNode> = {
  info: <CircleInfoFilledIcon />,
  success: <CircleCheckFilledIcon />,
  warning: <CircleAlertFilledIcon />,
  error: <CircleXFilledIcon />,
};

const CLOSE_ANIMATION_MS = 200;

function hasContent(node: React.ReactNode) {
  return node !== undefined && node !== null && node !== '';
}

/** 归一化标题与描述内容，处理 children 作为描述或主体的兜底规则 */
function resolveContent(
  title: React.ReactNode,
  description: React.ReactNode,
  children: React.ReactNode,
) {
  const validDescription = hasContent(description) ? description : null;
  const validChildren = hasContent(children) ? children : null;

  if (hasContent(title)) {
    return { title, description: validDescription ?? validChildren };
  }

  if (validDescription !== null) {
    return { title: null, description: validDescription };
  }

  return { title: validChildren, description: null };
}

export function ProAlert({
  action,
  afterClose,
  children,
  className,
  closable = false,
  closeIcon,
  description,
  icon,
  onClose,
  showIcon = true,
  title,
  type = 'info',
  ...props
}: ProAlertProps) {
  const [status, setStatus] = useState<AlertStatus>('open');
  const afterCloseRef = useRef(afterClose);

  useEffect(() => {
    afterCloseRef.current = afterClose;
  }, [afterClose]);

  useEffect(() => {
    if (status !== 'closing') return;

    const timer = setTimeout(() => {
      setStatus('closed');
      afterCloseRef.current?.();
    }, CLOSE_ANIMATION_MS);

    return () => clearTimeout(timer);
  }, [status]);

  if (status === 'closed') {
    return null;
  }

  const closing = status === 'closing';
  const typeStyle = TYPE_STYLE_MAP[type];
  const content = resolveContent(title, description, children);
  const hasTitle = content.title !== null;
  const hasDescription = content.description !== null;
  const isMultiline = hasTitle && hasDescription;
  const hasAction = hasContent(action);

  const handleClose = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (closing) return;
    onClose?.(event);
    if (!event.defaultPrevented) {
      setStatus('closing');
    }
  };

  return (
    <div
      data-slot="pro-alert-wrapper"
      data-closing={closing ? '' : undefined}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
        closing ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100',
      )}
    >
      <div className={closing ? 'overflow-hidden' : undefined}>
        <Alert
          data-slot="pro-alert"
          data-type={type}
          className={cn(
            'flex gap-2.5 px-3 py-2',
            isMultiline ? 'items-start' : 'items-center',
            typeStyle.container,
            className,
          )}
          {...props}
        >
          {showIcon && (
            <span
              aria-hidden="true"
              data-slot="pro-alert-icon"
              className={cn(
                'inline-flex shrink-0 items-center justify-center [&_svg]:size-4',
                typeStyle.icon,
                isMultiline && 'mt-0.5',
              )}
            >
              {icon ?? DEFAULT_ICON_MAP[type]}
            </span>
          )}

          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {hasTitle && (
              <AlertTitle
                className={cn(
                  'leading-5 wrap-break-word',
                  isMultiline ? 'font-medium' : 'font-normal',
                )}
              >
                {content.title}
              </AlertTitle>
            )}

            {hasDescription && (
              <AlertDescription
                className={cn(
                  'leading-5 wrap-break-word',
                  hasTitle ? 'text-muted-foreground' : 'text-foreground',
                )}
              >
                {content.description}
              </AlertDescription>
            )}
          </div>

          {(hasAction || closable) && (
            <div
              data-slot="pro-alert-extra"
              className={cn(
                'ml-auto flex shrink-0 items-center gap-2',
                isMultiline && 'self-start',
              )}
            >
              {hasAction && (
                <div data-slot="pro-alert-action" className="flex shrink-0 items-center gap-1.5">
                  {action}
                </div>
              )}

              {closable && (
                <button
                  type="button"
                  aria-label="关闭"
                  data-slot="pro-alert-close"
                  disabled={closing}
                  onClick={handleClose}
                  className="inline-flex min-h-5 min-w-5 shrink-0 cursor-pointer items-center justify-center rounded-sm px-1 text-xs text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none [&_svg]:size-3.5"
                >
                  {closeIcon ?? <XIcon aria-hidden="true" />}
                </button>
              )}
            </div>
          )}
        </Alert>
      </div>
    </div>
  );
}
