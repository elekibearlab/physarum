import { DoubleSide, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';
import type { Sim3D } from '@/core/physarum3d';
import type { Palette } from '@/shared/palette';

/**
 * Most triangles the surface can have. The busiest web measured used about 72,000 (threshold 1, step 100);
 * past this the rest of the surface is cut off instead of the buffers growing
 */
const MAX_TRIANGLES = 150000;
/**
 * How many times the trail is blurred before the surface is made. The trail is spotty voxel by voxel,
 * and a surface through it straight looks bumpy. One pass rounds it off; two also widen every tube by about a voxel
 */
const SMOOTH_PASSES = 1;

/**
 * Blurs a box of values with weights 1-2-1 along x, then y, then z (wrapping at the edges, like the box).
 * Three short passes are much cheaper than one 3 × 3 × 3 blur and give a rounder result.
 *
 * @param values Box to blur, changed in place. Index = (z × size + y) × size + x
 * @param temp   Same length as values, for work
 * @param size   Voxels along each edge
 */
function smooth(values: Float32Array, temp: Float32Array, size: number): void {
  for (const stride of [1, size, size * size]) {
    // Walk every line along this axis: `base` is its first voxel, the voxels are `stride` apart
    const span = stride * size;
    for (let block = 0; block < values.length; block += span) {
      for (let offset = 0; offset < stride; offset++) {
        const base = block + offset;
        const last = base + span - stride;
        // The neighbors wrap: the first voxel's "before" is the last one, and the other way round
        let before = values[last];
        let here = values[base];
        for (let i = base; i <= last; i += stride) {
          const after = i === last ? values[base] : values[i + stride];
          temp[i] = (before + 2 * here + after) * 0.25;
          before = here;
          here = after;
        }
      }
    }
    values.set(temp);
  }
}

/**
 * One color for the surface in each palette (sRGB, 0–255). Picked by eye rather than taken from the palette table:
 * the tubes are lit, so a mid color of the table looks dull, and "cyber" changes from magenta to cyan along its table
 */
const SURFACE_COLORS: Record<Palette, [number, number, number]> = {
  slime: [240, 200, 60],
  cyber: [165, 70, 235],
  mycelium: [120, 215, 140],
  mono: [225, 225, 230],
};

/**
 * Draws the trail in the box as a surface: the boundary where the trail is exactly `threshold`
 * (an isosurface), made with marching cubes after blurring the trail a little. Paths with more trail than that turn into tubes.
 *
 * Unlike the points, this draws the trail itself, not the agents.
 * MarchingCubes leaves out the outermost voxels of its field, so the trail is copied in with one extra
 * voxel around it, taken from the opposite side (the box wraps). Without this, paths near the walls vanish.
 *
 * @param size Voxels along each edge of the box
 */
export function createTrailMesh(size: number) {
  const material = new MeshStandardMaterial({ roughness: 0.45, metalness: 0.1, side: DoubleSide });
  // It makes surfaces only for cells 1 … n − 3, so n = size + 3 covers every voxel of the box after the shift by 1
  const padded = size + 3;
  const surface = new MarchingCubes(padded, material, false, false, MAX_TRIANGLES);
  // It builds the surface in −1 … 1, so scale it to one unit per voxel.
  // Padded cell p is voxel p − 1, whose center is at p − 0.5 − size / 2 like the points; the scaled cell is at p − padded / 2
  surface.scale.setScalar(padded / 2);
  surface.position.setScalar(1);
  const blurred = new Float32Array(size * size * size);
  const temp = new Float32Array(size * size * size);
  const wrap = (p: number) => (p - 1 + size) % size;

  return {
    mesh: surface,
    /** Builds the surface again from the trail. It visits every voxel, so call it only when it is shown */
    update: (sim: Sim3D, palette: Palette, threshold: number) => {
      const [r, g, b] = SURFACE_COLORS[palette];
      material.color.setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
      blurred.set(sim.trail);
      for (let pass = 0; pass < SMOOTH_PASSES; pass++) {
        smooth(blurred, temp, size);
      }
      // MarchingCubes indexes its field the same way as the box: (z × n + y) × n + x
      const field = surface.field;
      for (let z = 0; z < padded; z++) {
        const fromZ = wrap(z) * size;
        for (let y = 0; y < padded; y++) {
          const from = (fromZ + wrap(y)) * size;
          const to = (z * padded + y) * padded;
          for (let x = 0; x < padded; x++) {
            field[to + x] = blurred[from + wrap(x)];
          }
        }
      }
      // It caches normals and clears the cache only in reset(), which would also clear the field.
      // The trail changes every time, so clear the cache here or the lighting stays from the first surface
      surface.normal_cache.fill(0);
      surface.isolation = threshold;
      surface.update();
    },
    dispose: () => {
      surface.geometry.dispose();
      material.dispose();
    },
  };
}
