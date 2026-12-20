import { cn } from 'cn';
import type * as React from 'react';
import { useRef, useState, useSyncExternalStore } from 'react';

import {
  CircleAlertFilledIcon,
  CircleCheckFilledIcon,
  CircleInfoFilledIcon,
  CircleXFilledIcon,
} from '@/components/icons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

/** 命令式弹窗支持的语义类型列表 */
export const MODAL_TYPES = ['info', 'success', 'warning', 'error'] as const;

/** 命令式弹窗语义类型 */
export type ModalType = (typeof MODAL_TYPES)[number];

/** 命令式弹窗尺寸 */
export type ModalSize = 'default' | 'sm';

export type ModalOkProps = Omit<
  React.ComponentProps<typeof AlertDialogAction>,
  'children' | 'onClick'
>;

export type ModalCancelProps = Omit<
  React.ComponentProps<typeof AlertDialogCancel>,
  'children' | 'onClick'
>;

export type ModalOptions = {
  cancelProps?: ModalCancelProps;
  cancelText?: React.ReactNode;
  className?: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  okProps?: ModalOkProps;
  okText?: React.ReactNode;
  okVariant?: React.ComponentProps<typeof Button>['variant'];
  onCancel?: () => void;
  onOk?: () => void | Promise<void>;
  showCancel?: boolean;
  size?: ModalSize;
  title: React.ReactNode;
  type?: ModalType;
};

export type ModalShortcutOptions = Omit<ModalOptions, 'type'>;

type ModalRecord = {
  id: number;
  open: boolean;
  options: ModalOptions;
  resolve: (value: boolean) => void;
  result: boolean;
  settled: boolean;
};

/** 语义类型对应的图标浅色与深色样式映射 */
const ICON_STYLE_MAP: Record<ModalType, string> = {
  info: 'text-blue-500 dark:text-blue-400',
  success: 'text-green-500 dark:text-green-400',
  warning: 'text-amber-500 dark:text-amber-400',
  error: 'text-red-500 dark:text-red-400',
};

/** 语义类型对应的默认实心图标映射 */
const DEFAULT_ICON_MAP: Record<ModalType, React.ReactNode> = {
  info: <CircleInfoFilledIcon />,
  success: <CircleCheckFilledIcon />,
  warning: <CircleAlertFilledIcon />,
  error: <CircleXFilledIcon />,
};

let nextModalId = 1;
let records: ModalRecord[] = [];
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return records;
}

function openModal(options: ModalOptions): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    const id = nextModalId;
    nextModalId += 1;

    records = [
      ...records,
      {
        id,
        open: true,
        options,
        resolve,
        result: false,
        settled: false,
      },
    ];
    emitChange();
  });
}

function closeModal(id: number, value: boolean) {
  let changed = false;

  records = records.map((record) => {
    if (record.id !== id || record.settled) {
      return record;
    }

    changed = true;
    return {
      ...record,
      open: false,
      result: value,
      settled: true,
    };
  });

  if (changed) {
    emitChange();
  }
}

function finalizeModal(id: number) {
  const target = records.find((record) => record.id === id);
  if (!target) return;

  records = records.filter((record) => record.id !== id);
  emitChange();
  target.resolve(target.result);
}

function closeAllModals() {
  if (records.length === 0) return;

  // 若宿主未挂载（如测试清理阶段），直接移除并结算所有记录
  if (listeners.size === 0) {
    const pending = records;
    records = [];
    for (const record of pending) {
      record.resolve(record.settled ? record.result : false);
    }
    return;
  }

  let changed = false;
  records = records.map((record) => {
    if (!record.open && record.settled) {
      return record;
    }

    changed = true;
    return {
      ...record,
      open: false,
      result: record.settled ? record.result : false,
      settled: true,
    };
  });

  if (changed) {
    emitChange();
  }
}

function createShortcut(type: ModalType) {
  return (options: ModalShortcutOptions): Promise<boolean> =>
    openModal({
      okText: '知道了',
      showCancel: false,
      ...options,
      type,
    });
}

export const modal = {
  confirm: (options: ModalOptions): Promise<boolean> =>
    openModal({
      cancelText: '取消',
      okText: '确认',
      showCancel: true,
      ...options,
    }),
  info: createShortcut('info'),
  success: createShortcut('success'),
  warning: createShortcut('warning'),
  error: createShortcut('error'),
  closeAll: closeAllModals,
};

function hasContent(node: React.ReactNode) {
  return node !== undefined && node !== null && node !== '';
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    value !== null &&
    (typeof value === 'object' || typeof value === 'function') &&
    typeof (value as PromiseLike<unknown>).then === 'function'
  );
}

function resolveIcon(type: ModalType | undefined, icon: React.ReactNode) {
  if (icon === null || icon === false) {
    return null;
  }
  if (icon !== undefined) {
    return icon;
  }
  return type ? DEFAULT_ICON_MAP[type] : null;
}

function ModalItem({ record }: { record: ModalRecord }) {
  const {
    cancelProps,
    cancelText = '取消',
    className,
    description,
    icon,
    okProps,
    okText = '确认',
    okVariant,
    onCancel,
    onOk,
    showCancel = true,
    size = 'default',
    title,
    type,
  } = record.options;

  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const cancelledRef = useRef(false);

  const resolvedIcon = resolveIcon(type, icon);
  const hasDescription = hasContent(description);
  const isSmall = size === 'sm';
  const resolvedOkVariant = okVariant ?? okProps?.variant ?? 'default';
  const resolvedOkDisabled = loading || okProps?.disabled;
  const resolvedCancelDisabled = loading || cancelProps?.disabled;

  const handleConfirm = () => {
    if (loadingRef.current || record.settled) return;

    try {
      const result = onOk?.();
      if (isPromiseLike(result)) {
        loadingRef.current = true;
        setLoading(true);
        void Promise.resolve(result).then(
          () => {
            closeModal(record.id, true);
          },
          () => {
            loadingRef.current = false;
            setLoading(false);
          },
        );
        return;
      }

      closeModal(record.id, true);
    } catch {
      // 同步 onOk 抛错时保持弹窗打开，与异步失败行为一致
    }
  };

  const handleOpenChange: React.ComponentProps<typeof AlertDialog>['onOpenChange'] = (
    nextOpen,
    eventDetails,
  ) => {
    if (nextOpen) return;

    if (loadingRef.current || record.settled || cancelledRef.current) {
      eventDetails.cancel();
      return;
    }

    cancelledRef.current = true;
    onCancel?.();
    closeModal(record.id, false);
  };

  const handleOpenChangeComplete = (open: boolean) => {
    if (!open) {
      finalizeModal(record.id);
    }
  };

  return (
    <AlertDialog
      open={record.open}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={handleOpenChangeComplete}
    >
      <AlertDialogContent data-type={type} size={size} className={className}>
        {resolvedIcon ? (
          <div
            className={cn(
              'flex',
              isSmall
                ? 'flex-col items-center gap-2 text-center'
                : cn('gap-3', hasDescription ? 'items-start' : 'items-center'),
            )}
          >
            <span
              aria-hidden="true"
              data-slot="modal-icon"
              className={cn(
                'inline-flex shrink-0 items-center justify-center',
                isSmall
                  ? "[&_svg:not([class*='size-'])]:size-8"
                  : "[&_svg:not([class*='size-'])]:size-6",
                type ? ICON_STYLE_MAP[type] : 'text-muted-foreground',
              )}
            >
              {resolvedIcon}
            </span>
            <AlertDialogHeader
              className={cn(!isSmall && 'min-w-0 flex-1 place-items-start text-left')}
            >
              <AlertDialogTitle>{title}</AlertDialogTitle>
              {hasDescription ? (
                <AlertDialogDescription>{description}</AlertDialogDescription>
              ) : null}
            </AlertDialogHeader>
          </div>
        ) : (
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {hasDescription ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
          </AlertDialogHeader>
        )}
        <AlertDialogFooter
          className={cn(!showCancel && 'group-data-[size=sm]/alert-dialog-content:grid-cols-1')}
        >
          {showCancel ? (
            <AlertDialogCancel {...cancelProps} disabled={resolvedCancelDisabled}>
              {cancelText}
            </AlertDialogCancel>
          ) : null}
          <AlertDialogAction
            {...okProps}
            aria-busy={loading || undefined}
            disabled={resolvedOkDisabled}
            variant={resolvedOkVariant}
            onClick={(event) => {
              event.preventDefault();
              handleConfirm();
            }}
          >
            <span className="inline-flex items-center">
              <span
                aria-hidden="true"
                className={cn(
                  'inline-flex shrink-0 items-center overflow-hidden transition-[width,margin,opacity,scale] duration-200 ease-out',
                  loading ? 'mr-1.5 w-4 scale-100 opacity-100' : 'mr-0 w-0 scale-75 opacity-0',
                )}
              >
                <Spinner
                  aria-hidden="true"
                  aria-label={undefined}
                  className={cn(!loading && 'animate-none')}
                  data-slot={loading ? 'spinner' : undefined}
                  role={undefined}
                />
              </span>
              <span className="inline-flex items-center gap-1.5">{okText}</span>
            </span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** 命令式弹窗全局宿主，挂载于应用根组件以共享 React Context */
export function ModalHost() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return (
    <>
      {items.map((record) => (
        <ModalItem key={record.id} record={record} />
      ))}
    </>
  );
}
