import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import {
  ProForm,
  ProFormInput,
  ProFormNumber,
  ProFormPassword,
  ProFormTextarea,
} from '@/components/pro-form';

function PasswordForm({ disabled = false }: { disabled?: boolean }) {
  const form = useForm({ defaultValues: { password: 'secret' } });
  return (
    <ProForm form={form} onSubmit={vi.fn()} disabled={disabled}>
      <ProFormPassword name="password" label="密码" />
    </ProForm>
  );
}

describe('ProForm text and numeric inputs', () => {
  it('handles input and textarea values including null/undefined defaults', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function TextForm() {
      const form = useForm<{ title: string | null; bio?: string }>({
        defaultValues: { title: null, bio: undefined },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormInput name="title" label="标题" fieldProps={{ placeholder: '输入标题' }} />
          <ProFormTextarea name="bio" label="简介" fieldProps={{ rows: 4 }} />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<TextForm />);

    const titleInput = screen.getByLabelText('标题');
    const bioInput = screen.getByLabelText('简介');

    expect(titleInput).toHaveValue('');
    expect(titleInput).toHaveAttribute('placeholder', '输入标题');
    expect(bioInput).toHaveValue('');
    expect(bioInput).toHaveAttribute('rows', '4');

    await user.type(titleInput, '新任务');
    await user.type(bioInput, '第一行\n第二行');
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({
      title: '新任务',
      bio: '第一行\n第二行',
    });
  });

  it('toggles password visibility and respects disabled state', async () => {
    const user = userEvent.setup();

    const { rerender } = render(<PasswordForm />);

    const passwordInput = screen.getByLabelText('密码');
    const toggleButton = screen.getByRole('button', { name: '显示密码' });

    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(toggleButton).toHaveAttribute('aria-pressed', 'false');
    expect(toggleButton).toHaveAttribute('aria-controls', passwordInput.id);

    await user.click(toggleButton);

    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: '隐藏密码' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    rerender(<PasswordForm disabled />);
    expect(screen.getByLabelText('密码')).toBeDisabled();
    expect(screen.getByRole('button', { name: '隐藏密码' })).toBeDisabled();
  });

  it('converts numeric input to number and empty input to null', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function NumberForm() {
      const form = useForm<{ count: number | null }>({
        defaultValues: { count: null },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormNumber name="count" label="数量" />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<NumberForm />);

    const numberInput = screen.getByLabelText('数量');
    expect(numberInput).toHaveValue(null);

    await user.type(numberInput, '12.5');
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ count: 12.5 });

    await user.clear(numberInput);
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
    });
    expect(onSubmit.mock.calls[1][0]).toEqual({ count: null });
  });
});
