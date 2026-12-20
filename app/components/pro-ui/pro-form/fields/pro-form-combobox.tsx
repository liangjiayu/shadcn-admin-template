import { cn } from 'cn';
import { Fragment, useState, type ComponentProps, type ReactNode } from 'react';
import type { ControllerRenderProps, FieldValues } from 'react-hook-form';

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/components/ui/combobox';
import { Spinner } from '@/components/ui/spinner';

import { CLEARABLE_GROUP_CLASS, FieldClearButton } from '../field-parts';
import { optionKey } from '../options';
import { ProFormField } from '../pro-form-field';
import type { ProFormControlProps, ProFormFieldPropsWithControl, ProFormOption } from '../types';

export type ProFormComboboxOption = ProFormOption & {
  /** 补充检索关键词，用于 label 为非纯文本或需要按别名/拼音搜索的场景。 */
  keywords?: string;
};

export type ProFormComboboxProps<T extends FieldValues = FieldValues> =
  ProFormFieldPropsWithControl<
    ComponentProps<typeof ComboboxInput>,
    T,
    'placeholder' | 'showClear' | 'showTrigger'
  > & {
    options: readonly ProFormComboboxOption[];
    placeholder?: string;
    emptyText?: ReactNode;
    multiple?: boolean;
    allowClear?: boolean;
    loading?: boolean;
    onSearch?: (keyword: string) => void;
    renderOption?: (option: ProFormComboboxOption) => ReactNode;
  };

type ComboboxControlProps<T extends FieldValues> = {
  field: ControllerRenderProps<T>;
  controlProps: ProFormControlProps;
} & Pick<ProFormComboboxProps<T>, 'fieldProps' | 'options' | 'onSearch' | 'renderOption'> &
  Required<
    Pick<
      ProFormComboboxProps<T>,
      'placeholder' | 'emptyText' | 'multiple' | 'allowClear' | 'loading'
    >
  >;

function getOptionLabelText(option: ProFormComboboxOption): string {
  if (typeof option.label === 'string' || typeof option.label === 'number') {
    return String(option.label);
  }
  if (option.keywords) return option.keywords;
  return String(option.value);
}

function getOptionValueKey(option: ProFormComboboxOption): string {
  return optionKey(option);
}

function isOptionEqual(a: ProFormComboboxOption, b: ProFormComboboxOption): boolean {
  return optionKey(a) === optionKey(b);
}

function isOptionSameMeta(
  cached: ProFormComboboxOption | undefined,
  next: ProFormComboboxOption,
): boolean {
  return (
    cached != null &&
    cached.label === next.label &&
    cached.keywords === next.keywords &&
    cached.disabled === next.disabled
  );
}

function localFilter(option: ProFormComboboxOption, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  if (getOptionLabelText(option).toLowerCase().includes(normalized)) return true;
  return option.keywords ? option.keywords.toLowerCase().includes(normalized) : false;
}

function extractSelectedValues(value: unknown, multiple: boolean): (string | number)[] {
  if (multiple) {
    return Array.isArray(value) ? value : [];
  }
  return value != null && value !== '' ? [value as string | number] : [];
}

function findSelectedOptions(
  optionMap: Map<string, ProFormComboboxOption>,
  value: unknown,
  multiple: boolean,
): ProFormComboboxOption[] {
  const matched: ProFormComboboxOption[] = [];
  for (const itemValue of extractSelectedValues(value, multiple)) {
    const option = optionMap.get(optionKey({ value: itemValue }));
    if (option) matched.push(option);
  }
  return matched;
}

function mergeSelectedOptions(
  prev: Map<string, ProFormComboboxOption>,
  items: readonly ProFormComboboxOption[],
): Map<string, ProFormComboboxOption> {
  let next: Map<string, ProFormComboboxOption> | null = null;
  for (const item of items) {
    const key = optionKey(item);
    if (!isOptionSameMeta(prev.get(key), item)) {
      next ??= new Map(prev);
      next.set(key, item);
    }
  }
  return next ?? prev;
}

function ComboboxControl<T extends FieldValues>({
  field,
  controlProps,
  fieldProps,
  options,
  placeholder,
  emptyText,
  multiple,
  allowClear,
  loading,
  onSearch,
  renderOption,
}: ComboboxControlProps<T>) {
  const anchor = useComboboxAnchor();

  const optionMap = new Map<string, ProFormComboboxOption>();
  for (const option of options) {
    optionMap.set(optionKey(option), option);
  }

  // 缓存已选项，避免远程搜索切换 options 后已选值/Chip 丢失 label
  const [cachedOptions, setCachedOptions] = useState<Map<string, ProFormComboboxOption>>(() =>
    mergeSelectedOptions(new Map(), findSelectedOptions(optionMap, field.value, multiple)),
  );

  const nextCached = mergeSelectedOptions(
    cachedOptions,
    findSelectedOptions(optionMap, field.value, multiple),
  );
  if (nextCached !== cachedOptions) {
    setCachedOptions(nextCached);
  }

  const cacheSelectedItems = (items: readonly ProFormComboboxOption[]) => {
    if (items.length === 0) return;
    setCachedOptions((prev) => mergeSelectedOptions(prev, items));
  };

  const resolveOption = (value: string | number): ProFormComboboxOption => {
    const key = optionKey({ value });
    return optionMap.get(key) ?? cachedOptions.get(key) ?? { value, label: String(value) };
  };

  const isRemote = typeof onSearch === 'function';
  const { className: controlClassName, ...restFieldProps } = fieldProps ?? {};

  const handleInputValueChange = (
    inputValue: string,
    eventDetails: { reason: string; isItemPress?: boolean },
  ) => {
    if (!onSearch) return;
    if (
      eventDetails.reason === 'input-change' ||
      eventDetails.reason === 'clear-press' ||
      (eventDetails.reason === 'input-clear' && !eventDetails.isItemPress)
    ) {
      onSearch(inputValue);
    }
  };

  const sharedComboboxProps = {
    autoHighlight: true,
    name: field.name,
    items: options,
    disabled: controlProps.disabled,
    filter: isRemote ? null : localFilter,
    itemToStringLabel: getOptionLabelText,
    itemToStringValue: getOptionValueKey,
    isItemEqualToValue: isOptionEqual,
    onInputValueChange: handleInputValueChange,
  };

  const renderPopupContent = (useAnchor: boolean) => (
    <ComboboxContent anchor={useAnchor ? anchor : undefined}>
      {loading ? (
        <div
          data-slot="pro-form-combobox-loading"
          className="flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground"
        >
          <Spinner />
          <span>加载中...</span>
        </div>
      ) : (
        <>
          <ComboboxEmpty>{emptyText}</ComboboxEmpty>
          <ComboboxList>
            {(item: ProFormComboboxOption) => (
              <ComboboxItem key={optionKey(item)} value={item} disabled={item.disabled}>
                {renderOption ? renderOption(item) : item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </>
      )}
    </ComboboxContent>
  );

  if (multiple) {
    const rawValues: (string | number)[] = Array.isArray(field.value) ? field.value : [];
    const selectedOptions = rawValues.map(resolveOption);
    const showClear = allowClear && !controlProps.disabled && selectedOptions.length > 0;

    return (
      <Combobox<ProFormComboboxOption, true>
        {...sharedComboboxProps}
        multiple
        value={selectedOptions}
        onValueChange={(nextItems) => {
          cacheSelectedItems(nextItems);
          field.onChange(nextItems.map((item) => item.value));
        }}
      >
        <div className={cn(CLEARABLE_GROUP_CLASS, controlClassName)}>
          <ComboboxChips ref={anchor} className={cn('w-full min-w-0', showClear && 'pr-7')}>
            <ComboboxValue>
              {(values: ProFormComboboxOption[]) => (
                <Fragment>
                  {values.map((item) => (
                    <ComboboxChip key={optionKey(item)}>{item.label}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    {...restFieldProps}
                    {...controlProps}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    placeholder={values.length === 0 ? placeholder : undefined}
                  />
                </Fragment>
              )}
            </ComboboxValue>
          </ComboboxChips>
          {showClear && (
            <FieldClearButton
              dataSlot="combobox-clear"
              ariaLabel="清空选择"
              showOnFocusWithin
              onClear={() => {
                field.onChange([]);
                onSearch?.('');
                field.onBlur();
              }}
            />
          )}
        </div>
        {renderPopupContent(true)}
      </Combobox>
    );
  }

  const hasSingleValue = field.value != null && field.value !== '';
  const selectedOption = hasSingleValue ? resolveOption(field.value) : null;

  return (
    <Combobox<ProFormComboboxOption, false>
      {...sharedComboboxProps}
      value={selectedOption}
      onValueChange={(nextItem) => {
        if (nextItem) {
          cacheSelectedItems([nextItem]);
          field.onChange(nextItem.value);
        } else {
          field.onChange(null);
        }
      }}
    >
      <ComboboxInput
        {...restFieldProps}
        {...controlProps}
        ref={field.ref}
        onBlur={field.onBlur}
        placeholder={placeholder}
        showClear={allowClear && !controlProps.disabled}
        className={cn(
          'w-full min-w-0 [&:has([data-slot=combobox-clear]):not(:hover):not(:focus-within)_[data-slot=combobox-clear]]:hidden [&:has([data-slot=combobox-clear]):not(:hover):not(:focus-within)_[data-slot=input-group-button]]:flex',
          controlClassName,
        )}
      />
      {renderPopupContent(false)}
    </Combobox>
  );
}

export function ProFormCombobox<T extends FieldValues = FieldValues>({
  options,
  placeholder = '请选择或搜索',
  emptyText = '暂无匹配项',
  multiple = false,
  allowClear = true,
  loading = false,
  onSearch,
  renderOption,
  fieldProps,
  ...props
}: ProFormComboboxProps<T>) {
  return (
    <ProFormField<T>
      {...props}
      render={({ field, controlProps }) => (
        <ComboboxControl
          field={field}
          controlProps={controlProps}
          fieldProps={fieldProps}
          options={options}
          placeholder={placeholder}
          emptyText={emptyText}
          multiple={multiple}
          allowClear={allowClear}
          loading={loading}
          onSearch={onSearch}
          renderOption={renderOption}
        />
      )}
    />
  );
}
