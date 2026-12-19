import { BaseIcon, type IconProps } from './base-icon';

export function CircleCheckFilledIcon(props: IconProps) {
  return (
    <BaseIcon fill="currentColor" {...props}>
      <path
        clipRule="evenodd"
        fillRule="evenodd"
        d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm3.722 6.722a1.1 1.1 0 0 1 1.556 1.556l-6 6a1.1 1.1 0 0 1-1.556 0l-2.75-2.75a1.1 1.1 0 0 1 1.556-1.556l1.972 1.972 5.222-5.222Z"
      />
    </BaseIcon>
  );
}
