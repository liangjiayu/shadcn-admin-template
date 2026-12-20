import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import { ProForm, ProFormCombobox, type ProFormComboboxOption } from '@/components/pro-ui';

const MIXED_OPTIONS: ProFormComboboxOption[] = [
  { label: '北京', value: 1, keywords: 'beijing bj' },
  { label: '上海', value: '1', keywords: 'shanghai sh' },
  { label: '深圳', value: 'sz', keywords: 'shenzhen' },
  { label: '禁用城市', value: 'disabled', disabled: true },
];

describe('ProFormCombobox', () => {
  it('supports single local search by label/keywords and mixed string/number values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function Demo() {
      const form = useForm<{ city: string | number | null }>({
        defaultValues: { city: 1 },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormCombobox
            control={form.control}
            name="city"
            label="城市"
            options={MIXED_OPTIONS}
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<Demo />);

    const input = screen.getByLabelText('城市');
    expect(input).toHaveValue('北京');

    await user.clear(input);
    await user.type(input, 'shanghai');

    const shanghaiOption = await screen.findByRole('option', { name: '上海' });
    expect(screen.queryByRole('option', { name: '北京' })).not.toBeInTheDocument();
    await user.click(shanghaiOption);

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ city: '1' });
  });

  it('supports multiple chips selection and clearing', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    function Demo() {
      const form = useForm<{ cities: (string | number)[] }>({
        defaultValues: { cities: [1] },
      });

      return (
        <ProForm form={form} onSubmit={onSubmit}>
          <ProFormCombobox
            control={form.control}
            name="cities"
            label="服务城市"
            multiple
            options={MIXED_OPTIONS}
            fieldProps={{ className: 'w-64' }}
          />
          <button type="submit">提交</button>
        </ProForm>
      );
    }

    render(<Demo />);

    expect(screen.getByText('北京')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '清空选择' }).parentElement).toHaveClass('w-64');

    const input = screen.getByLabelText('服务城市');
    await user.type(input, '深圳');
    await user.click(await screen.findByRole('option', { name: '深圳' }));

    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ cities: [1, 'sz'] });

    await user.click(screen.getByRole('button', { name: '清空选择' }));
    await user.click(screen.getByRole('button', { name: '提交' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
    });
    expect(onSubmit.mock.calls[1]?.[0]).toEqual({ cities: [] });
  });

  it('supports remote onSearch, loading state, custom renderOption, and preserves selected labels', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    const ALL_MEMBERS: ProFormComboboxOption[] = [
      { label: '张三', value: 'u1', keywords: 'zhangsan' },
      { label: '李四', value: 'u2', keywords: 'lisi' },
    ];

    function Demo() {
      const form = useForm<{ owners: (string | number)[] }>({
        defaultValues: { owners: ['u1'] },
      });
      const [options, setOptions] = useState<ProFormComboboxOption[]>(ALL_MEMBERS);
      const [loading, setLoading] = useState(false);

      return (
        <ProForm form={form} onSubmit={() => {}}>
          <ProFormCombobox
            control={form.control}
            name="owners"
            label="负责人"
            multiple
            // 每次渲染传入新对象引用，验证缓存按内容判等不会触发异常重渲染
            options={options.map((item) => ({ ...item }))}
            loading={loading}
            onSearch={(keyword) => {
              onSearch(keyword);
              if (keyword === 'loading') {
                setLoading(true);
                setOptions([]);
                return;
              }
              setLoading(false);
              setOptions(ALL_MEMBERS.filter((item) => String(item.label).includes(keyword)));
            }}
            renderOption={(option) => (
              <span>
                {option.label}（{option.value}）
              </span>
            )}
          />
        </ProForm>
      );
    }

    render(<Demo />);

    expect(screen.getByText('张三')).toBeInTheDocument();

    const input = screen.getByLabelText('负责人');
    await user.type(input, '李');

    expect(onSearch).toHaveBeenLastCalledWith('李');
    // 切换 options 后已选中的“张三”不在新 options 中，Chip 仍应保留原 label
    expect(screen.getByText('张三')).toBeInTheDocument();
    expect(await screen.findByRole('option', { name: '李四（u2）' })).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'loading');
    expect(await screen.findByText('加载中...')).toBeInTheDocument();
    expect(screen.queryByText('暂无匹配项')).not.toBeInTheDocument();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: '清空选择' }));
    expect(onSearch).toHaveBeenLastCalledWith('');
  });
});
