import { describe, expect, it } from 'vitest';
import {
  REFERENCE_OBJECTS, angleDeg, calibrate, distanceMm, formatMeasure,
  mm2ToCm2, mmToCm, perimeterMm, polygonAreaMm2,
} from './index';

const cal = { pxPerMm: 1 };

describe('measure', () => {
  it('calibrates and round-trips', () => {
    const c = calibrate({ x: 0, y: 0 }, { x: 428, y: 0 }, 85.6);
    expect(c.pxPerMm).toBeCloseTo(5);
    expect(distanceMm({ x: 0, y: 0 }, { x: 428, y: 0 }, c)).toBeCloseTo(85.6);
  });
  it('rejects bad calibration', () => {
    expect(() => calibrate({ x: 1, y: 1 }, { x: 1, y: 1 }, 10)).toThrow();
    expect(() => calibrate({ x: 0, y: 0 }, { x: 1, y: 1 }, 0)).toThrow();
    expect(() => calibrate({ x: 0, y: 0 }, { x: 1, y: 1 }, -3)).toThrow();
    expect(() => distanceMm({ x: 0, y: 0 }, { x: 1, y: 0 }, { pxPerMm: 0 })).toThrow();
  });
  it('3-4-5 triangle', () => {
    const t = [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 0, y: 4 }];
    expect(distanceMm(t[1], t[2], cal)).toBeCloseTo(5);
    expect(perimeterMm(t, cal)).toBeCloseTo(12);
    expect(polygonAreaMm2(t, cal)).toBeCloseTo(6);
    expect(angleDeg(t[1], t[0], t[2])).toBeCloseTo(90);
  });
  it('angles', () => {
    const v = { x: 0, y: 0 };
    expect(angleDeg({ x: 1, y: 0 }, v, { x: 1, y: 1 })).toBeCloseTo(45);
    expect(angleDeg({ x: 1, y: 0 }, v, { x: -1, y: 0 })).toBeCloseTo(180);
    expect(angleDeg({ x: 1, y: 0 }, v, { x: 2, y: 0 })).toBeCloseTo(0);
    expect(angleDeg({ x: 1, y: 0 }, v, { x: 0, y: -1 })).toBeCloseTo(90);
    expect(angleDeg(v, v, { x: 1, y: 0 })).toBeNaN();
  });
  it('unit square and rotated square areas, with scale', () => {
    const sq = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
    expect(polygonAreaMm2(sq, cal)).toBeCloseTo(1);
    const s = Math.SQRT1_2;
    const rot = sq.map((p) => ({ x: p.x * s - p.y * s + 5, y: p.x * s + p.y * s + 5 }));
    expect(polygonAreaMm2(rot, cal)).toBeCloseTo(1);
    expect(polygonAreaMm2([...sq].reverse(), cal)).toBeCloseTo(1);
    expect(polygonAreaMm2(sq, { pxPerMm: 2 })).toBeCloseTo(0.25);
    expect(perimeterMm(sq, { pxPerMm: 2 })).toBeCloseTo(2);
  });
  it('needs 3+ points', () => {
    expect(() => polygonAreaMm2([{ x: 0, y: 0 }, { x: 1, y: 1 }], cal)).toThrow();
    expect(() => perimeterMm([], cal)).toThrow();
  });
  it('reference objects and formatting', () => {
    expect(REFERENCE_OBJECTS[0]).toEqual({ id: 'credit-card', label: 'Credit card', widthMm: 85.6 });
    expect(REFERENCE_OBJECTS.length).toBe(5);
    expect(mmToCm(25)).toBe(2.5);
    expect(mm2ToCm2(250)).toBe(2.5);
    expect(formatMeasure(123, 'cm')).toBe('12.3 cm');
    expect(formatMeasure(90.2, 'deg')).toBe('90°');
    expect(formatMeasure(1000, 'cm2')).toBe('10.0 cm²');
    expect(formatMeasure(NaN, 'deg')).toBe('--');
  });
});
