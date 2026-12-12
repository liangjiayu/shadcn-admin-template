import type { ComponentType, LazyExoticComponent } from 'react';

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
  defaultComponent: string;
  groups: PlaygroundGroup[];
};
