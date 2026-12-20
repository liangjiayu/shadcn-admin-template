import { ShieldAlertIcon } from 'lucide-react';

import { modal, toast } from '@/components/pro-ui';
import { Button } from '@/components/ui/button';

import { ExampleCard } from '../../components/example-card';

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

function ConfirmExample() {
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

function InfoTypesExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        onClick={() =>
          void modal.info({
            description: '系统将于今晚 23:00 进行例行维护，预计持续 15 分钟。',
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
            title: '无法提交审批',
          })
        }
        variant="outline"
      >
        错误
      </Button>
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

function showSmallConfirm() {
  void modal.confirm({
    cancelText: '不允许',
    description: '是否允许此外部应用访问当前工作区数据？',
    okText: '允许',
    size: 'sm',
    title: '允许应用访问？',
  });
}

function showSmallInfo() {
  void modal.success({
    description: '报表文件已生成，可前往下载中心查看。',
    size: 'sm',
    title: '导出完成',
  });
}

function showSmallDestructive() {
  void modal.confirm({
    description: '删除后该记录将无法恢复，请谨慎操作。',
    okText: '删除',
    okVariant: 'destructive',
    size: 'sm',
    title: '删除此记录？',
    type: 'error',
  });
}

function SmallSizeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={showSmallConfirm} variant="outline">
        小尺寸确认
      </Button>
      <Button onClick={showSmallInfo} variant="outline">
        小尺寸提示
      </Button>
      <Button onClick={showSmallDestructive} variant="destructive">
        小尺寸删除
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

function showWithoutIcon() {
  void modal.info({
    description: '将 icon 设为 null 或 false 可隐藏语义弹窗的默认图标。',
    icon: null,
    title: '纯文本提示',
  });
}

function CustomExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={showCustomContent} variant="outline">
        自定义图标与富文本
      </Button>
      <Button onClick={showWithoutIcon} variant="outline">
        隐藏默认图标
      </Button>
    </div>
  );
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

function CloseAllExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={showStackedModals} variant="outline">
        打开叠加弹窗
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
        <ConfirmExample />
      </ExampleCard>

      <ExampleCard
        title="信息提示"
        description="提供 info、success、warning、error 四种单按钮语义提示，默认展示对应实心图标。"
      >
        <InfoTypesExample />
      </ExampleCard>

      <ExampleCard
        title="异步关闭"
        description="onOk 返回 Promise 时自动展示加载态并锁定关闭；抛错后恢复按钮状态供用户重试。"
      >
        <AsyncExample />
      </ExampleCard>

      <ExampleCard
        title="小尺寸"
        description='设置 size="sm" 切换为紧凑居中布局，图标居中放大展示，适配轻量提示与危险确认场景。'
      >
        <SmallSizeExample />
      </ExampleCard>

      <ExampleCard
        title="自定义图标与内容"
        description="支持传入自定义图标或设置 icon={null} 隐藏默认图标，以及自定义按钮文案与富文本描述。"
      >
        <CustomExample />
      </ExampleCard>

      <ExampleCard
        title="多实例与关闭全部"
        description="支持多弹窗叠加展示，调用 modal.closeAll() 可一次性关闭当前所有弹窗。"
      >
        <CloseAllExample />
      </ExampleCard>
    </div>
  );
}
