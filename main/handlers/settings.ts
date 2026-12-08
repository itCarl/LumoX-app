// Settings IPC — read/update application preferences (SettingsService) and push
// changes to every renderer window. DMX defaults (protocol/host/rate) now only
// seed NEW per-universe outputs; the live output patch is project-scoped and
// edited in the Connection tab (see handlers/outputs.ts). (Autosave reschedules
// itself from the same `settingsEvents` in the project handler.)

import { handle, broadcast } from '../ipc';
import type { AppSettings } from '../dto';
import { getSettings, updateSettings, settingsEvents } from '../services/SettingsService';

export function registerSettingsHandlers(): void {
  // Push to all windows so accent/language apply to the editor window too.
  settingsEvents.on('changed', (settings: AppSettings) => {
    broadcast('settings:changed', settings);
  });

  handle('lumox:settings:get', () => getSettings());
  handle('lumox:settings:update', (_e, patch: Partial<AppSettings>) => updateSettings(patch ?? {}));
}
