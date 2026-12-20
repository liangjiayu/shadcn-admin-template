import { cn } from 'cn';
import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import type { FieldValues } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';

import { hasAddonContent, renderInputAddon } from '../field-parts';
import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl } from '../types';

export type ProFormInputProps<T extends FieldValues = FieldValues> = ProFormFieldPropsWithControl<
  ComponentProps<typeof Input>,
  T,
  'placeholder' | 'prefix'
> & {
  placeholder?: string;
  allowClear?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
};

export function ProFormInput<T extends FieldValues = FieldValues>({
  placeholder,
  allowClear = false,
  prefix,
  suffix,
  fieldProps,
  ...props
}: ProFormInputProps<T>) {
  return (
    <ProFormField<T>
      {...props}
      render={({ field, controlProps }) => {
        const value = field.value ?? '';
        const { className: inputClassName, ...restFieldProps } = fieldProps ?? {};
        const hasPrefix = hasAddonContent(prefix);
        const hasSuffix = hasAddonContent(suffix);

        if (!allowClear && !hasPrefix && !hasSuffix) {
          return (
            <Input
              {...restFieldProps}
              {...field}
              {...controlProps}
              placeholder={placeholder}
              value={value}
              className={inputClassName}
            />
          );
        }

        const showClear = allowClear && !controlProps.disabled && String(value).length > 0;

        return (
          <InputGroup data-disabled={controlProps.disabled} className={inputClassName}>
            {hasPrefix && (
              <InputGroupAddon align="inline-start">{renderInputAddon(prefix)}</InputGroupAddon>
            )}
            <InputGroupInput
              {...restFieldProps}
              {...field}
              {...controlProps}
              placeholder={placeholder}
              value={value}
            />
            {(showClear || hasSuffix) && (
              <InputGroupAddon
                align="inline-end"
                className={cn(
                  showClear && 'has-[>button]:mr-0',
                  showClear && !hasSuffix && 'pr-1.5',
                )}
              >
                {showClear && (
                  <InputGroupButton
                    size="icon-xs"
                    aria-label="清空输入"
                    className="pointer-events-none size-5 text-muted-foreground opacity-0 transition-opacity group-focus-within/input-group:pointer-events-auto group-focus-within/input-group:opacity-100 group-hover/input-group:pointer-events-auto group-hover/input-group:opacity-100 hover:text-foreground focus-visible:pointer-events-auto focus-visible:opacity-100"
                    onClick={() => {
                      field.onChange('');
                      field.onBlur();
                    }}
                  >
                    <X className="size-3.5" />
                  </InputGroupButton>
                )}
                {hasSuffix && renderInputAddon(suffix)}
              </InputGroupAddon>
            )}
          </InputGroup>
        );
      }}
    />
  );
}
