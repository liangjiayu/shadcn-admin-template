import { lazy } from 'react';

import type { PlaygroundLibraryConfig } from '../../registry';

export const proUiLibrary = {
  name: 'Pro UI 组件',
  groups: [
    {
      id: 'basic',
      name: '基础',
      components: [
        {
          slug: 'icons',
          name: 'Icons 图标',
          Content: lazy(() => import('./icons')),
        },
        {
          slug: 'pro-alert',
          name: 'ProAlert 警告提示',
          Content: lazy(() => import('./pro-alert')),
        },
        {
          slug: 'pro-badge',
          name: 'ProBadge 增强标签',
          Content: lazy(() => import('./pro-badge')),
        },
        {
          slug: 'pro-pagination',
          name: 'ProPagination 增强分页',
          Content: lazy(() => import('./pro-pagination')),
        },
        {
          slug: 'pro-table',
          name: 'ProTable 增强表格',
          Content: lazy(() => import('./pro-table')),
        },
        {
          slug: 'modal',
          name: 'Modal 命令式弹窗',
          Content: lazy(() => import('./modal')),
        },
        {
          slug: 'toast',
          name: 'Toast 全局提示',
          Content: lazy(() => import('./toast')),
        },
      ],
    },
    {
      id: 'form',
      name: '增强表单',
      components: [
        {
          slug: 'pro-form',
          name: 'ProForm 增强表单',
          Content: lazy(() => import('./pro-form')),
        },
      ],
    },
  ],
} satisfies PlaygroundLibraryConfig;
