/**
 * The numbers that decide how the slime behaves. Angles are in radians, lengths in cells.
 */
export type Params = {
  /** How far to the left and right of its heading an agent looks */
  sensorAngle: number;
  /** How far ahead an agent looks */
  sensorDistance: number;
  /** How much an agent turns in one step */
  turnAngle: number;
  /** How far an agent moves in one step */
  stepSize: number;
  /** Trail an agent leaves in the cell it stands on */
  deposit: number;
  /** Share of the trail that fades away every step (0–1) */
  decay: number;
  /** How much the trail spreads into the neighbors every step (0–1) */
  diffuse: number;
};

export const DEFAULT_PARAMS: Params = {
  sensorAngle: 0.78,
  sensorDistance: 9,
  turnAngle: 0.78,
  stepSize: 1,
  deposit: 5,
  decay: 0.1,
  diffuse: 0.5,
};
