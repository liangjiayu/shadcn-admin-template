import { zodResolver } from '@hookform/resolvers/zod';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { ProForm, ProFormField, ProFormGroup, ProFormInput } from '@/components/pro-form';
import { optionKey } from '@/components/pro-form/options';

function InlineForm() {
  const form = useForm({ defaultValues: { keyword: '' } });
  return (
    <ProForm form={form} onSubmit={vi.fn()} layout="inline">
      <ProFormInput name="keyword" label="关键字" />
    </ProForm>
  );
}

describe('ProForm core', () => {
  it('submits zod-transformed values and handles invalid submissions with accessible error linkage', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onInvalid = vi.fn();

    const schema = z.object({
      code: z
        .string()
        .min(1, '请输入编码')
        .transform((value) => Number(value)),
    });

    function DemoForm() {
      const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: { code: '' },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit} onInvalid={onInvalid}>
          <ProFormInput name="code" label="编码" description="仅输入数字" required />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<DemoForm />);

    const input = screen.getByLabelText(/编码/);
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toHaveAttribute('aria-invalid', 'false');

    await user.click(screen.getByRole('button', { name: '提交' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(onInvalid).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('请输入编码')).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'true');

    const describedBy = input.getAttribute('aria-describedby') ?? '';
    const ids = describedBy.split(' ').filter(Boolean);
    expect(ids).toHaveLength(2);
    expect(document.getElementById(ids[0])?.textContent).toBe('仅输入数字');
    expect(document.getElementById(ids[1])?.textContent).toBe('请输入编码');

    await user.type(input, '42');
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ code: 42 });
  });

  it('prevents duplicate submissions while async onSubmit is pending', async () => {
    const user = userEvent.setup();
    let resolveSubmit!: () => void;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    function AsyncForm() {
      const form = useForm({ defaultValues: { name: 'Alice' } });
      return (
        <ProForm form={form} onSubmit={onSubmit} aria-label="异步表单">
          <ProFormInput name="name" label="名称" />
          <button type="submit">保存</button>
        </ProForm>
      );
    }

    render(<AsyncForm />);

    const formEl = screen.getByRole('form', { name: '异步表单' });
    const submitButton = screen.getByRole('button', { name: '保存' });

    await user.click(submitButton);

    await waitFor(() => {
      expect(formEl).toHaveAttribute('aria-busy', 'true');
    });
    expect(screen.getByLabelText('名称')).toBeDisabled();
    expect(submitButton).toBeDisabled();

    formEl.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(onSubmit).toHaveBeenCalledTimes(1);

    resolveSubmit();

    await waitFor(() => {
      expect(formEl).toHaveAttribute('aria-busy', 'false');
    });
    expect(submitButton).toBeEnabled();
  });

  it('disables interaction via ProFormGroup or field without dropping submitted values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function DisabledFieldForm() {
      const form = useForm({
        defaultValues: {
          locked: 'keep-me',
          grouped: 'group-value',
          editable: 'initial',
        },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit} layout="horizontal">
          <ProFormInput name="locked" label="只读字段" disabled />
          <ProFormGroup title="分组信息" description="整组禁用" columns={2} disabled>
            <ProFormInput name="grouped" label="分组字段" />
          </ProFormGroup>
          <ProFormField
            name="editable"
            label="自定义字段"
            render={({ field, controlProps }) => (
              <input {...field} {...controlProps} value={field.value ?? ''} />
            )}
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<DisabledFieldForm />);

    expect(screen.getByText('分组信息')).toBeInTheDocument();
    expect(screen.getByText('整组禁用')).toBeInTheDocument();
    expect(screen.getByLabelText('只读字段')).toBeDisabled();
    expect(screen.getByLabelText('分组字段')).toBeDisabled();
    expect(screen.getByLabelText('自定义字段')).toBeEnabled();

    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({
      locked: 'keep-me',
      grouped: 'group-value',
      editable: 'initial',
    });
  });

  it('applies inline layout styling and distinguishes numeric and string option keys', () => {
    const { container } = render(<InlineForm />);
    expect(container.querySelector('fieldset')?.className).toContain('flex-row');
    expect(optionKey({ value: 1 })).toBe('number:1');
    expect(optionKey({ value: '1' })).toBe('string:1');
    expect(optionKey({ value: 1 })).not.toBe(optionKey({ value: '1' }));
  });
});
