import { DEFAULT_PARAMS, type Params } from '@/core/params';
import type { Spawn3D } from '@/core/physarum3d';
import type { LocalizedText } from '@/shared/i18n';
import type { Palette } from '@/shared/palette';

/** A named 3D behavior: where the agents start and the numbers that differ from the defaults */
export type Preset3D = {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  palette: Palette;
  spawn: Spawn3D;
  params: Partial<Params>;
};

/** Voxels along each edge of the box. The 3 × 3 × 3 blur visits every voxel each step, so the box stays small */
export const BOX_SIZE = 64;
/** Number of agents */
export const AGENT_COUNT_3D = 40000;
export const FIRST_SEED_3D = 3;

/**
 * Numbers that keep a web in the box. With the 2D numbers the paths keep merging in 3D
 * until only a few thick straight tubes are left, so the trail fades faster and the sensors look closer
 */
const NETWORK_3D: Partial<Params> = {
  sensorAngle: 0.8,
  sensorDistance: 3,
  turnAngle: 0.5,
  deposit: 1,
  decay: 0.3,
  diffuse: 0.3,
};

export const PRESETS_3D: Preset3D[] = [
  {
    id: 'network',
    name: { ja: '立体の網目', en: '3D network' },
    description: {
      ja: '箱の中に散らばった粘菌が、立体の網目にまとまっていく',
      en: 'Slime scattered in a box pulls itself into a web in 3D',
    },
    palette: 'slime',
    spawn: 'random',
    params: NETWORK_3D,
  },
  {
    id: 'sphere',
    name: { ja: '球から内へ', en: 'Sphere in' },
    description: {
      ja: '球の表面に並べて、中心へ向けて始める',
      en: 'Starts on a sphere, facing its center',
    },
    palette: 'cyber',
    spawn: 'sphere-in',
    params: NETWORK_3D,
  },
];

export const FIRST_PRESET_3D = PRESETS_3D[0];

/** Numbers for a 3D preset: the defaults with the preset's changes on top */
export function paramsFor3D(preset: Preset3D): Params {
  return { ...DEFAULT_PARAMS, ...preset.params };
}
