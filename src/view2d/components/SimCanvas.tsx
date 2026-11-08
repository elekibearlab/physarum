import { useImperativeHandle, useRef, type Ref } from 'react';
import type { Sim } from '@/core/physarum';
import { useSimScene } from '../scene/useSimScene';
import type { SimSceneHandle, SimSceneOptions } from '../types';
import styles from './styles.module.css';

type Props = SimSceneOptions & {
  ref: Ref<SimSceneHandle>;
  initialSim: Sim;
};

/**
 * Canvas for the field. It fills its parent. Dragging on it drops food.
 *
 * @param props.ref          Gets commands: replace the field, move one frame
 * @param props.initialSim Field at the start
 * @param props.running      Whether the slime moves on its own
 * @param props.speed        Steps per frame
 * @param props.params       Sensor, turning, trail and fading numbers
 * @param props.display      How the field looks
 * @param props.onStats      Gets the step count and frame rate
 */
export function SimCanvas({ ref, initialSim, ...options }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useSimScene(canvasRef, initialSim, options);
  useImperativeHandle(ref, () => handle, [handle]);
  return <canvas ref={canvasRef} className={styles.canvas} />;
}
