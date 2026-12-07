// FX layer config validation — applies a renderer-supplied, kind-specific config
// patch to an FX layer. Unknown keys are ignored, enums are checked against the
// shared value lists, numbers are clamped to their legal range (never thrown on,
// so slider drags can't spam errors).

import { CURVE_WAVES, MOVE_SHAPES, MATRIX_PATTERNS, isOneOf } from '../src/index';
import type { FxLayer } from '../src/index';

const HEX6 = /^#?[0-9a-fA-F]{6}$/;
const norm6 = (h: string): string => (h.startsWith('#') ? h.toLowerCase() : `#${h.toLowerCase()}`);

/** Keep only `#rrggbb` / `rrggbb` strings, normalised to lower-case `#rrggbb`. */
export const cleanHexList = (v: unknown): string[] =>
  (Array.isArray(v) ? v : []).filter((h): h is string => typeof h === 'string' && HEX6.test(h)).map(norm6);

export const clamp01 = (n: number): number => (n <= 0 ? 0 : n >= 1 ? 1 : n);
export const clampNum = (n: number, lo: number, hi: number): number =>
  (Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : lo);

/** Apply a kind-specific config patch to a layer (validated + clamped). */
export function applyLayerConfig(L: FxLayer, p: Record<string, unknown>): void {
  const num = (v: unknown): number => Number(v);
  if (L.kind === 'color' && L.color) {
    const c = L.color;
    if (Array.isArray(p.palette)) c.palette = cleanHexList(p.palette);
    if (typeof p.grayscale === 'boolean') c.grayscale = p.grayscale;
    if (p.colorWidth != null) c.colorWidth = clampNum(num(p.colorWidth), 0, 8);
    if (p.angle != null) c.angle = clampNum(num(p.angle), 0, 360);
    if (p.saturation != null) c.saturation = clamp01(num(p.saturation));
    if (p.fade != null) c.fade = clamp01(num(p.fade));
    if (typeof p.randomize === 'boolean') c.randomize = p.randomize;
  } else if (L.kind === 'move' && L.move) {
    const m = L.move;
    if (isOneOf(MOVE_SHAPES, p.shape)) m.shape = p.shape;
    if (typeof p.symmetry === 'boolean') m.symmetry = p.symmetry;
    if (p.sizeX != null) m.sizeX = clamp01(num(p.sizeX));
    if (p.sizeY != null) m.sizeY = clamp01(num(p.sizeY));
    if (p.centerX != null) m.centerX = clampNum(Math.round(num(p.centerX)), 0, 255);
    if (p.centerY != null) m.centerY = clampNum(Math.round(num(p.centerY)), 0, 255);
    if (p.phaseShape != null) m.phaseShape = clampNum(num(p.phaseShape), 0, 360);
  } else if ((L.kind === 'curve' && L.curve) || (L.kind === 'value' && L.value)) {
    const c = (L.curve ?? L.value)!;
    if (isOneOf(CURVE_WAVES, p.waveform)) c.waveform = p.waveform;
    if (p.duty != null) c.duty = clamp01(num(p.duty));
    if (typeof p.invert === 'boolean') c.invert = p.invert;
    if (L.kind === 'value' && L.value && 'staticValue' in p) {
      L.value.staticValue = p.staticValue == null ? null : clampNum(Math.round(num(p.staticValue)), 0, 255);
    }
  } else if (L.kind === 'chaser' && L.chaser) {
    const c = L.chaser;
    if (p.litCount != null) c.litCount = clampNum(Math.round(num(p.litCount)), 1, 512);
    if (p.gap != null) c.gap = clampNum(Math.round(num(p.gap)), 0, 512);
    if (p.fade != null) c.fade = clamp01(num(p.fade));
  } else if (L.kind === 'matrix' && L.matrix) {
    const m = L.matrix;
    if (isOneOf(MATRIX_PATTERNS, p.pattern)) m.pattern = p.pattern;
    if (Array.isArray(p.palette)) m.palette = cleanHexList(p.palette);
    if (p.saturation != null) m.saturation = clamp01(num(p.saturation));
    if (p.fade != null) m.fade = clamp01(num(p.fade));
    if (p.angle != null) m.angle = clampNum(num(p.angle), 0, 360);
    if (p.scale != null) m.scale = clampNum(num(p.scale), 0.05, 16);
  }
}
