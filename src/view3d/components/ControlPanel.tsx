import type { Params } from '@/core/params';
import type { Preset3D } from '@/data/presets3d';
import { Button, ButtonGrid, ButtonRow, Section, Select, Slider, Stats } from '@/ui';
import { t } from '@/shared/i18n';
import { PALETTES, type Palette } from '@/shared/palette';
import type { Sim3DStats } from '../types';

type Props = {
  presets: Preset3D[];
  presetId: string;
  running: boolean;
  autoRotate: boolean;
  params: Params;
  palette: Palette;
  stats: Sim3DStats;
  onPresetChange: (id: string) => void;
  onToggleRunning: () => void;
  onToggleRotate: () => void;
  onRestart: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onParamsChange: (params: Params) => void;
  onPaletteChange: (palette: Palette) => void;
};

/** Shows angles in degrees, which are easier to picture than radians */
const degrees = (radians: number) => `${Math.round((radians * 180) / Math.PI)}°`;

/**
 * The control panel of the 3D screen. Same order as 2D: "Playback", "Behaviors", "Numbers", "Display".
 * Only the numbers that change the 3D shape a lot are on it.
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
          <Button onClick={props.onRestart} title="R">
            {t({ ja: 'まき直す', en: 'Start again' })}
          </Button>
        </ButtonRow>
        <ButtonRow>
          <Button onClick={props.onToggleRotate} active={props.autoRotate} title="A">
            {t({ ja: '自動で回す', en: 'Auto rotate' })}
          </Button>
          <Button onClick={props.onZoomIn} title="+">
            +
          </Button>
          <Button onClick={props.onZoomOut} title="-">
            −
          </Button>
        </ButtonRow>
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
          max={16}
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
          label={t({ ja: '薄れる割合', en: 'Decay' })}
          value={props.params.decay}
          min={0.01}
          max={0.4}
          step={0.01}
          format={(value) => value.toFixed(2)}
          onChange={setParam('decay')}
        />
      </Section>

      <Section title={t({ ja: '表示（動きには影響しない）', en: 'Display (visual only)' })}>
        <Select
          label={t({ ja: '色', en: 'Colors' })}
          value={props.palette}
          onChange={(palette) => props.onPaletteChange(palette as Palette)}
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
