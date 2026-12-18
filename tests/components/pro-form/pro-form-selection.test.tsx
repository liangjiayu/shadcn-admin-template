import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import {
  ProForm,
  ProFormCombobox,
  ProFormSelect,
  type ProFormComboboxOption,
  type ProFormOption,
} from '@/components/pro-form';

const mixedOptions: readonly ProFormOption[] = [
  { label: '数字 1', value: 1 },
  { label: '字符 1', value: '1' },
  { label: '已禁用', value: 'disabled', disabled: true },
];

const tagOptions: readonly ProFormComboboxOption[] = [
  { label: '前端', value: 'fe' },
  { label: '后端', value: 'be' },
  { label: '数字 2', value: 2 },
];

describe('ProFormSelect', () => {
  it('supports single selection, distinguishes number and string values, and clears to null', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function SingleSelectForm() {
      const form = useForm<{ item: string | number | null }>({
        defaultValues: { item: null },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormSelect name="item" label="选项" options={mixedOptions} />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<SingleSelectForm />);

    expect(screen.queryByRole('button', { name: '清空选择' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: '数字 1' }));

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ item: 1 });

    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: '字符 1' }));

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
    });
    expect(onSubmit.mock.calls[1][0]).toEqual({ item: '1' });

    await user.click(screen.getByRole('button', { name: '清空选择' }));
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(3);
    });
    expect(onSubmit.mock.calls[2][0]).toEqual({ item: null });
  });

  it('supports multiple selection, clearing to empty array, and hiding clear button', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function MultiSelectForm({ allowClear = true }: { allowClear?: boolean }) {
      const form = useForm<{ items: (string | number)[] }>({
        defaultValues: { items: [1] },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormSelect
            name="items"
            label="多选"
            multiple
            allowClear={allowClear}
            options={mixedOptions}
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    const { rerender } = render(<MultiSelectForm />);

    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: '字符 1' }));

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ items: [1, '1'] });

    await user.click(screen.getByRole('button', { name: '清空选择' }));
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
    });
    expect(onSubmit.mock.calls[1][0]).toEqual({ items: [] });

    rerender(<MultiSelectForm allowClear={false} />);
    expect(screen.queryByRole('button', { name: '清空选择' })).not.toBeInTheDocument();
  });
});

describe('ProFormCombobox', () => {
  it('filters options by search input, shows custom emptyText, and selects single value', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function SingleComboboxForm() {
      const form = useForm<{ tag: string | number | null }>({
        defaultValues: { tag: null },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormCombobox
            name="tag"
            label="单选搜索"
            options={tagOptions}
            emptyText="没有找到标签"
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<SingleComboboxForm />);

    const input = screen.getByRole('combobox');
    await user.type(input, '不存在');
    expect(await screen.findByText('没有找到标签')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, '数字');
    await user.click(await screen.findByRole('option', { name: '数字 2' }));

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ tag: 2 });
  });

  it('renders selected chips in multiple mode and clears all selected values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function MultiComboboxForm() {
      const form = useForm<{ tags: (string | number)[] }>({
        defaultValues: { tags: ['fe'] },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormCombobox name="tags" label="多选搜索" multiple options={tagOptions} />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    const { container } = render(<MultiComboboxForm />);

    const getChipLabels = () =>
      Array.from(container.querySelectorAll('[data-slot="combobox-chip"]')).map((el) =>
        el.textContent?.trim(),
      );

    expect(getChipLabels()).toEqual(['前端']);

    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.click(await screen.findByRole('option', { name: '后端' }));

    expect(getChipLabels()).toEqual(['前端', '后端']);

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0][0]).toEqual({ tags: ['fe', 'be'] });

    await user.click(screen.getByRole('button', { name: '清空选择' }));
    await user.click(screen.getByRole('button', { name: '提交' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
    });
    expect(onSubmit.mock.calls[1][0]).toEqual({ tags: [] });
  });
});
