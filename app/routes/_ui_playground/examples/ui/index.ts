import { lazy } from 'react';

import type { PlaygroundLibraryConfig } from '../../types';

export const uiLibrary = {
  name: 'UI 组件',
  defaultComponent: 'button',
  groups: [
    {
      id: 'basic',
      name: '基础',
      components: [
        { slug: 'avatar', name: 'Avatar 头像', Content: lazy(() => import('./avatar')) },
        { slug: 'badge', name: 'Badge 徽章', Content: lazy(() => import('./badge')) },
        { slug: 'button', name: 'Button 按钮', Content: lazy(() => import('./button')) },
        {
          slug: 'button-group',
          name: 'ButtonGroup 按钮组',
          Content: lazy(() => import('./button-group')),
        },
        { slug: 'kbd', name: 'Kbd 快捷键', Content: lazy(() => import('./kbd')) },
        { slug: 'label', name: 'Label 标签', Content: lazy(() => import('./label')) },
        { slug: 'separator', name: 'Separator 分隔线', Content: lazy(() => import('./separator')) },
      ],
    },
    {
      id: 'navigation',
      name: '导航',
      components: [
        { slug: 'accordion', name: 'Accordion 手风琴', Content: lazy(() => import('./accordion')) },
        {
          slug: 'breadcrumb',
          name: 'Breadcrumb 面包屑',
          Content: lazy(() => import('./breadcrumb')),
        },
        {
          slug: 'collapsible',
          name: 'Collapsible 折叠内容',
          Content: lazy(() => import('./collapsible')),
        },
        {
          slug: 'context-menu',
          name: 'ContextMenu 右键菜单',
          Content: lazy(() => import('./context-menu')),
        },
        {
          slug: 'dropdown-menu',
          name: 'DropdownMenu 下拉菜单',
          Content: lazy(() => import('./dropdown-menu')),
        },
        { slug: 'menubar', name: 'Menubar 菜单栏', Content: lazy(() => import('./menubar')) },
        {
          slug: 'navigation-menu',
          name: 'NavigationMenu 导航菜单',
          Content: lazy(() => import('./navigation-menu')),
        },
        {
          slug: 'pagination',
          name: 'Pagination 分页',
          Content: lazy(() => import('./pagination')),
        },
        { slug: 'tabs', name: 'Tabs 页签', Content: lazy(() => import('./tabs')) },
      ],
    },
    {
      id: 'form',
      name: '数据录入',
      components: [
        { slug: 'calendar', name: 'Calendar 日历', Content: lazy(() => import('./calendar')) },
        { slug: 'checkbox', name: 'Checkbox 复选框', Content: lazy(() => import('./checkbox')) },
        { slug: 'combobox', name: 'Combobox 搜索选择', Content: lazy(() => import('./combobox')) },
        { slug: 'field', name: 'Field 表单字段', Content: lazy(() => import('./field')) },
        { slug: 'input', name: 'Input 输入框', Content: lazy(() => import('./input')) },
        {
          slug: 'input-group',
          name: 'InputGroup 输入框组合',
          Content: lazy(() => import('./input-group')),
        },
        {
          slug: 'native-select',
          name: 'NativeSelect 原生选择器',
          Content: lazy(() => import('./native-select')),
        },
        {
          slug: 'radio-group',
          name: 'RadioGroup 单选组',
          Content: lazy(() => import('./radio-group')),
        },
        { slug: 'select', name: 'Select 选择器', Content: lazy(() => import('./select')) },
        { slug: 'slider', name: 'Slider 滑块', Content: lazy(() => import('./slider')) },
        { slug: 'switch', name: 'Switch 开关', Content: lazy(() => import('./switch')) },
        { slug: 'textarea', name: 'Textarea 多行输入', Content: lazy(() => import('./textarea')) },
        { slug: 'toggle', name: 'Toggle 切换按钮', Content: lazy(() => import('./toggle')) },
        {
          slug: 'toggle-group',
          name: 'ToggleGroup 切换按钮组',
          Content: lazy(() => import('./toggle-group')),
        },
      ],
    },
    {
      id: 'display',
      name: '数据展示',
      components: [
        {
          slug: 'aspect-ratio',
          name: 'AspectRatio 固定比例',
          Content: lazy(() => import('./aspect-ratio')),
        },
        { slug: 'card', name: 'Card 卡片', Content: lazy(() => import('./card')) },
        { slug: 'item', name: 'Item 列表项', Content: lazy(() => import('./item')) },
        {
          slug: 'scroll-area',
          name: 'ScrollArea 滚动区域',
          Content: lazy(() => import('./scroll-area')),
        },
        { slug: 'table', name: 'Table 表格', Content: lazy(() => import('./table')) },
      ],
    },
    {
      id: 'feedback',
      name: '反馈',
      components: [
        { slug: 'alert', name: 'Alert 警告信息', Content: lazy(() => import('./alert')) },
        {
          slug: 'alert-dialog',
          name: 'AlertDialog 确认对话框',
          Content: lazy(() => import('./alert-dialog')),
        },
        { slug: 'dialog', name: 'Dialog 对话框', Content: lazy(() => import('./dialog')) },
        { slug: 'drawer', name: 'Drawer 抽屉', Content: lazy(() => import('./drawer')) },
        { slug: 'empty', name: 'Empty 空状态', Content: lazy(() => import('./empty')) },
        {
          slug: 'hover-card',
          name: 'HoverCard 悬浮卡片',
          Content: lazy(() => import('./hover-card')),
        },
        { slug: 'popover', name: 'Popover 气泡面板', Content: lazy(() => import('./popover')) },
        { slug: 'progress', name: 'Progress 进度条', Content: lazy(() => import('./progress')) },
        { slug: 'sheet', name: 'Sheet 侧边面板', Content: lazy(() => import('./sheet')) },
        { slug: 'skeleton', name: 'Skeleton 骨架屏', Content: lazy(() => import('./skeleton')) },
        { slug: 'spinner', name: 'Spinner 加载图标', Content: lazy(() => import('./spinner')) },
        { slug: 'toast', name: 'Toast 消息通知', Content: lazy(() => import('./toast')) },
        { slug: 'tooltip', name: 'Tooltip 文字提示', Content: lazy(() => import('./tooltip')) },
      ],
    },
  ],
} satisfies PlaygroundLibraryConfig;
