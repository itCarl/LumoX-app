import { describe, it, expect } from 'vitest';
import { defaultFxLayer } from '../../src/index';
import { applyLayerConfig, cleanHexList, clamp01, clampNum } from '../../main/validateFxLayer';

describe('validateFxLayer — helpers', () => {
  it('clamp01 / clampNum clamp, and clampNum maps non-finite to the low bound', () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(2)).toBe(1);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clampNum(500, 0, 360)).toBe(360);
    expect(clampNum(Number.NaN, 0.05, 16)).toBe(0.05);
  });

  it('cleanHexList keeps valid hex colours, normalised to lower-case #rrggbb', () => {
    expect(cleanHexList(['#FF0000', '00ff00', 'red', 42, '#abc'])).toEqual(['#ff0000', '#00ff00']);
    expect(cleanHexList('not-a-list')).toEqual([]);
  });
});

describe('applyLayerConfig — per FX kind', () => {
  it('color: palette cleaned, numbers clamped, booleans only from booleans', () => {
    const L = defaultFxLayer('color');
    applyLayerConfig(L, { palette: ['#FFAA00', 'nope'], colorWidth: 99, angle: -5, saturation: 3, fade: -1, grayscale: 'yes', randomize: true });
    expect(L.color!.palette).toEqual(['#ffaa00']);
    expect(L.color!.colorWidth).toBe(8);
    expect(L.color!.angle).toBe(0);
    expect(L.color!.saturation).toBe(1);
    expect(L.color!.fade).toBe(0);
    expect(L.color!.grayscale).toBe(false);
    expect(L.color!.randomize).toBe(true);
  });

  it('move: shape only from the shared list, centres rounded into 0..255', () => {
    const L = defaultFxLayer('move');
    const shape = L.move!.shape;
    applyLayerConfig(L, { shape: 'hexagon', centerX: 300.4, centerY: 12.6, sizeX: 2, phaseShape: 720 });
    expect(L.move!.shape).toBe(shape);
    expect(L.move!.centerX).toBe(255);
    expect(L.move!.centerY).toBe(13);
    expect(L.move!.sizeX).toBe(1);
    expect(L.move!.phaseShape).toBe(360);
    applyLayerConfig(L, { shape: 'figure8' });
    expect(L.move!.shape).toBe('figure8');
  });

  it('curve: waveform from the shared list, duty clamped', () => {
    const L = defaultFxLayer('curve');
    applyLayerConfig(L, { waveform: 'square', duty: 5, invert: true });
    expect(L.curve!.waveform).toBe('square');
    expect(L.curve!.duty).toBe(1);
    expect(L.curve!.invert).toBe(true);
    applyLayerConfig(L, { waveform: 'zigzag' });
    expect(L.curve!.waveform).toBe('square');
  });

  it('value: staticValue rounded into 0..255, null clears it', () => {
    const L = defaultFxLayer('value');
    applyLayerConfig(L, { staticValue: 999 });
    expect(L.value!.staticValue).toBe(255);
    applyLayerConfig(L, { staticValue: null });
    expect(L.value!.staticValue).toBeNull();
  });

  it('chaser: lit count / gap rounded and clamped', () => {
    const L = defaultFxLayer('chaser');
    applyLayerConfig(L, { litCount: 0, gap: 600.7, fade: 0.5 });
    expect(L.chaser!.litCount).toBe(1);
    expect(L.chaser!.gap).toBe(512);
    expect(L.chaser!.fade).toBe(0.5);
  });

  it('matrix: pattern from the shared list, scale clamped', () => {
    const L = defaultFxLayer('matrix');
    applyLayerConfig(L, { pattern: 'plasma', scale: 100, palette: ['#0000FF'] });
    expect(L.matrix!.pattern).toBe('plasma');
    expect(L.matrix!.scale).toBe(16);
    expect(L.matrix!.palette).toEqual(['#0000ff']);
  });

  it('ignores keys that belong to another kind', () => {
    const L = defaultFxLayer('chaser');
    const before = structuredClone(L);
    applyLayerConfig(L, { waveform: 'sine', pattern: 'wipe', shape: 'line' });
    expect(L).toEqual(before);
  });
});
