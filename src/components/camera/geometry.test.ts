import { describe, expect, it } from 'vitest';
import { clientToSource, displayScale, fittedRect, hitTest, maxPoints } from './geometry';

const src = { width: 1280, height: 720 };

describe('geometry', () => {
  it('contain letterboxes a landscape video in a portrait box', () => {
    const f = fittedRect({ width: 390, height: 800 }, src, 'contain');
    expect(f.width).toBeCloseTo(390);
    expect(f.height).toBeCloseTo(219.375);
    expect(f.top).toBeCloseTo((800 - 219.375) / 2);
    expect(f.left).toBeCloseTo(0);
  });

  it('maps the centre and corners of the fitted video', () => {
    const rect = { left: 10, top: 20, width: 390, height: 800 };
    const f = fittedRect(rect, src, 'contain');
    const c = clientToSource({ x: 10 + 195, y: 20 + 400 }, rect, src);
    expect(c.x).toBeCloseTo(640);
    expect(c.y).toBeCloseTo(360);
    const tl = clientToSource({ x: 10 + f.left, y: 20 + f.top }, rect, src);
    expect(tl.x).toBeCloseTo(0);
    expect(tl.y).toBeCloseTo(0);
  });

  it('cover crops: centre still maps to centre, edges map outside', () => {
    const rect = { left: 0, top: 0, width: 400, height: 800 };
    const c = clientToSource({ x: 200, y: 400 }, rect, src, 'cover');
    expect(c.x).toBeCloseTo(640);
    expect(c.y).toBeCloseTo(360);
    expect(clientToSource({ x: 0, y: 400 }, rect, src, 'cover').x).toBeGreaterThan(0);
  });

  it('displayScale is css px per source px', () => {
    expect(displayScale({ width: 640, height: 720 }, src)).toBeCloseTo(0.5);
  });

  it('hitTest picks the nearest point in radius', () => {
    const pts = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
    expect(hitTest(pts, { x: 8, y: 0 }, 5)).toBe(1);
    expect(hitTest(pts, { x: 100, y: 0 }, 5)).toBe(-1);
  });

  it('maxPoints per mode', () => {
    expect(maxPoints('length')).toBe(2);
    expect(maxPoints('angle')).toBe(3);
    expect(maxPoints('area')).toBeNull();
  });
});
