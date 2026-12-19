import { Suspense } from 'react';
import { useParams } from 'react-router';

import { Spinner } from '@/components/ui/spinner';

import ComponentNotFound from './not-found';
import { findComponent } from './registry';

export const handle = { name: '组件演示' };

export function ErrorBoundary() {
  return (
    <div className="space-y-4" role="alert">
      <div className="text-xl font-semibold tracking-tight">组件加载失败</div>
      <div className="text-sm text-muted-foreground">请刷新页面重试。</div>
      <a href="" className="text-sm underline underline-offset-4">
        重新加载
      </a>
    </div>
  );
}

export default function ComponentPage() {
  const { library, component: slug } = useParams();
  const component = findComponent(library, slug);
  if (!component) return <ComponentNotFound />;

  const Content = component.Content;

  return (
    <div key={`${library}/${slug}`} className="space-y-6">
      <div className="text-xl font-semibold tracking-tight">{component.name}</div>
      <Suspense
        fallback={
          <div role="status" className="flex items-center gap-2 py-6">
            <Spinner />
            正在加载用例…
          </div>
        }
      >
        <Content />
      </Suspense>
    </div>
  );
}
