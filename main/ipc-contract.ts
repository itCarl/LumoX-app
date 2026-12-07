// IPC contract — the single source of truth for every `window.lumox.*` call.
//
// `IpcInvoke` maps each request/response channel to its argument tuple and its
// result; `IpcEvents` maps each main → renderer push channel to its payload.
// main/ipc.ts (`handle`, `sendTo`, `broadcast`) and preload.ts (`invoke`, `on`)
// are typed against these maps, so a channel whose handler, preload method and
// renderer call disagree fails `npm run typecheck`. Type-only module: it is
// erased from every bundle.

import type {
  AppSettings, BankDTO, DefDTO, DialogSpec, FixtureDTO, FixtureLimitsDTO, GroupDTO, OutputDTO,
  OutputPatchRowDTO, PanelSpec, ProjectInfo, ProjectIssue, SceneDTO, SelectionDTO, StageTransformDTO,
  TempoSource, TransportStatus,
} from './dto';
import type {
  DiscoveredDevice, DiscoveryStatus, FixtureDefinitionJSON, FxKind, FxOrder, MatrixGenOptions,
  ReleaseScope, SceneType, SceneValues, VendorInfo,
} from '../src/index';
import type { AudioBinding, AudioBindingOptions, AudioLevels, AudioSource, AudioTarget } from './services/AudioBindingService';
import type { MidiAssignMode, MidiAwaitingInput, MidiBindingOptions, MidiBindingView, MidiFeedback, MidiMonitorMessage, MidiStatus } from './services/MidiService';
import type { Palette, Preset } from './services/presets';
import type { HistoryState } from './services/HistoryService';

export interface IpcInvoke {
  // ---- audio
  'lumox:audio:addBinding': { args: [{ source: AudioSource; target: AudioTarget }]; result: AudioBinding | null };
  'lumox:audio:levels': { args: [AudioLevels]; result: void };
  'lumox:audio:listBindings': { args: []; result: AudioBinding[] };
  'lumox:audio:removeBinding': { args: [{ id: string }]; result: void };
  'lumox:audio:setBinding': { args: [{ id: string } & { source?: AudioSource; target?: AudioTarget }]; result: void };
  'lumox:audio:setBindingOptions': { args: [{ id: string; options: AudioBindingOptions }]; result: void };
  'lumox:audio:targets': { args: []; result: AudioTarget[] };

  // ---- banks
  'lumox:banks:add': { args: [{ name?: string }]; result: BankDTO };
  'lumox:banks:list': { args: []; result: BankDTO[] };
  'lumox:banks:remove': { args: [string]; result: void };
  'lumox:banks:rename': { args: [{ id: string; name: string }]; result: void };

  // ---- blackout
  'lumox:blackout:set': { args: [boolean]; result: void };

  // ---- dev
  'lumox:dev:eval': { args: [string]; result: unknown };
  'lumox:dev:state': { args: []; result: unknown };

  // ---- dialog
  'lumox:dialog:open': { args: [DialogSpec]; result: string };
  'lumox:dialog:prompt': { args: [DialogSpec]; result: string | null };
  'lumox:dialog:resolve': { args: [string, string?]; result: void };
  'lumox:dialog:spec': { args: []; result: DialogSpec | null };

  // ---- discovery
  'lumox:discovery:list': { args: []; result: DiscoveredDevice[] };
  'lumox:discovery:start': { args: []; result: DiscoveryStatus };
  'lumox:discovery:stop': { args: []; result: void };

  // ---- editor
  'lumox:editor:open': { args: [string?]; result: void };
  'lumox:editor:target': { args: []; result: { def: FixtureDefinitionJSON; source: string | undefined } | null };

  // ---- engine
  'lumox:engine:start': { args: []; result: void };
  'lumox:engine:status': { args: []; result: { running: boolean; frame: number; refreshHz: number } };
  'lumox:engine:stop': { args: []; result: void };

  // ---- fixtures
  'lumox:fixtures:clearLimits': { args: [{ fixtureIds: string[] }]; result: void };
  'lumox:fixtures:clearProgrammer': { args: []; result: { channels: number; universes: number[] } };
  'lumox:fixtures:programmer': { args: []; result: { channels: number; universes: number[] } };
  'lumox:fixtures:releaseChannel': { args: [{ fixtureId: string; channel: number; absChannel?: number }]; result: void };
  'lumox:fixtures:setChannel': { args: [{ fixtureId: string; channel: number; value: number; absChannel?: number }]; result: void };
  'lumox:fixtures:setLimits': { args: [{ fixtureIds: string[]; patch: Partial<FixtureLimitsDTO> & Record<string, unknown> }]; result: void };

  // ---- groups
  'lumox:groups:add': { args: [{ name?: string; color?: string; fixtureIds?: string[] }?]; result: GroupDTO };
  'lumox:groups:list': { args: []; result: GroupDTO[] };
  'lumox:groups:remove': { args: [string]; result: void };
  'lumox:groups:rename': { args: [{ id: string; name?: string; color?: string }]; result: void };
  'lumox:groups:setFixtures': { args: [{ id: string; fixtureIds: string[] }]; result: void };

  // ---- history
  'lumox:history:redo': { args: []; result: HistoryState };
  'lumox:history:state': { args: []; result: HistoryState };
  'lumox:history:undo': { args: []; result: HistoryState };

  // ---- library
  'lumox:library:add': { args: [FixtureDefinitionJSON, string?]; result: DefDTO };
  'lumox:library:channelTypes': { args: []; result: { id: string; name: string; group: string; color: string | null }[] };
  'lumox:library:createMatrix': { args: [MatrixGenOptions]; result: DefDTO };
  'lumox:library:list': { args: []; result: DefDTO[] };
  'lumox:library:remove': { args: [string]; result: { ok: boolean; id: string } };
  'lumox:library:vendor': { args: [string]; result: DefDTO[] };
  'lumox:library:vendors': { args: []; result: VendorInfo[] };

  // ---- master
  'lumox:master:set': { args: [number]; result: void };

  // ---- midi
  'lumox:midi:beginAssign': { args: []; result: void };
  'lumox:midi:cancelAssign': { args: []; result: void };
  'lumox:midi:listBindings': { args: []; result: MidiBindingView[] };
  'lumox:midi:openWindow': { args: []; result: void };
  'lumox:midi:pickTarget': { args: [string | string[]]; result: void };
  'lumox:midi:removeBinding': { args: [{ id: string }]; result: void };
  'lumox:midi:setBindingOptions': { args: [{ id: string; options: MidiBindingOptions }]; result: void };
  'lumox:midi:status': { args: []; result: MidiStatus };

  // ---- outputs
  'lumox:outputs:available': { args: []; result: string[] };
  'lumox:outputs:list': { args: []; result: OutputDTO[] };
  'lumox:outputs:patch': { args: []; result: OutputPatchRowDTO[] };
  'lumox:outputs:removeUniverse': { args: [{ universeId: number }]; result: void };
  'lumox:outputs:setUniverse': { args: [Partial<OutputPatchRowDTO> & { universeId: number }]; result: void };

  // ---- palettes
  'lumox:palettes:add': { args: [{ name: string; colors: string[] }]; result: Palette };
  'lumox:palettes:list': { args: []; result: Palette[] };
  'lumox:palettes:remove': { args: [string]; result: void };
  'lumox:palettes:rename': { args: [{ id: string; name: string }]; result: void };

  // ---- panel
  'lumox:panel:open': { args: [PanelSpec]; result: void };
  'lumox:panel:spec': { args: []; result: PanelSpec | null };

  // ---- patch
  'lumox:patch:add': { args: [{ definitionId: string; modeId?: string; universeId: number; startAddress: number; count?: number; name?: string; index?: number }]; result: FixtureDTO[] };
  'lumox:patch:list': { args: []; result: FixtureDTO[] };
  'lumox:patch:move': { args: [{ id: string; universeId?: number; startAddress: number }]; result: FixtureDTO };
  'lumox:patch:overlaps': { args: []; result: [string, string][] };
  'lumox:patch:placeInitial': { args: [{ id: string; transform: Partial<StageTransformDTO> }]; result: void };
  'lumox:patch:remove': { args: [string]; result: void };
  'lumox:patch:rename': { args: [{ id: string; name: string }]; result: void };
  'lumox:patch:setTransform': { args: [{ id: string; transform: Partial<StageTransformDTO> }]; result: void };

  // ---- presets
  'lumox:presets:applyRack': { args: [{ sceneId: string; presetId: string }]; result: SceneDTO | null };
  'lumox:presets:list': { args: []; result: Preset[] };
  'lumox:presets:remove': { args: [string]; result: void };
  'lumox:presets:rename': { args: [{ id: string; name: string }]; result: void };
  'lumox:presets:saveRack': { args: [{ sceneId: string; name: string }]; result: Preset | null };

  // ---- project
  'lumox:project:info': { args: []; result: ProjectInfo };
  'lumox:project:new': { args: []; result: ProjectInfo };
  'lumox:project:open': { args: []; result: { loaded: boolean; path?: string } };
  'lumox:project:report': { args: []; result: ProjectIssue[] };
  'lumox:project:save': { args: []; result: { saved: boolean; path?: string } };
  'lumox:project:saveAs': { args: []; result: { saved: boolean; path?: string } };

  // ---- scenes
  'lumox:scenes:addLayer': { args: [{ id: string; kind: FxKind }]; result: { scene: SceneDTO; layerId: string } | null };
  'lumox:scenes:addStep': { args: [string]; result: number };
  'lumox:scenes:armFeature': { args: [{ id: string; layerId: string; attr: string }]; result: SceneDTO | null };
  'lumox:scenes:capture': { args: [{ bankId?: string; name?: string }]; result: SceneDTO };
  'lumox:scenes:commit': { args: [string]; result: void };
  'lumox:scenes:duplicate': { args: [string]; result: SceneDTO | null };
  'lumox:scenes:get': { args: [string]; result: SceneDTO | null };
  'lumox:scenes:layerPhase': { args: [{ id: string; layerId: string }]; result: { phaseMs: number; periodMs: number; paused: boolean } | null };
  'lumox:scenes:list': { args: []; result: SceneDTO[] };
  'lumox:scenes:merge': { args: [string]; result: void };
  'lumox:scenes:monitor': { args: [{ id: string | null; fixtureIds: string[] }]; result: { active: boolean; cycleMs: number; values: Record<number, Record<number, number>> } };
  'lumox:scenes:moveLayer': { args: [{ id: string; layerId: string; delta: number }]; result: SceneDTO | null };
  'lumox:scenes:moveStep': { args: [{ id: string; index: number; delta: number }]; result: number };
  'lumox:scenes:recall': { args: [{ id: string; on: boolean }]; result: void };
  'lumox:scenes:remove': { args: [string]; result: void };
  'lumox:scenes:removeLayer': { args: [{ id: string; layerId: string }]; result: SceneDTO | null };
  'lumox:scenes:removeStep': { args: [{ id: string; index: number }]; result: number };
  'lumox:scenes:rename': { args: [{ id: string; name: string }]; result: void };
  'lumox:scenes:setChannel': { args: [{ id: string; fixtureId: string; channel: number; value: number | null; absChannel?: number; blind?: boolean }]; result: void };
  'lumox:scenes:setColor': { args: [{ id: string; color: string }]; result: void };
  'lumox:scenes:setDirection': { args: [{ id: string; direction: 'forward' | 'backward' | 'bounce' }]; result: SceneDTO | null };
  'lumox:scenes:setDrive': { args: [{ id: string } & { mode?: 'off' | 'bpm'; beatDiv?: number }]; result: SceneDTO | null };
  'lumox:scenes:setFade': { args: [{ id: string } & { fadeIn?: number; fadeOut?: number; fadeSpeed?: number; phaseIn?: number; phaseOut?: number }]; result: SceneDTO | null };
  'lumox:scenes:setFeatureRange': { args: [{ id: string; layerId: string; attr: string; min: number | null; max: number | null }]; result: SceneDTO | null };
  'lumox:scenes:setFlash': { args: [{ id: string; on: boolean }]; result: SceneDTO | null };
  'lumox:scenes:setJumpTo': { args: [{ id: string; jumpTo: { mode: 'next' | 'prev' | 'scene'; sceneId?: string } | null }]; result: SceneDTO | null };
  'lumox:scenes:setLayerConfig': { args: [{ id: string; layerId: string } & Record<string, unknown>]; result: SceneDTO | null };
  'lumox:scenes:setLayerEnabled': { args: [{ id: string; layerId: string; enabled: boolean }]; result: SceneDTO | null };
  'lumox:scenes:setLayerOrder': { args: [{ id: string; layerId: string; order: FxOrder }]; result: SceneDTO | null };
  'lumox:scenes:setLayerTarget': { args: [{ id: string; layerId: string; mode: 'all' | 'group' | 'selection'; groupId?: string }]; result: SceneDTO | null };
  'lumox:scenes:setLayerTiming': { args: [{ id: string; layerId: string } & { rateMs?: number; speed?: number; driveMode?: 'off' | 'bpm'; beatDiv?: number; direction?: 'forward' | 'backward' | 'bounce'; size?: number; spread?: number }]; result: SceneDTO | null };
  'lumox:scenes:setLevel': { args: [{ id: string; level: number }]; result: SceneDTO | null };
  'lumox:scenes:setLoop': { args: [{ id: string } & { mode?: 'always' | 'count'; count?: number }]; result: SceneDTO | null };
  'lumox:scenes:setPriority': { args: [{ id: string; priority: 'low' | 'normal' | 'high' }]; result: SceneDTO | null };
  'lumox:scenes:setProtect': { args: [{ id: string } & { mode?: ReleaseScope; banks?: string[] }]; result: SceneDTO | null };
  'lumox:scenes:setRate': { args: [{ id: string; rateMs: number }]; result: void };
  'lumox:scenes:setReleaseAtEnd': { args: [{ id: string; on: boolean }]; result: SceneDTO | null };
  'lumox:scenes:setReleaseMode': { args: [{ id: string } & { mode?: ReleaseScope; banks?: string[] }]; result: SceneDTO | null };
  'lumox:scenes:setSpeed': { args: [{ id: string; speed: number }]; result: SceneDTO | null };
  'lumox:scenes:setStartMode': { args: [{ id: string; mode: 'restart' | 'continue' | 'random' }]; result: SceneDTO | null };
  'lumox:scenes:setStepTiming': { args: [{ id: string; index: number } & { fadeMs?: number; waitMs?: number }]; result: { fadeMs: number; waitMs: number } | null };
  'lumox:scenes:setType': { args: [{ id: string; type: SceneType }]; result: SceneDTO | null };
  'lumox:scenes:transport': { args: [{ id: string; action: 'pause' | 'resume' | 'next' | 'prev' | 'toStart' | 'toEnd' }]; result: SceneDTO | null };
  'lumox:scenes:unarmFeature': { args: [{ id: string; layerId: string; attr: string }]; result: SceneDTO | null };
  'lumox:scenes:update': { args: [string]; result: void };
  'lumox:scenes:values': { args: [string]; result: SceneValues };

  // ---- selection
  'lumox:selection:add': { args: [{ ids: string[] }]; result: string[] };
  'lumox:selection:all': { args: []; result: string[] };
  'lumox:selection:clear': { args: []; result: string[] };
  'lumox:selection:get': { args: []; result: string[] };
  'lumox:selection:invert': { args: []; result: string[] };
  'lumox:selection:remove': { args: [{ ids: string[] }]; result: string[] };
  'lumox:selection:reorder': { args: [{ from: number; to: number }]; result: string[] };
  'lumox:selection:set': { args: [{ ids: string[] }]; result: string[] };

  // ---- selections
  'lumox:selections:list': { args: []; result: SelectionDTO[] };
  'lumox:selections:recall': { args: [string]; result: string[] };
  'lumox:selections:remove': { args: [string]; result: void };
  'lumox:selections:rename': { args: [{ id: string; name: string }]; result: void };
  'lumox:selections:save': { args: [{ fixtureIds: string[]; name?: string }]; result: SelectionDTO | null };
  'lumox:selections:setFixtures': { args: [{ id: string; fixtureIds: string[] }]; result: void };

  // ---- settings
  'lumox:settings:get': { args: []; result: AppSettings };
  'lumox:settings:update': { args: [Partial<AppSettings>]; result: AppSettings };

  // ---- transport
  'lumox:transport:audioBpm': { args: [number]; result: number };
  'lumox:transport:get': { args: []; result: TransportStatus };
  'lumox:transport:midiInputs': { args: []; result: string[] };
  'lumox:transport:setBpm': { args: [number]; result: number };
  'lumox:transport:setSource': { args: [{ source: TempoSource; midiInput?: string | null }]; result: TransportStatus };

  // ---- universes
  'lumox:universes:ensure': { args: [{ id: number; name?: string }]; result: void };
  'lumox:universes:list': { args: []; result: { id: number; name: string }[] };
  'lumox:universes:read': { args: [number]; result: number[] };
  'lumox:universes:setChannel': { args: [{ id: number; channel: number; value: number }]; result: void };

  // ---- win
  'lumox:win:close': { args: []; result: void };
  'lumox:win:closeSelf': { args: []; result: void };
  'lumox:win:isMaximized': { args: []; result: boolean };
  'lumox:win:maximize': { args: []; result: boolean };
  'lumox:win:minimize': { args: []; result: void };
  'lumox:win:minimizeSelf': { args: []; result: void };
}

export interface IpcEvents {
  'audio:bindings': AudioBinding[];
  'audio:stream': boolean;
  'discovery:changed': DiscoveredDevice[];
  'library:changed': void;
  'midi:assign-mode': MidiAssignMode;
  'midi:awaiting-input': MidiAwaitingInput;
  'midi:bindings': MidiBindingView[];
  'midi:feedback': MidiFeedback[];
  'midi:message': MidiMonitorMessage;
  'midi:status': MidiStatus;
  'project:changed': ProjectInfo;
  'project:loaded': void;
  'selection:changed': string[];
  'settings:changed': AppSettings;
  'transport:changed': TransportStatus;
  'win:maximized': boolean;
}

export type IpcChannel = keyof IpcInvoke;
export type IpcArgs<C extends IpcChannel> = IpcInvoke[C]['args'];
export type IpcResult<C extends IpcChannel> = IpcInvoke[C]['result'];
export type IpcEvent = keyof IpcEvents;
