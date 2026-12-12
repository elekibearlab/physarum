import { describe, expect, it } from 'vitest';
import { DEFAULT_PARAMS } from '@/core/params';
import { createSim3D, sensorDirections, spawn3D, step3D } from '@/core/physarum3d';
import { createRandom } from '@/core/random';

describe('physarum3d', () => {
  it('reads five directions, all length 1, the side ones tilted by the sensor angle', () => {
    const dirs = sensorDirections([1, 0, 0], [0, 1, 0], Math.PI / 4);
    expect(dirs).toHaveLength(5);
    for (const d of dirs) {
      expect(Math.hypot(...d)).toBeCloseTo(1);
    }
    for (const d of dirs.slice(1)) {
      expect(d[0]).toBeCloseTo(Math.cos(Math.PI / 4));
    }
  });

  it('keeps heading and up at a right angle after many steps', () => {
    const sim = createSim3D(16, 200, createRandom(1));
    spawn3D(sim, 'random');
    for (let i = 0; i < 30; i++) {
      step3D(sim, DEFAULT_PARAMS);
    }
    for (let i = 0; i < 200; i++) {
      const p = i * 3;
      const dot =
        sim.forward[p] * sim.up[p] +
        sim.forward[p + 1] * sim.up[p + 1] +
        sim.forward[p + 2] * sim.up[p + 2];
      expect(Math.abs(dot)).toBeLessThan(1e-3);
    }
  });

  it('leaves trail where the agents walk', () => {
    const sim = createSim3D(16, 50, createRandom(2));
    spawn3D(sim, 'sphere-in');
    step3D(sim, DEFAULT_PARAMS);
    expect(sim.trail.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
  });
});
