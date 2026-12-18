import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { proConfirm } from '@/components/pro-ui';

const suppressSubmitFailed = (reason: unknown) => {
  if (reason instanceof Error && reason.message === 'submit failed') {
    return;
  }
  throw reason;
};

describe('proConfirm', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('renders custom content and resolves true on confirm after cleanup', async () => {
    vi.useFakeTimers();
    const onOk = vi.fn();

    const promise = proConfirm({
      title: '确认删除',
      content: '删除后不可恢复',
      okText: '删除',
      cancelText: '返回',
      okVariant: 'destructive',
      onOk,
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('确认删除')).toBeInTheDocument();
    expect(screen.getByText('删除后不可恢复')).toBeInTheDocument();

    const okButton = screen.getByRole('button', { name: '删除' });
    expect(screen.getByRole('button', { name: '返回' })).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(okButton);
      await Promise.resolve();
    });

    expect(onOk).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });

    await expect(promise).resolves.toBe(true);
    expect(screen.queryByText('确认删除')).not.toBeInTheDocument();
    expect(document.body.childElementCount).toBe(0);
  });

  it('calls onCancel and resolves false when cancelled', async () => {
    vi.useFakeTimers();
    const onCancel = vi.fn();

    const promise = proConfirm({
      title: '取消操作',
      onCancel,
    });

    await act(async () => {
      await Promise.resolve();
    });

    const cancelButton = screen.getByRole('button', { name: '取消' });

    await act(async () => {
      fireEvent.click(cancelButton);
      await Promise.resolve();
    });

    expect(onCancel).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });

    await expect(promise).resolves.toBe(false);
    expect(screen.queryByText('取消操作')).not.toBeInTheDocument();
    expect(document.body.childElementCount).toBe(0);
  });

  it('shows loading state during async onOk and blocks closing until resolved', async () => {
    vi.useFakeTimers();
    let finish!: () => void;
    const onOk = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const onCancel = vi.fn();

    const promise = proConfirm({
      title: '提交数据',
      onOk,
      onCancel,
    });

    await act(async () => {
      await Promise.resolve();
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '确认' }));
      await Promise.resolve();
    });

    const loadingButton = screen.getByRole('button', { name: '处理中...' });
    const cancelButton = screen.getByRole('button', { name: '取消' });
    expect(loadingButton).toBeDisabled();
    expect(cancelButton).toBeDisabled();

    await act(async () => {
      fireEvent.click(cancelButton);
      await Promise.resolve();
    });
    expect(onCancel).not.toHaveBeenCalled();

    await act(async () => {
      finish();
      await Promise.resolve();
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });

    await expect(promise).resolves.toBe(true);
  });

  it('restores interactive state without closing when async onOk rejects', async () => {
    vi.useFakeTimers();
    let fail!: (reason?: unknown) => void;
    const onOk = vi.fn(
      () =>
        new Promise<void>((_, reject) => {
          fail = reject;
        }),
    );

    process.on('unhandledRejection', suppressSubmitFailed);

    try {
      const promise = proConfirm({
        title: '保存变更',
        onOk,
      });

      await act(async () => {
        await Promise.resolve();
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: '确认' }));
        await Promise.resolve();
      });

      expect(screen.getByRole('button', { name: '处理中...' })).toBeDisabled();

      await act(async () => {
        fail(new Error('submit failed'));
        await Promise.resolve();
      });

      const retryButton = screen.getByRole('button', { name: '确认' });
      expect(retryButton).toBeEnabled();
      expect(screen.getByRole('button', { name: '取消' })).toBeEnabled();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: '取消' }));
        await vi.advanceTimersByTimeAsync(200);
      });

      await expect(promise).resolves.toBe(false);
    } finally {
      process.off('unhandledRejection', suppressSubmitFailed);
    }
  });
});
