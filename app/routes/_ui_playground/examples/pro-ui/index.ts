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
          slug: 'pro-confirm',
          name: 'ProConfirm 确认弹窗',
          Content: lazy(() => import('./pro-confirm')),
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
          name: 'ProForm 表单基础',
          Content: lazy(() => import('./pro-form/pro-form')),
        },
        {
          slug: 'pro-form-input',
          name: 'ProFormInput 输入框',
          Content: lazy(() => import('./pro-form/pro-form-input')),
        },
        {
          slug: 'pro-form-password',
          name: 'ProFormPassword 密码框',
          Content: lazy(() => import('./pro-form/pro-form-password')),
        },
        {
          slug: 'pro-form-textarea',
          name: 'ProFormTextarea 多行输入',
          Content: lazy(() => import('./pro-form/pro-form-textarea')),
        },
        {
          slug: 'pro-form-number',
          name: 'ProFormNumber 数字输入',
          Content: lazy(() => import('./pro-form/pro-form-number')),
        },
        {
          slug: 'pro-form-select',
          name: 'ProFormSelect 选择器',
          Content: lazy(() => import('./pro-form/pro-form-select')),
        },
        {
          slug: 'pro-form-combobox',
          name: 'ProFormCombobox 搜索选择',
          Content: lazy(() => import('./pro-form/pro-form-combobox')),
        },
        {
          slug: 'pro-form-slider',
          name: 'ProFormSlider 滑块',
          Content: lazy(() => import('./pro-form/pro-form-slider')),
        },
        {
          slug: 'pro-form-checkbox',
          name: 'ProFormCheckbox 复选框',
          Content: lazy(() => import('./pro-form/pro-form-checkbox')),
        },
        {
          slug: 'pro-form-checkbox-group',
          name: 'ProFormCheckboxGroup 复选框组',
          Content: lazy(() => import('./pro-form/pro-form-checkbox-group')),
        },
        {
          slug: 'pro-form-radio-group',
          name: 'ProFormRadioGroup 单选组',
          Content: lazy(() => import('./pro-form/pro-form-radio-group')),
        },
        {
          slug: 'pro-form-switch',
          name: 'ProFormSwitch 开关',
          Content: lazy(() => import('./pro-form/pro-form-switch')),
        },
        {
          slug: 'pro-form-date-picker',
          name: 'ProFormDatePicker 日期选择',
          Content: lazy(() => import('./pro-form/pro-form-date-picker')),
        },
      ],
    },
  ],
} satisfies PlaygroundLibraryConfig;
