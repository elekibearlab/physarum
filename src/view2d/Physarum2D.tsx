import { useRef, useState } from 'react';
import { createRandom } from '@/core/random';
import { createSim, spawn } from '@/core/physarum';
import { FIRST_PRESET, FIRST_SEED, paramsFor, PRESETS, type Preset } from '@/data/presets';
import { Workspace } from '@/ui';
import { t } from '@/shared/i18n';
import { useKeyboardShortcuts } from '@/shared/useKeyboardShortcuts';
import type { BoardChoice, Display, SimSceneHandle, SimStats } from './types';
import { SimCanvas } from './components/SimCanvas';
import { ControlPanel } from './components/ControlPanel';

/**
 * Field sizes to choose from. All 16:9, the same shape as the video.
 * The number of agents follows the size, so a bigger field looks the same, only bigger
 */
const BOARDS: BoardChoice[] = [
  { id: 's', name: { ja: '小さい', en: 'Small' }, width: 256, height: 144 },
  { id: 'm', name: { ja: 'ふつう', en: 'Medium' }, width: 384, height: 216 },
  { id: 'l', name: { ja: '大きい', en: 'Large' }, width: 512, height: 288 },
];
const DEFAULT_BOARD = BOARDS[1];

/** Makes a field with the agents of a preset placed with the seed */
function makeSim(preset: Preset, board: BoardChoice, seed: number) {
  const count = Math.round(((board.width * board.height) / 1000) * preset.density);
  const sim = createSim(board.width, board.height, count, createRandom(seed));
  spawn(sim, preset.spawn);
  return sim;
}

/**
 * The screen. It keeps the numbers, play state and display in state, and builds the canvas and panel.
 */
export function Physarum2D() {
  const sceneRef = useRef<SimSceneHandle>(null);
  const [preset, setPreset] = useState(FIRST_PRESET);
  const [params, setParams] = useState(() => paramsFor(FIRST_PRESET));
  const [board, setBoard] = useState(DEFAULT_BOARD);
  const [seed, setSeed] = useState(FIRST_SEED);
  // A new field size makes a new canvas, so keep the first field for it
  const [initialSim, setInitialSim] = useState(() =>
    makeSim(FIRST_PRESET, DEFAULT_BOARD, FIRST_SEED),
  );
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(FIRST_PRESET.speed);
  const [display, setDisplay] = useState<Display>({ palette: FIRST_PRESET.palette });
  const [stats, setStats] = useState<SimStats>({ steps: 0, agents: initialSim.x.length, fps: 0 });

  const actions = {
    choosePreset: (next: Preset) => {
      // Each behavior starts from its own numbers, colors and layout, so what you see doesn't depend on what was chosen before
      setPreset(next);
      setSpeed(next.speed);
      setParams(paramsFor(next));
      setDisplay({ palette: next.palette });
      sceneRef.current?.load(makeSim(next, board, seed));
    },
    toggleRunning: () => setRunning((value) => !value),
    step: () => {
      // Auto play while stepping one frame at a time is confusing, so stop it
      setRunning(false);
      sceneRef.current?.step();
    },
    restart: () => sceneRef.current?.load(makeSim(preset, board, seed)),
    changeSeed: (next: number) => {
      setSeed(next);
      sceneRef.current?.load(makeSim(preset, board, next));
    },
    /** Starts again with no trail: the same layout, but the slime has to find its way from scratch */
    clear: () => sceneRef.current?.load(makeSim(preset, board, seed)),
    /** Makes a new canvas with a new field, for a new size */
    rebuild: (next: BoardChoice) => {
      setBoard(next);
      setInitialSim(makeSim(preset, next, seed));
    },
  };

  useKeyboardShortcuts({
    Space: actions.toggleRunning,
    ArrowRight: actions.step,
    KeyR: actions.restart,
    // 1–5 pick a behavior
    ...Object.fromEntries(
      PRESETS.map((item, i) => [`Digit${i + 1}`, () => actions.choosePreset(item)]),
    ),
  });

  return (
    <Workspace
      caption={
        <>
          <h2>{t(preset.name)}</h2>
          <p>
            {t(preset.description)}
            {t({ ja: ' · ドラッグで餌を置ける', en: ' · drag to drop food' })}
          </p>
        </>
      }
      panel={
        <ControlPanel
          presets={PRESETS}
          presetId={preset.id}
          running={running}
          speed={speed}
          boards={BOARDS}
          boardId={board.id}
          seed={seed}
          params={params}
          display={display}
          stats={stats}
          onPresetChange={(id) => actions.choosePreset(PRESETS.find((item) => item.id === id)!)}
          onToggleRunning={actions.toggleRunning}
          onStep={actions.step}
          onSpeedChange={setSpeed}
          onBoardChange={(id) => actions.rebuild(BOARDS.find((item) => item.id === id)!)}
          onSeedChange={actions.changeSeed}
          onParamsChange={setParams}
          onRestart={actions.restart}
          onClear={actions.clear}
          onDisplayChange={setDisplay}
        />
      }
    >
      {/* A new field size changes the texture and the camera, so change the key to make a new scene */}
      <SimCanvas
        key={board.id}
        ref={sceneRef}
        initialSim={initialSim}
        running={running}
        speed={speed}
        params={params}
        display={display}
        onStats={setStats}
      />
    </Workspace>
  );
}
