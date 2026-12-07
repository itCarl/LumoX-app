// Scene / FX value lists. Each list is the single source for its union type, the
// IPC validation in main/ and the pickers in the renderer — dependency-free so
// the renderer bundle can import it directly.

/** Scene type — `static` holds one look, `chase` steps through captured looks. */
export const SCENE_TYPES = ['static', 'chase'] as const;
export type SceneType = (typeof SCENE_TYPES)[number];

/** MOVE FX path shape. */
export const MOVE_SHAPES = ['circle', 'figure8', 'line', 'square'] as const;
export type MoveShape = (typeof MOVE_SHAPES)[number];

/** CURVE / VALUE FX waveform. */
export const CURVE_WAVES = ['sine', 'triangle', 'sawtooth', 'square', 'random'] as const;
export type CurveWave = (typeof CURVE_WAVES)[number];

/** An effect-layer kind in a scene's FX rack. */
export const FX_KINDS = ['color', 'move', 'curve', 'chaser', 'value', 'matrix'] as const;
export type FxKind = (typeof FX_KINDS)[number];

/** MATRIX FX spatial pattern — how colour is derived from an emitter's position. */
export const MATRIX_PATTERNS = ['wipe', 'radial', 'plasma'] as const;
export type MatrixPattern = (typeof MATRIX_PATTERNS)[number];

/** Per-fixture sweep order ('index') — how an effect fans across the selection.
 *  `row`/`column`/`diagonal` are 2D, matrix-aware orders that sweep fixtures by
 *  their stage position (resolved in the app layer from the patch). */
export const FX_ORDERS = ['patch', 'reverse', 'mirror', 'random', 'row', 'column', 'diagonal'] as const;
export type FxOrder = (typeof FX_ORDERS)[number];

/** Blend priority — a higher tier wins over a lower one on shared channels. */
export const SCENE_PRIORITIES = ['low', 'normal', 'high'] as const;
export type ScenePriority = (typeof SCENE_PRIORITIES)[number];

/** Release / protect scope — which scenes a recall releases, or a scene shields against. */
export const RELEASE_SCOPES = ['off', 'all', 'bank', 'outside-bank', 'specific'] as const;
export type ReleaseScope = (typeof RELEASE_SCOPES)[number];

/** Type guard: `value` is one of the entries of `list`. */
export const isOneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === 'string' && (list as readonly string[]).includes(value);
