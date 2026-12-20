import { describe, expect, it } from 'vitest';
import { parseInt0, parseList, VIEWS } from '../src/views';

describe('input parsing', () => {
  it('accepts spaces, commas and semicolons', () => {
    expect(parseList('1, 2;3  4', 0, 10, 1, 10)).toEqual([1, 2, 3, 4]);
  });
  it('rejects non-integers, bad counts and out-of-range values', () => {
    expect(() => parseList('1 2.5', 0, 10, 1, 10)).toThrow(/whole/);
    expect(() => parseList('1 x', 0, 10, 1, 10)).toThrow(/whole/);
    expect(() => parseList('1', 0, 10, 2, 10)).toThrow(/between 2 and 10/);
    expect(() => parseList('11 1', 0, 10, 2, 10)).toThrow(/between 0 and 10/);
    expect(() => parseInt0('40', 0, 39, 'x')).toThrow(/x must/);
  });
});

describe('every view', () => {
  it.each(VIEWS.map((v) => [v.title, v] as const))(
    '%s draws every step of its default input',
    (_, v) => {
      const values = Object.fromEntries(v.fields.map((f) => [f.id, f.value]));
      const steps = v.steps(values);
      expect(steps.length).toBeGreaterThan(1);
      for (const s of steps) {
        expect(s.text.length).toBeGreaterThan(0);
        const out = v.draw(s, steps);
        expect(out.startsWith('<svg')).toBe(true);
        expect(out).not.toMatch(/NaN|undefined|Infinity/);
      }
    },
  );
});
