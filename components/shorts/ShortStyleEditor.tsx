'use client';

import React from 'react';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from '@ui-sdk/react/slider';
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';
import {
  ChevronDown,
  Loader2,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Type,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_SHORT_STYLE,
  SHORT_PRESETS,
  resolveShortStyle,
} from '@/remotion/shorts/presets';
import type {
  ShortCaptionStyle,
  ShortMotionIntensity,
  ShortPresetId,
  ShortStyleConfig,
  ShortTransitionKind,
} from '@/types/shorts';

interface ShortStyleEditorProps {
  style: ShortStyleConfig | undefined;
  onChangeStyle: (next: ShortStyleConfig) => void;
  onSave: () => void;
  isSaving: boolean;
}

const ACCENT_SWATCHES = [
  { label: 'Oro', hex: '#F3D37A' },
  { label: 'Teal', hex: '#5AC2B0' },
  { label: 'Rosa', hex: '#E8879F' },
  { label: 'Cian', hex: '#38BDF8' },
  { label: 'Ámbar', hex: '#F97316' },
  { label: 'Blanco', hex: '#FFFFFF' },
];

const CAPTION_STYLES: Array<{ value: ShortCaptionStyle; label: string }> = [
  { value: 'kinetic-pop', label: 'Kinetic Pop' },
  { value: 'pill-highlight', label: 'Pill' },
  { value: 'editorial-clean', label: 'Editorial' },
  { value: 'karaoke-glow', label: 'Karaoke' },
];

const MOTION_OPTIONS: Array<{ value: ShortMotionIntensity; label: string }> = [
  { value: 'subtle', label: 'Sutil' },
  { value: 'dynamic', label: 'Dinámico' },
  { value: 'high-energy', label: 'Alto Impacto' },
];

const TRANSITION_OPTIONS: Array<{ value: ShortTransitionKind; label: string }> = [
  { value: 'whip-slide', label: 'Whip Slide (Lateral rápido)' },
  { value: 'editorial-wipe', label: 'Editorial Wipe (Cortinilla Vox)' },
  { value: 'zoom-fade', label: 'Zoom Fade (Cruce suave)' },
  { value: 'flip-card', label: 'Flip 3D (Giro de tarjeta)' },
];

function StyleSlider({
  label,
  ariaLabel,
  valueText,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  ariaLabel: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between font-mono text-[11px] text-ink-secondary">
        <span>{label}</span>
        <span className="text-signal font-semibold">{valueText}</span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={value}
        onValueChange={(next) => onChange(typeof next === 'number' ? next : next[0])}
        className="w-full"
      >
        <SliderControl className="relative flex items-center h-7 w-full cursor-pointer">
          <SliderTrack className="relative w-full h-1.5 rounded-full bg-ground border border-hairline">
            <SliderIndicator className="h-full rounded-full bg-signal" />
            <SliderThumb
              aria-label={ariaLabel}
              className="w-6 h-6 rounded-full bg-transparent flex items-center justify-center cursor-grab active:cursor-grabbing before:content-[''] before:w-4 before:h-4 before:rounded-full before:bg-signal before:border-2 before:border-ground before:shadow has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal"
            />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </div>
  );
}

function StyleToggleRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between p-2.5 rounded-lg bg-ground border border-hairline cursor-pointer text-xs font-mono">
      <span className="text-ink">{label}</span>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="w-8 h-4.5 p-0.5 rounded-full bg-ground-dimmer border border-hairline flex items-center transition-colors cursor-pointer data-[checked]:bg-signal data-[checked]:border-signal"
      >
        <SwitchThumb className="w-3 h-3 rounded-full bg-ink-muted transition-transform data-[checked]:translate-x-3.5 data-[checked]:bg-ground" />
      </Switch>
    </label>
  );
}

export const ShortStyleEditor: React.FC<ShortStyleEditorProps> = ({
  style,
  onChangeStyle,
  onSave,
  isSaving,
}) => {
  const resolved = resolveShortStyle(style);

  const updatePatch = (patch: Partial<ShortStyleConfig>) => {
    onChangeStyle({
      preset: resolved.preset,
      accentColor: resolved.accentColor,
      secondaryColor: resolved.secondaryColor,
      fontScale: resolved.fontScale,
      captionStyle: resolved.captionStyle,
      captionSize: resolved.captionSize,
      captionY: resolved.captionY,
      motionIntensity: resolved.motionIntensity,
      transition: resolved.transition,
      showStarfield: resolved.showStarfield,
      showFilmGrain: resolved.showFilmGrain,
      showBpmBars: resolved.showBpmBars,
      showProgressBar: resolved.showProgressBar,
      ...patch,
    });
  };

  const applyPreset = (presetId: ShortPresetId) => {
    const def = SHORT_PRESETS[presetId];
    onChangeStyle({
      preset: presetId,
      accentColor: def.defaultAccent,
      secondaryColor: def.defaultSecondary,
      fontScale: presetId === 'tiktok-kinetic' ? 1.08 : 1.0,
      captionStyle: def.defaultCaptionStyle,
      captionSize: presetId === 'tiktok-kinetic' ? 76 : 72,
      captionY: resolved.captionY,
      motionIntensity: def.defaultMotion,
      transition: def.defaultTransition,
      showStarfield: presetId !== 'editorial-collage',
      showFilmGrain: true,
      showBpmBars: true,
      showProgressBar: true,
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Save Bar */}
      <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="font-mono text-xs text-signal uppercase font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>EDITOR VISUAL EN TIEMPO REAL</span>
          </div>
          <p className="text-[11px] font-mono text-ink-secondary">
            Todos los cambios se previsualizan al instante en el Player 9:16 antes de renderizar.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeStyle({ ...DEFAULT_SHORT_STYLE })}
            className="pill-button pill-secondary h-9 px-3 text-xs"
            title="Restablecer valores por defecto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="pill-button pill-primary h-9 px-4 text-xs"
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Guardar Estilo</span>
          </button>
        </div>
      </div>

      {/* 1. Visual Presets */}
      <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-3">
        <div className="font-display text-sm text-ink flex items-center gap-2">
          <Palette className="w-4 h-4 text-signal" />
          <span>1. Preset Visual</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(Object.keys(SHORT_PRESETS) as ShortPresetId[]).map((pid) => {
            const p = SHORT_PRESETS[pid];
            const isSelected = resolved.preset === pid;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => applyPreset(pid)}
                className={`p-3 rounded-xl border text-left transition cursor-pointer space-y-1.5 ${
                  isSelected
                    ? 'border-signal bg-signal/10'
                    : 'border-hairline bg-ground hover:border-signal/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold text-ink">{p.label}</span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full border border-ink/20" style={{ backgroundColor: p.bgBase }} />
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.defaultAccent }} />
                  </span>
                </div>
                <p className="text-[11px] font-mono text-ink-secondary leading-snug">
                  {p.tagline}
                </p>
              </button>
            );
          })}
        </div>

        {/* Accent Swatches */}
        <div className="pt-2 border-t border-hairline/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-ink-secondary">Acento principal:</span>
            <div className="flex items-center gap-1.5">
              {ACCENT_SWATCHES.map((sw) => {
                const isSelected = resolved.accentColor.toLowerCase() === sw.hex.toLowerCase();
                return (
                  <button
                    key={sw.hex}
                    type="button"
                    aria-label={`Color acento ${sw.label}`}
                    aria-pressed={isSelected}
                    onClick={() => updatePatch({ accentColor: sw.hex })}
                    title={sw.label}
                    className={`w-11 h-11 sm:w-7 sm:h-7 rounded-full border-2 cursor-pointer transition-transform ${
                      isSelected
                        ? 'border-ink scale-110'
                        : 'border-hairline hover:scale-105'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                );
              })}
              <input
                type="color"
                aria-label="Color acento personalizado"
                value={resolved.accentColor}
                onChange={(e) => updatePatch({ accentColor: e.target.value })}
                className="w-11 h-11 sm:w-7 sm:h-7 rounded bg-transparent border border-hairline cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-ink-secondary">Secundario:</span>
            <input
              type="color"
              aria-label="Color secundario personalizado"
              value={resolved.secondaryColor}
              onChange={(e) => updatePatch({ secondaryColor: e.target.value })}
              className="w-11 h-11 sm:w-7 sm:h-7 rounded bg-transparent border border-hairline cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 2. Typography & Kinetic Captions */}
      <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-4">
        <div className="font-display text-sm text-ink flex items-center gap-2">
          <Type className="w-4 h-4 text-signal" />
          <span>2. Tipografía y Subtítulos Cinéticos</span>
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-[11px] text-ink-secondary uppercase">
            Estilo de subtítulos
          </label>
          <SegmentedControl
            aria-label="Estilo de subtítulos"
            value={resolved.captionStyle}
            onValueChange={(next) => {
              if (
                next === 'kinetic-pop' ||
                next === 'pill-highlight' ||
                next === 'editorial-clean' ||
                next === 'karaoke-glow'
              ) {
                updatePatch({ captionStyle: next });
              }
            }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-ground p-1 rounded-xl border border-hairline font-mono text-[11px]"
          >
            {CAPTION_STYLES.map((cs) => (
              <SegmentedControlItem
                key={cs.value}
                value={cs.value}
                className="py-1.5 px-2 rounded-lg text-center cursor-pointer transition text-ink-secondary hover:text-ink data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:font-bold"
              >
                {cs.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StyleSlider
            label="Escala global de texto"
            ariaLabel="Escala global de texto"
            valueText={`${Math.round(resolved.fontScale * 100)}%`}
            min={0.85}
            max={1.3}
            step={0.05}
            value={resolved.fontScale}
            onChange={(val) => updatePatch({ fontScale: val })}
          />
          <StyleSlider
            label="Tamaño subtítulos"
            ariaLabel="Tamaño subtítulos"
            valueText={`${resolved.captionSize}px`}
            min={52}
            max={92}
            step={2}
            value={resolved.captionSize}
            onChange={(val) => updatePatch({ captionSize: val })}
          />
          <StyleSlider
            label="Altura Y subtítulos"
            ariaLabel="Altura Y subtítulos"
            valueText={`y=${resolved.captionY}`}
            min={1180}
            max={1460}
            step={10}
            value={resolved.captionY}
            onChange={(val) => updatePatch({ captionY: val })}
          />
        </div>
      </div>

      {/* 3. Motion Graphics & Transitions */}
      <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-4">
        <div className="font-display text-sm text-ink flex items-center gap-2">
          <Zap className="w-4 h-4 text-signal" />
          <span>3. Motion Graphics y Transiciones</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="font-mono text-[11px] text-ink-secondary uppercase">
              Intensidad de movimiento
            </label>
            <SegmentedControl
              aria-label="Intensidad de movimiento"
              value={resolved.motionIntensity}
              onValueChange={(next) => {
                if (next === 'subtle' || next === 'dynamic' || next === 'high-energy') {
                  updatePatch({ motionIntensity: next });
                }
              }}
              className="grid grid-cols-3 gap-1 bg-ground p-1 rounded-xl border border-hairline font-mono text-[11px]"
            >
              {MOTION_OPTIONS.map((m) => (
                <SegmentedControlItem
                  key={m.value}
                  value={m.value}
                  className="py-1.5 px-2 rounded-lg text-center cursor-pointer transition text-ink-secondary hover:text-ink data-[checked]:bg-signal-lift data-[checked]:text-ground data-[checked]:font-bold"
                >
                  {m.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-[11px] text-ink-secondary uppercase">
              Transición entre escenas
            </label>
            <Select
              items={TRANSITION_OPTIONS}
              value={resolved.transition}
              onValueChange={(next) => {
                if (
                  next === 'whip-slide' ||
                  next === 'editorial-wipe' ||
                  next === 'zoom-fade' ||
                  next === 'flip-card'
                ) {
                  updatePatch({ transition: next });
                }
              }}
            >
              <SelectTrigger
                aria-label="Transición entre escenas"
                className="input-technical w-full rounded-lg px-3 py-2 text-xs flex items-center justify-between cursor-pointer"
              >
                <SelectValue />
                <ChevronDown className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
              </SelectTrigger>
              <SelectContent className="min-w-(--anchor-width) z-50 bg-ground border border-hairline shadow-xl p-1 font-mono text-xs">
                {TRANSITION_OPTIONS.map((t) => (
                  <SelectItem
                    key={t.value}
                    value={t.value}
                    className="px-2.5 py-1.5 cursor-pointer text-ink data-[highlighted]:bg-ground-dimmer data-[selected]:text-signal"
                  >
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          <StyleToggleRow
            label="Estrellas"
            checked={resolved.showStarfield}
            onCheckedChange={(v) => updatePatch({ showStarfield: v })}
          />
          <StyleToggleRow
            label="Grano fílmico"
            checked={resolved.showFilmGrain}
            onCheckedChange={(v) => updatePatch({ showFilmGrain: v })}
          />
          <StyleToggleRow
            label="Barras BPM"
            checked={resolved.showBpmBars}
            onCheckedChange={(v) => updatePatch({ showBpmBars: v })}
          />
          <StyleToggleRow
            label="Barra progreso"
            checked={resolved.showProgressBar}
            onCheckedChange={(v) => updatePatch({ showProgressBar: v })}
          />
        </div>
      </div>
    </div>
  );
};
