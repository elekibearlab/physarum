import { useEffect, useRef, type RefObject } from 'react';
import { spawn3D, step3D, type Sim3D, type Spawn3D } from '@/core/physarum3d';
import { createAgentPoints } from './agentPoints';
import { createStage3D } from './createStage';
import type { Sim3DSceneHandle, Sim3DSceneOptions } from '../types';

/** How often (seconds) the numbers on the panel are updated */
const STATS_INTERVAL = 0.5;

/**
 * Makes a Three.js scene on the canvas and moves the slime in the box, one step per drawn frame.
 * The box changes every step, so it is in a ref, not in React state.
 *
 * @param canvasRef Canvas to draw on
 * @param sim       Box with agents already placed. The view keeps it for its whole life
 * @param spawn     How to place the agents again on restart
 * @param options   Play state, numbers and display
 */
export function useSimScene3D(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  sim: Sim3D,
  spawn: Spawn3D,
  options: Sim3DSceneOptions,
): Sim3DSceneHandle {
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const zoomRef = useRef<(scale: number) => void>(() => {});

  const handleRef = useRef<Sim3DSceneHandle>({
    restart: () => spawn3D(sim, spawn),
    zoom: (scale) => zoomRef.current(scale),
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const stage = createStage3D(canvas, sim.size);
    const agents = createAgentPoints(sim);
    stage.scene.add(agents.points);
    zoomRef.current = stage.zoom;

    const observer = new ResizeObserver(([entry]) =>
      stage.resize(entry.contentRect.width, entry.contentRect.height),
    );
    observer.observe(canvas);

    let frame = 0;
    let last = performance.now();
    let sinceStats = 0;
    let frames = 0;
    const loop = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      const { running, autoRotate, params, palette, onStats } = optionsRef.current;
      if (running) {
        step3D(sim, params);
      }
      stage.controls.autoRotate = autoRotate;
      frames++;
      sinceStats += delta;
      if (sinceStats >= STATS_INTERVAL) {
        onStats({ steps: sim.steps, agents: sim.position.length / 3, fps: frames / sinceStats });
        frames = 0;
        sinceStats = 0;
      }
      agents.update(sim, palette);
      stage.render();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage.scene.remove(agents.points);
      agents.dispose();
      stage.dispose();
    };
  }, [canvasRef, sim]);

  return handleRef.current;
}
