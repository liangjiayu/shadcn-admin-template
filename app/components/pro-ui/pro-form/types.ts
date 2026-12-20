import type { ReactNode } from 'react';
import type {
  ControllerFieldState,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
  UseControllerProps,
} from 'react-hook-form';

export type ProFormLayout = 'vertical' | 'horizontal';

export type ProFormLabelAlign = 'left' | 'right';

export type ProFormOption = {
  label: ReactNode;
  value: string | number;
  disabled?: boolean;
};

export type ProFormFieldProps<T extends FieldValues = FieldValues> = Pick<
  UseControllerProps<T, FieldPath<T>, any>,
  'name' | 'control' | 'rules' | 'defaultValue' | 'shouldUnregister'
> & {
  label?: ReactNode;
  tooltip?: ReactNode;
  description?: ReactNode;
  /** 仅控制必填标记与 aria-required；校验规则统一通过 resolver 或 rules 配置。 */
  required?: boolean;
  /** 仅禁用交互，保留字段的提交值。 */
  disabled?: boolean;
  className?: string;
};

export type ProFormControlProps = {
  id: string;
  disabled: boolean;
  'aria-invalid': boolean;
  'aria-required': boolean;
  'aria-describedby'?: string;
};

export type ProFormFieldRender<T extends FieldValues = FieldValues> = {
  field: ControllerRenderProps<T>;
  fieldState: ControllerFieldState;
  controlProps: ProFormControlProps;
  labelId?: string;
};

type ManagedControlPropKeys =
  | 'name'
  | 'value'
  | 'defaultValue'
  | 'checked'
  | 'defaultChecked'
  | 'indeterminate'
  | 'inputRef'
  | 'onChange'
  | 'onValueChange'
  | 'onCheckedChange'
  | 'onBlur'
  | 'ref'
  | 'id'
  | 'disabled'
  | 'required'
  | 'children'
  | 'className'
  | 'render'
  | 'nativeButton'
  | 'aria-disabled'
  | 'aria-invalid'
  | 'aria-required'
  | 'aria-describedby'
  | 'aria-labelledby';

/** 排除由字段绑定和顶层高频属性接管的字段，避免出现双状态来源。 */
export type ProFormFieldPropsWithControl<
  P,
  T extends FieldValues = FieldValues,
  Omitted extends PropertyKey = never,
> = ProFormFieldProps<T> & {
  fieldProps?: Omit<P, ManagedControlPropKeys | Omitted> & { className?: string };
};
