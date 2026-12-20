/** Temperatures. Port of src/codingames/temperatures.py, plus a step trace. */

/** Closer to zero wins; on a tie, the positive one. */
const better = (t: number, best: number): boolean =>
  Math.abs(t) < Math.abs(best) || (Math.abs(t) === Math.abs(best) && t > best);

export function closestToZero(temperatures: readonly number[]): number {
  if (temperatures.length === 0) return 0;
  let best = temperatures[0]!;
  for (const t of temperatures) if (better(t, best)) best = t;
  return best;
}

export interface TempStep {
  values: number[];
  i: number;
  best: number | null;
  text: string;
}

export function traceTemperatures(temperatures: readonly number[]): TempStep[] {
  const values = [...temperatures];
  if (values.length === 0)
    return [{ values, i: -1, best: 0, text: 'No readings: the answer is 0.' }];
  const steps: TempStep[] = [
    { values, i: -1, best: null, text: 'One pass, keeping the best so far.' },
  ];
  let best = values[0]!;
  steps.push({ values, i: 0, best, text: `Start with ${best}.` });
  for (let i = 1; i < values.length; i++) {
    const t = values[i]!;
    let text: string;
    if (better(t, best)) {
      text =
        Math.abs(t) === Math.abs(best)
          ? `${t} ties with ${best}: the positive one wins.`
          : `${t} is closer to 0 than ${best}.`;
      best = t;
    } else {
      text = `${t} is no closer than ${best}.`;
    }
    steps.push({ values, i, best, text });
  }
  steps.push({ values, i: -1, best, text: `Answer: ${best}. O(n), one pass.` });
  return steps;
}
