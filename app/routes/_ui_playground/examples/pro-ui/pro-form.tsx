import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import {
  ProForm,
  ProFormCheckbox,
  ProFormCheckboxGroup,
  ProFormInput,
  ProFormItem,
  ProFormNumber,
  ProFormPassword,
  ProFormRadioGroup,
  ProFormSelect,
  ProFormSwitch,
  ProFormTextarea,
  toast,
  type ProFormLayout,
  type ProFormOption,
} from '@/components/pro-ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

import { ExampleCard } from '../../components/example-card';
import { SegmentedToggle, type SegmentedToggleOption } from '../../components/segmented-toggle';

const LAYOUT_OPTIONS: SegmentedToggleOption<ProFormLayout>[] = [
  { label: '垂直', value: 'vertical' },
  { label: '水平', value: 'horizontal' },
];

const ROLE_OPTIONS: ProFormOption[] = [
  { label: '系统管理员', value: 'admin' },
  { label: '业务编辑', value: 'editor' },
  { label: '只读访客', value: 'viewer' },
  { label: '审计员（禁用）', value: 'auditor', disabled: true },
];

const TAG_OPTIONS: ProFormOption[] = [
  { label: '核心系统', value: 'core' },
  { label: '数据看板', value: 'analytics' },
  { label: '消息通知', value: 'notify' },
  { label: '运维监控', value: 'ops' },
];

const GENDER_OPTIONS: ProFormOption[] = [
  { label: '男', value: 'male' },
  { label: '女', value: 'female' },
  { label: '保密', value: 'secret' },
];

const PERMISSION_OPTIONS: ProFormOption[] = [
  { label: '读取数据', value: 'read' },
  { label: '写入数据', value: 'write' },
  { label: '导出报表', value: 'export' },
  { label: '删除归档（禁用）', value: 'delete', disabled: true },
];

const formSchema = z.object({
  username: z.string().trim().min(2, '用户名至少 2 个字符'),
  password: z.string().min(6, '密码至少 6 位'),
  age: z
    .number({ error: '请输入有效年龄' })
    .min(18, '年龄不能小于 18')
    .max(120, '年龄不能超过 120'),
  role: z.string({ error: '请选择角色' }).min(1, '请选择角色'),
  tags: z.array(z.string()).min(1, '至少选择一个业务标签'),
  gender: z.string({ error: '请选择性别' }).min(1, '请选择性别'),
  permissions: z.array(z.string()).min(1, '至少勾选一项权限'),
  enabled: z.boolean(),
  agree: z.boolean().refine((value) => value, '请先同意服务条款'),
  bio: z.string().max(200, '简介不超过 200 字').optional(),
});

type FormValues = z.infer<typeof formSchema>;

const DEFAULT_VALUES: Partial<FormValues> = {
  username: '',
  password: '',
  age: undefined,
  role: undefined,
  tags: ['core'],
  gender: 'secret',
  permissions: ['read'],
  enabled: true,
  agree: false,
  bio: '',
};

const SAMPLE_VALUES: FormValues = {
  username: 'zhangsan',
  password: 'Pass@2026',
  age: 28,
  role: 'editor',
  tags: ['core', 'analytics'],
  gender: 'male',
  permissions: ['read', 'write'],
  enabled: true,
  agree: true,
  bio: '负责核心业务模块与数据看板的日常维护与需求交付。',
};

type SubmitResponse = {
  id: string;
  submittedAt: string;
  data: FormValues;
};

async function submitUserForm(values: FormValues): Promise<SubmitResponse> {
  await new Promise((resolve) => window.setTimeout(resolve, 1000));
  return {
    id: `usr_${Date.now().toString(36)}`,
    submittedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    data: values,
  };
}

export default function ProFormExamples() {
  const [layout, setLayout] = useState<ProFormLayout>('vertical');
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: DEFAULT_VALUES as FormValues,
  });
  const { isSubmitting } = form.formState;

  const handleSubmit = async (values: FormValues) => {
    const response = await submitUserForm(values);
    setResult(response);
    toast.success(`用户「${values.username}」创建成功`);
  };

  const handleFillSample = () => {
    form.reset(SAMPLE_VALUES, { keepDefaultValues: true });
    setResult(null);
  };

  return (
    <ExampleCard
      title="基础表单"
      description="展示已封装的全部常用表单控件，支持 React Hook Form 与 Zod 校验，以及垂直/水平布局切换与异步提交锁定。"
    >
      <div className="max-w-xl space-y-5">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">表单布局</span>
          <SegmentedToggle value={layout} onChange={setLayout} options={LAYOUT_OPTIONS} />
        </div>
        <ProForm
          form={form}
          layout={layout}
          onSubmit={handleSubmit}
          onInvalid={() => toast.error('请先完善表单必填项')}
          onReset={() => {
            form.reset(DEFAULT_VALUES as FormValues);
            setResult(null);
          }}
        >
          <ProFormInput
            control={form.control}
            name="username"
            label="用户名"
            tooltip="用于登录和系统内唯一标识，提交时自动去除首尾空格。"
            required
            allowClear
            placeholder="请输入用户名"
          />
          <ProFormPassword
            control={form.control}
            name="password"
            label="初始密码"
            required
            placeholder="请输入至少 6 位密码"
          />
          <ProFormNumber
            control={form.control}
            name="age"
            label="年龄"
            required
            min={18}
            max={120}
            placeholder="请输入年龄（18–120）"
          />
          <ProFormSelect
            control={form.control}
            name="role"
            label="角色"
            required
            placeholder="请选择角色"
            options={ROLE_OPTIONS}
          />
          <ProFormSelect
            control={form.control}
            name="tags"
            label="负责模块"
            required
            multiple
            placeholder="请选择负责模块（可多选）"
            options={TAG_OPTIONS}
          />
          <ProFormRadioGroup
            control={form.control}
            name="gender"
            label="性别"
            required
            options={GENDER_OPTIONS}
          />
          <ProFormCheckboxGroup
            control={form.control}
            name="permissions"
            label="操作权限"
            required
            options={PERMISSION_OPTIONS}
          />
          <ProFormSwitch
            control={form.control}
            name="enabled"
            label="账号状态"
            switchLabel="创建后立即启用"
          />
          <ProFormCheckbox
            control={form.control}
            name="agree"
            label="协议确认"
            required
            checkboxLabel="我已阅读并同意《平台管理规范》"
          />
          <ProFormTextarea
            control={form.control}
            name="bio"
            label="个人简介"
            rows={3}
            description="选填，最多 200 字。"
            placeholder="介绍一下负责的业务范围"
          />
          <ProFormItem>
            <div className="flex items-center gap-2 pt-1">
              <Button type="submit">
                {isSubmitting && <Spinner />}
                {isSubmitting ? '提交中...' : '提交'}
              </Button>
              <Button type="reset" variant="outline">
                重置
              </Button>
              <Button type="button" variant="outline" onClick={handleFillSample}>
                填充示例
              </Button>
            </div>
          </ProFormItem>
        </ProForm>
        {result && (
          <div className="space-y-1.5 rounded-lg border border-border bg-muted/40 p-3">
            <div className="text-xs font-medium text-muted-foreground">
              POST /api/users 响应结果
            </div>
            <pre className="overflow-x-auto text-xs leading-5">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </ExampleCard>
  );
}
