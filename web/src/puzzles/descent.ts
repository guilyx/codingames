/** The Descent. Port of src/codingames/the_descent.py, plus a step trace. */
import { mulberry32 } from './rng';

/** Index of the tallest mountain (the leftmost one on a tie). */
export function targetMountain(heights: readonly number[]): number {
  if (heights.length === 0) throw new Error('no mountains');
  let best = 0;
  heights.forEach((h, i) => {
    if (h > heights[best]!) best = i;
  });
  return best;
}

export interface DescentStep {
  turn: number;
  heights: number[];
  target: number;
  text: string;
}

/**
 * MODEL, not the real referee: each shot removes 1 to 4 levels (seeded), and we
 * stop when every mountain is flat. The point is the greedy choice, not the physics.
 */
export function traceDescent(start: readonly number[], seed = 1): DescentStep[] {
  const rand = mulberry32(seed);
  let heights = [...start];
  const steps: DescentStep[] = [
    {
      turn: 0,
      heights,
      target: -1,
      text: 'Each pass, shoot the tallest mountain: it is the first one the ship would hit.',
    },
  ];
  for (let turn = 1; heights.some((h) => h > 0) && turn <= 200; turn++) {
    const target = targetMountain(heights);
    const hit = 1 + Math.floor(rand() * 4);
    steps.push({
      turn,
      heights,
      target,
      text: `Turn ${turn}: tallest is #${target} (height ${heights[target]}). Fire.`,
    });
    heights = heights.map((h, i) => (i === target ? Math.max(0, h - hit) : h));
  }
  steps.push({ turn: steps.length, heights, target: -1, text: 'All flat: the ship can land.' });
  return steps;
}
