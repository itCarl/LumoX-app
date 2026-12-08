// Discovery IPC — find Art-Net nodes on the network (ArtPoll / ArtPollReply).
// Runtime-only: the Connection tab starts it while visible and stops it when
// hidden. Results stream to the renderer via the `discovery:changed` push.

import { handle, sendTo } from '../ipc';
import { discovery } from '../context';
import { getMainWindow } from '../windows';

export function registerDiscoveryHandlers(): void {
  handle('lumox:discovery:start', async () => { await discovery.start(); return discovery.status; });
  handle('lumox:discovery:stop', () => discovery.stop());
  handle('lumox:discovery:list', () => discovery.list());

  // Push device-set changes to the Connection tab.
  discovery.on('changed', (devices) =>
    sendTo(getMainWindow()?.webContents, 'discovery:changed', devices));
}
