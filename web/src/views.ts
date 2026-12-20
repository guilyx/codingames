/**
 * One view per puzzle: what it teaches, its input form, its steps, and how a step is drawn.
 * Drawings are SVG strings built from numbers only (inputs are parsed to integers first).
 */
import { traceDescent, type DescentStep } from './puzzles/descent';
import { traceHorses, type HorseStep } from './puzzles/horse';
import { GRAVITY, MAX_SAFE_FALL, simulateMars, type MarsStep } from './puzzles/mars';
import { traceTemperatures, type TempStep } from './puzzles/temperatures';
import { HEIGHT, traceThor, WIDTH, type ThorStep } from './puzzles/thor';

export interface Step {
  text: string;
}

export interface Field {
  id: string;
  label: string;
  kind: 'list' | 'int' | 'range';
  value: string;
  min?: number;
  max?: number;
  hint?: string;
}

export interface View<S extends Step = Step> {
  id: string;
  title: string;
  idea: string;
  cost: string;
  pattern: string;
  code: string;
  model?: string;
  fields: Field[];
  /** Parse the form values into steps, or throw an Error with a message for the user. */
  steps(values: Record<string, string>): S[];
  draw(step: S, all: S[]): string;
}

const REPO = 'https://github.com/guilyx/codingames/blob/master/';
const esc = (n: number): string => String(n).replace(/[^0-9.\-e]/g, '');

export function parseList(
  raw: string,
  min: number,
  max: number,
  minLen: number,
  maxLen: number,
): number[] {
  const parts = raw.split(/[\s,;]+/).filter(Boolean);
  const values = parts.map((p) => Number(p));
  if (values.some((v) => !Number.isInteger(v)))
    throw new Error('Use whole numbers, separated by spaces or commas.');
  if (values.length < minLen || values.length > maxLen)
    throw new Error(`Give between ${minLen} and ${maxLen} numbers.`);
  if (values.some((v) => v < min || v > max))
    throw new Error(`Numbers must be between ${min} and ${max}.`);
  return values;
}

export function parseInt0(raw: string, min: number, max: number, name: string): number {
  const v = Number(raw);
  if (!Number.isInteger(v) || v < min || v > max)
    throw new Error(`${name} must be a whole number from ${min} to ${max}.`);
  return v;
}

const svg = (w: number, h: number, body: string, label: string): string =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;

// ---------------------------------------------------------------- Horse-racing Duals

const horse: View<HorseStep> = {
  id: 'horse',
  title: 'Horse-racing Duals',
  idea: 'Find the two horses with the closest strengths. Sort first: then the closest pair is always two neighbours, so one pass over the gaps is enough.',
  cost: 'O(n log n) for the sort, O(n) for the scan',
  pattern: 'sort, then scan neighbours · LeetCode 1200',
  code: 'src/codingames/horse_racing_duals.py',
  fields: [
    {
      id: 'strengths',
      label: 'Strengths',
      kind: 'list',
      value: '42 7 19 30 1 33 12',
      hint: '2 to 16 whole numbers, 0 to 10 000 000',
    },
  ],
  steps: (v) => traceHorses(parseList(v.strengths ?? '', 0, 10_000_000, 2, 16)),
  draw(step) {
    const W = 720;
    const H = 300;
    const n = step.values.length;
    const max = Math.max(...step.values, 1);
    const slot = (W - 60) / n;
    const barW = Math.min(52, slot * 0.7);
    let body = `<line x1="30" y1="240" x2="${W - 30}" y2="240" class="v-line" stroke-width="1"/>`;
    step.values.forEach((v, i) => {
      const x = 30 + slot * i + (slot - barW) / 2;
      const h = Math.max(3, (v / max) * 180);
      const inPair = step.phase === 'compare' && (i === step.i || i === step.i - 1);
      const inBest =
        step.phase !== 'input' && step.bestAt > 0 && (i === step.bestAt || i === step.bestAt - 1);
      const cls = inPair ? 'v-accent' : inBest ? 'v-good' : 'v-faint';
      body += `<rect x="${esc(x)}" y="${esc(240 - h)}" width="${esc(barW)}" height="${esc(h)}" rx="4" class="${cls}"/>`;
      body += `<text x="${esc(x + barW / 2)}" y="262" text-anchor="middle" font-size="13" class="v-text v-heading">${esc(v)}</text>`;
    });
    if (step.phase === 'compare') {
      const a = 30 + slot * (step.i - 1) + slot / 2;
      const b = 30 + slot * step.i + slot / 2;
      const gap = step.values[step.i]! - step.values[step.i - 1]!;
      // Arc just above the taller bar of the pair.
      const top = 240 - Math.max(3, (step.values[step.i]! / max) * 180) - 14;
      body += `<path d="M${esc(a)} ${esc(top)} Q ${esc((a + b) / 2)} ${esc(top - 26)} ${esc(b)} ${esc(top)}" fill="none" class="v-accent-stroke" stroke-width="2"/>`;
      body += `<text x="${esc((a + b) / 2)}" y="${esc(top - 22)}" text-anchor="middle" font-size="13" class="v-text v-heading">gap ${esc(gap)}</text>`;
    }
    const label = step.phase === 'input' ? 'as given' : 'sorted';
    body += `<text x="30" y="288" font-size="12" class="v-text v-muted">${label}${
      Number.isFinite(step.best) ? ` · best gap so far ${esc(step.best)}` : ''
    }</text>`;
    return svg(W, H, body, `Bar chart of horse strengths, ${label}`);
  },
};

// ---------------------------------------------------------------- Temperatures

const temps: View<TempStep> = {
  id: 'temperatures',
  title: 'Temperatures',
  idea: 'Find the reading closest to 0; on a tie (−5 and 5) the positive one wins. Keep the best so far in one pass, comparing (distance to 0, then sign).',
  cost: 'O(n) time, O(1) memory',
  pattern: 'min with a tie-break key · LeetCode 2239',
  code: 'src/codingames/temperatures.py',
  fields: [
    {
      id: 'temps',
      label: 'Readings',
      kind: 'list',
      value: '7 -10 13 8 4 -7 -12 -3 3 -9 6 -1 -6 -7',
      hint: '0 to 20 whole numbers, −273 to 5526',
    },
  ],
  steps: (v) => traceTemperatures(parseList(v.temps ?? '', -273, 5526, 0, 20)),
  draw(step) {
    const W = 720;
    const H = 250;
    const span = Math.max(5, ...step.values.map((t) => Math.abs(t)));
    const x = (t: number): number => 360 + (t / span) * 320;
    let body = `<line x1="30" y1="150" x2="${W - 30}" y2="150" class="v-line" stroke-width="2"/>`;
    body += `<line x1="360" y1="60" x2="360" y2="175" class="v-accent-stroke" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    body += `<text x="360" y="195" text-anchor="middle" font-size="13" class="v-text v-heading">0</text>`;
    body += `<text x="${esc(x(-span))}" y="195" text-anchor="middle" font-size="12" class="v-text v-muted">${esc(-span)}</text>`;
    body += `<text x="${esc(x(span))}" y="195" text-anchor="middle" font-size="12" class="v-text v-muted">${esc(span)}</text>`;
    // stack equal values so they don't hide each other
    const seen = new Map<number, number>();
    step.values.forEach((t, i) => {
      const k = seen.get(t) ?? 0;
      seen.set(t, k + 1);
      const cy = 150 - 14 - k * 18;
      const current = i === step.i;
      const isBest = step.best !== null && t === step.best && (step.i === -1 || i <= step.i);
      const cls = current ? 'v-accent' : isBest ? 'v-good' : 'v-faint';
      body += `<circle cx="${esc(x(t))}" cy="${esc(cy)}" r="${current ? 9 : 7}" class="${cls}"/>`;
      if (current || isBest)
        body += `<text x="${esc(x(t))}" y="${esc(cy - 14)}" text-anchor="middle" font-size="13" class="v-text v-heading">${esc(t)}</text>`;
    });
    if (step.best !== null) {
      body += `<text x="30" y="235" font-size="12" class="v-text v-muted">best so far: ${esc(step.best)} (distance ${esc(Math.abs(step.best))})</text>`;
    }
    return svg(W, H, body, 'Readings on a number line around zero');
  },
};

// ---------------------------------------------------------------- The Descent

const descent: View<DescentStep> = {
  id: 'descent',
  title: 'The Descent',
  idea: 'The ship flies lower each pass and may fire once. Shooting the tallest mountain every time removes the first one it would hit. A greedy choice.',
  cost: 'O(8) per turn: one max over the mountains',
  pattern: 'greedy: handle the biggest threat first (cf. LeetCode 1046 with a heap)',
  code: 'src/codingames/the_descent.py',
  model:
    'Model: here each shot removes 1 to 4 levels (seeded) and the run ends when all is flat. The real game decides its own amounts and descent; only the choice of target is the solution.',
  fields: [
    {
      id: 'heights',
      label: 'Mountain heights',
      kind: 'list',
      value: '3 9 1 7 7 0 2 5',
      hint: '8 whole numbers, 0 to 9',
    },
    { id: 'seed', label: 'Seed', kind: 'int', value: '4', min: 0, max: 9999 },
  ],
  steps: (v) =>
    traceDescent(parseList(v.heights ?? '', 0, 9, 8, 8), parseInt0(v.seed ?? '', 0, 9999, 'Seed')),
  draw(step) {
    const W = 720;
    const H = 300;
    const slot = 660 / 8;
    let body = `<line x1="30" y1="260" x2="690" y2="260" class="v-line" stroke-width="2"/>`;
    step.heights.forEach((h, i) => {
      const x = 30 + slot * i + 8;
      const w = slot - 16;
      const top = 260 - h * 22;
      const target = i === step.target;
      body += `<path d="M${esc(x)} 260 L${esc(x + w / 2)} ${esc(top)} L${esc(x + w)} 260 Z" class="${target ? 'v-accent' : 'v-faint'}"/>`;
      body += `<text x="${esc(x + w / 2)}" y="282" text-anchor="middle" font-size="13" class="v-text v-heading">${esc(h)}</text>`;
      body += `<text x="${esc(x + w / 2)}" y="296" text-anchor="middle" font-size="10" class="v-text v-muted">#${esc(i)}</text>`;
    });
    if (step.target >= 0) {
      const cx = 30 + slot * step.target + slot / 2;
      body += `<path d="M${esc(cx - 16)} 24 h32 l-6 10 h-20 Z" class="v-heading"/>`;
      body += `<line x1="${esc(cx)}" y1="36" x2="${esc(cx)}" y2="${esc(250 - step.heights[step.target]! * 22)}" class="v-accent-stroke" stroke-width="2" stroke-dasharray="5 5"/>`;
    }
    return svg(W, H, body, 'Eight mountains; the targeted one is highlighted');
  },
};

// ---------------------------------------------------------------- Power of Thor

const thor: View<ThorStep> = {
  id: 'thor',
  title: 'Power of Thor',
  idea: 'Walk Thor to the light on a 40 × 18 grid, diagonals allowed. Move diagonally until one axis matches, then straight: the fewest moves is max(|dx|, |dy|), the Chebyshev distance.',
  cost: 'O(1) per move, max(|dx|, |dy|) moves',
  pattern: 'greedy on a grid · LeetCode 1266',
  code: 'src/codingames/power_of_thor.py',
  fields: [
    { id: 'lx', label: 'Light x', kind: 'int', value: '31', min: 0, max: WIDTH - 1 },
    { id: 'ly', label: 'Light y', kind: 'int', value: '4', min: 0, max: HEIGHT - 1 },
    { id: 'tx', label: 'Thor x', kind: 'int', value: '5', min: 0, max: WIDTH - 1 },
    { id: 'ty', label: 'Thor y', kind: 'int', value: '15', min: 0, max: HEIGHT - 1 },
  ],
  steps: (v) =>
    traceThor(
      [
        parseInt0(v.lx ?? '', 0, WIDTH - 1, 'Light x'),
        parseInt0(v.ly ?? '', 0, HEIGHT - 1, 'Light y'),
      ],
      [
        parseInt0(v.tx ?? '', 0, WIDTH - 1, 'Thor x'),
        parseInt0(v.ty ?? '', 0, HEIGHT - 1, 'Thor y'),
      ],
    ),
  draw(step, all) {
    const c = 17;
    const W = WIDTH * c + 20;
    const H = HEIGHT * c + 20;
    let body = `<rect x="10" y="10" width="${WIDTH * c}" height="${HEIGHT * c}" rx="6" class="v-inset"/>`;
    for (let x = 0; x <= WIDTH; x++)
      body += `<line x1="${10 + x * c}" y1="10" x2="${10 + x * c}" y2="${10 + HEIGHT * c}" class="v-line" stroke-width="0.6"/>`;
    for (let y = 0; y <= HEIGHT; y++)
      body += `<line x1="10" y1="${10 + y * c}" x2="${10 + WIDTH * c}" y2="${10 + y * c}" class="v-line" stroke-width="0.6"/>`;
    const center = (x: number, y: number): string =>
      `${esc(10 + x * c + c / 2)} ${esc(10 + y * c + c / 2)}`;
    const light = all.at(-1)!.path.at(-1)!;
    body += `<circle cx="${esc(10 + light[0] * c + c / 2)}" cy="${esc(10 + light[1] * c + c / 2)}" r="${c * 0.7}" class="v-warn" opacity="0.35"/>`;
    body += `<circle cx="${esc(10 + light[0] * c + c / 2)}" cy="${esc(10 + light[1] * c + c / 2)}" r="${c * 0.32}" class="v-warn"/>`;
    if (step.path.length > 1)
      body += `<path d="M${step.path.map(([x, y]) => center(x, y)).join(' L')}" fill="none" class="v-accent-stroke" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    const [hx, hy] = step.path.at(-1)!;
    body += `<rect x="${esc(10 + hx * c + 2)}" y="${esc(10 + hy * c + 2)}" width="${c - 4}" height="${c - 4}" rx="3" class="v-heading"/>`;
    return svg(W, H, body, 'Thor walking across the grid towards the light');
  },
};

// ---------------------------------------------------------------- Mars Lander

const mars: View<MarsStep> = {
  id: 'mars',
  title: 'Mars Lander',
  idea: "Land on the flat ground below at 40 m/s or slower. The puzzle's own hint is the whole solution: full thrust once falling at 40 m/s or faster, none otherwise. A bang-bang controller.",
  cost: 'O(1) per turn',
  pattern: 'on/off (bang-bang) control, like a thermostat',
  code: 'src/codingames/mars_lander.py',
  model: `Simplified model of the game's physics, not CodinGame's referee: gravity ${GRAVITY} m/s², thrust power p pushes up at p m/s², and power changes by at most 1 per second.`,
  fields: [
    { id: 'alt', label: 'Start altitude (m)', kind: 'range', value: '2500', min: 500, max: 3000 },
    { id: 'v0', label: 'Start vertical speed (m/s)', kind: 'range', value: '0', min: -60, max: 20 },
  ],
  steps: (v) =>
    simulateMars(
      parseInt0(v.alt ?? '', 500, 3000, 'Altitude'),
      parseInt0(v.v0 ?? '', -60, 20, 'Speed'),
    ),
  draw(step, all) {
    const W = 720;
    const H = 300;
    const maxAlt = all[0]!.altitude;
    // Left: the lander above the ground.
    const ly = 30 + (1 - step.altitude / maxAlt) * 220;
    let body = `<rect x="30" y="250" width="120" height="10" rx="2" class="v-faint"/>`;
    body += `<g transform="translate(90 ${esc(ly)})"><path d="M-12 0 L12 0 L8 -18 L-8 -18 Z" class="v-heading"/><path d="M-12 0 l-6 10 M12 0 l6 10" class="v-accent-stroke" stroke-width="2"/>`;
    if (step.power > 0)
      body += `<path d="M-6 2 L0 ${esc(6 + step.power * 6)} L6 2 Z" class="v-warn"/>`;
    body += `</g>`;
    body += `<text x="90" y="285" text-anchor="middle" font-size="12" class="v-text v-muted">${esc(Math.round(step.altitude))} m</text>`;
    // Right: vertical speed over time, with the safe limit.
    const x0 = 200;
    const x1 = 700;
    const vMin = Math.min(-60, ...all.map((s) => s.vSpeed));
    const vMax = Math.max(10, ...all.map((s) => s.vSpeed));
    const px = (t: number): number => x0 + ((x1 - x0) * t) / Math.max(1, all.length - 1);
    const py = (v: number): number => 30 + ((vMax - v) / (vMax - vMin)) * 220;
    body += `<line x1="${x0}" y1="${esc(py(0))}" x2="${x1}" y2="${esc(py(0))}" class="v-line" stroke-width="1"/>`;
    body += `<line x1="${x0}" y1="${esc(py(MAX_SAFE_FALL))}" x2="${x1}" y2="${esc(py(MAX_SAFE_FALL))}" class="v-good-stroke" stroke-width="1.5" stroke-dasharray="5 5"/>`;
    body += `<text x="${x1}" y="${esc(py(MAX_SAFE_FALL) - 6)}" text-anchor="end" font-size="12" class="v-text v-good">−40 m/s limit</text>`;
    body += `<text x="${x0}" y="${esc(py(0) - 6)}" font-size="12" class="v-text v-muted">0 m/s</text>`;
    const upto = all.slice(0, step.turn + 1);
    body += `<path d="M${upto.map((s) => `${esc(px(s.turn))} ${esc(py(s.vSpeed))}`).join(' L')}" fill="none" class="v-accent-stroke" stroke-width="2.5"/>`;
    body += `<circle cx="${esc(px(step.turn))}" cy="${esc(py(step.vSpeed))}" r="5" class="v-accent"/>`;
    body += `<text x="${x0}" y="285" font-size="12" class="v-text v-muted">vertical speed · t = ${esc(step.turn)} s · power ${esc(step.power)}</text>`;
    return svg(W, H, body, 'Lander altitude and vertical speed over time');
  },
};

export const VIEWS = [horse, temps, descent, thor, mars] as unknown as View[];
export { REPO };
