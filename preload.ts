// Preload — exposes `window.lumox.*` to the renderer with no Node access.
// Every method calls one channel of the IPC contract (main/ipc-contract.ts):
// `invoke` and `on` are typed against it, and `LumoxApi` (the type of
// `window.lumox`) is derived from this object — there is no second copy.
// Bundled by esbuild to dist/preload.cjs (CommonJS — Electron preload req.).

import { contextBridge, ipcRenderer } from 'electron';
import type { IpcChannel, IpcArgs, IpcResult, IpcEvent, IpcEvents } from './main/ipc-contract';
import type {
  AppSettings, DialogSpec, FixtureLimitsDTO, OutputPatchRowDTO, PanelSpec, StageTransformDTO, TempoSource,
} from './main/dto';
import type { FxKind, FxOrder, MatrixGenOptions, ReleaseScope, FixtureDefinitionJSON, SceneType } from './src/index';
import type { AudioBindingOptions, AudioLevels, AudioSource, AudioTarget } from './main/services/AudioBindingService';
import type { MidiBindingOptions } from './main/services/MidiService';

const invoke = <C extends IpcChannel>(channel: C, ...args: IpcArgs<C>): Promise<IpcResult<C>> =>
  ipcRenderer.invoke(channel, ...args);

type Listener<E extends IpcEvent> = IpcEvents[E] extends void ? () => void : (payload: IpcEvents[E]) => void;
const on = <E extends IpcEvent>(event: E, cb: Listener<E>): void => {
  ipcRenderer.on(event, (_e, payload) => (cb as (p: unknown) => void)(payload));
};

const api = {
  outputs: {
    list:           ()       => invoke('lumox:outputs:list'),
    available:      ()       => invoke('lumox:outputs:available'),
    patch:          ()       => invoke('lumox:outputs:patch'),
    setUniverse:    (cfg: Partial<OutputPatchRowDTO> & { universeId: number }) => invoke('lumox:outputs:setUniverse', cfg),
    removeUniverse: (universeId: number) => invoke('lumox:outputs:removeUniverse', { universeId }),
  },
  discovery: {
    start:     () => invoke('lumox:discovery:start'),
    stop:      () => invoke('lumox:discovery:stop'),
    list:      () => invoke('lumox:discovery:list'),
    onChanged: (cb: Listener<'discovery:changed'>) => on('discovery:changed', cb),
  },
  universes: {
    list:       ()      => invoke('lumox:universes:list'),
    ensure:     (id: number, name?: string) => invoke('lumox:universes:ensure', { id, name }),
    setChannel: (id: number, channel: number, value: number) =>
      invoke('lumox:universes:setChannel', { id, channel, value }),
    read:       (id: number)    => invoke('lumox:universes:read', id),
  },
  master: {
    set: (value: number) => invoke('lumox:master:set', value),
  },
  blackout: {
    set: (active: boolean) => invoke('lumox:blackout:set', active),
  },
  engine: {
    start:  () => invoke('lumox:engine:start'),
    stop:   () => invoke('lumox:engine:stop'),
    status: () => invoke('lumox:engine:status'),
  },
  library: {
    vendors:      () => invoke('lumox:library:vendors'),
    vendor:       (name: string) => invoke('lumox:library:vendor', name),
    list:         () => invoke('lumox:library:list'),
    channelTypes: () => invoke('lumox:library:channelTypes'),
    add:          (def: FixtureDefinitionJSON, replaceId?: string) => invoke('lumox:library:add', def, replaceId),
    createMatrix: (opts: MatrixGenOptions) => invoke('lumox:library:createMatrix', opts),
    remove:       (id: string) => invoke('lumox:library:remove', id),
    onChanged:    (cb: Listener<'library:changed'>) => on('library:changed', cb),
  },
  editor: {
    open:   (defId?: string) => invoke('lumox:editor:open', defId),
    target: () => invoke('lumox:editor:target'),
  },
  project: {
    new:      () => invoke('lumox:project:new'),
    save:     () => invoke('lumox:project:save'),
    saveAs:   () => invoke('lumox:project:saveAs'),
    open:     () => invoke('lumox:project:open'),
    info:     () => invoke('lumox:project:info'),
    report:   () => invoke('lumox:project:report'),
    onLoaded: (cb: Listener<'project:loaded'>) => on('project:loaded', cb),
    onChanged: (cb: Listener<'project:changed'>) => on('project:changed', cb),
  },
  // Generic dialog window (replaces in-app modals). `open` is used by views to
  // pop a notice/confirmation and await the chosen button id (`open`) or a text
  // prompt and await the entered string (`prompt`); `spec`/`resolve` are the
  // dialog page's own round-trip (`resolve` carries any text value).
  dialog: {
    open:    (spec: DialogSpec) => invoke('lumox:dialog:open', spec),
    prompt:  (spec: DialogSpec) => invoke('lumox:dialog:prompt', spec),
    spec:    () => invoke('lumox:dialog:spec'),
    resolve: (id: string, value?: string) => invoke('lumox:dialog:resolve', id, value),
  },
  // Generic panel window (Settings, group order): `open` pops the window; `spec`
  // is the panel page's own fetch of what to render.
  panel: {
    open: (spec: PanelSpec) => invoke('lumox:panel:open', spec),
    spec: () => invoke('lumox:panel:spec'),
  },
  history: {
    undo:  () => invoke('lumox:history:undo'),
    redo:  () => invoke('lumox:history:redo'),
    state: () => invoke('lumox:history:state'),
  },
  patch: {
    list:     ()   => invoke('lumox:patch:list'),
    add:      (opts: IpcArgs<'lumox:patch:add'>[0]) => invoke('lumox:patch:add', opts),
    move:     (opts: IpcArgs<'lumox:patch:move'>[0]) => invoke('lumox:patch:move', opts),
    remove:   (id: string) => invoke('lumox:patch:remove', id),
    rename:   (id: string, name: string) => invoke('lumox:patch:rename', { id, name }),
    setTransform: (id: string, transform: Partial<StageTransformDTO>) => invoke('lumox:patch:setTransform', { id, transform }),
    placeInitial: (id: string, transform: Partial<StageTransformDTO>) => invoke('lumox:patch:placeInitial', { id, transform }),
    overlaps: ()   => invoke('lumox:patch:overlaps'),
  },
  groups: {
    list:        ()   => invoke('lumox:groups:list'),
    add:         (opts: IpcArgs<'lumox:groups:add'>[0]) => invoke('lumox:groups:add', opts),
    remove:      (id: string) => invoke('lumox:groups:remove', id),
    setFixtures: (id: string, fixtureIds: string[]) => invoke('lumox:groups:setFixtures', { id, fixtureIds }),
    rename:      (id: string, name?: string, color?: string) => invoke('lumox:groups:rename', { id, name, color }),
  },
  selection: {
    get:      ()                 => invoke('lumox:selection:get'),
    set:      (ids: string[])    => invoke('lumox:selection:set', { ids }),
    add:      (ids: string[])    => invoke('lumox:selection:add', { ids }),
    remove:   (ids: string[])    => invoke('lumox:selection:remove', { ids }),
    clear:    ()                 => invoke('lumox:selection:clear'),
    all:      ()                 => invoke('lumox:selection:all'),
    invert:   ()                 => invoke('lumox:selection:invert'),
    reorder:  (from: number, to: number) => invoke('lumox:selection:reorder', { from, to }),
    onChanged: (cb: Listener<'selection:changed'>) => on('selection:changed', cb),
  },
  // Saved (named, ordered, recallable) selections — persisted in the show.
  selections: {
    list:        ()   => invoke('lumox:selections:list'),
    save:        (fixtureIds: string[], name?: string) => invoke('lumox:selections:save', { fixtureIds, name }),
    rename:      (id: string, name: string) => invoke('lumox:selections:rename', { id, name }),
    remove:      (id: string) => invoke('lumox:selections:remove', id),
    setFixtures: (id: string, fixtureIds: string[]) => invoke('lumox:selections:setFixtures', { id, fixtureIds }),
    recall:      (id: string) => invoke('lumox:selections:recall', id),
  },
  fixtures: {
    setChannel: (fixtureId: string, channel: number, value: number, absChannel?: number) =>
      invoke('lumox:fixtures:setChannel', { fixtureId, channel, value, absChannel }),
    releaseChannel: (fixtureId: string, channel: number, absChannel?: number) =>
      invoke('lumox:fixtures:releaseChannel', { fixtureId, channel, absChannel }),
    clearProgrammer: () => invoke('lumox:fixtures:clearProgrammer'),
    programmer:      () => invoke('lumox:fixtures:programmer'),
    setLimits:   (fixtureIds: string[], patch: Partial<FixtureLimitsDTO> & Record<string, unknown>) => invoke('lumox:fixtures:setLimits', { fixtureIds, patch }),
    clearLimits: (fixtureIds: string[]) => invoke('lumox:fixtures:clearLimits', { fixtureIds }),
  },
  scenes: {
    list:    ()   => invoke('lumox:scenes:list'),
    values:  (id: string) => invoke('lumox:scenes:values', id),
    monitor: (id: string | null, fixtureIds: string[]) => invoke('lumox:scenes:monitor', { id, fixtureIds }),
    capture: (bankId?: string, name?: string) => invoke('lumox:scenes:capture', { bankId, name }),
    recall:  (id: string, on: boolean) => invoke('lumox:scenes:recall', { id, on }),
    remove:  (id: string) => invoke('lumox:scenes:remove', id),
    rename:  (id: string, name: string) => invoke('lumox:scenes:rename', { id, name }),
    update:  (id: string) => invoke('lumox:scenes:update', id),
    merge:   (id: string) => invoke('lumox:scenes:merge', id),
    setColor: (id: string, color: string) => invoke('lumox:scenes:setColor', { id, color }),
    setChannel: (id: string, fixtureId: string, channel: number, value: number | null, absChannel?: number, blind?: boolean) =>
      invoke('lumox:scenes:setChannel', { id, fixtureId, channel, value, absChannel, blind }),
    commit:  (id: string) => invoke('lumox:scenes:commit', id),
    setType: (id: string, type: SceneType) => invoke('lumox:scenes:setType', { id, type }),
    setRate: (id: string, rateMs: number) => invoke('lumox:scenes:setRate', { id, rateMs }),
    addStep: (id: string) => invoke('lumox:scenes:addStep', id),
    removeStep: (id: string, index: number) => invoke('lumox:scenes:removeStep', { id, index }),
    moveStep: (id: string, index: number, delta: number) => invoke('lumox:scenes:moveStep', { id, index, delta }),
    setStepTiming: (id: string, index: number, timing: { fadeMs?: number; waitMs?: number }) =>
      invoke('lumox:scenes:setStepTiming', { id, index, ...timing }),
    duplicate: (id: string) => invoke('lumox:scenes:duplicate', id),
    // Scene Properties panel
    get:     (id: string) => invoke('lumox:scenes:get', id),
    setLevel:  (id: string, level: number) => invoke('lumox:scenes:setLevel', { id, level }),
    setSpeed:  (id: string, speed: number) => invoke('lumox:scenes:setSpeed', { id, speed }),
    setFade:   (id: string, opts: { fadeIn?: number; fadeOut?: number; fadeSpeed?: number; phaseIn?: number; phaseOut?: number }) => invoke('lumox:scenes:setFade', { id, ...opts }),
    setDrive:  (id: string, opts: { mode?: 'off' | 'bpm'; beatDiv?: number }) => invoke('lumox:scenes:setDrive', { id, ...opts }),
    setStartMode: (id: string, mode: 'restart' | 'continue' | 'random') => invoke('lumox:scenes:setStartMode', { id, mode }),
    setDirection: (id: string, direction: 'forward' | 'backward' | 'bounce') => invoke('lumox:scenes:setDirection', { id, direction }),
    // Advanced panel
    setPriority: (id: string, priority: 'low' | 'normal' | 'high') => invoke('lumox:scenes:setPriority', { id, priority }),
    setLoop: (id: string, opts: { mode?: 'always' | 'count'; count?: number }) => invoke('lumox:scenes:setLoop', { id, ...opts }),
    setJumpTo: (id: string, jumpTo: { mode: 'next' | 'prev' | 'scene'; sceneId?: string } | null) => invoke('lumox:scenes:setJumpTo', { id, jumpTo }),
    setReleaseAtEnd: (id: string, on: boolean) => invoke('lumox:scenes:setReleaseAtEnd', { id, on }),
    setReleaseMode: (id: string, opts: { mode?: ReleaseScope; banks?: string[] }) => invoke('lumox:scenes:setReleaseMode', { id, ...opts }),
    setProtect: (id: string, opts: { mode?: ReleaseScope; banks?: string[] }) => invoke('lumox:scenes:setProtect', { id, ...opts }),
    setFlash: (id: string, on: boolean) => invoke('lumox:scenes:setFlash', { id, on }),
    // FX rack layers
    addLayer:    (id: string, kind: FxKind) => invoke('lumox:scenes:addLayer', { id, kind }),
    removeLayer: (id: string, layerId: string) => invoke('lumox:scenes:removeLayer', { id, layerId }),
    moveLayer:   (id: string, layerId: string, delta: number) => invoke('lumox:scenes:moveLayer', { id, layerId, delta }),
    setLayerEnabled: (id: string, layerId: string, enabled: boolean) => invoke('lumox:scenes:setLayerEnabled', { id, layerId, enabled }),
    setLayerTarget:  (id: string, layerId: string, mode: 'all' | 'group' | 'selection', groupId?: string) => invoke('lumox:scenes:setLayerTarget', { id, layerId, mode, groupId }),
    setLayerOrder:   (id: string, layerId: string, order: FxOrder) => invoke('lumox:scenes:setLayerOrder', { id, layerId, order }),
    setLayerTiming:  (id: string, layerId: string, opts: { rateMs?: number; speed?: number; driveMode?: 'off' | 'bpm'; beatDiv?: number; direction?: 'forward' | 'backward' | 'bounce'; size?: number; spread?: number }) => invoke('lumox:scenes:setLayerTiming', { id, layerId, ...opts }),
    setLayerConfig:  (id: string, layerId: string, cfg: Record<string, unknown>) => invoke('lumox:scenes:setLayerConfig', { id, layerId, ...cfg }),
    armFeature:      (id: string, layerId: string, attr: string) => invoke('lumox:scenes:armFeature', { id, layerId, attr }),
    unarmFeature:    (id: string, layerId: string, attr: string) => invoke('lumox:scenes:unarmFeature', { id, layerId, attr }),
    setFeatureRange: (id: string, layerId: string, attr: string, min: number | null, max: number | null) => invoke('lumox:scenes:setFeatureRange', { id, layerId, attr, min, max }),
    transport: (id: string, action: 'pause' | 'resume' | 'next' | 'prev' | 'toStart' | 'toEnd') => invoke('lumox:scenes:transport', { id, action }),
    layerPhase: (id: string, layerId: string) => invoke('lumox:scenes:layerPhase', { id, layerId }),
  },
  transport: {
    get:        () => invoke('lumox:transport:get'),
    setBpm:     (bpm: number) => invoke('lumox:transport:setBpm', bpm),
    setSource:  (source: TempoSource, midiInput?: string | null) => invoke('lumox:transport:setSource', { source, midiInput }),
    audioBpm:   (bpm: number) => invoke('lumox:transport:audioBpm', bpm),
    midiInputs: () => invoke('lumox:transport:midiInputs'),
    onChanged:  (cb: Listener<'transport:changed'>) => on('transport:changed', cb),
  },
  palettes: {
    list:   ()   => invoke('lumox:palettes:list'),
    add:    (name: string, colors: string[]) => invoke('lumox:palettes:add', { name, colors }),
    rename: (id: string, name: string) => invoke('lumox:palettes:rename', { id, name }),
    remove: (id: string) => invoke('lumox:palettes:remove', id),
  },
  presets: {
    list:      ()   => invoke('lumox:presets:list'),
    saveRack:  (sceneId: string, name: string) => invoke('lumox:presets:saveRack', { sceneId, name }),
    applyRack: (sceneId: string, presetId: string) => invoke('lumox:presets:applyRack', { sceneId, presetId }),
    rename:    (id: string, name: string) => invoke('lumox:presets:rename', { id, name }),
    remove:    (id: string) => invoke('lumox:presets:remove', id),
  },
  banks: {
    list:   ()   => invoke('lumox:banks:list'),
    add:    (name?: string) => invoke('lumox:banks:add', { name }),
    rename: (id: string, name: string) => invoke('lumox:banks:rename', { id, name }),
    remove: (id: string) => invoke('lumox:banks:remove', id),
  },
  settings: {
    get:       () => invoke('lumox:settings:get'),
    update:    (patch: Partial<AppSettings>) => invoke('lumox:settings:update', patch),
    onChanged: (cb: Listener<'settings:changed'>) => on('settings:changed', cb),
  },
  midi: {
    openWindow:        () => invoke('lumox:midi:openWindow'),
    status:            () => invoke('lumox:midi:status'),
    listBindings:      () => invoke('lumox:midi:listBindings'),
    beginAssign:       () => invoke('lumox:midi:beginAssign'),
    pickTarget:        (target: string | string[]) => invoke('lumox:midi:pickTarget', target),
    cancelAssign:      () => invoke('lumox:midi:cancelAssign'),
    setBindingOptions: (id: string, options: MidiBindingOptions) => invoke('lumox:midi:setBindingOptions', { id, options }),
    removeBinding:     (id: string) => invoke('lumox:midi:removeBinding', { id }),
    onStatus:        (cb: Listener<'midi:status'>) => on('midi:status', cb),
    onBindings:      (cb: Listener<'midi:bindings'>) => on('midi:bindings', cb),
    onAssignMode:    (cb: Listener<'midi:assign-mode'>) => on('midi:assign-mode', cb),
    onAwaitingInput: (cb: Listener<'midi:awaiting-input'>) => on('midi:awaiting-input', cb),
    onMessage:       (cb: Listener<'midi:message'>) => on('midi:message', cb),
    onFeedback:      (cb: Listener<'midi:feedback'>) => on('midi:feedback', cb),
  },
  audio: {
    levels:            (frame: AudioLevels) => invoke('lumox:audio:levels', frame),
    targets:           () => invoke('lumox:audio:targets'),
    listBindings:      () => invoke('lumox:audio:listBindings'),
    addBinding:        (source: AudioSource, target: AudioTarget) => invoke('lumox:audio:addBinding', { source, target }),
    setBinding:        (id: string, patch: { source?: AudioSource; target?: AudioTarget }) => invoke('lumox:audio:setBinding', { id, ...patch }),
    setBindingOptions: (id: string, options: AudioBindingOptions) => invoke('lumox:audio:setBindingOptions', { id, options }),
    removeBinding:     (id: string) => invoke('lumox:audio:removeBinding', { id }),
    onBindings:        (cb: Listener<'audio:bindings'>) => on('audio:bindings', cb),
    onStream:          (cb: Listener<'audio:stream'>) => on('audio:stream', cb),
  },
  // Dev-only introspection bridge. The methods always exist here, but the main
  // handlers are registered only when LUMOX_DEV=1 — otherwise these invokes
  // reject with "No handler registered". See main/handlers/dev.ts + security.md.
  dev: {
    eval:  (code: string) => invoke('lumox:dev:eval', code),
    state: ()             => invoke('lumox:dev:state'),
  },
  win: {
    minimize:    () => invoke('lumox:win:minimize'),
    maximize:    () => invoke('lumox:win:maximize'),
    close:       () => invoke('lumox:win:close'),
    isMaximized: () => invoke('lumox:win:isMaximized'),
    onMaximized: (cb: Listener<'win:maximized'>) => on('win:maximized', cb),
    closeSelf:    () => invoke('lumox:win:closeSelf'),
    minimizeSelf: () => invoke('lumox:win:minimizeSelf'),
  },
};

export type LumoxApi = typeof api;

contextBridge.exposeInMainWorld('lumox', api);
