import type { ComponentProps } from 'react';
import type { FieldValues } from 'react-hook-form';

import { Input } from '@/components/ui/input';

import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl } from '../types';

export type ProFormNumberProps<T extends FieldValues = FieldValues> = ProFormFieldPropsWithControl<
  Omit<ComponentProps<typeof Input>, 'type'>,
  T,
  'placeholder' | 'min' | 'max' | 'step'
> & {
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | 'any';
};

export function ProFormNumber<T extends FieldValues = FieldValues>({
  placeholder,
  min,
  max,
  step,
  fieldProps,
  ...props
}: ProFormNumberProps<T>) {
  return (
    <ProFormField<T>
      {...props}
      render={({ field, controlProps }) => (
        <Input
          {...fieldProps}
          {...field}
          {...controlProps}
          type="number"
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          value={field.value ?? ''}
          onChange={(event) => {
            const next = event.target.valueAsNumber;
            field.onChange(Number.isFinite(next) ? next : null);
          }}
        />
      )}
    />
  );
}
