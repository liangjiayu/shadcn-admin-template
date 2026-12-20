import { X } from 'lucide-react';
import type { ComponentProps } from 'react';
import type { FieldValues } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';

import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl } from '../types';

export type ProFormInputProps<T extends FieldValues = FieldValues> = ProFormFieldPropsWithControl<
  ComponentProps<typeof Input>,
  T,
  'placeholder'
> & {
  placeholder?: string;
  allowClear?: boolean;
};

export function ProFormInput<T extends FieldValues = FieldValues>({
  placeholder,
  allowClear = false,
  fieldProps,
  ...props
}: ProFormInputProps<T>) {
  return (
    <ProFormField<T>
      {...props}
      render={({ field, controlProps }) => {
        const value = field.value ?? '';
        const { className: inputClassName, ...restFieldProps } = fieldProps ?? {};

        if (!allowClear) {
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

        const showClear = !controlProps.disabled && String(value).length > 0;

        return (
          <InputGroup data-disabled={controlProps.disabled} className={inputClassName}>
            <InputGroupInput
              {...restFieldProps}
              {...field}
              {...controlProps}
              placeholder={placeholder}
              value={value}
            />
            {showClear && (
              <InputGroupAddon align="inline-end" className="pr-1.5 has-[>button]:mr-0">
                <InputGroupButton
                  size="icon-xs"
                  aria-label="清空输入"
                  className="size-5 text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    field.onChange('');
                    field.onBlur();
                  }}
                >
                  <X className="size-3.5" />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
        );
      }}
    />
  );
}
