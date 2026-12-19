import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Toaster, toast } from '@/components/pro-ui';

describe('toast', () => {
  afterEach(() => {
    act(() => {
      toast.close();
    });
    vi.useRealTimers();
  });

  it('renders shortcut toasts with status icons and no close button by default', () => {
    render(<Toaster />);

    act(() => {
      toast.success('保存成功');
      toast.info('提示信息');
      toast.warning('风险警告');
      toast.error('保存失败');
      toast.add({ title: '无图标提示' });
    });

    expect(screen.getByText('保存成功')).toBeInTheDocument();
    expect(screen.getByText('提示信息')).toBeInTheDocument();
    expect(screen.getByText('风险警告')).toBeInTheDocument();
    expect(screen.getByText('保存失败')).toBeInTheDocument();
    expect(screen.getByText('无图标提示')).toBeInTheDocument();

    expect(document.querySelectorAll('[data-slot="toast-icon"]')).toHaveLength(4);
    expect(screen.queryByRole('button', { name: '关闭通知' })).not.toBeInTheDocument();
  });

  it('renders description, action button, and close button when configured', () => {
    const onUndo = vi.fn();
    render(<Toaster />);

    act(() => {
      toast.add({
        actionProps: {
          children: '撤销',
          onClick: onUndo,
        },
        data: { closable: true },
        description: '详细说明文案',
        title: '操作完成',
        type: 'info',
      });
    });

    expect(screen.getByText('操作完成')).toBeInTheDocument();
    expect(screen.getByText('详细说明文案')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '撤销' }));
    expect(onUndo).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: '关闭通知' }));
    expect(screen.queryByText('操作完成')).not.toBeInTheDocument();
  });

  it('updates an existing toast in place and closes single or all toasts', () => {
    render(<Toaster />);

    let id = '';
    act(() => {
      id = toast.loading('加载中…');
      toast.warning('另一条提示');
    });

    expect(screen.getByText('加载中…')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '关闭通知' })).not.toBeInTheDocument();

    act(() => {
      toast.update(id, {
        data: { closable: true },
        title: '加载完成',
        type: 'success',
      });
    });

    expect(screen.queryByText('加载中…')).not.toBeInTheDocument();
    expect(screen.getByText('加载完成')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '关闭通知' })).toBeInTheDocument();

    act(() => {
      toast.close(id);
    });
    expect(screen.queryByText('加载完成')).not.toBeInTheDocument();
    expect(screen.getByText('另一条提示')).toBeInTheDocument();

    act(() => {
      toast.close();
    });
    expect(screen.queryByText('另一条提示')).not.toBeInTheDocument();
  });

  it('transitions loading to success and error with toast.promise', async () => {
    render(<Toaster />);

    let resolveTask!: (value: { name: string }) => void;
    const successPromise = new Promise<{ name: string }>((resolve) => {
      resolveTask = resolve;
    });

    let promiseResult!: Promise<{ name: string }>;
    act(() => {
      promiseResult = toast.promise(successPromise, {
        error: '创建失败',
        loading: '正在创建…',
        success: (data) => `${data.name}创建成功`,
      });
    });

    expect(screen.getByText('正在创建…')).toBeInTheDocument();

    await act(async () => {
      resolveTask({ name: '任务 A' });
      await promiseResult;
    });

    expect(screen.getByText('任务 A创建成功')).toBeInTheDocument();

    let rejectTask!: (reason?: unknown) => void;
    const errorPromise = new Promise<void>((_, reject) => {
      rejectTask = reject;
    });

    let failedPromise!: Promise<void>;
    act(() => {
      failedPromise = toast.promise(errorPromise, {
        error: { data: { closable: true }, description: '同步失败' },
        loading: '正在同步…',
        success: '同步成功',
      });
    });

    expect(screen.getByText('正在同步…')).toBeInTheDocument();

    await act(async () => {
      rejectTask(new Error('network error'));
      await failedPromise.catch(() => {});
    });

    expect(screen.getByText('同步失败')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '关闭通知' })).toBeInTheDocument();
  });

  it('auto-dismisses after default 3000ms timeout while keeping loading toasts open', () => {
    vi.useFakeTimers();
    render(<Toaster />);

    act(() => {
      toast.success('自动关闭消息');
      toast.loading('常驻加载消息');
    });

    expect(screen.getByText('自动关闭消息')).toBeInTheDocument();
    expect(screen.getByText('常驻加载消息')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2999);
    });

    expect(screen.getByText('自动关闭消息')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(screen.queryByText('自动关闭消息')).not.toBeInTheDocument();
    expect(screen.getByText('常驻加载消息')).toBeInTheDocument();
  });

  it('defaults limit to 5 and marks oldest toasts as limited when exceeded', () => {
    render(<Toaster />);

    act(() => {
      for (let index = 1; index <= 6; index += 1) {
        toast.success(`消息 ${index}`);
      }
    });

    const toasts = Array.from(document.querySelectorAll('[data-slot="toast"]'));
    expect(toasts).toHaveLength(6);

    const limitedToast = screen.getByText('消息 1').closest('[data-slot="toast"]');
    const visibleToast2 = screen.getByText('消息 2').closest('[data-slot="toast"]');
    const visibleToast6 = screen.getByText('消息 6').closest('[data-slot="toast"]');

    expect(limitedToast).toHaveAttribute('data-limited');
    expect(visibleToast2).not.toHaveAttribute('data-limited');
    expect(visibleToast6).not.toHaveAttribute('data-limited');
    expect(visibleToast6).toHaveStyle({ '--toast-index': '0' });
    expect(visibleToast2).toHaveStyle({ '--toast-index': '4' });
  });
});
