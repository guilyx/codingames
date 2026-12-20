/** Mars Lander, episode 1. Port of src/codingames/mars_lander.py, plus a simulation. */

export const MAX_SAFE_FALL = -40;

export function thrust(vSpeed: number): number {
  return vSpeed <= MAX_SAFE_FALL ? 4 : 0;
}

export interface MarsStep {
  turn: number;
  altitude: number;
  vSpeed: number;
  requested: number;
  power: number;
  text: string;
}

/**
 * SIMPLIFIED MODEL of the game's physics, not the official referee:
 * Mars gravity 3.711 m/s², thrust power p gives p m/s² upwards, and power moves
 * at most 1 step per turn towards what was asked. One turn = one second.
 */
export const GRAVITY = 3.711;

export function simulateMars(altitude = 2500, vSpeed = 0, maxTurns = 400): MarsStep[] {
  let y = altitude;
  let v = vSpeed;
  let power = 0;
  const steps: MarsStep[] = [
    {
      turn: 0,
      altitude: y,
      vSpeed: v,
      requested: 0,
      power,
      text: `Start ${Math.round(y)} m up, falling at ${-v} m/s.`,
    },
  ];
  for (let turn = 1; y > 0 && turn <= maxTurns; turn++) {
    const seen = Math.round(v); // the game hands the program whole numbers
    const requested = thrust(seen);
    power = Math.max(power - 1, Math.min(power + 1, requested));
    const a = power - GRAVITY;
    y += v + a / 2;
    v += a;
    const landed = y <= 0;
    const text = landed
      ? `Touchdown at ${v.toFixed(1)} m/s: ${v >= MAX_SAFE_FALL ? 'safe' : 'too fast'}.`
      : `Saw ${seen} m/s → asked ${requested}, power now ${power}. Speed ${v.toFixed(1)} m/s, ${Math.round(y)} m up.`;
    steps.push({ turn, altitude: Math.max(0, y), vSpeed: v, requested, power, text });
  }
  return steps;
}
