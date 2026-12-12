import type { Params } from '@/core/params';
import type { Preset } from '@/data/presets';
import { Button, ButtonGrid, ButtonRow, Section, Select, Slider, Stats } from '@/ui';
import { t } from '@/shared/i18n';
import { PALETTES, type Palette } from '@/shared/palette';
import type { BoardChoice, Display, SimStats } from '../types';

type Props = {
  presets: Preset[];
  presetId: string;
  running: boolean;
  /** Steps per frame */
  speed: number;
  boards: BoardChoice[];
  boardId: string;
  seed: number;
  params: Params;
  display: Display;
  stats: SimStats;
  onPresetChange: (id: string) => void;
  onToggleRunning: () => void;
  onStep: () => void;
  onSpeedChange: (speed: number) => void;
  onBoardChange: (id: string) => void;
  onSeedChange: (seed: number) => void;
  onParamsChange: (params: Params) => void;
  onRestart: () => void;
  onClear: () => void;
  onDisplayChange: (display: Display) => void;
};

/** Shows angles in degrees, which are easier to picture than radians */
const degrees = (radians: number) => `${Math.round((radians * 180) / Math.PI)}°`;

/**
 * The control panel on the right. From the top: "Playback", "Behaviors", "Numbers", "Field", "Display".
 * Start again and Clear trail sit under Play, since they are pressed as often as it
 *
 * @param props.presets         Behaviors to choose from
 * @param props.presetId        Selected behavior
 * @param props.running         Whether it is playing
 * @param props.speed           Steps per frame
 * @param props.boards          Field sizes to choose from
 * @param props.boardId         Current field size
 * @param props.seed            Seed for the starting positions
 * @param props.params          Sensor, turning, trail and fading numbers
 * @param props.display         How the trail looks
 * @param props.stats           Step count and frame rate
 * @param props.onPresetChange  Changes the behavior
 * @param props.onToggleRunning Plays or stops
 * @param props.onStep          Moves one frame
 * @param props.onSpeedChange   Changes the steps per frame
 * @param props.onBoardChange   Changes the field size
 * @param props.onSeedChange    Changes the seed
 * @param props.onParamsChange  Changes a number
 * @param props.onRestart       Puts the agents back at the start
 * @param props.onClear         Wipes the trail but keeps the agents where they are
 * @param props.onDisplayChange Changes how the trail looks
 */
export function ControlPanel(props: Props) {
  const setParam = (key: keyof Params) => (value: number) =>
    props.onParamsChange({ ...props.params, [key]: value });

  return (
    <>
      <Section title={t({ ja: '再生', en: 'Playback' })}>
        <ButtonRow>
          <Button onClick={props.onToggleRunning} active={props.running} title="Space">
            {props.running ? t({ ja: '■ 停止', en: '■ Stop' }) : t({ ja: '▶ 再生', en: '▶ Play' })}
          </Button>
          <Button onClick={props.onStep} title="→">
            {t({ ja: '1コマ', en: 'Step' })}
          </Button>
        </ButtonRow>
        <ButtonRow>
          <Button onClick={props.onRestart} title="R">
            {t({ ja: 'まき直す', en: 'Start again' })}
          </Button>
          <Button onClick={props.onClear} title="C">
            {t({ ja: '跡を消す', en: 'Clear trail' })}
          </Button>
        </ButtonRow>
        <Slider
          label={t({ ja: '速さ', en: 'Speed' })}
          value={props.speed}
          min={1}
          max={6}
          format={(value) => t({ ja: `${value} 回/コマ`, en: `${value}/frame` })}
          onChange={props.onSpeedChange}
        />
        <Stats
          steps={props.stats.steps}
          countLabel={{ ja: '粘菌', en: 'Agents' }}
          count={props.stats.agents}
          fps={props.stats.fps}
        />
      </Section>

      <Section title={t({ ja: '動き方', en: 'Behaviors' })}>
        <ButtonGrid>
          {props.presets.map((preset, i) => (
            <Button
              key={preset.id}
              onClick={() => props.onPresetChange(preset.id)}
              active={preset.id === props.presetId}
              title={String(i + 1)}
            >
              {t(preset.name)}
            </Button>
          ))}
        </ButtonGrid>
      </Section>

      <Section title={t({ ja: '数値', en: 'Numbers' })}>
        <Slider
          label={t({ ja: 'センサーの角度', en: 'Sensor angle' })}
          value={props.params.sensorAngle}
          min={0.1}
          max={1.5}
          step={0.05}
          format={degrees}
          onChange={setParam('sensorAngle')}
        />
        <Slider
          label={t({ ja: 'センサーの距離', en: 'Sensor distance' })}
          value={props.params.sensorDistance}
          min={2}
          max={24}
          onChange={setParam('sensorDistance')}
        />
        <Slider
          label={t({ ja: '回転角', en: 'Turn angle' })}
          value={props.params.turnAngle}
          min={0.05}
          max={1.5}
          step={0.05}
          format={degrees}
          onChange={setParam('turnAngle')}
        />
        <Slider
          label={t({ ja: '歩幅', en: 'Step size' })}
          value={props.params.stepSize}
          min={0.3}
          max={3}
          step={0.1}
          format={(value) => value.toFixed(1)}
          onChange={setParam('stepSize')}
        />
        <Slider
          label={t({ ja: '残す量', en: 'Deposit' })}
          value={props.params.deposit}
          min={1}
          max={20}
          step={0.5}
          format={(value) => value.toFixed(1)}
          onChange={setParam('deposit')}
        />
        <Slider
          label={t({ ja: '薄れる割合', en: 'Decay' })}
          value={props.params.decay}
          min={0.01}
          max={0.4}
          step={0.01}
          format={(value) => value.toFixed(2)}
          onChange={setParam('decay')}
        />
        <Slider
          label={t({ ja: '広がる割合', en: 'Diffuse' })}
          value={props.params.diffuse}
          min={0}
          max={1}
          step={0.05}
          format={(value) => value.toFixed(2)}
          onChange={setParam('diffuse')}
        />
      </Section>

      <Section title={t({ ja: '盤面', en: 'Field' })}>
        <Select
          label={t({ ja: '大きさ', en: 'Size' })}
          value={props.boardId}
          onChange={props.onBoardChange}
        >
          {props.boards.map((choice) => (
            <option key={choice.id} value={choice.id}>
              {t(choice.name)} ({choice.width} × {choice.height})
            </option>
          ))}
        </Select>
        <Slider
          label={t({ ja: '種', en: 'Seed' })}
          value={props.seed}
          min={1}
          max={99}
          onChange={props.onSeedChange}
        />
      </Section>

      <Section title={t({ ja: '表示（動きには影響しない）', en: 'Display (visual only)' })}>
        <Select
          label={t({ ja: '色', en: 'Colors' })}
          value={props.display.palette}
          onChange={(palette) =>
            props.onDisplayChange({ ...props.display, palette: palette as Palette })
          }
        >
          {PALETTES.map((palette) => (
            <option key={palette.id} value={palette.id}>
              {t(palette.name)}
            </option>
          ))}
        </Select>
      </Section>
    </>
  );
}
