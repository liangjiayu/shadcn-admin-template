import { cn } from 'cn';
import { useMemo, type ComponentProps, type ReactNode } from 'react';

import { ProFormContext, useProFormContext } from './context';

export type ProFormGroupProps = Omit<ComponentProps<'fieldset'>, 'title'> & {
  title?: ReactNode;
  description?: ReactNode;
};

export function ProFormGroup({
  title,
  description,
  children,
  className,
  disabled = false,
  ...props
}: ProFormGroupProps) {
  const parent = useProFormContext();
  const isDisabled = parent.disabled || disabled;

  const context = useMemo(
    () => ({
      ...parent,
      disabled: isDisabled,
    }),
    [parent, isDisabled],
  );

  return (
    <ProFormContext.Provider value={context}>
      <fieldset
        {...props}
        disabled={isDisabled}
        className={cn('min-w-0 space-y-4 border-0 p-0', className)}
      >
        {title && <legend className="mb-1.5 text-sm font-medium">{title}</legend>}
        {description && <div className="text-sm text-muted-foreground">{description}</div>}
        <div className="flex min-w-0 flex-col gap-5">{children}</div>
      </fieldset>
    </ProFormContext.Provider>
  );
}
