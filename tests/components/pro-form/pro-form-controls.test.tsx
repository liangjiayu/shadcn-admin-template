import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import {
  ProForm,
  ProFormCheckbox,
  ProFormCheckboxGroup,
  ProFormDatePicker,
  ProFormRadioGroup,
  ProFormSlider,
  ProFormSwitch,
  type ProFormOption,
} from '@/components/pro-form';

const groupOptions: readonly ProFormOption[] = [
  { label: '数字 1', value: 1 },
  { label: '字符 1', value: '1' },
  { label: '禁用项', value: 'off', disabled: true },
];

describe('ProForm boolean, group, slider, and date controls', () => {
  it('toggles ProFormCheckbox and ProFormSwitch from undefined defaults', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function ToggleForm() {
      const form = useForm<{ agree?: boolean; notify?: boolean }>({
        defaultValues: {},
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormCheckbox name="agree" label="同意协议" />
          <ProFormSwitch name="notify" label="开启通知" />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<ToggleForm />);

    const checkbox = screen.getByRole('checkbox', { name: '同意协议' });
    const switchControl = screen.getByRole('switch', { name: '开启通知' });

    expect(checkbox).not.toBeChecked();
    expect(switchControl).not.toBeChecked();

    await user.click(checkbox);
    await user.click(switchControl);
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ agree: true, notify: true });
  });

  it('handles ProFormCheckboxGroup selection, number/string distinction, and disabled option', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function CheckboxGroupForm() {
      const form = useForm<{ roles: (string | number)[] }>({
        defaultValues: { roles: [1] },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormCheckboxGroup name="roles" label="权限组" options={groupOptions} />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<CheckboxGroupForm />);

    expect(screen.getByRole('group', { name: '权限组' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: '数字 1' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: '字符 1' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: '禁用项' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    await user.click(screen.getByRole('checkbox', { name: '字符 1' }));
    await user.click(screen.getByRole('checkbox', { name: '数字 1' }));
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ roles: ['1'] });
  });

  it('handles ProFormRadioGroup selection with number/string options and disabled item', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function RadioGroupForm() {
      const form = useForm<{ level: string | number | null }>({
        defaultValues: { level: 1 },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormRadioGroup name="level" label="等级" options={groupOptions} />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<RadioGroupForm />);

    expect(screen.getByRole('radiogroup', { name: '等级' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '数字 1' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '禁用项' })).toHaveAttribute('aria-disabled', 'true');

    await user.click(screen.getByRole('radio', { name: '字符 1' }));
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ level: '1' });
  });

  it('renders ProFormSlider values, hides value when showValue is false, and updates via keyboard', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function SliderForm({ showValue = true }: { showValue?: boolean }) {
      const form = useForm<{ volume: number[]; range: number[] }>({
        defaultValues: { volume: [30], range: [20, 80] },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormSlider
            name="volume"
            label="音量"
            showValue={showValue}
            fieldProps={{ min: 0, max: 100, step: 5 }}
          />
          <ProFormSlider name="range" label="区间" fieldProps={{ min: 0, max: 100 }} />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    const { rerender } = render(<SliderForm />);

    expect(screen.getByText('30')).toBeInTheDocument();
    expect(screen.getByText('20 – 80')).toBeInTheDocument();

    const sliders = screen.getAllByRole('slider', { hidden: true });
    sliders[0].focus();
    await user.keyboard('{ArrowRight}');

    expect(screen.getByText('35')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ volume: [35], range: [20, 80] });

    rerender(<SliderForm showValue={false} />);
    expect(screen.queryByText('35')).not.toBeInTheDocument();
  });

  it('handles ProFormDatePicker formatting, calendar selection, invalid fallback, and clearing', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function DatePickerForm({
      defaultDate,
      allowClear = true,
    }: {
      defaultDate?: string | null;
      allowClear?: boolean;
    }) {
      const form = useForm<{ date: string | null }>({
        defaultValues: { date: defaultDate ?? null },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormDatePicker
            name="date"
            label="发布日期"
            placeholder="选择发布日期"
            allowClear={allowClear}
            calendarProps={{ defaultMonth: new Date(2026, 4, 1) }}
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    const { unmount } = render(<DatePickerForm defaultDate="not-a-date" />);
    const trigger = screen.getByRole('button', { name: '发布日期' });
    expect(trigger).toHaveTextContent('选择发布日期');
    expect(screen.queryByRole('button', { name: '清空日期' })).not.toBeInTheDocument();

    await user.click(trigger);
    await user.click(await screen.findByRole('button', { name: /15/ }));

    expect(trigger).toHaveTextContent('2026-05-15');
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ date: '2026-05-15' });

    await user.click(screen.getByRole('button', { name: '清空日期' }));
    expect(trigger).toHaveTextContent('选择发布日期');

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
    });
    expect(onSubmit.mock.calls[1][0]).toEqual({ date: null });

    unmount();

    render(<DatePickerForm defaultDate="2026-06-01" allowClear={false} />);
    expect(screen.getByRole('button', { name: '发布日期' })).toHaveTextContent('2026-06-01');
    expect(screen.queryByRole('button', { name: '清空日期' })).not.toBeInTheDocument();
  });
});
