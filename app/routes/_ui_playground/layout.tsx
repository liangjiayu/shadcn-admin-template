import { Outlet, useNavigate, useParams } from 'react-router';

import { ComponentDirectory } from './components/component-directory';
import {
  defaultLibrary,
  getDefaultComponentPath,
  isPlaygroundLibrary,
  type PlaygroundLibrary,
} from './registry';

export default function UiPlayground() {
  const { library: libraryParam } = useParams();
  const navigate = useNavigate();
  const library: PlaygroundLibrary = isPlaygroundLibrary(libraryParam)
    ? libraryParam
    : defaultLibrary;

  const changeLibrary = (next: PlaygroundLibrary) => {
    if (next !== library) navigate(getDefaultComponentPath(next));
  };

  return (
    <div className="flex min-h-dvh min-w-0 flex-1 items-start">
      <div className="sticky top-0 flex h-dvh w-58 shrink-0 flex-col border-r border-border py-2">
        <ComponentDirectory library={library} onLibraryChange={changeLibrary} />
      </div>
      <div className="max-w-268 min-w-0 flex-1 p-6">
        <Outlet />
      </div>
    </div>
  );
}
