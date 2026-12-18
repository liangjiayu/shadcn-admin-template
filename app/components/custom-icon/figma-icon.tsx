import { BaseIcon, type CustomIconProps } from './base-icon';

export function FigmaIcon(props: CustomIconProps) {
  return (
    <BaseIcon fill="none" {...props}>
      <path d="M8 0h4v8H8a4 4 0 0 1 0-8Z" fill="#F24E1E" />
      <path d="M12 0h4a4 4 0 0 1 0 8h-4V0Z" fill="#FF7262" />
      <path d="M8 8h4v8H8a4 4 0 0 1 0-8Z" fill="#A259FF" />
      <circle cx="16" cy="12" fill="#1ABCFE" r="4" />
      <path d="M8 16h4v4a4 4 0 1 1-4-4Z" fill="#0ACF83" />
    </BaseIcon>
  );
}
