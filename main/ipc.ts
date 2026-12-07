// Typed IPC for the main process — every `lumox:*` handler is registered through
// `handle` and every push to a window goes through `sendTo` / `broadcast`, all
// checked against main/ipc-contract.ts.
//
// `handle` also flags the project dirty + records an undo step after any
// show-mutating channel resolves — one place instead of markDirty() everywhere.

import { ipcMain, BrowserWindow } from 'electron';
import type { IpcMainInvokeEvent, WebContents } from 'electron';
import type { IpcChannel, IpcArgs, IpcResult, IpcEvent, IpcEvents } from './ipc-contract';
import { markDirty } from './services/ProjectService';
import { recordHistory } from './services/HistoryService';

// Read-only actions and channels that touch only transient (unsaved) state —
// live output, playback, windows, the project commands themselves — never flag
// the project dirty. Everything else mutates saved show state.
const READONLY = /:(list|get|read|values|status|available|overlaps|channelTypes|info|isMaximized|vendors?)$/;
const TRANSIENT_AREAS = /^lumox:(win|engine|universes|master|blackout|project|editor|settings|discovery|history|selection|dialog|panel|dev):/;
const TRANSIENT_CHANNELS = new Set<IpcChannel>([
  'lumox:outputs:patch',                                                         // read-only output-patch query (name isn't caught by READONLY)
  'lumox:patch:placeInitial',                                                    // derived stage auto-layout (not a user edit)
  'lumox:fixtures:setChannel',                                                   // LIVE programmer write
  'lumox:fixtures:clearProgrammer', 'lumox:fixtures:programmer',                  // programmer reset / query
  'lumox:scenes:recall',                                                          // playback (opacity)
  'lumox:selections:recall',                                                      // loads a saved pick into the live selection (transient)
  'lumox:scenes:transport',                                                       // scene playhead (runtime)
  'lumox:transport:setSource',                                                    // BPM source = machine setting
  'lumox:transport:audioBpm',                                                     // live audio-detected tempo
  'lumox:transport:midiInputs',                                                   // read-only device enumeration
  'lumox:midi:openWindow',                                                        // opens the mapping window
  'lumox:midi:listBindings',                                                      // read-only binding query
  'lumox:midi:beginAssign', 'lumox:midi:pickTarget', 'lumox:midi:cancelAssign',   // transient learn flow
  'lumox:audio:levels',                                                          // live audio capture frame
  'lumox:audio:targets', 'lumox:audio:listBindings',                              // read-only catalog / binding query
]);
export const dirties = (ch: IpcChannel): boolean =>
  !READONLY.test(ch) && !TRANSIENT_AREAS.test(ch) && !TRANSIENT_CHANNELS.has(ch);

type Listener<C extends IpcChannel> =
  (event: IpcMainInvokeEvent, ...args: IpcArgs<C>) => IpcResult<C> | Promise<IpcResult<C>>;

/** Register the handler for one contract channel. */
export function handle<C extends IpcChannel>(channel: C, listener: Listener<C>): void {
  const marks = dirties(channel);
  ipcMain.handle(channel, async (event, ...args) => {
    const result = await listener(event, ...(args as IpcArgs<C>));
    if (marks) { markDirty(); recordHistory(channel); }
    return result;
  });
}

type EventArgs<E extends IpcEvent> = IpcEvents[E] extends void ? [] : [payload: IpcEvents[E]];

/** Push one contract event to a single window's renderer. */
export function sendTo<E extends IpcEvent>(target: WebContents | null | undefined, event: E, ...payload: EventArgs<E>): void {
  target?.send(event, ...payload);
}

/** Push one contract event to every open window. */
export function broadcast<E extends IpcEvent>(event: E, ...payload: EventArgs<E>): void {
  for (const w of BrowserWindow.getAllWindows()) w.webContents.send(event, ...payload);
}
