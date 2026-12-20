import type { ProFormOption } from './types';

/** 区分数字与字符串选项，避免 1 和 '1' 在 React key 或 Base UI 字符串值映射中冲突。 */
export function optionKey(option: Pick<ProFormOption, 'value'>): string {
  return `${typeof option.value}:${option.value}`;
}
