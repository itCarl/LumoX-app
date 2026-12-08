// Window + editor IPC — custom frameless titlebar controls and the fixture
// editor window.

import { BrowserWindow } from 'electron';
import { handle } from '../ipc';
import { getMainWindow, openEditorWindow, getEditTargetId } from '../windows';
import { show } from '../context';

export function registerWindowHandlers(): void {
  // Open the fixture editor — blank for a new fixture, or pre-loaded with `defId`.
  handle('lumox:editor:open', (_e, defId) => openEditorWindow(typeof defId === 'string' ? defId : undefined));

  // The fixture the editor should load on init, as full authoring JSON (channels +
  // capabilities + modes + physical) plus its `source` ('user' | 'builtin'); null
  // for a new fixture. Lazy-loads the vendor so any library fixture is editable.
  handle('lumox:editor:target', async () => {
    const id = getEditTargetId();
    if (!id) return null;
    await show.library.ensure(id).catch((err) =>
      console.error('[library] editor target load failed:', (err as Error).message));
    const def = show.library.get(id);
    return def ? { def: def.toJSON(), source: def.source } : null;
  });

  // Close / minimize whichever window made the call (used by frameless
  // standalone windows like the fixture editor, which can't target the main
  // window's controls).
  handle('lumox:win:closeSelf', (e) => {
    BrowserWindow.fromWebContents(e.sender)?.close();
  });
  handle('lumox:win:minimizeSelf', (e) => {
    BrowserWindow.fromWebContents(e.sender)?.minimize();
  });

  handle('lumox:win:minimize', () => getMainWindow()?.minimize());
  handle('lumox:win:maximize', () => {
    const win = getMainWindow();
    if (!win) return false;
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
    return win.isMaximized();
  });
  handle('lumox:win:close', () => getMainWindow()?.close());
  handle('lumox:win:isMaximized', () => getMainWindow()?.isMaximized() ?? false);
}
