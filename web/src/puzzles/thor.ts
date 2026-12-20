/** Power of Thor, episode 1. Port of src/codingames/power_of_thor.py, plus a step trace. */

export const WIDTH = 40;
export const HEIGHT = 18;

export interface Move {
  direction: string;
  x: number;
  y: number;
}

/** One step towards the light. (0, 0) is the top-left corner, so "S" means y + 1. */
export function nextMove(lightX: number, lightY: number, thorX: number, thorY: number): Move {
  let direction = '';
  let x = thorX;
  let y = thorY;
  if (y < lightY) {
    direction = 'S';
    y++;
  } else if (y > lightY) {
    direction = 'N';
    y--;
  }
  if (x < lightX) {
    direction += 'E';
    x++;
  } else if (x > lightX) {
    direction += 'W';
    x--;
  }
  return { direction, x, y };
}

export interface ThorStep {
  path: [number, number][];
  direction: string;
  text: string;
}

export function traceThor(light: [number, number], start: [number, number]): ThorStep[] {
  const path: [number, number][] = [start];
  const shortest = Math.max(Math.abs(light[0] - start[0]), Math.abs(light[1] - start[1]));
  const steps: ThorStep[] = [
    {
      path: [...path],
      direction: '',
      text: `Thor at (${start.join(', ')}), light at (${light.join(', ')}). Shortest path: ${shortest} moves.`,
    },
  ];
  let [x, y] = start;
  while ((x !== light[0] || y !== light[1]) && path.length <= WIDTH + HEIGHT) {
    const m = nextMove(light[0], light[1], x, y);
    x = m.x;
    y = m.y;
    path.push([x, y]);
    steps.push({
      path: [...path],
      direction: m.direction,
      text: `Move ${path.length - 1}: ${m.direction} → (${x}, ${y})`,
    });
  }
  steps.push({
    path: [...path],
    direction: '',
    text: `On the light after ${path.length - 1} moves.`,
  });
  return steps;
}
