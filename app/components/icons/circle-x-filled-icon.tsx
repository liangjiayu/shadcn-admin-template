import { BaseIcon, type IconProps } from './base-icon';

export function CircleXFilledIcon(props: IconProps) {
  return (
    <BaseIcon fill="currentColor" {...props}>
      <path
        clipRule="evenodd"
        fillRule="evenodd"
        d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm0 8.944 2.472-2.472a1.1 1.1 0 1 1 1.556 1.556L13.556 12l2.472 2.472a1.1 1.1 0 1 1-1.556 1.556L12 13.556l-2.472 2.472a1.1 1.1 0 1 1-1.556-1.556L10.444 12 7.972 9.528a1.1 1.1 0 1 1 1.556-1.556L12 10.444Z"
      />
    </BaseIcon>
  );
}
