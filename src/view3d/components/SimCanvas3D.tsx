import { useImperativeHandle, useRef, type Ref } from 'react';
import type { Sim3D, Spawn3D } from '@/core/physarum3d';
import { useSimScene3D } from '../scene/useSimScene3D';
import type { Sim3DSceneHandle, Sim3DSceneOptions } from '../types';
import styles from './styles.module.css';

type Props = Sim3DSceneOptions & {
  ref: Ref<Sim3DSceneHandle>;
  sim: Sim3D;
  spawn: Spawn3D;
};

/**
 * Canvas for the box. It fills its parent. Dragging turns the camera.
 *
 * @param props.ref   Gets commands: restart, step, clear, zoom
 * @param props.sim   Box with the agents
 * @param props.spawn How to place the agents on restart
 */
export function SimCanvas3D({ ref, sim, spawn, ...options }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useSimScene3D(canvasRef, sim, spawn, options);
  useImperativeHandle(ref, () => handle, [handle]);
  return <canvas ref={canvasRef} className={styles.canvas} />;
}
