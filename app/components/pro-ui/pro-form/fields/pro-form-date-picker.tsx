import { cn } from 'cn';
import { zhCN } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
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

export type ProFormDatePickerProps<T extends FieldValues = FieldValues> =
  ProFormFieldPropsWithControl<ComponentProps<typeof Button>, T, 'variant' | 'type'> & {
    placeholder?: string;
    format?: string;
    displayFormat?: string;
    allowClear?: boolean;
    disabledDate?: (date: Date) => boolean;
    calendarProps?: Omit<ComponentProps<typeof Calendar>, 'mode' | 'selected' | 'onSelect'>;
  };

export function ProFormDatePicker<T extends FieldValues = FieldValues>({
  placeholder = '请选择日期',
  format = DEFAULT_DATE_FORMAT,
  displayFormat,
  allowClear = true,
  disabledDate,
  calendarProps,
  fieldProps,
  ...props
}: ProFormDatePickerProps<T>) {
  const [open, setOpen] = useState(false);

  return (
    <ProFormField<T>
      {...props}
      render={({ field, controlProps }) => {
        const selectedDate = parseDateString(field.value, format);
        const displayText = selectedDate
          ? formatDateValue(selectedDate, displayFormat ?? format)
          : null;
        const showClear = allowClear && !controlProps.disabled && selectedDate != null;
        const mergedDisabled = mergeDisabledMatchers(disabledDate, calendarProps?.disabled);
        const { className: controlClassName, ...restFieldProps } = fieldProps ?? {};

        return (
          <div className={cn(CLEARABLE_GROUP_CLASS, controlClassName)}>
            <Popover
              open={open}
              onOpenChange={(nextOpen) => {
                if (controlProps.disabled && nextOpen) return;
                setOpen(nextOpen);
                if (!nextOpen) {
                  field.onBlur();
                }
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
                  defaultMonth={selectedDate}
                  {...calendarProps}
                  mode="single"
                  disabled={mergedDisabled}
                  selected={selectedDate}
                  onSelect={(date) => {
                    if (!date) {
                      if (!allowClear) return;
                      field.onChange(null);
                    } else {
                      field.onChange(formatDateValue(date, format));
                    }
                    setOpen(false);
                    field.onBlur();
                  }}
                />
              </PopoverContent>
            </Popover>
            {showClear && (
              <FieldClearButton
                dataSlot="date-picker-clear"
                ariaLabel="清空日期"
                onClear={() => {
                  field.onChange(null);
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
