import { useMemo, useRef, type ComponentProps, type CSSProperties } from 'react';
import {
  FormProvider,
  type FieldValues,
  type SubmitErrorHandler,
  type SubmitHandler,
  type UseFormReturn,
} from 'react-hook-form';

import { ProFormContext } from './context';
import type { ProFormLabelAlign, ProFormLayout } from './types';

export type ProFormProps<T extends FieldValues, TOutput extends FieldValues = T> = Omit<
  ComponentProps<'form'>,
  'onSubmit' | 'onInvalid'
> & {
  form: UseFormReturn<T, any, TOutput>;
  onSubmit: SubmitHandler<TOutput>;
  onInvalid?: SubmitErrorHandler<T>;
  layout?: ProFormLayout;
  labelWidth?: number | string;
  labelAlign?: ProFormLabelAlign;
  /** 仅在 horizontal 布局下显示标签冒号，默认开启。 */
  colon?: boolean;
  disabled?: boolean;
};

export function ProForm<T extends FieldValues, TOutput extends FieldValues = T>({
  form,
  onSubmit,
  onInvalid,
  layout = 'vertical',
  labelWidth = 100,
  labelAlign = 'right',
  colon = true,
  disabled = false,
  children,
  className,
  noValidate = true,
  ...props
}: ProFormProps<T, TOutput>) {
  const lock = useRef(false);
  const submitting = form.formState.isSubmitting;
  const locked = disabled || submitting || form.formState.disabled;
  const resolvedLabelWidth = typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth;

  const context = useMemo(
    () => ({
      layout,
      labelWidth,
      labelAlign,
      colon,
      disabled: locked,
    }),
    [layout, labelWidth, labelAlign, colon, locked],
  );

  return (
    <FormProvider {...form}>
      <ProFormContext.Provider value={context}>
        <form
          {...props}
          noValidate={noValidate}
          aria-busy={submitting}
          className={className}
          onSubmit={async (event) => {
            event.preventDefault();
            if (locked || lock.current) return;
            lock.current = true;
            try {
              await form.handleSubmit(onSubmit, onInvalid)(event);
            } finally {
              lock.current = false;
            }
          }}
        >
          <fieldset
            disabled={locked}
            style={{ '--pro-form-label-width': resolvedLabelWidth } as CSSProperties}
            className="flex min-w-0 flex-col gap-5 border-0 p-0"
          >
            {children}
          </fieldset>
        </form>
      </ProFormContext.Provider>
    </FormProvider>
  );
}
