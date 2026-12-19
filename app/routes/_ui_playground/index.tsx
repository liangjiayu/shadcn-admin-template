import { replace } from 'react-router';

import { defaultComponentPath } from './registry';

export function clientLoader() {
  return replace(defaultComponentPath);
}
