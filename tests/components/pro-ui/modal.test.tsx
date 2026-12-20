import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createContext, useContext } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ModalHost, modal } from '@/components/pro-ui';

const ThemeContext = createContext('default');

function ContextProbe() {
  const value = useContext(ThemeContext);
  return <span>上下文：{value}</span>;
}

describe('modal', () => {
  afterEach(() => {
    act(() => {
      modal.closeAll();
    });
  });

  it('renders confirm dialog without icon by default and resolves true on confirm', async () => {
    const onOk = vi.fn();
    render(<ModalHost />);

    let promise!: Promise<boolean>;
    act(() => {
      promise = modal.confirm({
        cancelText: '返回',
        description: '删除后不可恢复',
        okText: '删除',
        okVariant: 'destructive',
        onOk,
        title: '确认删除',
      });
    });

    expect(screen.getByText('确认删除')).toBeInTheDocument();
    expect(screen.getByText('删除后不可恢复')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="modal-icon"]')).not.toBeInTheDocument();

    const okButton = screen.getByRole('button', { name: '删除' });
    expect(screen.getByRole('button', { name: '返回' })).toBeInTheDocument();

    fireEvent.click(okButton);

    expect(onOk).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-slot="spinner"]')).not.toBeInTheDocument();
    await expect(promise).resolves.toBe(true);
    await waitFor(() => {
      expect(screen.queryByText('确认删除')).not.toBeInTheDocument();
    });
  });

  it('calls onCancel once and resolves false when cancelled', async () => {
    const onCancel = vi.fn();
    render(<ModalHost />);

    let promise!: Promise<boolean>;
    act(() => {
      promise = modal.confirm({
        onCancel,
        title: '取消操作',
      });
    });

    fireEvent.click(screen.getByRole('button', { name: '取消' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    await expect(promise).resolves.toBe(false);
    await waitFor(() => {
      expect(screen.queryByText('取消操作')).not.toBeInTheDocument();
    });
  });

  it.each([
    { method: modal.info, title: '信息标题', type: 'info' },
    { method: modal.success, title: '成功标题', type: 'success' },
    { method: modal.warning, title: '警告标题', type: 'warning' },
    { method: modal.error, title: '错误标题', type: 'error' },
  ] as const)(
    'renders modal.$type as a single-button dialog with semantic icon',
    async ({ method, title, type }) => {
      render(<ModalHost />);

      let promise!: Promise<boolean>;
      act(() => {
        promise = method({
          description: `${type} 描述`,
          title,
        });
      });

      const content = document.querySelector('[data-slot="alert-dialog-content"]');
      expect(content).toHaveAttribute('data-type', type);
      expect(document.querySelector('[data-slot="modal-icon"]')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: '取消' })).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: '知道了' }));
      await expect(promise).resolves.toBe(true);
      await waitFor(() => {
        expect(screen.queryByText(title)).not.toBeInTheDocument();
      });
    },
  );

  it('supports size, custom icon, icon=null, and button props', async () => {
    render(<ModalHost />);

    let hiddenIconPromise!: Promise<boolean>;
    act(() => {
      hiddenIconPromise = modal.info({
        icon: null,
        size: 'sm',
        title: '隐藏图标',
      });
    });

    expect(document.querySelector('[data-slot="alert-dialog-content"]')).toHaveAttribute(
      'data-size',
      'sm',
    );
    expect(document.querySelector('[data-slot="modal-icon"]')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '知道了' }));
    await expect(hiddenIconPromise).resolves.toBe(true);

    let customIconPromise!: Promise<boolean>;
    act(() => {
      customIconPromise = modal.confirm({
        cancelProps: { 'data-testid': 'custom-cancel' } as Record<string, string>,
        icon: <span data-testid="custom-icon">!</span>,
        okProps: { 'data-testid': 'custom-ok' } as Record<string, string>,
        title: '自定义图标',
      });
    });

    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    expect(screen.getByTestId('custom-ok')).toBeInTheDocument();
    expect(screen.getByTestId('custom-cancel')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('custom-cancel'));
    await expect(customIconPromise).resolves.toBe(false);
  });

  it('shows spinner during async onOk, prevents duplicate submits, and blocks closing', async () => {
    let finish!: () => void;
    const onOk = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const onCancel = vi.fn();
    render(<ModalHost />);

    let promise!: Promise<boolean>;
    act(() => {
      promise = modal.confirm({
        okText: '提交',
        onCancel,
        onOk,
        title: '提交数据',
      });
    });

    const okButton = screen.getByRole('button', { name: '提交' });
    const cancelButton = screen.getByRole('button', { name: '取消' });

    await act(async () => {
      fireEvent.click(okButton);
      fireEvent.click(okButton);
      await Promise.resolve();
    });

    expect(onOk).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '提交' })).toBeDisabled();
    expect(okButton).toHaveAttribute('aria-busy', 'true');
    expect(cancelButton).toBeDisabled();
    expect(document.querySelector('[data-slot="spinner"]')).toBeInTheDocument();

    fireEvent.click(cancelButton);
    expect(onCancel).not.toHaveBeenCalled();

    await act(async () => {
      finish();
      await Promise.resolve();
    });

    await expect(promise).resolves.toBe(true);
  });

  it('restores interactive state without rejecting or closing when async onOk throws', async () => {
    let fail!: (reason?: unknown) => void;
    const onOk = vi.fn(
      () =>
        new Promise<void>((_, reject) => {
          fail = reject;
        }),
    );
    render(<ModalHost />);

    let promise!: Promise<boolean>;
    act(() => {
      promise = modal.confirm({
        onOk,
        title: '保存变更',
      });
    });

    const okButton = screen.getByRole('button', { name: '确认' });
    const cancelButton = screen.getByRole('button', { name: '取消' });

    await act(async () => {
      fireEvent.click(okButton);
      await Promise.resolve();
    });

    expect(okButton).toBeDisabled();

    await act(async () => {
      fail(new Error('submit failed'));
      await Promise.resolve();
    });

    expect(screen.getByText('保存变更')).toBeInTheDocument();
    expect(okButton).toBeEnabled();
    expect(cancelButton).toBeEnabled();
    expect(document.querySelector('[data-slot="spinner"]')).not.toBeInTheDocument();

    fireEvent.click(cancelButton);
    await expect(promise).resolves.toBe(false);
  });

  it('keeps dialog open without loading state when sync onOk throws', async () => {
    const onOk = vi.fn(() => {
      throw new Error('sync failed');
    });
    render(<ModalHost />);

    let promise!: Promise<boolean>;
    act(() => {
      promise = modal.confirm({
        onOk,
        title: '同步校验',
      });
    });

    const okButton = screen.getByRole('button', { name: '确认' });
    fireEvent.click(okButton);

    expect(onOk).toHaveBeenCalledTimes(1);
    expect(screen.getByText('同步校验')).toBeInTheDocument();
    expect(okButton).toBeEnabled();
    expect(document.querySelector('[data-slot="spinner"]')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '取消' }));
    await expect(promise).resolves.toBe(false);
  });

  it('stacks multiple modals, shares React Context, and closes all via modal.closeAll', async () => {
    render(
      <ThemeContext.Provider value="admin-scope">
        <ModalHost />
      </ThemeContext.Provider>,
    );

    let first!: Promise<boolean>;
    let second!: Promise<boolean>;
    act(() => {
      first = modal.confirm({
        description: <ContextProbe />,
        title: '第一层弹窗',
      });
      second = modal.warning({
        title: '第二层弹窗',
      });
    });

    expect(screen.getByText('第一层弹窗')).toBeInTheDocument();
    expect(screen.getByText('第二层弹窗')).toBeInTheDocument();
    expect(screen.getByText('上下文：admin-scope')).toBeInTheDocument();

    act(() => {
      modal.closeAll();
    });

    await expect(Promise.all([first, second])).resolves.toEqual([false, false]);
    await waitFor(() => {
      expect(screen.queryByText('第一层弹窗')).not.toBeInTheDocument();
      expect(screen.queryByText('第二层弹窗')).not.toBeInTheDocument();
    });
  });
});
