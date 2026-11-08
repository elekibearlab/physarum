import type { Params } from '@/core/params';
import type { Sim } from '@/core/physarum';
import type { LocalizedText } from '@/shared/i18n';
import type { Palette } from '@/shared/palette';

/** Numbers shown on screen. Sent a few times a second, not every frame, so React doesn't re-render all the time */
export type SimStats = {
  steps: number;
  agents: number;
  /** Frames drawn per second. Shows how heavy the work is on the CPU */
  fps: number;
};

/** A field size to choose from on the panel */
export type BoardChoice = {
  id: string;
  name: LocalizedText;
  width: number;
  height: number;
};

/** Lets other code control the scene. Passed to Physarum2D through a React ref */
export type SimSceneHandle = {
  /** Moves forward one frame (`speed` steps) */
  step: () => void;
  /** Replaces the field and sets the step count back to 0 */
  load: (sim: Sim) => void;
};

/** How the trail looks. None of it changes how the slime moves */
export type Display = {
  palette: Palette;
};

export type SimSceneOptions = {
  /** Whether the slime moves on its own */
  running: boolean;
  /** Steps per frame (1/60 s) */
  speed: number;
  params: Params;
  display: Display;
  onStats: (stats: SimStats) => void;
};
