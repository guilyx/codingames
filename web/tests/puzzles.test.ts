import { describe, expect, it } from 'vitest';
import cases from '../../tests/cases.json';
import { closestStrengths, traceHorses } from '../src/puzzles/horse';
import { closestToZero, traceTemperatures } from '../src/puzzles/temperatures';
import { targetMountain, traceDescent } from '../src/puzzles/descent';
import { HEIGHT, nextMove, traceThor, WIDTH } from '../src/puzzles/thor';
import { MAX_SAFE_FALL, simulateMars, thrust } from '../src/puzzles/mars';
import { mulberry32 } from '../src/puzzles/rng';

// tests/cases.json is shared with the Python tests: both implementations answer the same cases.

describe('Horse-racing Duals', () => {
  it.each(cases.horseRacingDuals)('$note', ({ strengths, expected }) => {
    expect(closestStrengths(strengths)).toBe(expected);
    expect(traceHorses(strengths).at(-1)!.best).toBe(expected);
  });

  it('matches brute force on random input', () => {
    const rand = mulberry32(3);
    for (let r = 0; r < 200; r++) {
      const xs = Array.from({ length: 2 + Math.floor(rand() * 30) }, () =>
        Math.floor(rand() * 1000),
      );
      let brute = Infinity;
      for (let i = 0; i < xs.length; i++)
        for (let j = i + 1; j < xs.length; j++) brute = Math.min(brute, Math.abs(xs[i]! - xs[j]!));
      expect(closestStrengths(xs)).toBe(brute);
    }
  });

  it('sorts numerically, not as text', () => {
    expect(closestStrengths([100, 9, 20])).toBe(11);
  });

  it('needs two horses', () => {
    expect(() => closestStrengths([1])).toThrow(/two/);
  });
});

describe('Temperatures', () => {
  it.each(cases.temperatures)('$note', ({ temperatures, expected }) => {
    expect(closestToZero(temperatures)).toBe(expected);
    expect(traceTemperatures(temperatures).at(-1)!.best).toBe(expected);
  });
});

describe('The Descent', () => {
  it.each(cases.theDescent)('$note', ({ heights, expected }) => {
    expect(targetMountain(heights)).toBe(expected);
  });

  it('always fires at a tallest mountain, until all are flat', () => {
    const steps = traceDescent([3, 9, 1, 7, 7, 0, 2, 5], 4);
    for (const s of steps.filter((s) => s.target >= 0)) {
      expect(s.heights[s.target]).toBe(Math.max(...s.heights));
    }
    expect(steps.at(-1)!.heights.every((h) => h === 0)).toBe(true);
  });
});

describe('Power of Thor', () => {
  it.each(cases.powerOfThor)('$note: shortest path', ({ light, thor }) => {
    const steps = traceThor([light[0]!, light[1]!], [thor[0]!, thor[1]!]);
    const path = steps.at(-1)!.path;
    expect(path.at(-1)).toEqual(light);
    expect(path.length - 1).toBe(
      Math.max(Math.abs(light[0]! - thor[0]!), Math.abs(light[1]! - thor[1]!)),
    );
    for (const [x, y] of path) {
      expect(x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT).toBe(true);
    }
  });

  it('moves like the Python version', () => {
    expect(nextMove(10, 10, 5, 5)).toEqual({ direction: 'SE', x: 6, y: 6 });
    expect(nextMove(0, 0, 5, 5)).toEqual({ direction: 'NW', x: 4, y: 4 });
    expect(nextMove(5, 0, 5, 5)).toEqual({ direction: 'N', x: 5, y: 4 });
  });
});

describe('Mars Lander', () => {
  it.each(cases.marsLander)('v=$vSpeed → power $power', ({ vSpeed, power }) => {
    expect(thrust(vSpeed)).toBe(power);
  });

  it('lands under the speed limit in the simplified model', () => {
    const last = simulateMars(2500, 0).at(-1)!;
    expect(last.altitude).toBe(0);
    expect(last.vSpeed).toBeGreaterThanOrEqual(MAX_SAFE_FALL);
  });

  it('never changes power by more than 1 per turn', () => {
    const steps = simulateMars(2800, -20);
    for (let i = 1; i < steps.length; i++) {
      expect(Math.abs(steps[i]!.power - steps[i - 1]!.power)).toBeLessThanOrEqual(1);
    }
  });
});
