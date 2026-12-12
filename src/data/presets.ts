import { DEFAULT_PARAMS, type Params } from '@/core/params';
import type { Spawn } from '@/core/physarum';
import type { LocalizedText } from '@/shared/i18n';
import type { Palette } from '@/shared/palette';

/**
 * A named behavior: where the agents start and how they sense and turn.
 * Only the sensor angle, the turning angle and the starting layout change the look much;
 * the rest stay at the defaults.
 */
export type Preset = {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  /** Colors that suit the pattern. Choosing the preset selects them, and the menu can still change them */
  palette: Palette;
  spawn: Spawn;
  /** Agents per 1000 cells, so a bigger field gets more agents and looks the same */
  density: number;
  params: Partial<Params>;
  /** Steps per frame when this preset is chosen */
  speed: number;
};

export const FIRST_SEED = 3;

export const PRESETS: Preset[] = [
  {
    id: 'network',
    name: { ja: '網目', en: 'Network' },
    description: {
      ja: '散らばった粘菌が、しだいに網の目のような道にまとまっていく',
      en: 'Scattered slime pulls itself into a web of veins',
    },
    palette: 'slime',
    spawn: 'random',
    density: 150,
    params: {},
    speed: 1,
  },
  {
    id: 'ring',
    name: { ja: '輪', en: 'Ring' },
    description: {
      ja: '輪に並べた粘菌は、前を行く仲間の跡を追って輪を保つ。餌を置くと崩れる',
      en: 'Slime on a ring follows the trail of the one ahead and keeps the ring. Drop food and it breaks',
    },
    palette: 'cyber',
    spawn: 'ring-in',
    density: 120,
    params: { sensorAngle: 0.5, turnAngle: 0.5 },
    speed: 1,
  },
  {
    id: 'bloom',
    name: { ja: '外側へ', en: 'Bloom' },
    description: {
      ja: '中心から外へ、枝を伸ばすように広がる',
      en: 'It spreads out from the center, reaching like branches',
    },
    palette: 'mycelium',
    spawn: 'center',
    density: 150,
    params: { sensorAngle: 0.9, turnAngle: 0.5, sensorDistance: 16, decay: 0.12 },
    speed: 1,
  },
  {
    id: 'cells',
    name: { ja: '細胞', en: 'Cells' },
    description: {
      ja: '広いセンサーの角度で、丸い膜のような模様になる',
      en: 'A wide view and sharp turns give round, membrane-like shapes',
    },
    palette: 'cyber',
    spawn: 'random',
    density: 200,
    params: { sensorAngle: 1, turnAngle: 0.4, sensorDistance: 7 },
    speed: 1,
  },
  {
    id: 'veins',
    name: { ja: '細い筋', en: 'Fine veins' },
    description: {
      ja: 'センサーの角度を狭くすると、細くてまっすぐな筋が走る',
      en: 'A narrow view makes thin, straight veins',
    },
    palette: 'mono',
    spawn: 'random',
    density: 120,
    params: { sensorAngle: 0.3, turnAngle: 0.25, sensorDistance: 14, decay: 0.05 },
    speed: 1,
  },
];

export const FIRST_PRESET = PRESETS[0];

/**
 * Numbers for a preset: the defaults with the preset's changes on top.
 *
 * @param preset Which preset
 */
export function paramsFor(preset: Preset): Params {
  return { ...DEFAULT_PARAMS, ...preset.params };
}
