import { describe, expect, it } from 'vitest';
import { createRandom } from '@/core/random';
import { DEFAULT_PARAMS } from '@/core/params';
import { addTrail, createSim, spawn, step, totalTrail } from '@/core/physarum';

function make(seed: number, count = 500) {
  const sim = createSim(64, 36, count, createRandom(seed));
  spawn(sim, 'random');
  return sim;
}

describe('physarum', () => {
  it('gives the same field for the same seed', () => {
    const a = make(1);
    const b = make(1);
    for (let i = 0; i < 30; i++) {
      step(a, DEFAULT_PARAMS);
      step(b, DEFAULT_PARAMS);
    }
    expect(a.trail).toEqual(b.trail);
    expect(a.x).toEqual(b.x);
  });

  it('keeps every agent inside the field', () => {
    const sim = make(2);
    for (let i = 0; i < 100; i++) {
      step(sim, DEFAULT_PARAMS);
    }
    expect(sim.x.every((x) => x >= 0 && x < sim.width)).toBe(true);
    expect(sim.y.every((y) => y >= 0 && y < sim.height)).toBe(true);
  });

  it('leaves exactly what the agents deposit when nothing fades', () => {
    const sim = make(3);
    step(sim, { ...DEFAULT_PARAMS, decay: 0 });
    expect(totalTrail(sim)).toBeCloseTo(500 * DEFAULT_PARAMS.deposit, 2);
  });

  it('keeps the total while spreading, because the blur wraps at the edges', () => {
    const sim = createSim(32, 18, 0, createRandom(1));
    addTrail(sim, 5, 5, 2, 1);
    const before = totalTrail(sim);
    step(sim, { ...DEFAULT_PARAMS, decay: 0, diffuse: 1 });
    expect(totalTrail(sim)).toBeCloseTo(before, 3);
  });

  it('fades the trail when there are no agents', () => {
    const sim = createSim(32, 18, 0, createRandom(1));
    addTrail(sim, 5, 5, 2, 1);
    const before = totalTrail(sim);
    step(sim, { ...DEFAULT_PARAMS, decay: 0.5 });
    expect(totalTrail(sim)).toBeCloseTo(before * 0.5, 3);
  });

  it('turns an agent toward a trail on its left', () => {
    const sim = createSim(64, 36, 1, createRandom(1));
    sim.x[0] = 20;
    sim.y[0] = 18;
    sim.angle[0] = 0;
    const params = { ...DEFAULT_PARAMS, sensorAngle: Math.PI / 2, sensorDistance: 6 };
    // Left of an agent facing +x is +y
    sim.trail[24 * sim.width + 20] = 5;
    step(sim, { ...params, decay: 0, diffuse: 0 });
    expect(sim.angle[0]).toBeGreaterThan(0);
  });

  it('wraps agents across the edge', () => {
    const sim = createSim(10, 10, 1, createRandom(1));
    sim.x[0] = 9.8;
    sim.y[0] = 5;
    sim.angle[0] = 0;
    step(sim, { ...DEFAULT_PARAMS, stepSize: 1 });
    expect(sim.x[0]).toBeCloseTo(0.8, 3);
  });

  it('starts every agent on the ring when spawned there', () => {
    const sim = createSim(100, 100, 200, createRandom(1));
    spawn(sim, 'ring-in');
    const distances = Array.from(sim.x, (x, i) => Math.hypot(x - 50, sim.y[i] - 50));
    expect(Math.min(...distances)).toBeGreaterThan(40);
  });
});
