import { useRef, useState } from 'react';
import { createRandom } from '@/core/random';
import { createSim3D, spawn3D } from '@/core/physarum3d';
import {
  AGENT_COUNT_3D,
  BOX_SIZE,
  FIRST_PRESET_3D,
  FIRST_SEED_3D,
  paramsFor3D,
  PRESETS_3D,
  type Preset3D,
} from '@/data/presets3d';
import { Workspace } from '@/ui';
import { t } from '@/shared/i18n';
import { useKeyboardShortcuts } from '@/shared/useKeyboardShortcuts';
import type { Sim3DSceneHandle, Sim3DStats } from './types';
import { SimCanvas3D } from './components/SimCanvas3D';
import { ControlPanel } from './components/ControlPanel';

/** How much one press of zoom changes the camera distance */
const ZOOM_STEP = 1.25;

/** Makes a box with the agents of a preset placed */
function makeSim(preset: Preset3D) {
  const sim = createSim3D(BOX_SIZE, AGENT_COUNT_3D, createRandom(FIRST_SEED_3D));
  spawn3D(sim, preset.spawn);
  return sim;
}

/**
 * The 3D screen. The rules are the same as 2D; the field is a box and the agents are drawn as points.
 */
export function Physarum3D() {
  const sceneRef = useRef<Sim3DSceneHandle>(null);
  const [preset, setPreset] = useState(FIRST_PRESET_3D);
  const [sim, setSim] = useState(() => makeSim(FIRST_PRESET_3D));
  const [params, setParams] = useState(() => paramsFor3D(FIRST_PRESET_3D));
  const [palette, setPalette] = useState(FIRST_PRESET_3D.palette);
  const [running, setRunning] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [stats, setStats] = useState<Sim3DStats>({ steps: 0, agents: AGENT_COUNT_3D, fps: 0 });

  const actions = {
    choosePreset: (next: Preset3D) => {
      // Each behavior starts from its own numbers, colors and layout
      setPreset(next);
      setParams(paramsFor3D(next));
      setPalette(next.palette);
      setSim(makeSim(next));
      setRunning(true);
    },
    toggleRunning: () => setRunning((value) => !value),
    toggleRotate: () => setAutoRotate((value) => !value),
    restart: () => sceneRef.current?.restart(),
    zoomIn: () => sceneRef.current?.zoom(1 / ZOOM_STEP),
    zoomOut: () => sceneRef.current?.zoom(ZOOM_STEP),
  };

  useKeyboardShortcuts({
    Space: actions.toggleRunning,
    KeyR: actions.restart,
    KeyA: actions.toggleRotate,
    Equal: actions.zoomIn,
    NumpadAdd: actions.zoomIn,
    Minus: actions.zoomOut,
    NumpadSubtract: actions.zoomOut,
    ...Object.fromEntries(
      PRESETS_3D.map((item, i) => [`Digit${i + 1}`, () => actions.choosePreset(item)]),
    ),
  });

  return (
    <Workspace
      caption={
        <>
          <h2>{t(preset.name)}</h2>
          <p>
            {t(preset.description)}
            {t({
              ja: ` · ${BOX_SIZE}³ ボクセル`,
              en: ` · ${BOX_SIZE}³ voxels`,
            })}
          </p>
        </>
      }
      panel={
        <ControlPanel
          presets={PRESETS_3D}
          presetId={preset.id}
          running={running}
          autoRotate={autoRotate}
          params={params}
          palette={palette}
          stats={stats}
          onPresetChange={(id) => actions.choosePreset(PRESETS_3D.find((item) => item.id === id)!)}
          onToggleRunning={actions.toggleRunning}
          onToggleRotate={actions.toggleRotate}
          onRestart={actions.restart}
          onZoomIn={actions.zoomIn}
          onZoomOut={actions.zoomOut}
          onParamsChange={setParams}
          onPaletteChange={setPalette}
        />
      }
    >
      <SimCanvas3D
        ref={sceneRef}
        sim={sim}
        spawn={preset.spawn}
        running={running}
        autoRotate={autoRotate}
        params={params}
        palette={palette}
        onStats={setStats}
      />
    </Workspace>
  );
}
