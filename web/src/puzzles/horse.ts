/** Horse-racing Duals. Port of src/codingames/horse_racing_duals.py, plus a step trace. */

export function closestStrengths(strengths: readonly number[]): number {
  if (strengths.length < 2) throw new Error('need at least two horses');
  const ordered = [...strengths].sort((a, b) => a - b);
  let best = Infinity;
  for (let i = 1; i < ordered.length; i++) best = Math.min(best, ordered[i]! - ordered[i - 1]!);
  return best;
}

export interface HorseStep {
  phase: 'input' | 'sorted' | 'compare' | 'done';
  values: number[];
  /** index of the right element of the pair being compared (in `values`) */
  i: number;
  best: number;
  bestAt: number;
  text: string;
}

export function traceHorses(strengths: readonly number[]): HorseStep[] {
  if (strengths.length < 2) throw new Error('need at least two horses');
  const ordered = [...strengths].sort((a, b) => a - b);
  const steps: HorseStep[] = [
    {
      phase: 'input',
      values: [...strengths],
      i: -1,
      best: Infinity,
      bestAt: -1,
      text: `${strengths.length} horses. Checking every pair would take ${(strengths.length * (strengths.length - 1)) / 2} comparisons.`,
    },
    {
      phase: 'sorted',
      values: ordered,
      i: -1,
      best: Infinity,
      bestAt: -1,
      text: 'Sort them (O(n log n)). Now the closest pair must be two neighbours.',
    },
  ];
  let best = Infinity;
  let bestAt = -1;
  for (let i = 1; i < ordered.length; i++) {
    const gap = ordered[i]! - ordered[i - 1]!;
    const better = gap < best;
    if (better) {
      best = gap;
      bestAt = i;
    }
    steps.push({
      phase: 'compare',
      values: ordered,
      i,
      best,
      bestAt,
      text: `${ordered[i - 1]} → ${ordered[i]}: gap ${gap}. ${better ? 'New best.' : `Best stays ${best}.`}`,
    });
  }
  steps.push({
    phase: 'done',
    values: ordered,
    i: -1,
    best,
    bestAt,
    text: `Answer: ${best}, after ${ordered.length - 1} neighbour comparisons.`,
  });
  return steps;
}
