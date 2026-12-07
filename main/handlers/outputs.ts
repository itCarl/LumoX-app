// Output IPC — the per-universe output patch. Each engine universe can have one
// output (protocol + target IP + frame mode + rate cap); the patch is persisted
// per project (ProjectService `devices`). See services/OutputPatchService.ts for
// the lifecycle.

import { handle } from '../ipc';
import { OutputManager } from '../../src/index';
import type { FrameMode } from '../../src/index';
import { engine, show } from '../context';
import { setUniverseOutput, removeUniverseOutput, outputForUniverse } from '../services/OutputPatchService';
import { outputJSON } from '../serializers';
import type { DmxProtocol, OutputPatchRowDTO } from '../dto';
import { markDirty } from '../services/ProjectService';
import { getSetting } from '../services/SettingsService';
import { vNum, vUniverseId, vHost } from '../validate';

const FRAME_MODES: FrameMode[] = ['standard', 'full', 'partial'];
const vFrameMode = (m: unknown): FrameMode => (FRAME_MODES.includes(m as FrameMode) ? (m as FrameMode) : 'standard');
const vProtocol = (p: unknown): DmxProtocol => (p === 'sacn' ? 'sacn' : 'artnet');

export function registerOutputHandlers(): void {
  handle('lumox:outputs:available', () => OutputManager.availableTypes());

  // Raw output list (low-level status); each per-universe output appears here.
  handle('lumox:outputs:list', () => engine.outputs.list().map(outputJSON));

  // The output patch — one entry per universe that has fixtures patched into it
  // (its configured output, or a default-disabled placeholder), with live transmit
  // status. Universes with no fixtures are omitted: the patch follows what's in use.
  handle('lumox:outputs:patch', () => {
    const dProto = getSetting('dmxProtocol');
    const dHost = getSetting('broadcastHost');
    const dRate = getSetting('maxRateHz');
    const used = new Set(show.patch.list().map((f) => f.universeId));
    return engine.universes.list().filter((u) => used.has(u.id)).map((u): OutputPatchRowDTO => {
      const o = outputForUniverse(u.id);
      if (!o) {
        return {
          universeId: u.id, universeName: u.name, protocol: dProto, host: dHost,
          frameMode: 'standard' as FrameMode, maxRateHz: dRate,
          enabled: false, isOpen: false, transmitting: false,
        };
      }
      return {
        universeId: u.id, universeName: u.name, protocol: vProtocol(o.type),
        host: (o as { host?: string | null }).host ?? '', frameMode: o.frameMode,
        maxRateHz: o.maxRateHz ?? dRate, enabled: o.enabled, isOpen: o.isOpen,
        transmitting: o.enabled && o.isOpen && o.subscribesTo(u.id),
      };
    });
  });

  // Create / update one universe's output.
  handle('lumox:outputs:setUniverse', (_e, cfg) => {
    const protocol = vProtocol(cfg?.protocol);
    setUniverseOutput({
      universeId: vUniverseId(cfg?.universeId),
      protocol,
      host: protocol === 'artnet' ? vHost(cfg?.host || '255.255.255.255') : '',
      frameMode: vFrameMode(cfg?.frameMode),
      maxRateHz: vNum(cfg?.maxRateHz ?? 40, 'maxRateHz', 1, 60),
      enabled: cfg?.enabled !== false,
    });
    markDirty();
  });

  // Remove one universe's output (stop transmitting it entirely).
  handle('lumox:outputs:removeUniverse', (_e, { universeId }) => {
    removeUniverseOutput(vUniverseId(universeId));
    markDirty();
  });
}
