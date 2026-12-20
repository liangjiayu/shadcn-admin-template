import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import {
  ProForm,
  ProFormCheckbox,
  ProFormCheckboxGroup,
  ProFormInput,
  ProFormNumber,
  ProFormPassword,
  ProFormRadioGroup,
  ProFormSelect,
  ProFormSwitch,
  ProFormTextarea,
  type ProFormOption,
} from '@/components/pro-ui';

const MIXED_OPTIONS: ProFormOption[] = [
  { label: '数字 1', value: 1 },
  { label: '字符串 1', value: '1' },
  { label: '禁用项', value: 'disabled', disabled: true },
];

describe('ProForm fields', () => {
  it('handles input, password visibility/clear, textarea, and number normalization', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function Demo() {
      const form = useForm<{
        username: string;
        password: string;
        bio: string;
        count: number | null;
      }>({
        defaultValues: {
          username: 'alice',
          password: 'secret',
          bio: '',
          count: 10,
        },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormInput
            control={form.control}
            name="username"
            label="用户名"
            placeholder="请输入用户名"
            allowClear
          />
          <ProFormPassword control={form.control} name="password" label="密码" allowClear />
          <ProFormTextarea
            control={form.control}
            name="bio"
            label="简介"
            rows={4}
            placeholder="填写简介"
          />
          <ProFormNumber
            control={form.control}
            name="count"
            label="数量"
            min={0}
            max={100}
            step={1}
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<Demo />);

    await user.click(screen.getByRole('button', { name: '清空输入' }));
    expect(screen.getByLabelText('用户名')).toHaveValue('');

    const passwordInput = screen.getByLabelText('密码');
    expect(passwordInput).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: '显示密码' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    const textarea = screen.getByLabelText('简介');
    expect(textarea).toHaveAttribute('rows', '4');
    await user.type(textarea, 'hello');

    const numberInput = screen.getByLabelText('数量');
    await user.clear(numberInput);

    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      username: '',
      password: 'secret',
      bio: 'hello',
      count: null,
    });
  });

  it('handles select single/multiple values, mixed string/number options, and clearing', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function Demo() {
      const form = useForm<{ single: string | number | null; multi: (string | number)[] }>({
        defaultValues: { single: 1, multi: ['1'] },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormSelect
            control={form.control}
            name="single"
            label="单选"
            options={MIXED_OPTIONS}
          />
          <ProFormSelect
            control={form.control}
            name="multi"
            label="多选"
            multiple
            options={MIXED_OPTIONS}
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<Demo />);

    const clearButtons = screen.getAllByRole('button', { name: '清空选择' });
    expect(clearButtons).toHaveLength(2);

    await user.click(clearButtons[0]!);
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      single: null,
      multi: ['1'],
    });

    await user.click(screen.getByRole('button', { name: '清空选择' }));
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
    });
    expect(onSubmit.mock.calls[1]?.[0]).toEqual({
      single: null,
      multi: [],
    });
  });

  it('handles radio group, checkbox, checkbox group, and switch controls', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function Demo() {
      const form = useForm<{
        radio?: string | number;
        checks: (string | number)[];
        agree: boolean;
        enabled: boolean;
      }>({
        defaultValues: {
          radio: 1,
          checks: ['1'],
          agree: false,
          enabled: false,
        },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormRadioGroup
            control={form.control}
            name="radio"
            label="单选组"
            options={MIXED_OPTIONS}
          />
          <ProFormCheckboxGroup
            control={form.control}
            name="checks"
            label="多选组"
            options={MIXED_OPTIONS}
          />
          <ProFormCheckbox
            control={form.control}
            name="agree"
            label="协议"
            checkboxLabel="同意条款"
          />
          <ProFormSwitch
            control={form.control}
            name="enabled"
            label="状态"
            switchLabel="立即启用"
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<Demo />);

    const radioGroup = screen.getByRole('radiogroup', { name: '单选组' });
    const stringRadio = screen.getAllByRole('radio', { name: '字符串 1' })[0]!;
    expect(radioGroup).toContainElement(stringRadio);
    await user.click(stringRadio);

    const numCheckbox = screen.getByRole('checkbox', { name: '数字 1' });
    await user.click(numCheckbox);

    const disabledCheckbox = screen.getByRole('checkbox', { name: '禁用项' });
    expect(disabledCheckbox).toHaveAttribute('aria-disabled', 'true');

    await user.click(screen.getByRole('checkbox', { name: '同意条款' }));
    await user.click(screen.getByRole('switch', { name: '立即启用' }));

    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      radio: '1',
      checks: ['1', 1],
      agree: true,
      enabled: true,
    });
  });
});
