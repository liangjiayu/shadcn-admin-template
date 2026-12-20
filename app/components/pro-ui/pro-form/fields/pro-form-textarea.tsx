import { cn } from 'cn';
import type { ComponentProps } from 'react';
import type { FieldValues } from 'react-hook-form';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group';
import { Textarea } from '@/components/ui/textarea';

import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl } from '../types';

export type ProFormTextareaProps<T extends FieldValues = FieldValues> =
  ProFormFieldPropsWithControl<
    ComponentProps<typeof Textarea>,
    T,
    'placeholder' | 'rows' | 'maxLength'
  > & {
    placeholder?: string;
    rows?: number;
    maxLength?: number;
    showCount?: boolean;
  };

export function ProFormTextarea<T extends FieldValues = FieldValues>({
  placeholder,
  rows,
  maxLength,
  showCount = false,
  fieldProps,
  ...props
}: ProFormTextareaProps<T>) {
  return (
    <ProFormField<T>
      {...props}
      render={({ field, controlProps }) => {
        const value = field.value ?? '';
        const { className: textareaClassName, ...restFieldProps } = fieldProps ?? {};

        if (!showCount) {
          return (
            <Textarea
              {...restFieldProps}
              {...field}
              {...controlProps}
              placeholder={placeholder}
              rows={rows}
              maxLength={maxLength}
              value={value}
              className={textareaClassName}
            />
          );
        }

        const length = String(value).length;

        return (
          <InputGroup data-disabled={controlProps.disabled} className={textareaClassName}>
            <InputGroupTextarea
              {...restFieldProps}
              {...field}
              {...controlProps}
              placeholder={placeholder}
              rows={rows}
              maxLength={maxLength}
              value={value}
            />
            <InputGroupAddon align="block-end" className="cursor-default justify-end pt-0">
              <InputGroupText
                data-slot="pro-form-textarea-count"
                className={cn(
                  'text-xs tabular-nums',
                  maxLength != null && length > maxLength && 'text-destructive',
                )}
              >
                {maxLength != null ? `${length} / ${maxLength}` : length}
              </InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        );
      }}
    />
  );
}
