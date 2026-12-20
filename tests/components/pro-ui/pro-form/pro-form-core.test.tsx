import { zodResolver } from '@hookform/resolvers/zod';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import {
  ProForm,
  ProFormField,
  ProFormGroup,
  ProFormInput,
  ProFormItem,
} from '@/components/pro-ui';
import { Input } from '@/components/ui/input';
import { TooltipProvider } from '@/components/ui/tooltip';

function LayoutDemo() {
  const form = useForm({ defaultValues: { a: '', b: '' } });

  return (
    <ProForm form={form} onSubmit={vi.fn()} layout="horizontal" labelWidth={120} labelAlign="right">
      <ProFormInput control={form.control} name="a" label="字段 A" />
      <ProFormInput control={form.control} name="b" label="字段 B" className="md:col-span-2" />
    </ProForm>
  );
}

function TooltipDisabledDemo() {
  const form = useForm({ defaultValues: { code: '' } });

  return (
    <TooltipProvider delay={0}>
      <ProForm form={form} disabled onSubmit={vi.fn()}>
        <ProFormField
          control={form.control}
          name="code"
          label="项目编码"
          tooltip="编码创建后不可修改"
          render={({ field, controlProps }) => (
            <Input
              {...field}
              {...controlProps}
              value={typeof field.value === 'string' ? field.value : ''}
            />
          )}
        />
      </ProForm>
    </TooltipProvider>
  );
}

function HorizontalItemDemo() {
  const form = useForm({ defaultValues: { inline: '' } });

  return (
    <ProForm form={form} onSubmit={vi.fn()} layout="horizontal">
      <ProFormItem
        label="自定义项"
        htmlFor="custom-input"
        required
        description="静态说明"
        error="自定义错误"
      >
        <input id="custom-input" />
      </ProFormItem>
      <ProFormItem>
        <button type="submit">提交</button>
      </ProFormItem>
      <ProFormItem label={false}>
        <span>全宽内容</span>
      </ProFormItem>
      <ProFormInput control={form.control} name="inline" label={false} />
    </ProForm>
  );
}

function VerticalItemDemo() {
  const form = useForm({ defaultValues: {} });

  return (
    <ProForm form={form} onSubmit={vi.fn()} layout="vertical">
      <ProFormItem>
        <button type="submit">提交</button>
      </ProFormItem>
    </ProForm>
  );
}

describe('ProForm core', () => {
  it('validates with zod resolver and submits transformed values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const schema = z.object({
      name: z.string().trim().min(2, '姓名至少 2 个字符'),
    });

    function Demo() {
      const form = useForm<z.infer<typeof schema>>({
        resolver: zodResolver(schema),
        defaultValues: { name: '' },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormInput
            control={form.control}
            name="name"
            label="姓名"
            required
            description="提交时去除首尾空格"
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<Demo />);
    const input = screen.getByRole('textbox', { name: '姓名' });

    expect(input).toHaveAttribute('aria-required', 'true');

    await user.click(screen.getByRole('button', { name: '提交' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('姓名至少 2 个字符');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(input, '  张三  ');
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ name: '张三' });
  });

  it('prevents duplicate submissions and locks controls while async submitting', async () => {
    const user = userEvent.setup();
    let resolveSubmit: (() => void) | undefined;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    function Demo() {
      const form = useForm({ defaultValues: { title: '任务 A' } });

      return (
        <ProForm form={form} onSubmit={onSubmit} aria-label="异步表单">
          <ProFormInput control={form.control} name="title" label="标题" />
          <button type="submit">保存</button>
        </ProForm>
      );
    }

    render(<Demo />);
    const submitButton = screen.getByRole('button', { name: '保存' });
    const formElement = screen.getByRole('form', { name: '异步表单' });

    await user.click(submitButton);

    await waitFor(() => {
      expect(formElement).toHaveAttribute('aria-busy', 'true');
    });
    expect(screen.getByLabelText('标题')).toBeDisabled();
    expect(submitButton).toBeDisabled();

    await user.click(submitButton);
    expect(onSubmit).toHaveBeenCalledTimes(1);

    resolveSubmit?.();
    await waitFor(() => {
      expect(formElement).toHaveAttribute('aria-busy', 'false');
    });
    expect(screen.getByLabelText('标题')).toBeEnabled();
  });

  it('propagates disabled across form, group, and field while preserving submitted values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function Demo({ formDisabled = false }: { formDisabled?: boolean }) {
      const form = useForm({
        defaultValues: {
          editable: '可编辑',
          fieldDisabled: '字段禁用值',
          groupDisabled: '分组禁用值',
        },
      });

      return (
        <ProForm form={form} disabled={formDisabled} onSubmit={onSubmit}>
          <ProFormInput control={form.control} name="editable" label="正常字段" />
          <ProFormInput control={form.control} name="fieldDisabled" label="禁用字段" disabled />
          <ProFormGroup title="锁定分组" disabled>
            <ProFormInput control={form.control} name="groupDisabled" label="分组字段" />
          </ProFormGroup>
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    const { rerender } = render(<Demo />);

    expect(screen.getByLabelText('正常字段')).toBeEnabled();
    expect(screen.getByLabelText('禁用字段')).toBeDisabled();
    expect(screen.getByLabelText('分组字段')).toBeDisabled();

    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      editable: '可编辑',
      fieldDisabled: '字段禁用值',
      groupDisabled: '分组禁用值',
    });

    rerender(<Demo formDisabled />);
    expect(screen.getByLabelText('正常字段')).toBeDisabled();
  });

  it('applies layout, labelWidth, labelAlign, colon, and field className', () => {
    const { container } = render(<LayoutDemo />);
    const fieldset = container.querySelector('fieldset');
    const fields = container.querySelectorAll('[data-slot="field"]');
    const labelWrapper = screen.getByText('字段 A').closest('label')?.parentElement;

    expect(fieldset).toHaveStyle('--pro-form-label-width: 120px');
    expect(fields[0]?.className).toContain('md:flex-row');
    expect(fields[1]?.className).toContain('md:col-span-2');
    expect(labelWrapper?.className).toContain('md:justify-end');
    expect(labelWrapper?.textContent).toContain(':');
  });

  it('renders tooltip on label and keeps trigger interactive even when form is disabled', async () => {
    const user = userEvent.setup();

    render(<TooltipDisabledDemo />);

    expect(screen.getByLabelText('项目编码')).toBeDisabled();
    const trigger = screen.getByRole('button', { name: '字段说明' });
    await user.hover(trigger);

    expect(await screen.findByText('编码创建后不可修改')).toBeInTheDocument();
  });

  it('handles ProFormItem placeholder alignment, label={false}, and standalone props', () => {
    const { container } = render(<HorizontalItemDemo />);
    const fieldset = container.querySelector('fieldset');
    const fields = container.querySelectorAll('[data-slot="field"]');

    expect(fieldset).toHaveStyle('--pro-form-label-width: 100px');

    expect(screen.getByLabelText(/自定义项/)).toHaveAttribute('id', 'custom-input');
    expect(screen.getByText('静态说明')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('自定义错误');
    expect(fields[0]).toHaveAttribute('data-invalid', 'true');

    expect(fields[1]?.querySelector('[data-slot="pro-form-label-placeholder"]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(fields[2]?.querySelector('[data-slot="pro-form-label-placeholder"]')).toBeNull();
    expect(fields[3]?.querySelector('[data-slot="pro-form-label-placeholder"]')).toBeNull();
  });

  it('does not render label placeholder in vertical layout', () => {
    const { container } = render(<VerticalItemDemo />);

    expect(container.querySelector('[data-slot="pro-form-label-placeholder"]')).toBeNull();
  });
});
