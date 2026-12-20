import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import type { ColumnDef } from '@tanstack/react-table';
import { cn } from 'cn';
import { CheckIcon, MinusIcon } from 'lucide-react';
import type React from 'react';

import { SELECTION_COLUMN_ID } from './types';

export type CreateSelectionColumnOptions = {
  /** 自定义选择列 ID，默认 'select' */
  id?: string;
  /** 自定义列宽，默认 44 */
  size?: number;
};

type SelectionCheckboxProps = {
  'aria-label': string;
  checked: boolean;
  disabled?: boolean;
  indeterminate?: boolean;
  onCheckedChange: (checked: boolean) => void;
};

function SelectionCheckbox({
  'aria-label': ariaLabel,
  checked,
  disabled,
  indeterminate,
  onCheckedChange,
}: SelectionCheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      aria-label={ariaLabel}
      checked={checked}
      indeterminate={indeterminate}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      onClick={(e: React.MouseEvent) => e.stopPropagation()}
      className={cn(
        'peer relative mx-auto flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none',
        'after:absolute after:-inset-x-3 after:-inset-y-2',
        'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'dark:bg-input/30',
        'data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary',
        'data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground dark:data-indeterminate:bg-primary',
      )}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        {indeterminate ? <MinusIcon /> : <CheckIcon />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

type SelectionRadioProps = {
  'aria-label': string;
  checked: boolean;
  disabled?: boolean;
  onSelect: () => void;
};

function SelectionRadio({
  'aria-label': ariaLabel,
  checked,
  disabled,
  onSelect,
}: SelectionRadioProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-label={ariaLabel}
      aria-checked={checked}
      disabled={disabled}
      data-slot="radio-group-item"
      data-checked={checked ? '' : undefined}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled && !checked) {
          onSelect();
        }
      }}
      className={cn(
        'peer relative mx-auto flex aspect-square size-4 shrink-0 items-center justify-center rounded-full border border-input transition-colors outline-none',
        'after:absolute after:-inset-x-3 after:-inset-y-2',
        'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'dark:bg-input/30',
        'data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary',
      )}
    >
      {checked ? (
        <span
          data-slot="radio-group-indicator"
          className="size-2 rounded-full bg-primary-foreground"
        />
      ) : null}
    </button>
  );
}

/** 构造行选择列定义，自动依据 table.options.enableMultiRowSelection 切换多选 Checkbox / 单选 Radio */
export function createSelectionColumn<T>(
  options: CreateSelectionColumnOptions = {},
): ColumnDef<T, unknown> {
  const { id = SELECTION_COLUMN_ID, size = 44 } = options;
  // 抵消 ui/table.tsx 中 [&:has([role=checkbox])]:pr-0，并统一多选/单选列内边距
  const cellCenterFix = 'px-2 [&:has([role=checkbox])]:px-2';

  return {
    id,
    size,
    enableSorting: false,
    meta: {
      align: 'center',
      className: cellCenterFix,
      headerClassName: cellCenterFix,
    },
    header: ({ table }) => {
      if (table.options.enableMultiRowSelection === false) return null;

      const selectableRows = table.getRowModel().rows.filter((row) => row.getCanSelect());
      const allSelected = selectableRows.length > 0 && table.getIsAllRowsSelected();
      const someSelected = table.getIsSomeRowsSelected() && !allSelected;

      return (
        <SelectionCheckbox
          aria-label="全选"
          checked={allSelected}
          indeterminate={someSelected}
          disabled={selectableRows.length === 0}
          onCheckedChange={(checked) => table.toggleAllRowsSelected(checked)}
        />
      );
    },
    cell: ({ row, table }) => {
      if (table.options.enableMultiRowSelection === false) {
        return (
          <SelectionRadio
            aria-label="选择当前行"
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onSelect={() => row.toggleSelected(true)}
          />
        );
      }

      return (
        <SelectionCheckbox
          aria-label="选择当前行"
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(checked) => row.toggleSelected(checked)}
        />
      );
    },
  };
}
