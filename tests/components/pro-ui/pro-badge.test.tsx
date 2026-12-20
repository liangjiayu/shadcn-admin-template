import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { PRO_BADGE_COLORS, ProBadge } from '@/components/pro-ui';

describe('ProBadge', () => {
  it('inherits Badge pill styling, forwards native attributes, and supports polymorphic render', () => {
    const { rerender } = render(
      <ProBadge title="状态标签" className="custom-class" data-testid="badge">
        进行中
      </ProBadge>,
    );

    const badge = screen.getByTestId('badge');
    expect(badge.tagName).toBe('SPAN');
    expect(badge).toHaveTextContent('进行中');
    expect(badge).toHaveAttribute('title', '状态标签');
    expect(badge).toHaveAttribute('data-slot', 'pro-badge');
    expect(badge).toHaveAttribute('data-color', 'default');
    expect(badge).toHaveAttribute('data-size', 'default');
    expect(badge).toHaveAttribute('data-variant', 'filled');
    expect(badge).toHaveClass('rounded-4xl', 'h-5', 'border-transparent', 'custom-class');

    rerender(
      <ProBadge variant="outlined" data-testid="badge">
        描边默认
      </ProBadge>,
    );
    expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'outlined');
    expect(screen.getByTestId('badge')).toHaveClass('border-border');

    rerender(
      <ProBadge color="blue" render={<a href="/docs" />}>
        文档链接
      </ProBadge>,
    );

    const link = screen.getByRole('link', { name: '文档链接' });
    expect(link).toHaveAttribute('href', '/docs');
    expect(link).toHaveClass('bg-blue-50', 'text-blue-700');
  });

  it('supports all Tailwind preset colors across filled and outlined variants with dark mode classes', () => {
    const tailwindColors = PRO_BADGE_COLORS.filter((color) => color !== 'default');

    for (const color of tailwindColors) {
      const { unmount } = render(
        <>
          <ProBadge color={color} variant="filled" data-testid={`filled-${color}`}>
            {color}
          </ProBadge>
          <ProBadge color={color} variant="outlined" data-testid={`outlined-${color}`}>
            {color}
          </ProBadge>
        </>,
      );

      const filled = screen.getByTestId(`filled-${color}`);
      expect(filled).toHaveAttribute('data-color', color);
      expect(filled).toHaveAttribute('data-variant', 'filled');
      expect(filled.className).toContain(`dark:bg-${color}-500/`);
      expect(filled.className).toContain(`dark:text-${color}-300`);
      expect(filled).toHaveClass('border-transparent');

      const outlined = screen.getByTestId(`outlined-${color}`);
      expect(outlined).toHaveAttribute('data-color', color);
      expect(outlined).toHaveAttribute('data-variant', 'outlined');
      expect(outlined.className).toContain(`border-${color}-200`);
      expect(outlined.className).toContain(`dark:border-${color}-500/30`);

      unmount();
    }
  });

  it('applies size scale aligned with Badge and renders dot and icon slots', () => {
    const { container, rerender } = render(
      <ProBadge color="blue" size="sm" dot icon={<svg data-testid="custom-icon" />}>
        标签
      </ProBadge>,
    );

    const badge = container.querySelector('[data-slot="pro-badge"]');
    const dot = container.querySelector('[data-slot="pro-badge-dot"]');
    const icon = container.querySelector('[data-slot="pro-badge-icon"]');

    expect(badge).toHaveAttribute('data-size', 'sm');
    expect(badge).toHaveClass('h-4.5');
    expect(dot).toBeInTheDocument();
    expect(dot).toHaveClass('bg-blue-500');
    expect(icon).toBeInTheDocument();
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();

    rerender(
      <ProBadge color="blue" size="lg">
        标签
      </ProBadge>,
    );
    expect(container.querySelector('[data-slot="pro-badge"]')).toHaveClass('h-6');
  });

  it('renders close button only when onClose is provided and stays stateless on click', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onClose = vi.fn();

    const { rerender } = render(<ProBadge onClick={onClick}>普通标签</ProBadge>);
    expect(screen.queryByRole('button', { name: '关闭' })).not.toBeInTheDocument();

    rerender(
      <ProBadge onClick={onClick} onClose={onClose}>
        受控标签
      </ProBadge>,
    );

    await user.click(screen.getByRole('button', { name: '关闭' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByText('受控标签')).toBeInTheDocument();
  });
});
