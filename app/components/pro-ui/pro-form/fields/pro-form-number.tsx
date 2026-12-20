import { useEffect, useRef, type ComponentProps } from 'react';
import type { ControllerRenderProps, FieldValues } from 'react-hook-form';

import { Input } from '@/components/ui/input';

import { ProFormField } from '../pro-form-field';
import type { ProFormControlProps, ProFormFieldPropsWithControl } from '../types';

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

type NumberControlProps<T extends FieldValues> = {
  field: ControllerRenderProps<T>;
  controlProps: ProFormControlProps;
  fieldProps?: ProFormNumberProps<T>['fieldProps'];
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | 'any';
};

function NumberControl<T extends FieldValues>({
  field,
  controlProps,
  fieldProps,
  placeholder,
  min,
  max,
  step,
}: NumberControlProps<T>) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastEmittedRef = useRef<unknown>(field.value);

  useEffect(() => {
    if (Object.is(field.value, lastEmittedRef.current)) return;
    lastEmittedRef.current = field.value;
    if (inputRef.current) {
      inputRef.current.value = field.value == null ? '' : String(field.value);
    }
  }, [field.value]);

  return (
    <Input
      {...fieldProps}
      {...controlProps}
      name={field.name}
      ref={(node) => {
        inputRef.current = node;
        field.ref(node);
      }}
      type="number"
      placeholder={placeholder}
      min={min}
      max={max}
      step={step}
      defaultValue={field.value ?? ''}
      onChange={(event) => {
        const next = event.target.valueAsNumber;
        // RHF useController 收到 undefined 会回退到 defaultValue，清空必须传 null
        const normalized = Number.isFinite(next) ? next : null;
        lastEmittedRef.current = normalized;
        field.onChange(normalized);
      }}
      onBlur={(event) => {
        // 失焦时清理无法解析的残余输入（如单独的 "-"），避免界面与字段值不一致
        if (event.target.validity.badInput) {
          event.target.value = '';
          if (lastEmittedRef.current !== null) {
            lastEmittedRef.current = null;
            field.onChange(null);
          }
        }
        field.onBlur();
      }}
    />
  );
}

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
        <NumberControl
          field={field}
          controlProps={controlProps}
          fieldProps={fieldProps}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
        />
      )}
    />
  );
}
