import { cn } from 'cn';
import { X } from 'lucide-react';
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

        return (
          <div className="relative w-full min-w-0">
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
                {...fieldProps}
                {...controlProps}
                ref={field.ref}
                onBlur={field.onBlur}
                className={cn(
                  'w-full min-w-0',
                  showClear && '*:data-[slot=select-value]:pr-6',
                  fieldProps?.className,
                )}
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
              <button
                type="button"
                aria-label="清空选择"
                onClick={() => {
                  field.onChange(multiple ? [] : null);
                  field.onBlur();
                }}
                className="absolute top-1/2 right-6.5 flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        );
      }}
    />
  );
}
