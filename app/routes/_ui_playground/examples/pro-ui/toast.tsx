import { useRef } from 'react';

import { toast } from '@/components/pro-ui';
import { Button } from '@/components/ui/button';

import { ExampleCard } from '../../components/example-card';

function TypesExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast.success('操作已成功完成')}>
        成功
      </Button>
      <Button variant="outline" onClick={() => toast.info('这是一条普通提示信息')}>
        信息
      </Button>
      <Button variant="outline" onClick={() => toast.warning('当前操作存在潜在风险')}>
        警告
      </Button>
      <Button variant="outline" onClick={() => toast.error('请求失败，请稍后重试')}>
        错误
      </Button>
      <Button variant="outline" onClick={() => toast.add({ title: '这是一条默认提示' })}>
        默认
      </Button>
    </div>
  );
}

function showActionToast() {
  const id = toast.add({
    actionProps: {
      children: '撤销',
      onClick() {
        toast.close(id);
      },
    },
    data: { closable: true },
    description: '12 月 3 日，星期日，上午 9:00',
    title: '日程活动已创建',
    type: 'success',
  });
}

function RichContentExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast.info('这是一条可手动关闭的提示', { data: { closable: true }, timeout: 0 })
        }
      >
        可关闭提示
      </Button>
      <Button variant="outline" onClick={showActionToast}>
        带描述与操作
      </Button>
    </div>
  );
}

function showLoadingUpdate() {
  const id = toast.loading('正在保存配置…');
  window.setTimeout(() => {
    toast.update(id, {
      title: '配置保存成功',
      type: 'success',
    });
  }, 1500);
}

function showPromiseToast() {
  void toast.promise(
    new Promise<{ name: string }>((resolve) => {
      window.setTimeout(() => resolve({ name: '日程活动' }), 1500);
    }),
    {
      error: '无法创建活动',
      loading: '正在创建活动…',
      success: (data) => `${data.name}已创建`,
    },
  );
}

function AsyncExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={showLoadingUpdate}>
        Loading 手动更新
      </Button>
      <Button variant="outline" onClick={showPromiseToast}>
        Promise 异步状态
      </Button>
    </div>
  );
}

function StackExample() {
  const countRef = useRef(0);

  const showSequential = () => {
    countRef.current += 1;
    toast.success(`第 ${countRef.current} 条成功提示`);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={showSequential}>
        连续弹出
      </Button>
      <Button variant="outline" onClick={() => toast.close()}>
        关闭全部
      </Button>
    </div>
  );
}

export default function ToastExamples() {
  return (
    <div className="space-y-6">
      <ExampleCard id="types" title="提示类型" description="包含成功、信息、警告、错误与默认提示。">
        <TypesExample />
      </ExampleCard>
      <ExampleCard
        id="rich"
        title="可关闭与扩展内容"
        description="按需配置 data.closable、description 与 actionProps。"
      >
        <RichContentExample />
      </ExampleCard>
      <ExampleCard
        id="async"
        title="加载与异步状态"
        description="支持手动更新 Loading 状态或通过 promise 自动切换。"
      >
        <AsyncExample />
      </ExampleCard>
      <ExampleCard
        id="stack"
        title="连续堆叠与关闭"
        description="顶部居中垂直平铺展开，新消息展示在最前，默认最多同时展示 5 条。"
      >
        <StackExample />
      </ExampleCard>
    </div>
  );
}
