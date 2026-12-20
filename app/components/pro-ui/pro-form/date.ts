import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import type { Matcher } from 'react-day-picker';

dayjs.extend(customParseFormat);

export const DEFAULT_DATE_FORMAT = 'YYYY-MM-DD';

/** 按指定格式严格解析表单日期字符串，失败时回退至通用解析以兼容后端 ISO 格式。 */
export function parseDateString(value: unknown, format: string): Date | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  const strict = dayjs(trimmed, format, true);
  if (strict.isValid()) return strict.toDate();

  const loose = dayjs(trimmed);
  return loose.isValid() ? loose.toDate() : undefined;
}

/** 将 Date 实例格式化为表单存储或界面展示的字符串。 */
export function formatDateValue(date: Date, format: string): string {
  return dayjs(date).format(format);
}

/** 合并字段级 disabledDate 与 calendarProps.disabled，保持双方约束同时生效。 */
export function mergeDisabledMatchers(
  disabledDate?: (date: Date) => boolean,
  calendarDisabled?: Matcher | Matcher[],
): Matcher | Matcher[] | undefined {
  if (!disabledDate) return calendarDisabled;
  if (!calendarDisabled) return disabledDate;
  return Array.isArray(calendarDisabled)
    ? [disabledDate, ...calendarDisabled]
    : [disabledDate, calendarDisabled];
}
