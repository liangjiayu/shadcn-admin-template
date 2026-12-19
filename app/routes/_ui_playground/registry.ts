import type { ComponentType, LazyExoticComponent } from 'react';

import { proUiLibrary } from './examples/pro-ui';
import { uiLibrary } from './examples/ui';

export type PlaygroundComponent = {
  slug: string;
  name: string;
  Content: LazyExoticComponent<ComponentType>;
};

export type PlaygroundGroup = {
  id: string;
  name: string;
  components: PlaygroundComponent[];
};

export type PlaygroundLibraryConfig = {
  name: string;
  groups: PlaygroundGroup[];
};

const PLAYGROUND_BASE_PATH = '/_ui_playground';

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

/** 生成组件演示页路径，供导航与示例内链复用。 */
export function componentPath(library: PlaygroundLibrary, slug: string) {
  return `${PLAYGROUND_BASE_PATH}/${library}/${slug}`;
}

/** 获取指定组件库的默认组件路径（取首组第一项）。 */
export function getDefaultComponentPath(library: PlaygroundLibrary) {
  const first = libraries[library].groups[0].components[0];
  return componentPath(library, first.slug);
}

export const defaultComponentPath = getDefaultComponentPath(defaultLibrary);

const componentMap = new Map<string, PlaygroundComponent>(
  libraryKeys.flatMap((library) =>
    libraries[library].groups.flatMap((group) =>
      group.components.map((component) => [`${library}/${component.slug}`, component] as const),
    ),
  ),
);

/** 根据路由参数查找已登记组件。 */
export function findComponent(library?: string, slug?: string) {
  if (!isPlaygroundLibrary(library) || !slug) return undefined;
  return componentMap.get(`${library}/${slug}`);
}
