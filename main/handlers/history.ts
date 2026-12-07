// History IPC — undo / redo of saved show edits. The snapshots + stacks live in
// HistoryService; this layer exposes them and, after a successful step, tells the
// renderer to rebuild its views (the same `project:loaded` path a project open
// uses, since undo/redo replace the whole show).

import { handle, sendTo } from '../ipc';
import { getMainWindow } from '../windows';
import { undo, redo, historyState } from '../services/HistoryService';

export function registerHistoryHandlers(): void {
  handle('lumox:history:state', () => historyState());

  handle('lumox:history:undo', async () => {
    if (await undo()) sendTo(getMainWindow()?.webContents, 'project:loaded');
    return historyState();
  });

  handle('lumox:history:redo', async () => {
    if (await redo()) sendTo(getMainWindow()?.webContents, 'project:loaded');
    return historyState();
  });
}
