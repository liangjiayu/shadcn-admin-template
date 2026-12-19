import { BaseIcon, type IconProps } from './base-icon';

export function CircleAlertFilledIcon(props: IconProps) {
  return (
    <BaseIcon fill="currentColor" {...props}>
      <path
        clipRule="evenodd"
        fillRule="evenodd"
        d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm0 5.25a1.1 1.1 0 0 1 1.1 1.1v4.3a1.1 1.1 0 1 1-2.2 0v-4.3a1.1 1.1 0 0 1 1.1-1.1ZM12 15a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z"
      />
    </BaseIcon>
  );
}
