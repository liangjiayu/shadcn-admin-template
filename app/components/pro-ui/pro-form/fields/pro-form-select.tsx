import { cn } from 'cn';
import type { ComponentProps } from 'react';
import type { FieldValues } from 'react-hook-form';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  CLEARABLE_GROUP_CLASS,
  CLEARABLE_HIDE_TRAILING_ICON_CLASS,
  FieldClearButton,
} from '../field-parts';
import { optionKey } from '../options';
import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl, ProFormOption } from '../types';

export type ProFormSelectProps<T extends FieldValues = FieldValues> = ProFormFieldPropsWithControl<
  ComponentProps<typeof SelectTrigger>,
  T
> & {
  options: readonly ProFormOption[];
  placeholder?: string;
  multiple?: boolean;
  allowClear?: boolean;
};

export function ProFormSelect<T extends FieldValues = FieldValues>({
  options,
  placeholder = '请选择',
  multiple = false,
  allowClear = true,
  fieldProps,
  ...props
}: ProFormSelectProps<T>) {
  return (
    <ProFormField<T>
      {...props}
      render={({ field, controlProps }) => {
        const hasValue = multiple
          ? Array.isArray(field.value) && field.value.length > 0
          : field.value != null && field.value !== '';
        const showClear = allowClear && !controlProps.disabled && hasValue;

        const { className: controlClassName, ...restFieldProps } = fieldProps ?? {};

        return (
          <div className={cn(CLEARABLE_GROUP_CLASS, controlClassName)}>
            <Select
              name={field.name}
              multiple={multiple}
              items={options}
              itemToStringValue={(value: string | number) => optionKey({ value })}
              value={field.value ?? (multiple ? [] : null)}
              onValueChange={field.onChange}
              disabled={controlProps.disabled}
            >
              <SelectTrigger
                {...restFieldProps}
                {...controlProps}
                ref={field.ref}
                onBlur={field.onBlur}
                className={cn('w-full min-w-0', showClear && CLEARABLE_HIDE_TRAILING_ICON_CLASS)}
              >
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {options.map((option) => (
                    <SelectItem
                      key={optionKey(option)}
                      value={option.value}
                      disabled={option.disabled}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {showClear && (
              <FieldClearButton
                dataSlot="select-clear"
                ariaLabel="清空选择"
                onClear={() => {
                  field.onChange(multiple ? [] : null);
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
