import {
  Toast as ToastPrimitive,
  type ToastManagerAddOptions,
  type ToastManagerPromiseOptions,
  type ToastManagerUpdateOptions,
  type ToastObject,
} from '@base-ui/react/toast';
import { cn } from 'cn';
import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  LoaderCircleIcon,
  XIcon,
} from 'lucide-react';
import type * as React from 'react';

import { Button } from '@/components/ui/button';

export type ToastType = 'success' | 'info' | 'warning' | 'error' | 'loading';

type ToastData = {
  closable?: boolean;
};

export type ToastAddOptions = Omit<ToastManagerAddOptions<ToastData>, 'type'> & {
  type?: ToastType | (string & {});
  closable?: boolean;
};

export type ToastUpdateOptions = Omit<ToastManagerUpdateOptions<ToastData>, 'type'> & {
  type?: ToastType | (string & {});
  closable?: boolean;
};

export type ToastShortcutOptions = Omit<ToastAddOptions, 'title' | 'type'>;

export type ToastPromiseOptions<Value> = {
  loading: string | ToastUpdateOptions;
  success: string | ToastUpdateOptions | ((result: Value) => string | ToastUpdateOptions);
  error: string | ToastUpdateOptions | ((error: unknown) => string | ToastUpdateOptions);
};

export type ToasterProps = ToastPrimitive.Provider.Props;

/** 默认自动关闭时长（毫秒），与 Ant Design Message 保持一致 */
const DEFAULT_TOAST_TIMEOUT = 3000;
/** 默认最多同时展示的提示条数 */
const DEFAULT_TOAST_LIMIT = 5;
/** 相邻提示卡片之间的垂直间距（px） */
const TOAST_GAP = 12;
/** 首次渲染尚未测量高度时的估算单行高度（px） */
const FALLBACK_TOAST_HEIGHT = 38;

const toastManager = ToastPrimitive.createToastManager<ToastData>();

/**
 * 将顶层扩展字段（如 closable）收敛到 Base UI 的 data 字段，统一供内部渲染读取。
 */
function normalizeToastOptions<T extends { closable?: boolean; data?: ToastData }>(
  options: T,
): Omit<T, 'closable'> {
  const { closable, data, ...rest } = options;
  if (closable === undefined) {
    return { ...rest, data } as Omit<T, 'closable'>;
  }
  return {
    ...rest,
    data: { ...data, closable },
  } as Omit<T, 'closable'>;
}

function normalizePromiseState<Arg>(
  state: string | ToastUpdateOptions | ((arg: Arg) => string | ToastUpdateOptions),
): ToastManagerUpdateOptions<ToastData> | ((arg: Arg) => ToastManagerUpdateOptions<ToastData>) {
  if (typeof state === 'string') {
    return { description: undefined, title: state };
  }
  if (typeof state === 'function') {
    return (arg: Arg) => {
      const resolved = state(arg);
      return typeof resolved === 'string'
        ? { description: undefined, title: resolved }
        : normalizeToastOptions({ description: undefined, ...resolved });
    };
  }
  return normalizeToastOptions({ description: undefined, ...state });
}

function createShortcut(type: ToastType) {
  return (content: React.ReactNode, options?: ToastShortcutOptions) =>
    toast.add({
      ...options,
      title: content,
      type,
    });
}

export const toast = {
  add(options: ToastAddOptions): string {
    return toastManager.add(normalizeToastOptions(options));
  },
  update(
    id: string,
    updates: ToastUpdateOptions | ((prevToast: ToastObject<ToastData>) => ToastUpdateOptions),
  ): void {
    if (typeof updates === 'function') {
      toastManager.update(id, (prev) => normalizeToastOptions(updates(prev)));
      return;
    }
    toastManager.update(id, normalizeToastOptions(updates));
  },
  close(id?: string): void {
    toastManager.close(id);
  },
  promise<Value>(
    promiseValue: Promise<Value>,
    options: ToastPromiseOptions<Value>,
  ): Promise<Value> {
    const normalized: ToastManagerPromiseOptions<Value, ToastData> = {
      loading:
        typeof options.loading === 'string'
          ? { description: undefined, title: options.loading }
          : normalizeToastOptions({ description: undefined, ...options.loading }),
      success: normalizePromiseState(options.success),
      error: normalizePromiseState(options.error),
    };
    return toastManager.promise(promiseValue, normalized);
  },
  success: createShortcut('success'),
  info: createShortcut('info'),
  warning: createShortcut('warning'),
  error: createShortcut('error'),
  loading: createShortcut('loading'),
};

function ToastIcon({ type, className }: { type: string | undefined; className?: string }) {
  let icon: React.ReactNode = null;

  if (type === 'success') {
    icon = (
      <CircleCheckIcon
        strokeWidth={2.5}
        className="size-4.5 text-white [&_circle]:fill-green-500 [&_circle]:stroke-none"
        aria-hidden="true"
      />
    );
  } else if (type === 'info') {
    icon = (
      <InfoIcon
        strokeWidth={2.5}
        className="size-4.5 text-white [&_circle]:fill-blue-500 [&_circle]:stroke-none"
        aria-hidden="true"
      />
    );
  } else if (type === 'warning') {
    icon = (
      <CircleAlertIcon
        strokeWidth={2.5}
        className="size-4.5 text-white [&_circle]:fill-amber-500 [&_circle]:stroke-none"
        aria-hidden="true"
      />
    );
  } else if (type === 'error') {
    icon = (
      <CircleXIcon
        strokeWidth={2.5}
        className="size-4.5 text-white [&_circle]:fill-red-500 [&_circle]:stroke-none"
        aria-hidden="true"
      />
    );
  } else if (type === 'loading') {
    icon = <LoaderCircleIcon className="size-4 animate-spin text-blue-500" aria-hidden="true" />;
  }

  if (!icon) {
    return null;
  }

  return (
    <span
      data-slot="toast-icon"
      className={cn('inline-flex shrink-0 items-center justify-center', className)}
    >
      {icon}
    </span>
  );
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager<ToastData>();

  // Base UI 按最新在前存储 toasts；从旧到新累计偏移，实现旧消息在上、新消息追加在下方，
  // 且退出或超限时其余提示可通过 transform 平滑上移而非生硬跳变。
  const offsets = new Map<string, number>();
  let activeY = 0;
  let endingY = 0;

  for (let i = toasts.length - 1; i >= 0; i -= 1) {
    const item = toasts[i];
    // Base UI 在关闭时会将 ending 项的 height 置为 0，这里回退到估算高度以保持原位退场
    const step = (item.height || FALLBACK_TOAST_HEIGHT) + TOAST_GAP;

    if (item.limited) {
      offsets.set(item.id, 0);
    } else if (item.transitionStatus === 'ending') {
      offsets.set(item.id, endingY);
      endingY += step;
    } else {
      offsets.set(item.id, activeY);
      activeY += step;
      endingY = Math.max(endingY, activeY);
    }
  }

  return toasts.map((toastItem) => {
    const hasTitle =
      toastItem.title !== undefined && toastItem.title !== null && toastItem.title !== '';
    const hasDescription =
      toastItem.description !== undefined &&
      toastItem.description !== null &&
      toastItem.description !== '';
    const isMultiline = hasTitle && hasDescription;
    const closable = toastItem.data?.closable === true;
    const offsetY = offsets.get(toastItem.id) ?? 0;

    return (
      <ToastPrimitive.Root
        key={toastItem.id}
        toast={toastItem}
        swipeDirection={[]}
        data-slot="toast"
        style={{ '--toast-y': `${offsetY}px` } as React.CSSProperties}
        className={cn(
          'pointer-events-auto absolute inset-x-0 top-0 z-10 mx-auto w-fit max-w-[calc(100vw-2rem)] rounded-lg border border-black/5 bg-popover text-popover-foreground shadow-[0_6px_16px_0_rgb(0_0_0/0.08),0_3px_6px_-4px_rgb(0_0_0/0.12),0_9px_28px_8px_rgb(0_0_0/0.05)] will-change-[transform,opacity] outline-none sm:max-w-md',
          'dark:border-border dark:shadow-[0_6px_16px_0_rgb(0_0_0/0.32),0_3px_6px_-4px_rgb(0_0_0/0.48),0_9px_28px_8px_rgb(0_0_0/0.2)]',
          'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
          // 补齐相邻提示之间的悬浮热区，避免鼠标移过间隙时误恢复倒计时
          "after:absolute after:inset-x-0 after:top-full after:h-3 after:content-['']",
          '[transform:translateY(var(--toast-y))_scale(1)] opacity-100 [transition:transform_300ms_cubic-bezier(0.22,1,0.36,1),opacity_220ms_ease-out]',
          'data-starting-style:[transform:translateY(calc(var(--toast-y)-16px))_scale(0.96)] data-starting-style:opacity-0',
          'data-ending-style:pointer-events-none data-ending-style:z-0 data-ending-style:[transform:translateY(calc(var(--toast-y)-16px))_scale(0.96)] data-ending-style:opacity-0',
          'data-limited:pointer-events-none data-limited:z-0 data-limited:[transform:translateY(calc(var(--toast-y)-16px))_scale(0.96)] data-limited:opacity-0',
        )}
      >
        <ToastPrimitive.Content
          data-slot="toast-content"
          className={cn('flex gap-2 px-3 py-2', isMultiline ? 'items-start' : 'items-center')}
        >
          <ToastIcon type={toastItem.type} className={isMultiline ? 'mt-0.5' : undefined} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {hasTitle ? (
              <ToastPrimitive.Title
                data-slot="toast-title"
                className={cn(
                  'text-sm leading-5 wrap-break-word',
                  isMultiline ? 'font-medium' : 'font-normal',
                )}
              />
            ) : null}
            {hasDescription ? (
              <ToastPrimitive.Description
                data-slot="toast-description"
                className={cn(
                  'text-sm leading-5 wrap-break-word',
                  isMultiline ? 'text-muted-foreground' : 'text-popover-foreground',
                )}
              />
            ) : null}
          </div>
          {toastItem.actionProps ? (
            <ToastPrimitive.Action
              data-slot="toast-action"
              render={<Button variant="outline" size="xs" />}
              className="ml-1 shrink-0"
            />
          ) : null}
          {closable ? (
            <ToastPrimitive.Close
              data-slot="toast-close"
              aria-hidden={false}
              aria-label="关闭通知"
              render={<Button variant="ghost" size="icon-xs" />}
              className="-mr-1 shrink-0 text-muted-foreground hover:text-foreground"
            >
              <XIcon aria-hidden="true" />
            </ToastPrimitive.Close>
          ) : null}
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    );
  });
}

export function Toaster({
  children,
  toastManager: manager = toastManager,
  timeout = DEFAULT_TOAST_TIMEOUT,
  limit = DEFAULT_TOAST_LIMIT,
  ...props
}: ToasterProps) {
  return (
    <ToastPrimitive.Provider toastManager={manager} timeout={timeout} limit={limit} {...props}>
      {children}
      <ToastPrimitive.Portal data-slot="toast-portal">
        <ToastPrimitive.Viewport
          data-slot="toast-viewport"
          className="pointer-events-none fixed inset-x-0 top-4 z-50 px-4 outline-none"
        >
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}
