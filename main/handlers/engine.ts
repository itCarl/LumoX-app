// Engine + mix-control IPC — start/stop/status, grand master, blackout.

import { handle } from '../ipc';
import { engine } from '../context';
import { vNum } from '../validate';

export function registerEngineHandlers(): void {
  handle('lumox:engine:start', () => engine.start());
  handle('lumox:engine:stop', () => engine.stop());
  handle('lumox:engine:status', () => ({
    running: engine._running,
    frame: engine._frame,
    refreshHz: engine.refreshHz,
  }));

  handle('lumox:master:set', (_e, value) => {
    engine.grandMaster.setValue(vNum(value, 'master'));   // GrandMaster clamps to 0..1
  });

  handle('lumox:blackout:set', (_e, active) => {
    engine.blackout.set(active);
  });
}
