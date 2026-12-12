import type { Params } from '@/core/params';
import type { Palette } from '@/shared/palette';

/** Numbers shown on screen. Sent a few times a second */
export type Sim3DStats = {
  steps: number;
  agents: number;
  fps: number;
};

/** What is drawn: the agents as points, or the trail as a surface */
export type View3D = 'points' | 'mesh';

/** Lets other code control the scene. Passed to Physarum3D through a React ref */
export type Sim3DSceneHandle = {
  /** Places the agents again and clears the trail */
  restart: () => void;
  /** Moves one step */
  step: () => void;
  /** Wipes the trail but keeps the agents where they are */
  clear: () => void;
  zoom: (scale: number) => void;
};

export type Sim3DSceneOptions = {
  running: boolean;
  autoRotate: boolean;
  params: Params;
  palette: Palette;
  view: View3D;
  /** Trail amount where the surface is drawn, in the mesh view */
  threshold: number;
  onStats: (stats: Sim3DStats) => void;
};
