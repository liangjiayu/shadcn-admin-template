import { cn } from 'cn';
import type { ComponentProps } from 'react';

export type CustomIconProps = ComponentProps<'svg'> & {
  size?: number | string;
};

/** 统一封装自定义 SVG 图标的尺寸、默认画布与无障碍属性，避免默认样式覆盖父容器的尺寸控制。 */
export function BaseIcon({
  className,
  height,
  size = 24,
  viewBox = '0 0 24 24',
  width,
  ...props
}: CustomIconProps) {
  return (
    <svg
      aria-hidden={props['aria-label'] ? undefined : true}
      className={cn('inline-block shrink-0', className)}
      data-slot="custom-icon"
      height={height ?? size}
      viewBox={viewBox}
      width={width ?? size}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    />
  );
}
