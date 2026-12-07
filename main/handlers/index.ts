// Handler registry — wires every `lumox:*` IPC channel. Call once at startup.

import { registerWindowHandlers } from './window';
import { registerOutputHandlers } from './outputs';
import { registerUniverseHandlers } from './universes';
import { registerEngineHandlers } from './engine';
import { registerLibraryHandlers } from './library';
import { registerPatchHandlers } from './patch';
import { registerGroupHandlers } from './groups';
import { registerSelectionHandlers } from './selection';
import { registerSavedSelectionHandlers } from './selections';
import { registerFixtureHandlers } from './fixtures';
import { registerSceneHandlers } from './scenes';
import { registerBankHandlers } from './banks';
import { registerTransportHandlers } from './transport';
import { registerPaletteHandlers } from './palettes';
import { registerProjectHandlers } from './project';
import { registerSettingsHandlers } from './settings';
import { registerDiscoveryHandlers } from './discovery';
import { registerHistoryHandlers } from './history';
import { registerMidiHandlers } from './midi';
import { registerAudioHandlers } from './audio';
import { registerDialogHandlers } from './dialog';
import { registerPanelHandlers } from './panel';
import { registerDevHandlers } from './dev';

export function registerHandlers(): void {
  registerWindowHandlers();
  registerOutputHandlers();
  registerUniverseHandlers();
  registerEngineHandlers();
  registerLibraryHandlers();
  registerPatchHandlers();
  registerGroupHandlers();
  registerSelectionHandlers();
  registerSavedSelectionHandlers();
  registerFixtureHandlers();
  registerSceneHandlers();
  registerBankHandlers();
  registerTransportHandlers();
  registerPaletteHandlers();
  registerProjectHandlers();
  registerSettingsHandlers();
  registerDiscoveryHandlers();
  registerHistoryHandlers();
  registerMidiHandlers();
  registerAudioHandlers();
  registerDialogHandlers();
  registerPanelHandlers();
  registerDevHandlers();   // dev-only; no-op unless LUMOX_DEV=1
}
