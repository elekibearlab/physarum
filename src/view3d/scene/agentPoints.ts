import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, PointsMaterial } from 'three';
import { agentCount, trailAtAgent, type Sim3D } from '@/core/physarum3d';
import { paletteTable, tableIndex, type Palette } from '@/shared/palette';

/** Point size in world units (voxels) */
const POINT_SIZE = 0.9;
/** How bright one point is. Points add up where they overlap, so each one alone is faint */
const POINT_OPACITY = 0.25;

/**
 * Draws every agent as one glowing point.
 *
 * The trail in the box is not drawn. Agents gather where the trail is strong,
 * so the crowd of points already shows the shape of the paths.
 * THREE.Points draws all the points in one call, and additive blending makes
 * places where many points overlap brighter.
 *
 * @param sim Box with the agents. The number of agents must not change
 */
export function createAgentPoints(sim: Sim3D) {
  const count = agentCount(sim);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  const material = new PointsMaterial({
    size: POINT_SIZE,
    vertexColors: true,
    transparent: true,
    opacity: POINT_OPACITY,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const points = new Points(geometry, material);
  let table = paletteTable('slime');
  let tablePalette: Palette = 'slime';

  return {
    points,
    /** Copies positions and colors from the simulation */
    update: (current: Sim3D, palette: Palette) => {
      if (palette !== tablePalette) {
        table = paletteTable(palette);
        tablePalette = palette;
      }
      const half = current.size / 2;
      for (let i = 0; i < count; i++) {
        const p = i * 3;
        // The box is drawn centered on the origin
        positions[p] = current.position[p] - half;
        positions[p + 1] = current.position[p + 1] - half;
        positions[p + 2] = current.position[p + 2] - half;
        // Color by the trail under the agent, so busy paths look brighter than lone agents
        const c = Math.max(tableIndex(trailAtAgent(current, i)), 90) * 3;
        colors[p] = table[c] / 255;
        colors[p + 1] = table[c + 1] / 255;
        colors[p + 2] = table[c + 2] / 255;
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
