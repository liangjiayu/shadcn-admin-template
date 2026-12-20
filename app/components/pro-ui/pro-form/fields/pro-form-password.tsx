import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import type { FieldValues } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';

import { ProFormField } from '../pro-form-field';
import type { ProFormFieldPropsWithControl } from '../types';

export type ProFormPasswordProps<T extends FieldValues = FieldValues> =
  ProFormFieldPropsWithControl<Omit<ComponentProps<typeof Input>, 'type'>, T, 'placeholder'> & {
    placeholder?: string;
    visibilityToggle?: boolean;
  };

export function ProFormPassword<T extends FieldValues = FieldValues>({
  placeholder,
  visibilityToggle = true,
  fieldProps,
  ...props
}: ProFormPasswordProps<T>) {
  const [visible, setVisible] = useState(false);

  return (
    <ProFormField<T>
      {...props}
      render={({ field, controlProps }) => {
        const value = field.value ?? '';

        if (!visibilityToggle) {
          return (
            <Input
              {...fieldProps}
              {...field}
              {...controlProps}
              type="password"
              placeholder={placeholder}
              value={value}
            />
          );
        }

        return (
          <InputGroup data-disabled={controlProps.disabled}>
            <InputGroupInput
              {...fieldProps}
              {...field}
              {...controlProps}
              type={visible ? 'text' : 'password'}
              placeholder={placeholder}
              value={value}
            />
            <InputGroupAddon align="inline-end" className="pr-1.5 has-[>button]:mr-0">
              <InputGroupButton
                size="icon-xs"
                aria-label={visible ? '隐藏密码' : '显示密码'}
                aria-pressed={visible}
                disabled={controlProps.disabled}
                className="size-5 text-muted-foreground hover:text-foreground"
                onClick={() => setVisible((current) => !current)}
              >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        );
      }}
    />
  );
}
