import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PRO_ALERT_TYPES, ProAlert, type ProAlertType } from '@/components/pro-ui';

const TYPE_COLOR_PREFIX: Record<ProAlertType, string> = {
  info: 'blue',
  success: 'green',
  warning: 'amber',
  error: 'red',
};

describe('ProAlert', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('defaults to info type with icon visible and forwards native alert attributes', () => {
    render(
      <ProAlert
        title="系统维护通知"
        className="custom-alert"
        data-testid="alert"
        aria-live="polite"
      />,
    );

    const alert = screen.getByTestId('alert');
    expect(alert).toHaveAttribute('role', 'alert');
    expect(alert).toHaveAttribute('data-slot', 'pro-alert');
    expect(alert).toHaveAttribute('data-type', 'info');
    expect(alert).toHaveAttribute('aria-live', 'polite');
    expect(alert).toHaveClass('custom-alert', 'items-center', 'bg-blue-50', 'border-blue-200');
    expect(alert.querySelector('[data-slot="pro-alert-icon"]')).toBeInTheDocument();
    expect(screen.getByText('系统维护通知')).toHaveClass('font-normal');
  });

  it('applies light and dark semantic classes for all four alert types', () => {
    for (const type of PRO_ALERT_TYPES) {
      const color = TYPE_COLOR_PREFIX[type];
      const { unmount } = render(
        <ProAlert type={type} title={`${type} 提示`} data-testid={`alert-${type}`} />,
      );

      const alert = screen.getByTestId(`alert-${type}`);
      const icon = alert.querySelector('[data-slot="pro-alert-icon"]');

      expect(alert).toHaveAttribute('data-type', type);
      expect(alert.className).toContain(`bg-${color}-50`);
      expect(alert.className).toContain(`border-${color}-200`);
      expect(alert.className).toContain(`dark:bg-${color}-500/10`);
      expect(alert.className).toContain(`dark:border-${color}-500/30`);
      expect(icon?.className).toContain(`text-${color}-500`);
      expect(icon?.className).toContain(`dark:text-${color}-400`);

      unmount();
    }
  });

  it('supports hiding the icon or replacing it with a custom icon', () => {
    const { container, rerender } = render(<ProAlert title="无图标提示" showIcon={false} />);
    expect(container.querySelector('[data-slot="pro-alert-icon"]')).not.toBeInTheDocument();

    rerender(<ProAlert title="自定义图标" icon={<svg data-testid="custom-icon" />} />);
    expect(container.querySelector('[data-slot="pro-alert-icon"]')).toBeInTheDocument();
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
  });

  it('handles title, description, and children fallback with single and multiline layout', () => {
    const { rerender } = render(
      <ProAlert title="操作成功" description="数据已同步至所有节点" data-testid="alert" />,
    );

    expect(screen.getByTestId('alert')).toHaveClass('items-start');
    expect(screen.getByText('操作成功')).toHaveClass('font-medium');
    expect(screen.getByText('数据已同步至所有节点')).toHaveClass('text-muted-foreground');

    // 有 title 且未传 description 时，children 渲染为描述区
    rerender(
      <ProAlert title="标题" data-testid="alert">
        来自 children 的描述
      </ProAlert>,
    );
    expect(screen.getByTestId('alert')).toHaveClass('items-start');
    expect(screen.getByText('来自 children 的描述')).toHaveAttribute(
      'data-slot',
      'alert-description',
    );

    // description 与 children 同时存在时，description 优先
    rerender(
      <ProAlert title="标题" description="优先描述">
        被忽略的 children
      </ProAlert>,
    );
    expect(screen.getByText('优先描述')).toBeInTheDocument();
    expect(screen.queryByText('被忽略的 children')).not.toBeInTheDocument();

    // 无 title 与 description 时，children 作为主体内容渲染
    rerender(<ProAlert data-testid="alert">纯文本提示</ProAlert>);
    expect(screen.getByTestId('alert')).toHaveClass('items-center');
    expect(screen.getByText('纯文本提示')).toHaveAttribute('data-slot', 'alert-title');

    // 数字 0 不被当作空内容忽略
    rerender(<ProAlert title={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('renders action alongside close button and completes close animation with callbacks', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const afterClose = vi.fn();

    const { container } = render(
      <ProAlert
        title="可关闭提示"
        description="包含右侧操作与关闭按钮"
        action={<button type="button">查看详情</button>}
        closable
        closeIcon="不再提示"
        onClose={onClose}
        afterClose={afterClose}
      />,
    );

    expect(screen.getByRole('button', { name: '查看详情' })).toBeInTheDocument();
    const closeButton = screen.getByRole('button', { name: '关闭' });
    expect(closeButton).toHaveTextContent('不再提示');

    fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(afterClose).not.toHaveBeenCalled();
    expect(container.querySelector('[data-slot="pro-alert-wrapper"]')).toHaveAttribute(
      'data-closing',
      '',
    );
    expect(closeButton).toBeDisabled();

    // 过渡动画期间重复点击不重复触发 onClose
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(afterClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps alert open when onClose calls preventDefault and cleans up timer on unmount', () => {
    vi.useFakeTimers();
    const afterClose = vi.fn();
    const onClose = vi.fn((event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
    });

    const { rerender, unmount } = render(
      <ProAlert title="拦截关闭" closable onClose={onClose} afterClose={afterClose} />,
    );

    fireEvent.click(screen.getByRole('button', { name: '关闭' }));
    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(afterClose).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // 允许关闭后在过渡期间卸载，不应误触发 afterClose
    rerender(<ProAlert title="中途卸载" closable afterClose={afterClose} />);
    fireEvent.click(screen.getByRole('button', { name: '关闭' }));
    unmount();

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(afterClose).not.toHaveBeenCalled();
  });
});
