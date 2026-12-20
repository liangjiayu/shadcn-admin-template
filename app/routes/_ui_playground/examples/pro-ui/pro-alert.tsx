import { Bell, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { ProAlert, toast } from '@/components/pro-ui';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { ExampleCard } from '../../components/example-card';

function BasicExample() {
  return <ProAlert title="这是一条默认的信息提示。" />;
}

function TypesExample() {
  return (
    <div className="space-y-3">
      <ProAlert title="成功提示的文案" type="success" />
      <ProAlert title="消息提示的文案" type="info" />
      <ProAlert title="警告提示的文案" type="warning" />
      <ProAlert title="错误提示的文案" type="error" />
    </div>
  );
}

function DescriptionExample() {
  return (
    <div className="space-y-3">
      <ProAlert
        description="变更已同步至全部区域节点，新配置现已生效。"
        title="配置发布成功"
        type="success"
      />
      <ProAlert
        description="系统将于今晚 23:00 进行例行维护，预计持续 15 分钟，期间部分服务可能短暂不可用。"
        title="系统维护通知"
        type="info"
      />
      <ProAlert
        description="当前剩余额度不足 10%，请及时续费以避免业务中断。"
        title="套餐即将到期"
        type="warning"
      />
      <ProAlert
        description="无法连接至认证服务，请检查网络环境或密钥配置后重试。"
        title="接口鉴权失败"
        type="error"
      />
    </div>
  );
}

function IconExample() {
  const [showIcon, setShowIcon] = useState(true);

  return (
    <div className="space-y-4">
      <Label className="w-fit cursor-pointer gap-2 font-normal">
        <Switch checked={showIcon} onCheckedChange={setShowIcon} size="sm" />
        显示图标
      </Label>

      <div className="space-y-3">
        <ProAlert
          showIcon={showIcon}
          title="系统将于本周日凌晨 02:00 进行版本升级，届时服务将短暂停机。"
          type="info"
        />
        <ProAlert
          icon={<Bell />}
          showIcon={showIcon}
          title="您有 3 条待处理的审批通知，请及时查收。"
          type="warning"
        />
        <ProAlert
          description="已为您开启智能推荐与快捷指令，可随时在偏好设置中调整。"
          icon={<Sparkles />}
          showIcon={showIcon}
          title="智能助手已启用"
          type="success"
        />
      </div>
    </div>
  );
}

function ClosableExample() {
  const [resetKey, setResetKey] = useState(0);
  const [closedCount, setClosedCount] = useState(0);

  const handleReset = () => {
    setResetKey((prev) => prev + 1);
    setClosedCount(0);
  };

  return (
    <div className="space-y-3">
      <div className="space-y-3" key={resetKey}>
        <ProAlert
          afterClose={() => setClosedCount((prev) => prev + 1)}
          closable
          title="页面配置已自动保存，点击右侧按钮可关闭此提示。"
          type="info"
        />
        <ProAlert
          afterClose={() => setClosedCount((prev) => prev + 1)}
          closable
          closeIcon="不再提示"
          description="当前为测试环境，所有变更将在每日凌晨自动重置。"
          title="测试环境提醒"
          type="warning"
        />
      </div>

      {closedCount >= 2 && <div className="text-sm text-muted-foreground">提示已全部关闭</div>}

      {closedCount > 0 && (
        <Button onClick={handleReset} size="sm" variant="outline">
          重置提示
        </Button>
      )}
    </div>
  );
}

function ActionExample() {
  return (
    <div className="space-y-3">
      <ProAlert
        action={
          <Button onClick={() => toast.info('已撤销本次操作')} size="xs" variant="outline">
            撤销
          </Button>
        }
        title="已将 3 条记录移入回收站。"
        type="success"
      />
      <ProAlert
        action={
          <Button onClick={() => toast.info('正在打开版本说明')} size="xs" variant="outline">
            查看详情
          </Button>
        }
        closable
        description="v2.4 修复了表格固定列滚动抖动问题，并优化了首屏加载性能。"
        title="发现新版本"
        type="info"
      />
      <ProAlert
        action={
          <>
            <Button onClick={() => toast.success('已确认处理')} size="xs" variant="default">
              立即处理
            </Button>
            <Button onClick={() => toast.info('已稍后提醒')} size="xs" variant="outline">
              稍后
            </Button>
          </>
        }
        description="检测到 2 个高危权限变更待审批，请尽快核对确认。"
        title="安全审核提醒"
        type="warning"
      />
    </div>
  );
}

export default function ProAlertExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard title="基础用法" description="最简单的用法，默认以 info 语义展示。">
        <BasicExample />
      </ExampleCard>

      <ExampleCard title="四种样式" description="共有四种样式：success、info、warning、error。">
        <TypesExample />
      </ExampleCard>

      <ExampleCard
        title="含有辅助性文字介绍"
        description="通过 description 提供更详细的辅助说明，标题自动加粗并与图标顶部对齐。"
      >
        <DescriptionExample />
      </ExampleCard>

      <ExampleCard
        title="图标"
        description="默认展示对应语义的实心图标，支持隐藏默认图标或传入自定义图标。"
      >
        <IconExample />
      </ExampleCard>

      <ExampleCard
        title="可关闭的警告提示"
        description="设置 closable 后显示关闭按钮并带有平滑收起过渡，支持自定义 closeIcon 与 afterClose 回调。"
      >
        <ClosableExample />
      </ExampleCard>

      <ExampleCard
        title="操作"
        description="通过 action 在右侧放置操作按钮，可与可关闭按钮并排组合。"
      >
        <ActionExample />
      </ExampleCard>
    </div>
  );
}
