import type { Params } from '@/core/params';
import type { Palette } from '@/shared/palette';

/** Numbers shown on screen. Sent a few times a second */
export type Sim3DStats = {
  steps: number;
  agents: number;
  fps: number;
};

/** Lets other code control the scene. Passed to Physarum3D through a React ref */
export type Sim3DSceneHandle = {
  /** Places the agents again and clears the trail */
  restart: () => void;
  zoom: (scale: number) => void;
};

export type Sim3DSceneOptions = {
  running: boolean;
  autoRotate: boolean;
  params: Params;
  palette: Palette;
  onStats: (stats: Sim3DStats) => void;
};
