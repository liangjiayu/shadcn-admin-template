import { createContext, useContext } from 'react';

import type { ProFormLabelAlign, ProFormLayout } from './types';

export type ProFormContextValue = {
  layout: ProFormLayout;
  labelWidth: number | string;
  labelAlign: ProFormLabelAlign;
  colon: boolean;
  disabled: boolean;
};

export const ProFormContext = createContext<ProFormContextValue>({
  layout: 'vertical',
  labelWidth: 100,
  labelAlign: 'right',
  colon: true,
  disabled: false,
});

/** 交互禁用态通过上下文传递而非 RHF 注册禁用，避免禁用字段提交时丢失值。 */
export function useProFormContext() {
  return useContext(ProFormContext);
}
