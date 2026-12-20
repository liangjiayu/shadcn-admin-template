import { useId, type ReactNode } from 'react';
import { useController, type FieldValues } from 'react-hook-form';

import { useProFormContext } from './context';
import { ProFormItemLayout } from './pro-form-item';
import type { ProFormFieldProps, ProFormFieldRender } from './types';

export type ProFormFieldComponentProps<T extends FieldValues = FieldValues> =
  ProFormFieldProps<T> & {
    labelMode?: 'control' | 'group';
    render: (props: ProFormFieldRender<T>) => ReactNode;
  };

export function ProFormField<T extends FieldValues = FieldValues>({
  name,
  control,
  rules,
  defaultValue,
  shouldUnregister,
  label,
  tooltip,
  description,
  required = false,
  disabled = false,
  className,
  render,
  labelMode = 'control',
}: ProFormFieldComponentProps<T>) {
  const id = useId();
  const { disabled: formDisabled } = useProFormContext();
  const { field, fieldState } = useController<T>({
    name,
    control,
    rules,
    defaultValue,
    shouldUnregister,
  });

  const isDisabled = disabled || formDisabled || !!field.disabled;
  const hasLabel = label != null && label !== false;
  const hasDescription = description != null && description !== false;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const labelId = `${id}-label`;
  const describedBy =
    [hasDescription ? descriptionId : undefined, fieldState.error?.message ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <ProFormItemLayout
      label={label}
      tooltip={tooltip}
      description={description}
      error={fieldState.error?.message}
      required={required}
      disabled={isDisabled}
      htmlFor={id}
      className={className}
      labelMode={labelMode}
      labelId={labelId}
      descriptionId={descriptionId}
      errorId={errorId}
      invalid={fieldState.invalid}
    >
      {render({
        field,
        fieldState,
        labelId: hasLabel ? labelId : undefined,
        controlProps: {
          id,
          disabled: isDisabled,
          'aria-invalid': fieldState.invalid,
          'aria-required': required,
          'aria-describedby': describedBy,
        },
      })}
    </ProFormItemLayout>
  );
}
