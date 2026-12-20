import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import { ProForm, ProFormDatePicker, ProFormDateRangePicker } from '@/components/pro-ui';

function getDayButton(day: number) {
  const button = screen
    .getAllByRole('button')
    .find((item) => item.textContent?.trim() === String(day) && item.hasAttribute('data-day'));
  if (!button) {
    throw new Error(`Day button ${day} not found`);
  }
  return button;
}

describe('ProFormDatePicker & ProFormDateRangePicker', () => {
  it('selects, formats, disables, and clears single dates', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function Demo() {
      const form = useForm<{ deadline: string | null; locked: string | null }>({
        defaultValues: {
          deadline: '2026-06-10',
          locked: '2026-06-15',
        },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormDatePicker
            control={form.control}
            name="deadline"
            label="截止日期"
            displayFormat="YYYY年MM月DD日"
            disabledDate={(date) => date.getDate() === 12}
            fieldProps={{ className: 'w-56' }}
          />
          <ProFormDatePicker
            control={form.control}
            name="locked"
            label="不可清空日期"
            allowClear={false}
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<Demo />);

    const trigger = screen.getByLabelText('截止日期');
    expect(trigger).toHaveTextContent('2026年06月10日');
    expect(trigger).not.toHaveClass('w-56');
    expect(trigger.parentElement).toHaveClass('w-56');
    expect(screen.getAllByRole('button', { name: '清空日期' })).toHaveLength(1);

    await user.click(trigger);
    expect(getDayButton(12)).toBeDisabled();

    await user.click(getDayButton(20));
    expect(trigger).toHaveTextContent('2026年06月20日');

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      deadline: '2026-06-20',
      locked: '2026-06-15',
    });

    await user.click(screen.getByRole('button', { name: '清空日期' }));
    expect(trigger).toHaveTextContent('请选择日期');

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
    });
    expect(onSubmit.mock.calls[1]?.[0]).toEqual({
      deadline: null,
      locked: '2026-06-15',
    });
  });

  it('commits sorted date ranges, discards incomplete drafts, and clears to null', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function Demo() {
      const form = useForm<{ period: [string, string] | null }>({
        defaultValues: {
          period: ['2026-06-05', '2026-06-10'],
        },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormDateRangePicker
            control={form.control}
            name="period"
            label="活动周期"
            numberOfMonths={1}
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<Demo />);

    const trigger = screen.getByLabelText('活动周期');
    expect(trigger).toHaveTextContent('2026-06-05 ~ 2026-06-10');

    // 打开后仅点选一个日期就关闭，应丢弃草稿保留原值
    await user.click(trigger);
    await user.click(getDayButton(18));
    await user.keyboard('{Escape}');
    expect(trigger).toHaveTextContent('2026-06-05 ~ 2026-06-10');

    // 逆序点选两个日期，应自动排序并提交新区间
    await user.click(trigger);
    await user.click(getDayButton(22));
    await user.click(getDayButton(14));
    expect(trigger).toHaveTextContent('2026-06-14 ~ 2026-06-22');

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      period: ['2026-06-14', '2026-06-22'],
    });

    await user.click(screen.getByRole('button', { name: '清空日期范围' }));
    expect(trigger).toHaveTextContent('请选择日期范围');

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
    });
    expect(onSubmit.mock.calls[1]?.[0]).toEqual({
      period: null,
    });
  });
});
