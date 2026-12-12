import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';

import { ComponentDirectory } from './components/component-directory';
import {
  findComponent,
  getLibraryFromPath,
  libraryDefaults,
  type PlaygroundLibrary,
} from './navigation';

export const handle = { name: '组件演示' };

export default function UiPlayground() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const library = getLibraryFromPath(pathname);
  const recentPaths = useRef({ ...libraryDefaults });

  useEffect(() => {
    if (findComponent(pathname)) recentPaths.current[library] = pathname;
  }, [library, pathname]);

  const changeLibrary = (next: PlaygroundLibrary) => {
    if (next !== library) navigate(recentPaths.current[next]);
  };

  return (
    <div className="flex-1">
      <div className="flex min-h-dvh min-w-0 items-start">
        <div className="sticky top-0 flex h-dvh w-[232px] shrink-0 flex-col border-r border-border bg-background py-2">
          <ComponentDirectory library={library} onLibraryChange={changeLibrary} />
        </div>
        <div className="max-w-[calc(64rem+3rem)] min-w-0 flex-1 space-y-6 p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
