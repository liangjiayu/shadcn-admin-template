import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ProPagination } from '@/components/pro-ui';

const getVisiblePages = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[data-slot="pro-pagination-page"]')).map(
    (el) => el.textContent,
  );

const getEllipsisCount = (container: HTMLElement) =>
  container.querySelectorAll('[data-slot="pagination-ellipsis"]').length;

describe('ProPagination', () => {
  it('renders total summary with default, custom, false, and zero total', () => {
    const { rerender } = render(<ProPagination current={1} pageSize={10} total={35} />);
    expect(screen.getByText('第 1-10 条/总共 35 条')).toBeInTheDocument();

    rerender(<ProPagination current={4} pageSize={10} total={35} />);
    expect(screen.getByText('第 31-35 条/总共 35 条')).toBeInTheDocument();

    rerender(<ProPagination current={1} pageSize={10} total={0} />);
    expect(screen.getByText('第 0-0 条/总共 0 条')).toBeInTheDocument();

    rerender(
      <ProPagination
        current={2}
        pageSize={10}
        total={35}
        showTotal={(total, [start, end]) => `共 ${total} 项 (${start}~${end})`}
      />,
    );
    expect(screen.getByText('共 35 项 (11~20)')).toBeInTheDocument();

    rerender(<ProPagination current={1} pageSize={10} total={35} showTotal={false} />);
    expect(screen.queryByText(/总共/)).not.toBeInTheDocument();
  });

  it('navigates pages with button semantics, clamps out-of-range current, and ignores active click', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(
      <ProPagination current={1} pageSize={10} total={35} onChange={onChange} />,
    );

    const prevButton = screen.getByRole('button', { name: '上一页' });
    const nextButton = screen.getByRole('button', { name: '下一页' });
    const page1 = screen.getByRole('button', { name: '1' });

    expect(page1.tagName).toBe('BUTTON');
    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    await user.click(page1);
    expect(onChange).not.toHaveBeenCalled();

    await user.click(nextButton);
    expect(onChange).toHaveBeenLastCalledWith(2, 10);

    await user.click(screen.getByRole('button', { name: '4' }));
    expect(onChange).toHaveBeenLastCalledWith(4, 10);

    rerender(<ProPagination current={99} pageSize={10} total={35} onChange={onChange} />);
    expect(screen.getByRole('button', { name: '4' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '下一页' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: '上一页' }));
    expect(onChange).toHaveBeenLastCalledWith(3, 10);
  });

  it('builds page items with ellipses for start, middle, and end positions', () => {
    const { container, rerender } = render(<ProPagination current={1} pageSize={10} total={70} />);
    expect(getVisiblePages(container)).toEqual(['1', '2', '3', '4', '5', '6', '7']);
    expect(getEllipsisCount(container)).toBe(0);

    rerender(<ProPagination current={2} pageSize={10} total={100} />);
    expect(getVisiblePages(container)).toEqual(['1', '2', '3', '4', '5', '10']);
    expect(getEllipsisCount(container)).toBe(1);

    rerender(<ProPagination current={5} pageSize={10} total={100} />);
    expect(getVisiblePages(container)).toEqual(['1', '4', '5', '6', '10']);
    expect(getEllipsisCount(container)).toBe(2);

    rerender(<ProPagination current={8} pageSize={10} total={100} />);
    expect(getVisiblePages(container)).toEqual(['1', '6', '7', '8', '9', '10']);
    expect(getEllipsisCount(container)).toBe(1);
  });

  it('always resets current page to 1 when pageSize changes and supports custom options', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(
      <ProPagination
        current={2}
        pageSize={10}
        total={100}
        pageSizeOptions={[10, 20, 50]}
        onChange={onChange}
      />,
    );

    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: '20 条/页' }));

    expect(onChange).toHaveBeenCalledWith(1, 20);

    rerender(<ProPagination current={1} pageSize={15} total={100} pageSizeOptions={[10, 20]} />);
    expect(screen.getByRole('combobox')).toHaveTextContent('15 条/页');

    rerender(<ProPagination current={1} pageSize={10} total={100} showSizeChanger={false} />);
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('supports quick jumper with Enter, blur, digit filtering, and clamping', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(
      <ProPagination current={2} pageSize={10} total={85} onChange={onChange} />,
    );
    expect(screen.queryByRole('textbox', { name: '跳转页码' })).not.toBeInTheDocument();

    rerender(
      <ProPagination current={2} pageSize={10} total={85} showQuickJumper onChange={onChange} />,
    );

    const input = screen.getByRole('textbox', { name: '跳转页码' });
    await user.type(input, 'a5b{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(5, 10);
    expect(input).toHaveValue('');

    await user.type(input, '999');
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(9, 10);
    expect(input).toHaveValue('');

    onChange.mockClear();
    await user.type(input, '2{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue('');
  });

  it('supports size, align, hideOnSinglePage, and disabled state', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { container, rerender } = render(
      <ProPagination current={1} pageSize={10} total={10} hideOnSinglePage />,
    );
    expect(container).toBeEmptyDOMElement();

    rerender(
      <ProPagination
        align="center"
        current={2}
        disabled
        pageSize={10}
        showQuickJumper
        size="sm"
        total={50}
        onChange={onChange}
      />,
    );

    const nav = screen.getByRole('navigation', { name: '分页导航' });
    expect(nav).toHaveAttribute('data-size', 'sm');
    expect(nav).toHaveClass('justify-center');

    expect(screen.getByRole('button', { name: '上一页' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '下一页' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '3' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: '跳转页码' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: '3' }));
    expect(onChange).not.toHaveBeenCalled();

    rerender(<ProPagination align="left" current={1} pageSize={10} total={50} />);
    expect(screen.getByRole('navigation', { name: '分页导航' })).toHaveClass('justify-start');
  });
});
