import { cn } from 'cn';
import type { ComponentProps } from 'react';
import type { FieldValues } from 'react-hook-form';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

import { optionKey } from '../options';
import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl, ProFormOption } from '../types';

export type ProFormCheckboxGroupProps<T extends FieldValues = FieldValues> =
  ProFormFieldPropsWithControl<Omit<ComponentProps<'div'>, 'role'>, T> & {
    options: readonly ProFormOption[];
    direction?: 'horizontal' | 'vertical';
  };

export function ProFormCheckboxGroup<T extends FieldValues = FieldValues>({
  options,
  direction = 'horizontal',
  fieldProps,
  ...props
}: ProFormCheckboxGroupProps<T>) {
  return (
    <ProFormField<T>
      {...props}
      labelMode="group"
      render={({ field, controlProps, labelId }) => {
        const values: (string | number)[] = Array.isArray(field.value) ? field.value : [];
        const firstEnabled = options.findIndex((option) => !option.disabled);

        return (
          <div
            {...fieldProps}
            id={controlProps.id}
            role="group"
            aria-invalid={controlProps['aria-invalid']}
            aria-describedby={controlProps['aria-describedby']}
            aria-disabled={controlProps.disabled}
            aria-labelledby={labelId}
            className={cn(
              direction === 'vertical'
                ? 'flex flex-col gap-2.5'
                : 'flex flex-wrap items-center gap-x-5 gap-y-2',
              'group-data-[layout=horizontal]/field:md:pt-1.5',
              fieldProps?.className,
            )}
          >
            {options.map((option, index) => {
              const id = `${controlProps.id}-${index}`;
              const optionDisabled = controlProps.disabled || !!option.disabled;

              return (
                <div key={optionKey(option)} className="flex items-center gap-2">
                  <Checkbox
                    id={id}
                    ref={index === firstEnabled ? field.ref : undefined}
                    name={field.name}
                    value={optionKey(option)}
                    onBlur={field.onBlur}
                    disabled={optionDisabled}
                    aria-invalid={controlProps['aria-invalid']}
                    checked={values.includes(option.value)}
                    className={cn(!optionDisabled && 'group-has-disabled/field:opacity-100')}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        checked
                          ? [...values, option.value]
                          : values.filter((value) => value !== option.value),
                      )
                    }
                  />
                  <Label
                    htmlFor={id}
                    className={cn('font-normal', optionDisabled && 'cursor-not-allowed opacity-50')}
                  >
                    {option.label}
                  </Label>
                </div>
              );
            })}
          </div>
        );
      }}
    />
  );
}
