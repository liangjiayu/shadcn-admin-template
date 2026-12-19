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

export type ToastData = {
  closable?: boolean;
};

export type ToastAddOptions = Omit<ToastManagerAddOptions<ToastData>, 'type'> & {
  type?: ToastType | (string & {});
};

export type ToastUpdateOptions = Omit<ToastManagerUpdateOptions<ToastData>, 'type'> & {
  type?: ToastType | (string & {});
};

export type ToastShortcutOptions = Omit<ToastAddOptions, 'title' | 'type'>;

export type ToastPromiseOptions<Value> = ToastManagerPromiseOptions<Value, ToastData>;

export type ToasterProps = ToastPrimitive.Provider.Props;

const toastManager = ToastPrimitive.createToastManager<ToastData>();

function createShortcut(type: ToastType) {
  return (content: React.ReactNode, options?: ToastShortcutOptions) =>
    toastManager.add({
      ...options,
      title: content,
      type,
    });
}

export const toast = {
  add: (options: ToastAddOptions): string => toastManager.add(options),
  update: (
    id: string,
    updates: ToastUpdateOptions | ((prevToast: ToastObject<ToastData>) => ToastUpdateOptions),
  ): void => toastManager.update(id, updates),
  close: (id?: string): void => toastManager.close(id),
  promise: <Value,>(
    promiseValue: Promise<Value>,
    options: ToastPromiseOptions<Value>,
  ): Promise<Value> => toastManager.promise(promiseValue, options),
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

  return toasts.map((toastItem) => {
    const hasTitle =
      toastItem.title !== undefined && toastItem.title !== null && toastItem.title !== '';
    const hasDescription =
      toastItem.description !== undefined &&
      toastItem.description !== null &&
      toastItem.description !== '';
    const isMultiline = hasTitle && hasDescription;
    const closable = toastItem.data?.closable === true;

    return (
      <ToastPrimitive.Root
        key={toastItem.id}
        toast={toastItem}
        swipeDirection={[]}
        data-slot="toast"
        className={cn(
          'pointer-events-auto absolute inset-x-0 top-0 z-10 mx-auto w-fit max-w-[calc(100vw-2rem)] rounded-lg border border-black/5 bg-popover text-popover-foreground shadow-[0_6px_16px_0_rgb(0_0_0/0.08),0_3px_6px_-4px_rgb(0_0_0/0.12),0_9px_28px_8px_rgb(0_0_0/0.05)] will-change-[translate,scale,opacity] outline-none sm:max-w-md',
          'dark:border-border dark:shadow-[0_6px_16px_0_rgb(0_0_0/0.32),0_3px_6px_-4px_rgb(0_0_0/0.48),0_9px_28px_8px_rgb(0_0_0/0.2)]',
          'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
          // 补齐相邻提示之间的悬浮热区，避免鼠标移过间隙时误恢复倒计时
          "after:absolute after:inset-x-0 after:top-full after:h-3 after:content-['']",
          '[--toast-gap:0.75rem] [--toast-y:calc(var(--toast-offset-y)+var(--toast-index)*var(--toast-gap))]',
          'translate-y-(--toast-y) scale-100 opacity-100 transition-[translate,scale,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'data-starting-style:translate-y-[calc(var(--toast-y)-1rem)] data-starting-style:scale-95 data-starting-style:opacity-0',
          'data-ending-style:pointer-events-none data-ending-style:z-0 data-ending-style:scale-95 data-ending-style:opacity-0',
          'data-limited:pointer-events-none data-limited:z-0 data-limited:scale-95 data-limited:opacity-0',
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
  ...props
}: ToasterProps) {
  return (
    <ToastPrimitive.Provider toastManager={manager} {...props}>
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
