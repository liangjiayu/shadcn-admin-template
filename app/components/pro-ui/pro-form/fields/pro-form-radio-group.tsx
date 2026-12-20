import { cn } from 'cn';
import type { ComponentProps } from 'react';
import type { FieldValues } from 'react-hook-form';

import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

import { optionKey } from '../options';
import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl, ProFormOption } from '../types';

export type ProFormRadioGroupProps<T extends FieldValues = FieldValues> =
  ProFormFieldPropsWithControl<ComponentProps<typeof RadioGroup>, T> & {
    options: readonly ProFormOption[];
    direction?: 'horizontal' | 'vertical';
  };

export function ProFormRadioGroup<T extends FieldValues = FieldValues>({
  options,
  direction = 'horizontal',
  fieldProps,
  ...props
}: ProFormRadioGroupProps<T>) {
  return (
    <ProFormField<T>
      {...props}
      labelMode="group"
      render={({ field, controlProps, labelId }) => {
        const selected = options.find((option) => option.value === field.value);
        const firstEnabled = options.findIndex((option) => !option.disabled);

        return (
          <RadioGroup
            {...fieldProps}
            {...controlProps}
            name={field.name}
            value={selected ? optionKey(selected) : null}
            onValueChange={(value) =>
              field.onChange(options.find((option) => optionKey(option) === value)?.value ?? null)
            }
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
                  <RadioGroupItem
                    id={id}
                    value={optionKey(option)}
                    disabled={optionDisabled}
                    aria-invalid={controlProps['aria-invalid']}
                    ref={index === firstEnabled ? field.ref : undefined}
                    onBlur={field.onBlur}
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
          </RadioGroup>
        );
      }}
    />
  );
}
