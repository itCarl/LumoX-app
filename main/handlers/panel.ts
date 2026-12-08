// Panel-window IPC — opens the generic panel window that hosts the app's richer
// former modals (Settings, group fixture-order) as real taskbar windows. The
// renderer asks to open a panel; the panel page fetches its spec on load.

import { handle } from '../ipc';
import { openPanelWindow } from '../windows';
import type { PanelSpec } from '../dto';


let currentPanel: PanelSpec | null = null;

export function registerPanelHandlers(): void {
  handle('lumox:panel:open', (_e, spec: PanelSpec) => {
    currentPanel = spec;
    openPanelWindow(spec.width ?? 460, spec.height ?? 560);
  });
  handle('lumox:panel:spec', () => currentPanel);
}
