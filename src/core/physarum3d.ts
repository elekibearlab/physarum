import type { Params } from './params';

/**
 * The 3D version of `physarum.ts`. The four parts of a step are the same:
 * read the trail, turn, move and leave trail, then let the trail spread and fade.
 *
 * What changes:
 * - The field is a box of voxels (small cubes) instead of a grid of cells.
 * - An agent reads five points instead of three: ahead, and up, down, left and right of it.
 *   To know which way is "left" or "up", each agent keeps an up direction as well as its heading.
 * - The trail spreads to the 3 × 3 × 3 = 27 voxels around each voxel.
 *
 * The edges wrap around on all three axes, like the 2D field.
 */
export type Sim3D = {
  /** Voxels along each edge. The box is size × size × size */
  size: number;
  /** Amount of trail in each voxel. Index = (z × size + y) × size + x */
  trail: Float32Array;
  /** Second array for diffusion: it reads `trail` and writes here, then they swap */
  scratch: Float32Array;
  /** Positions, 3 numbers per agent (x, y, z) */
  position: Float32Array;
  /** Headings, 3 numbers per agent. Always length 1 */
  forward: Float32Array;
  /** Up directions, 3 numbers per agent. Always length 1 and at a right angle to the heading */
  up: Float32Array;
  /** Steps taken since the start */
  steps: number;
  random: () => number;
};

type Vec = [number, number, number];

/**
 * Makes a box with agents that are not placed yet.
 *
 * @param size   Voxels along each edge
 * @param count  Number of agents
 * @param random Random function, usually seeded
 */
export function createSim3D(size: number, count: number, random: () => number): Sim3D {
  return {
    size,
    trail: new Float32Array(size * size * size),
    scratch: new Float32Array(size * size * size),
    position: new Float32Array(count * 3),
    forward: new Float32Array(count * 3),
    up: new Float32Array(count * 3),
    steps: 0,
    random,
  };
}

/** Number of agents */
export function agentCount(sim: Sim3D): number {
  return sim.position.length / 3;
}

/** Wraps a number into [0, size) */
function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}

/** Trail at a point. Looks up the voxel the point is in, and wraps at the edges */
function sense(sim: Sim3D, x: number, y: number, z: number): number {
  const { size } = sim;
  const vx = wrap(Math.floor(x), size);
  const vy = wrap(Math.floor(y), size);
  const vz = wrap(Math.floor(z), size);
  return sim.trail[(vz * size + vy) * size + vx];
}

/**
 * Turns vector `v` around the unit axis `axis` by `angle` (Rodrigues' rotation formula).
 *
 * @returns A new vector
 */
export function rotate(v: Vec, axis: Vec, angle: number): Vec {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dot = v[0] * axis[0] + v[1] * axis[1] + v[2] * axis[2];
  // axis × v
  const cx = axis[1] * v[2] - axis[2] * v[1];
  const cy = axis[2] * v[0] - axis[0] * v[2];
  const cz = axis[0] * v[1] - axis[1] * v[0];
  return [
    v[0] * cos + cx * sin + axis[0] * dot * (1 - cos),
    v[1] * cos + cy * sin + axis[1] * dot * (1 - cos),
    v[2] * cos + cz * sin + axis[2] * dot * (1 - cos),
  ];
}

/** forward × up: the agent's left */
function leftOf(forward: Vec, up: Vec): Vec {
  return [
    up[1] * forward[2] - up[2] * forward[1],
    up[2] * forward[0] - up[0] * forward[2],
    up[0] * forward[1] - up[1] * forward[0],
  ];
}

/**
 * The five directions an agent reads, worked out from its heading and up direction.
 *
 * @param forward Heading (length 1)
 * @param up      Up direction (length 1, at a right angle to the heading)
 * @param angle   Sensor angle
 * @returns Ahead, left, right, up and down
 */
export function sensorDirections(forward: Vec, up: Vec, angle: number): Vec[] {
  // Turning the heading around the up axis gives left and right
  const left = rotate(forward, up, angle);
  const right = rotate(forward, up, -angle);
  // Turning the heading around the left–right axis gives up and down
  const side = leftOf(forward, up);
  const above = rotate(forward, side, -angle);
  const below = rotate(forward, side, angle);
  return [forward, left, right, above, below];
}

/**
 * Moves every agent one step, then lets the trail spread and fade.
 *
 * For each agent:
 * 1. Read the trail at five points ahead: front, left, right, up and down.
 * 2. If the front is the strongest, go straight. If all four sides are stronger than the front,
 *    turn toward one of them at random. Otherwise turn toward the strongest side.
 *    Heading and up turn together, so they stay at a right angle.
 * 3. Move forward and leave trail where it lands.
 *
 * Then every voxel is mixed with the average of its 3 × 3 × 3 neighbors and fades.
 *
 * @param sim    Box to change
 * @param params The same numbers as in 2D
 */
export function step3D(sim: Sim3D, params: Params): void {
  const { sensorAngle, sensorDistance, turnAngle, stepSize, deposit } = params;
  const { size, position, forward, up, trail } = sim;
  const count = agentCount(sim);
  const values = new Float32Array(5);

  for (let i = 0; i < count; i++) {
    const p = i * 3;
    const f: Vec = [forward[p], forward[p + 1], forward[p + 2]];
    const u: Vec = [up[p], up[p + 1], up[p + 2]];

    // 1. Read the trail in five directions
    const dirs = sensorDirections(f, u, sensorAngle);
    for (let s = 0; s < 5; s++) {
      const d = dirs[s];
      values[s] = sense(
        sim,
        position[p] + d[0] * sensorDistance,
        position[p + 1] + d[1] * sensorDistance,
        position[p + 2] + d[2] * sensorDistance,
      );
    }

    // 2. Choose which side to turn to (0 = keep going straight)
    const front = values[0];
    let best = 0;
    let sidesBetter = 0;
    for (let s = 1; s < 5; s++) {
      if (values[s] > values[best]) {
        best = s;
      }
      if (values[s] > front) {
        sidesBetter++;
      }
    }
    if (sidesBetter === 4) {
      // Every side is better: pick one at random, so agents don't all drift the same way
      best = 1 + Math.floor(sim.random() * 4);
    }

    let nf = f;
    let nu = u;
    if (best === 1 || best === 2) {
      // Left or right: turn around the up axis. Up stays the same
      nf = rotate(f, u, best === 1 ? turnAngle : -turnAngle);
    } else if (best === 3 || best === 4) {
      // Up or down: turn heading and up together around the left–right axis
      const side = leftOf(f, u);
      const a = best === 3 ? -turnAngle : turnAngle;
      nf = rotate(f, side, a);
      nu = rotate(u, side, a);
    }
    normalizeInto(forward, p, nf);
    normalizeInto(up, p, nu);

    // 3. Move forward and leave trail
    position[p] = wrap(position[p] + forward[p] * stepSize, size);
    position[p + 1] = wrap(position[p + 1] + forward[p + 1] * stepSize, size);
    position[p + 2] = wrap(position[p + 2] + forward[p + 2] * stepSize, size);
    const vx = Math.floor(position[p]);
    const vy = Math.floor(position[p + 1]);
    const vz = Math.floor(position[p + 2]);
    trail[(vz * size + vy) * size + vx] += deposit;
  }

  diffuseAndDecay3D(sim, params);
  sim.steps++;
}

/** Writes `v` scaled to length 1 into `array` at `offset`. Small rounding errors would grow over many turns */
function normalizeInto(array: Float32Array, offset: number, v: Vec): void {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  array[offset] = v[0] / length;
  array[offset + 1] = v[1] / length;
  array[offset + 2] = v[2] / length;
}

/** Blurs the trail with its 3 × 3 × 3 neighbors (wrapping at the edges), then fades it */
function diffuseAndDecay3D(sim: Sim3D, params: Params): void {
  const { size, trail, scratch } = sim;
  const keep = 1 - params.diffuse;
  const fade = 1 - params.decay;
  const plane = size * size;
  for (let z = 0; z < size; z++) {
    // The layers before, at and after z, already wrapped, so the inner loop needs no `wrap`
    const zs = [wrap(z - 1, size) * plane, z * plane, wrap(z + 1, size) * plane];
    for (let y = 0; y < size; y++) {
      const ys = [wrap(y - 1, size) * size, y * size, wrap(y + 1, size) * size];
      for (let x = 0; x < size; x++) {
        const left = x === 0 ? size - 1 : x - 1;
        const right = x === size - 1 ? 0 : x + 1;
        // Add up the 27 voxels around (and including) this one: 3 layers × 3 rows × 3 columns
        let sum = 0;
        for (const zz of zs) {
          for (const yy of ys) {
            const row = zz + yy;
            sum += trail[row + left] + trail[row + x] + trail[row + right];
          }
        }
        const here = z * plane + y * size + x;
        scratch[here] = (trail[here] * keep + (sum / 27) * params.diffuse) * fade;
      }
    }
  }
  sim.trail = scratch;
  sim.scratch = trail;
}

/** Where and which way the agents start */
export type Spawn3D = 'random' | 'sphere-in';

/**
 * Places the agents.
 *
 * @param sim  Box to fill
 * @param kind `random`: anywhere, any direction. `sphere-in`: on a sphere, facing its center
 */
export function spawn3D(sim: Sim3D, kind: Spawn3D): void {
  const { size, position, forward, up, random } = sim;
  const center = size / 2;
  for (let i = 0; i < agentCount(sim); i++) {
    const p = i * 3;
    const dir = randomUnit(random);
    let f: Vec;
    if (kind === 'sphere-in') {
      const radius = size * 0.38;
      position[p] = center + dir[0] * radius;
      position[p + 1] = center + dir[1] * radius;
      position[p + 2] = center + dir[2] * radius;
      f = [-dir[0], -dir[1], -dir[2]];
    } else {
      position[p] = random() * size;
      position[p + 1] = random() * size;
      position[p + 2] = random() * size;
      f = randomUnit(random);
    }
    // Any direction at a right angle to the heading works as "up"
    const helper: Vec = Math.abs(f[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = leftOf(helper, f);
    normalizeInto(forward, p, f);
    normalizeInto(up, p, u);
  }
  sim.trail.fill(0);
  sim.steps = 0;
}

/** A random direction, evenly spread over the sphere */
function randomUnit(random: () => number): Vec {
  const z = random() * 2 - 1;
  const a = random() * Math.PI * 2;
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(a), r * Math.sin(a), z];
}

/** Trail at the voxel an agent stands on. The screen uses it to color the points */
export function trailAtAgent(sim: Sim3D, i: number): number {
  const p = i * 3;
  return sense(sim, sim.position[p], sim.position[p + 1], sim.position[p + 2]);
}
