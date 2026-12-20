import { cn } from 'cn';
import { CircleHelp } from 'lucide-react';
import type { ReactNode } from 'react';

import { Field, FieldContent, FieldError, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { useProFormContext } from './context';

export type ProFormItemProps = {
  /** 传 false 时在水平布局下不渲染标签列也不保留占位。 */
  label?: ReactNode;
  tooltip?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  htmlFor?: string;
  className?: string;
  children?: ReactNode;
};

type ProFormItemLayoutProps = ProFormItemProps & {
  labelMode?: 'control' | 'group';
  labelId?: string;
  descriptionId?: string;
  errorId?: string;
  invalid?: boolean;
};

export function ProFormItemLayout({
  label,
  tooltip,
  description,
  error,
  required = false,
  disabled = false,
  htmlFor,
  className,
  children,
  labelMode = 'control',
  labelId,
  descriptionId,
  errorId,
  invalid,
}: ProFormItemLayoutProps) {
  const { layout, labelAlign, colon, disabled: formDisabled } = useProFormContext();

  const isDisabled = disabled || formDisabled;
  const hasLabel = label != null && label !== false;
  const hasTooltip = tooltip != null && tooltip !== false;
  const hasDescription = description != null && description !== false;
  const hasError = error != null && error !== false && error !== '';
  const isInvalid = invalid ?? hasError;
  const showLabelSlot = hasLabel || hasTooltip;
  const showLabelPlaceholder = !showLabelSlot && label !== false && layout === 'horizontal';
  const LabelComponent = labelMode === 'group' ? FieldTitle : FieldLabel;

  return (
    <Field
      data-layout={layout}
      data-invalid={isInvalid}
      data-disabled={isDisabled}
      className={cn(
        'min-w-0',
        layout === 'horizontal' && 'md:flex-row md:items-start md:gap-3',
        className,
      )}
    >
      {showLabelSlot ? (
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
              {...(labelMode === 'control' ? { htmlFor } : {})}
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
      ) : (
        showLabelPlaceholder && (
          <div
            aria-hidden="true"
            data-slot="pro-form-label-placeholder"
            className="hidden md:block md:w-(--pro-form-label-width,6.25rem) md:shrink-0"
          />
        )
      )}
      <FieldContent
        className={cn('min-w-0 gap-1.5', layout === 'horizontal' && 'md:w-auto md:flex-1')}
      >
        {children}
        {hasDescription && (
          <div id={descriptionId} className="text-sm text-muted-foreground">
            {description}
          </div>
        )}
        {hasError && <FieldError id={errorId}>{error}</FieldError>}
      </FieldContent>
    </Field>
  );
}

export function ProFormItem(props: ProFormItemProps) {
  return <ProFormItemLayout {...props} />;
}
