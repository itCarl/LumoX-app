// Audio-reactive input IPC — the engine side of audio bindings. The renderer's
// shared audio engine streams level frames here (`levels`, transient); the
// AudioBindingService applies them to the bound targets. Binding CRUD persists with
// the project (dirty + undo), like the MIDI surface. `stream` tells the renderer
// whether to keep capturing + forwarding even when the Connection tab is hidden.

import { handle, broadcast } from '../ipc';
import { audioBindings } from '../services/AudioBindingService';
import type { AudioSource, AudioTarget, AudioBindingOptions, AudioLevels } from '../services/AudioBindingService';


export function registerAudioHandlers(): void {
  audioBindings.on('bindings', (b) => broadcast('audio:bindings', b));
  audioBindings.on('stream', (on) => broadcast('audio:stream', on));

  // Live level frame from the renderer capture — applied only (transient).
  handle('lumox:audio:levels', (_e, frame: AudioLevels) => { audioBindings.applyLevels(frame); });

  handle('lumox:audio:targets', () => audioBindings.targets());
  handle('lumox:audio:listBindings', () => audioBindings.listBindings());
  handle('lumox:audio:addBinding', (_e, { source, target }: { source: AudioSource; target: AudioTarget }) =>
    audioBindings.addBinding(source, target));
  handle('lumox:audio:setBinding', (_e, { id, source, target }: { id: string; source?: AudioSource; target?: AudioTarget }) =>
    audioBindings.setBinding(id, { source, target }));
  handle('lumox:audio:setBindingOptions', (_e, { id, options }: { id: string; options: AudioBindingOptions }) =>
    audioBindings.setBindingOptions(id, options));
  handle('lumox:audio:removeBinding', (_e, { id }: { id: string }) => audioBindings.removeBinding(id));
}
