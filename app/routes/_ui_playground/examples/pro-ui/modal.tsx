import { ShieldAlertIcon } from 'lucide-react';
import { useState } from 'react';

import { modal, toast, type ModalSize } from '@/components/pro-ui';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { ExampleCard } from '../../components/example-card';
import { SegmentedToggle, type SegmentedToggleOption } from '../../components/segmented-toggle';

const SIZE_OPTIONS: SegmentedToggleOption<ModalSize>[] = [
  { label: 'default', value: 'default' },
  { label: 'sm', value: 'sm' },
];

async function showBasicConfirm() {
  const confirmed = await modal.confirm({
    description: '发布后新配置将立即对全量用户生效。',
    title: '确认发布当前配置？',
  });
  if (confirmed) {
    toast.success('已确认发布');
  } else {
    toast.info('已取消发布');
  }
}

async function showDestructiveConfirm() {
  const confirmed = await modal.confirm({
    description: '删除后该任务及关联执行记录将无法恢复，请谨慎操作。',
    okText: '确认删除',
    okVariant: 'destructive',
    title: '删除任务「数据同步」？',
    type: 'error',
  });
  if (confirmed) {
    toast.success('已确认删除');
  } else {
    toast.info('已取消删除');
  }
}

function BasicConfirmExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={showBasicConfirm} variant="outline">
        普通确认
      </Button>
      <Button onClick={showDestructiveConfirm} variant="destructive">
        危险删除
      </Button>
    </div>
  );
}

function SemanticAlertExample() {
  const [size, setSize] = useState<ModalSize>('default');
  const [showIcon, setShowIcon] = useState(true);

  const iconOption = showIcon ? undefined : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">尺寸</span>
          <SegmentedToggle onChange={setSize} options={SIZE_OPTIONS} value={size} />
        </div>

        <Label className="w-fit cursor-pointer gap-2 font-normal">
          <Switch checked={showIcon} onCheckedChange={setShowIcon} size="sm" />
          显示图标
        </Label>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() =>
            void modal.info({
              description: '系统将于今晚 23:00 进行例行维护，预计持续 15 分钟。',
              icon: iconOption,
              size,
              title: '系统维护通知',
            })
          }
          variant="outline"
        >
          信息
        </Button>
        <Button
          onClick={() =>
            void modal.success({
              description: '批量导入完成，共新增 24 条有效记录。',
              icon: iconOption,
              size,
              title: '导入成功',
            })
          }
          variant="outline"
        >
          成功
        </Button>
        <Button
          onClick={() =>
            void modal.warning({
              description: '当前套餐余量不足 10%，请及时续费以免影响服务。',
              icon: iconOption,
              size,
              title: '额度预警',
            })
          }
          variant="outline"
        >
          警告
        </Button>
        <Button
          onClick={() =>
            void modal.error({
              description: '当前账号缺少审批权限，请联系管理员分配后再试。',
              icon: iconOption,
              size,
              title: '无法提交审批',
            })
          }
          variant="outline"
        >
          错误
        </Button>
      </div>
    </div>
  );
}

function showAsyncSubmit() {
  void modal.confirm({
    description: '确认后将异步提交变更，提交期间自动展示加载状态并禁止关闭。',
    okText: '确认提交',
    onOk: async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 1200));
      toast.success('提交成功');
    },
    title: '提交审核',
    type: 'info',
  });
}

function showAsyncRetry() {
  let attempt = 0;

  void modal.confirm({
    description: '首次点击模拟接口报错并保持弹窗打开，再次点击即可重试成功。',
    okText: '保存变更',
    onOk: async () => {
      attempt += 1;
      await new Promise((resolve) => window.setTimeout(resolve, 800));
      if (attempt === 1) {
        toast.error('网络异常，请重试');
        throw new Error('submit failed');
      }
      toast.success('重试保存成功');
    },
    title: '保存配置',
    type: 'warning',
  });
}

function AsyncExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={showAsyncSubmit} variant="outline">
        异步提交
      </Button>
      <Button onClick={showAsyncRetry} variant="outline">
        失败后重试
      </Button>
    </div>
  );
}

function showCustomContent() {
  void modal.confirm({
    cancelText: '稍后再说',
    description: (
      <div className="space-y-1.5">
        <div>重置后以下凭据将立即失效：</div>
        <div className="rounded-md bg-muted px-2.5 py-1.5 font-mono text-xs text-foreground">
          prod_ak_9f82c1 • prod_ak_3b74e0
        </div>
      </div>
    ),
    icon: <ShieldAlertIcon />,
    okText: '立即重置',
    okVariant: 'destructive',
    onOk: () => {
      toast.success('密钥已重置');
    },
    title: '重置 API 密钥？',
    type: 'warning',
  });
}

function showStackedModals() {
  void modal.confirm({
    description: (
      <div className="space-y-2">
        <div>第一层弹窗保持打开，点击下方按钮可叠加打开第二层弹窗。</div>
        <Button
          onClick={() =>
            void modal.warning({
              cancelText: '仅关当前',
              description: '当前已叠加两层弹窗，点击主按钮将调用 modal.closeAll() 关闭全部。',
              okText: '关闭全部',
              onOk: () => {
                modal.closeAll();
              },
              showCancel: true,
              title: '第二层提示',
            })
          }
          size="xs"
          variant="outline"
        >
          打开第二层弹窗
        </Button>
      </div>
    ),
    title: '第一层确认',
  });
}

function CustomExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={showCustomContent} variant="outline">
        自定义图标与富文本
      </Button>
      <Button onClick={showStackedModals} variant="outline">
        多实例叠加与 closeAll
      </Button>
    </div>
  );
}

export default function ModalExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard
        title="确认对话框"
        description="使用 modal.confirm 触发双按钮二次确认，支持普通与危险操作并通过 await 获取结果。"
      >
        <BasicConfirmExample />
      </ExampleCard>

      <ExampleCard
        title="信息提示"
        description="提供 info、success、warning、error 单按钮强提示，支持切换 default / sm 尺寸与控制图标显示。"
      >
        <SemanticAlertExample />
      </ExampleCard>

      <ExampleCard
        title="异步关闭与失败重试"
        description="onOk 返回 Promise 时自动展示加载态并锁定关闭；抛错后恢复按钮状态供用户重试。"
      >
        <AsyncExample />
      </ExampleCard>

      <ExampleCard
        title="自定义与多实例"
        description="支持自定义图标、按钮文案与富文本描述，以及多弹窗叠加和 modal.closeAll 批量关闭。"
      >
        <CustomExample />
      </ExampleCard>
    </div>
  );
}
