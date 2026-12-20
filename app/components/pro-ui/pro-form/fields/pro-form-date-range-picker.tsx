import { cn } from 'cn';
import { zhCN } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import type { DateRange } from 'react-day-picker';
import type { FieldValues } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import {
  DEFAULT_DATE_FORMAT,
  formatDateValue,
  mergeDisabledMatchers,
  parseDateString,
} from '../date';
import {
  CLEARABLE_GROUP_CLASS,
  CLEARABLE_HIDE_TRAILING_ICON_CLASS,
  FieldClearButton,
} from '../field-parts';
import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl } from '../types';

export type ProFormDateRangePickerProps<T extends FieldValues = FieldValues> =
  ProFormFieldPropsWithControl<ComponentProps<typeof Button>, T, 'variant' | 'type'> & {
    placeholder?: string;
    format?: string;
    displayFormat?: string;
    separator?: string;
    numberOfMonths?: number;
    allowClear?: boolean;
    disabledDate?: (date: Date) => boolean;
    calendarProps?: Omit<
      ComponentProps<typeof Calendar>,
      'mode' | 'selected' | 'onSelect' | 'numberOfMonths' | 'excludeDisabled' | 'min' | 'max'
    >;
  };

function parseDateRange(value: unknown, format: string): DateRange | undefined {
  if (!Array.isArray(value) || value.length < 2) return undefined;
  const from = parseDateString(value[0], format);
  const to = parseDateString(value[1], format);
  if (!from || !to) return undefined;
  return { from, to };
}

export function ProFormDateRangePicker<T extends FieldValues = FieldValues>({
  placeholder = '请选择日期范围',
  format = DEFAULT_DATE_FORMAT,
  displayFormat,
  separator = ' ~ ',
  numberOfMonths = 2,
  allowClear = true,
  disabledDate,
  calendarProps,
  fieldProps,
  ...props
}: ProFormDateRangePickerProps<T>) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>(undefined);

  return (
    <ProFormField<T>
      {...props}
      render={({ field, controlProps }) => {
        const committedRange = parseDateRange(field.value, format);
        const activeRange = open ? draft : committedRange;
        const textFormat = displayFormat ?? format;
        const displayText =
          committedRange?.from && committedRange.to
            ? `${formatDateValue(committedRange.from, textFormat)}${separator}${formatDateValue(committedRange.to, textFormat)}`
            : null;
        const showClear = allowClear && !controlProps.disabled && displayText != null;
        const mergedDisabled = mergeDisabledMatchers(disabledDate, calendarProps?.disabled);
        const { className: controlClassName, ...restFieldProps } = fieldProps ?? {};

        return (
          <div className={cn(CLEARABLE_GROUP_CLASS, controlClassName)}>
            <Popover
              open={open}
              onOpenChange={(nextOpen) => {
                if (controlProps.disabled && nextOpen) return;
                if (nextOpen) {
                  setDraft(committedRange);
                } else {
                  // 未选满起止日期时丢弃草稿，避免向表单写入半选态
                  setDraft(undefined);
                  field.onBlur();
                }
                setOpen(nextOpen);
              }}
            >
              <PopoverTrigger
                disabled={controlProps.disabled}
                render={
                  <Button
                    {...restFieldProps}
                    {...controlProps}
                    ref={field.ref}
                    type="button"
                    variant="outline"
                    data-empty={!displayText}
                    className={cn(
                      'w-full min-w-0 justify-between font-normal data-[empty=true]:text-muted-foreground',
                      showClear && CLEARABLE_HIDE_TRAILING_ICON_CLASS,
                    )}
                  />
                }
              >
                <span className="truncate">{displayText ?? placeholder}</span>
                <CalendarIcon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </PopoverTrigger>
              <PopoverContent align="start" className="w-auto p-0">
                <Calendar
                  locale={zhCN}
                  defaultMonth={committedRange?.from}
                  {...calendarProps}
                  mode="range"
                  numberOfMonths={numberOfMonths}
                  disabled={mergedDisabled}
                  selected={activeRange}
                  onSelect={(_range, triggerDate) => {
                    if (!triggerDate) return;

                    // 已有完整区间或尚未选择起点时，以本次点击开启新起点；仅选了起点时完成区间并提交
                    if (!draft?.from || draft.to) {
                      setDraft({ from: triggerDate, to: undefined });
                      return;
                    }

                    const [start, end] =
                      draft.from.getTime() <= triggerDate.getTime()
                        ? [draft.from, triggerDate]
                        : [triggerDate, draft.from];

                    field.onChange([formatDateValue(start, format), formatDateValue(end, format)]);
                    setDraft(undefined);
                    setOpen(false);
                    field.onBlur();
                  }}
                />
              </PopoverContent>
            </Popover>
            {showClear && (
              <FieldClearButton
                dataSlot="date-range-clear"
                ariaLabel="清空日期范围"
                onClear={() => {
                  field.onChange(null);
                  setDraft(undefined);
                  field.onBlur();
                }}
              />
            )}
          </div>
        );
      }}
    />
  );
}
