import { cn } from 'cn';
import type { ComponentProps, ReactNode } from 'react';
import type { FieldValues } from 'react-hook-form';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl } from '../types';

export type ProFormSwitchProps<T extends FieldValues = FieldValues> = ProFormFieldPropsWithControl<
  ComponentProps<typeof Switch>,
  T,
  'size'
> & {
  size?: ComponentProps<typeof Switch>['size'];
  switchLabel?: ReactNode;
};

export function ProFormSwitch<T extends FieldValues = FieldValues>({
  size = 'default',
  switchLabel,
  fieldProps,
  ...props
}: ProFormSwitchProps<T>) {
  const hasInlineLabel = switchLabel != null && switchLabel !== false;

  return (
    <ProFormField<T>
      {...props}
      labelMode={hasInlineLabel ? 'group' : 'control'}
      render={({ field, controlProps }) => {
        const inputId = hasInlineLabel ? `${controlProps.id}-control` : controlProps.id;

        return (
          <div className="flex items-center gap-2 group-data-[layout=horizontal]/field:md:pt-1.5">
            <Switch
              {...fieldProps}
              {...controlProps}
              id={inputId}
              size={size}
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
                {switchLabel}
              </Label>
            )}
          </div>
        );
      }}
    />
  );
}
