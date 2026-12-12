import { proUiLibrary } from './examples/pro-ui';
import { uiLibrary } from './examples/ui';
import type { PlaygroundLibraryConfig } from './types';

export const PLAYGROUND_BASE_PATH = '/_ui_playground';

// 组件库顺序与标识统一在此注册，各库分组与组件清单由对应 examples 目录维护。
export const libraries = {
  ui: uiLibrary,
  'pro-ui': proUiLibrary,
} satisfies Record<string, PlaygroundLibraryConfig>;

export type PlaygroundLibrary = keyof typeof libraries;

export const libraryKeys = Object.keys(libraries) as PlaygroundLibrary[];

export const defaultLibrary: PlaygroundLibrary = 'ui';

/** 判断字符串是否为已注册的组件库标识。 */
export function isPlaygroundLibrary(value: string | undefined): value is PlaygroundLibrary {
  return value !== undefined && Object.hasOwn(libraries, value);
}

/** 导航和路由使用相同的地址规则，避免分别维护组件链接。 */
export function componentPath(library: PlaygroundLibrary, slug: string) {
  return `${PLAYGROUND_BASE_PATH}/${library}/${slug}`;
}

export const components = libraryKeys.flatMap((library) =>
  libraries[library].groups.flatMap((group) =>
    group.components.map((component) => ({
      ...component,
      library,
      path: componentPath(library, component.slug),
    })),
  ),
);

export const libraryDefaults = Object.fromEntries(
  libraryKeys.map((library) => [
    library,
    componentPath(library, libraries[library].defaultComponent),
  ]),
) as Record<PlaygroundLibrary, string>;

export const defaultComponentPath = libraryDefaults[defaultLibrary];

/** 从当前路径解析所属组件库，未匹配时回退到默认组件库。 */
export function getLibraryFromPath(pathname: string): PlaygroundLibrary {
  const segment = pathname.replace(/\/$/, '').split('/')[2];
  return isPlaygroundLibrary(segment) ? segment : defaultLibrary;
}

/** 仅允许访问已登记的组件，未知组件由路由展示 404。 */
export function findComponent(pathname: string) {
  return components.find((component) => component.path === pathname.replace(/\/$/, ''));
}

/** 根据路由参数查找已登记组件，避免调用方手动拼接路径。 */
export function findComponentByParams(library?: string, slug?: string) {
  if (!isPlaygroundLibrary(library) || !slug) return undefined;
  return findComponent(componentPath(library, slug));
}
