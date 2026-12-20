import type { ReactNode } from 'react';

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export type SegmentedToggleOption<T extends string = string> = {
  label: ReactNode;
  value: T;
};

export type SegmentedToggleProps<T extends string> = {
  className?: string;
  onChange: (value: T) => void;
  options: readonly SegmentedToggleOption<T>[];
  value: T;
};

const TOGGLE_ITEM_CLASS =
  'px-2.5 text-xs text-muted-foreground aria-pressed:z-10 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90';

export function SegmentedToggle<T extends string>({
  className,
  onChange,
  options,
  value,
}: SegmentedToggleProps<T>) {
  return (
    <ToggleGroup
      className={className}
      variant="outline"
      size="sm"
      spacing={0}
      value={[value]}
      onValueChange={(values) => {
        const next = values[0] as T | undefined;
        if (next) onChange(next);
      }}
    >
      {options.map((item) => (
        <ToggleGroupItem key={item.value} value={item.value} className={TOGGLE_ITEM_CLASS}>
          {item.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
