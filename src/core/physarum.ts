import type { Params } from './params';

/**
 * The field and the slime on it. Each agent is a point with a heading;
 * together they leave a trail, and the trail is what they follow.
 * The edges wrap around (a torus), so an agent that leaves on one side comes back on the other.
 */
export type Sim = {
  width: number;
  height: number;
  /** Amount of trail in each cell, row by row. Row 0 is at the bottom */
  trail: Float32Array;
  /** Second array for diffusion: it reads `trail` and writes here, then they swap */
  scratch: Float32Array;
  x: Float32Array;
  y: Float32Array;
  /** Heading in radians */
  angle: Float32Array;
  /** Steps taken since the start */
  steps: number;
  random: () => number;
};

/**
 * Makes a field with agents that are not placed yet.
 *
 * @param width  Cells across
 * @param height Cells up
 * @param count  Number of agents
 * @param random Random function, usually seeded
 */
export function createSim(width: number, height: number, count: number, random: () => number): Sim {
  return {
    width,
    height,
    trail: new Float32Array(width * height),
    scratch: new Float32Array(width * height),
    x: new Float32Array(count),
    y: new Float32Array(count),
    angle: new Float32Array(count),
    steps: 0,
    random,
  };
}

/** Wraps a number into [0, size). `%` alone keeps the sign, so negative numbers need one more step */
function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}

/** Trail at a point. Looks up the cell the point is in, and wraps at the edges */
function sense(sim: Sim, x: number, y: number): number {
  const cx = wrap(Math.floor(x), sim.width);
  const cy = wrap(Math.floor(y), sim.height);
  return sim.trail[cy * sim.width + cx];
}

/**
 * Adds trail around a cell, for example where the user drags. Agents follow it like food.
 *
 * @param sim    Field to change
 * @param x      Center cell x
 * @param y      Center cell y
 * @param radius Radius in cells
 * @param amount Trail to add to each cell
 */
export function addTrail(sim: Sim, x: number, y: number, radius: number, amount: number): void {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (dx * dx + dy * dy <= radius * radius) {
        sim.trail[wrap(y + dy, sim.height) * sim.width + wrap(x + dx, sim.width)] += amount;
      }
    }
  }
}

/**
 * Moves every agent one step, then lets the trail spread and fade.
 *
 * For each agent:
 * 1. Read the trail at three points ahead: left, front and right.
 * 2. Turn toward the strongest one. If front is the strongest, go straight. If left and right
 *    are both stronger than front, turn at random. If neither side is stronger than front, go straight.
 * 3. Move forward and leave trail where it lands.
 *
 * Then every cell is mixed with the average of its 3 × 3 neighbors (`diffuse`) and fades (`decay`).
 *
 * @param sim    Field to change
 * @param params Sensor, turning, trail and fading numbers
 */
export function step(sim: Sim, params: Params): void {
  const { sensorAngle, sensorDistance, turnAngle, stepSize, deposit } = params;
  const { width, height, x, y, angle, trail } = sim;

  for (let i = 0; i < x.length; i++) {
    const heading = angle[i];
    const front = sense(
      sim,
      x[i] + Math.cos(heading) * sensorDistance,
      y[i] + Math.sin(heading) * sensorDistance,
    );
    const left = sense(
      sim,
      x[i] + Math.cos(heading + sensorAngle) * sensorDistance,
      y[i] + Math.sin(heading + sensorAngle) * sensorDistance,
    );
    const right = sense(
      sim,
      x[i] + Math.cos(heading - sensorAngle) * sensorDistance,
      y[i] + Math.sin(heading - sensorAngle) * sensorDistance,
    );

    let next = heading;
    if (front > left && front > right) {
      // Keep going straight along the trail
    } else if (front < left && front < right) {
      // Both sides are better: pick one at random, so agents don't all drift the same way
      next += sim.random() < 0.5 ? turnAngle : -turnAngle;
    } else if (left > right) {
      next += turnAngle;
    } else if (right > left) {
      next -= turnAngle;
    }
    angle[i] = next;

    x[i] = wrap(x[i] + Math.cos(next) * stepSize, width);
    y[i] = wrap(y[i] + Math.sin(next) * stepSize, height);
    trail[Math.floor(y[i]) * width + Math.floor(x[i])] += deposit;
  }

  diffuseAndDecay(sim, params);
  sim.steps++;
}

/** Blurs the trail with its 3 × 3 neighbors (wrapping at the edges), then fades it */
function diffuseAndDecay(sim: Sim, params: Params): void {
  const { width, height, trail, scratch } = sim;
  const keep = 1 - params.diffuse;
  const fade = 1 - params.decay;
  for (let row = 0; row < height; row++) {
    const above = ((row + 1) % height) * width;
    const here = row * width;
    const below = ((row - 1 + height) % height) * width;
    for (let col = 0; col < width; col++) {
      const right = (col + 1) % width;
      const left = (col - 1 + width) % width;
      const sum =
        trail[above + left] +
        trail[above + col] +
        trail[above + right] +
        trail[here + left] +
        trail[here + col] +
        trail[here + right] +
        trail[below + left] +
        trail[below + col] +
        trail[below + right];
      scratch[here + col] = (trail[here + col] * keep + (sum / 9) * params.diffuse) * fade;
    }
  }
  // Swap the arrays' contents by swapping the references
  sim.trail = scratch;
  sim.scratch = trail;
}

/** Where and which way the agents start */
export type Spawn = 'random' | 'ring-in' | 'ring-out' | 'center';

/**
 * Places the agents and empties the trail.
 *
 * @param sim   Field to change
 * @param spawn Layout: spread everywhere, on a ring facing the center, on a ring facing out, or in a small disc
 */
export function spawn(sim: Sim, kind: Spawn): void {
  sim.trail.fill(0);
  sim.scratch.fill(0);
  sim.steps = 0;
  const { width, height, x, y, angle, random } = sim;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.45;
  for (let i = 0; i < x.length; i++) {
    const around = random() * Math.PI * 2;
    if (kind === 'random') {
      x[i] = random() * width;
      y[i] = random() * height;
      angle[i] = around;
    } else if (kind === 'center') {
      const r = Math.sqrt(random()) * radius * 0.25;
      x[i] = cx + Math.cos(around) * r;
      y[i] = cy + Math.sin(around) * r;
      angle[i] = random() * Math.PI * 2;
    } else {
      const r = radius * (0.92 + random() * 0.08);
      x[i] = cx + Math.cos(around) * r;
      y[i] = cy + Math.sin(around) * r;
      angle[i] = kind === 'ring-in' ? around + Math.PI : around;
    }
  }
}

/**
 * Total trail in the field. Used by the tests: spreading keeps it, fading shrinks it.
 *
 * @param sim Field to measure
 */
export function totalTrail(sim: Sim): number {
  let sum = 0;
  for (let i = 0; i < sim.trail.length; i++) {
    sum += sim.trail[i];
  }
  return sum;
}
