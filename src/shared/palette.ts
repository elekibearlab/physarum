import type { LocalizedText } from './i18n';

/**
 * Colors for the amount of trail. The screen uses them.
 * This file does not import three; the screen turns the table into a texture.
 */
export type Palette = 'slime' | 'cyber' | 'mycelium' | 'mono';

/**
 * Trail that gets the last color. Trail piles up where agents cross, so it can be far above 1;
 * past this amount the color stays at its brightest
 */
const VALUE_RANGE = 70;

/** Colors from no trail (0) to the most trail (1). sRGB, 0–255 */
const STOPS: Record<Palette, [number, [number, number, number]][]> = {
  // Yellow slime mold (Physarum polycephalum): dark soil, amber, then the yellow of the thick veins
  slime: [
    [0, [5, 7, 15]],
    [0.25, [70, 38, 8]],
    [0.55, [214, 140, 18]],
    [0.85, [255, 226, 70]],
    [1, [255, 252, 220]],
  ],
  // Magenta to cyan: the glowing network of a sci-fi city map
  cyber: [
    [0, [5, 7, 15]],
    [0.3, [90, 16, 120]],
    [0.6, [235, 40, 150]],
    [0.85, [60, 220, 255]],
    [1, [235, 255, 255]],
  ],
  // Pale green threads, like the fungus under bark
  mycelium: [
    [0, [5, 7, 15]],
    [0.3, [14, 60, 40]],
    [0.65, [90, 200, 120]],
    [1, [230, 255, 225]],
  ],
  mono: [
    [0, [0, 0, 0]],
    [1, [255, 255, 255]],
  ],
};

/** Palettes in the menu */
export const PALETTES: { id: Palette; name: LocalizedText }[] = [
  { id: 'slime', name: { ja: '黄色い粘菌', en: 'Yellow slime' } },
  { id: 'cyber', name: { ja: 'サイバー', en: 'Cyber' } },
  { id: 'mycelium', name: { ja: '菌糸', en: 'Mycelium' } },
  { id: 'mono', name: { ja: '白黒', en: 'Black and white' } },
];

/** Number of entries in a table. One per byte value, so a texture can use it as it is */
export const TABLE_SIZE = 256;

/**
 * Makes a table of colors, so drawing does not blend colors for every cell.
 *
 * @param palette Which colors
 * @returns r, g, b (0–255, sRGB) for entry 0 … TABLE_SIZE − 1, side by side
 */
export function paletteTable(palette: Palette): Uint8Array {
  const stops = STOPS[palette];
  const table = new Uint8Array(TABLE_SIZE * 3);
  for (let i = 0; i < TABLE_SIZE; i++) {
    const t = i / (TABLE_SIZE - 1);
    const upper = stops.findIndex(([at]) => at >= t);
    const [toAt, to] = stops[upper];
    const [fromAt, from] = stops[Math.max(upper - 1, 0)];
    const mix = toAt === fromAt ? 1 : (t - fromAt) / (toAt - fromAt);
    for (let c = 0; c < 3; c++) {
      table[i * 3 + c] = Math.round(from[c] + (to[c] - from[c]) * mix);
    }
  }
  return table;
}

/**
 * Which table entry an amount of trail uses. The square root lifts faint trails,
 * so thin side branches stay visible next to the thick ones.
 *
 * @param trail Amount of trail
 */
export function tableIndex(trail: number): number {
  const level = Math.sqrt(Math.max(trail, 0) / VALUE_RANGE);
  return Math.min(TABLE_SIZE - 1, Math.floor(level * (TABLE_SIZE - 1)));
}
