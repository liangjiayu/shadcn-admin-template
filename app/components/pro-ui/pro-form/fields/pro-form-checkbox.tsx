import { cn } from 'cn';
import type { ComponentProps, ReactNode } from 'react';
import type { FieldValues } from 'react-hook-form';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl } from '../types';

export type ProFormCheckboxProps<T extends FieldValues = FieldValues> =
  ProFormFieldPropsWithControl<ComponentProps<typeof Checkbox>, T> & {
    checkboxLabel?: ReactNode;
  };

export function ProFormCheckbox<T extends FieldValues = FieldValues>({
  checkboxLabel,
  fieldProps,
  ...props
}: ProFormCheckboxProps<T>) {
  const hasInlineLabel = checkboxLabel != null && checkboxLabel !== false;

  return (
    <ProFormField<T>
      {...props}
      labelMode={hasInlineLabel ? 'group' : 'control'}
      render={({ field, controlProps }) => {
        const inputId = hasInlineLabel ? `${controlProps.id}-control` : controlProps.id;

        return (
          <div className="flex items-center gap-2 group-data-[layout=horizontal]/field:md:pt-1.5">
            <Checkbox
              {...fieldProps}
              {...controlProps}
              id={inputId}
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              checked={field.value ?? false}
              onCheckedChange={field.onChange}
            />
            {hasInlineLabel && (
              <Label
                htmlFor={inputId}
                className={cn(
                  'font-normal',
                  controlProps.disabled && 'cursor-not-allowed opacity-50',
                )}
              >
                {checkboxLabel}
              </Label>
            )}
          </div>
        );
      }}
    />
  );
}
