import { cn } from 'cn';
import { CircleHelp } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useController, type FieldValues } from 'react-hook-form';

import { Field, FieldContent, FieldError, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { useProFormContext } from './context';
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
  const { layout, labelAlign, colon, disabled: formDisabled } = useProFormContext();
  const { field, fieldState } = useController<T>({
    name,
    control,
    rules,
    defaultValue,
    shouldUnregister,
  });

  const isDisabled = disabled || formDisabled || !!field.disabled;
  const hasLabel = label != null && label !== false;
  const hasTooltip = tooltip != null && tooltip !== false;
  const hasDescription = description != null && description !== false;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const labelId = `${id}-label`;
  const LabelComponent = labelMode === 'group' ? FieldTitle : FieldLabel;
  const describedBy =
    [hasDescription ? descriptionId : undefined, fieldState.error?.message ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <Field
      data-layout={layout}
      data-invalid={fieldState.invalid}
      data-disabled={isDisabled}
      className={cn(
        'min-w-0',
        layout === 'horizontal' && 'md:flex-row md:items-start md:gap-3',
        className,
      )}
    >
      {(hasLabel || hasTooltip) && (
        <div
          className={cn(
            'flex w-fit items-center gap-1',
            layout === 'horizontal' &&
              'md:w-(--pro-form-label-width,6.25rem) md:shrink-0 md:pt-1.5',
            layout === 'horizontal' &&
              (labelAlign === 'right'
                ? 'md:justify-end md:text-right'
                : 'md:justify-start md:text-left'),
          )}
        >
          {hasLabel && (
            <LabelComponent
              id={labelId}
              {...(labelMode === 'control' ? { htmlFor: id } : {})}
              className="gap-1"
            >
              {required && (
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              )}
              <span>{label}</span>
            </LabelComponent>
          )}
          {hasTooltip && (
            <Tooltip>
              {/* 使用非 button 的可聚焦元素，避免表单禁用时被 fieldset[disabled] 阻断提示交互 */}
              <TooltipTrigger
                render={
                  <span
                    tabIndex={0}
                    role="button"
                    aria-label="字段说明"
                    className="inline-flex size-4 shrink-0 cursor-help items-center justify-center rounded-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                  />
                }
              >
                <CircleHelp className="size-3.5" aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>{tooltip}</TooltipContent>
            </Tooltip>
          )}
          {hasLabel && layout === 'horizontal' && colon && (
            <span className="hidden text-sm font-medium md:inline" aria-hidden="true">
              :
            </span>
          )}
        </div>
      )}
      <FieldContent
        className={cn('min-w-0 gap-1.5', layout === 'horizontal' && 'md:w-auto md:flex-1')}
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
        {hasDescription && (
          <div id={descriptionId} className="text-sm text-muted-foreground">
            {description}
          </div>
        )}
        {fieldState.error && <FieldError id={errorId} errors={[fieldState.error]} />}
      </FieldContent>
    </Field>
  );
}
