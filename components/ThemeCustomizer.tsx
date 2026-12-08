'use client';

import React, { useRef, useState } from 'react';
import { Radio, RadioGroup } from '@ui-sdk/react/radio';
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
import { Toggle } from '@ui-sdk/react/toggle';
import { VideoTheme, TextWeight, TextShadowStyle, FontPreset } from '@/types/lyrics';
import {
  Palette,
  Zap,
  Type,
  AlignLeft,
  AlignCenter,
  Upload,
  Loader2,
  Sliders,
  Layers,
  Link2,
  X,
  FlipHorizontal,
  ZoomIn,
  Move,
  RotateCcw,
  ChevronDown,
} from 'lucide-react';

interface ThemeCustomizerProps {
  theme: VideoTheme;
  onChangeTheme: (updated: Partial<VideoTheme>) => void;
  className?: string;
}

const GRADIENT_PRESETS = [
  { id: 'stardust-nocturnal', name: 'Stardust Nocturno', hex: '#09191E' },
  { id: 'spotify-moss', name: 'Spotify Oliva', hex: '#3a4736' },
  { id: 'spotify', name: 'Spotify Verde', hex: '#065f46' },
  { id: 'midnight', name: 'Midnight Dark', hex: '#0f172a' },
  { id: 'sunset', name: 'Sunset Glow', hex: '#881337' },
  { id: 'cyberpunk', name: 'Cyberpunk', hex: '#581c87' },
  { id: 'emerald', name: 'Emerald Wave', hex: '#134e4a' },
];

const FONT_PRESETS: { id: FontPreset; name: string }[] = [
  { id: 'stardust-editorial', name: 'Stardust Sans' },
  { id: 'instrument-serif', name: 'Instrument Serif' },
  { id: 'spotify-sans', name: 'Spotify Sans' },
  { id: 'modern-inter', name: 'Inter' },
  { id: 'poppins', name: 'Poppins' },
  { id: 'montserrat', name: 'Montserrat' },
  { id: 'playfair-serif', name: 'Playfair Serif' },
  { id: 'roboto-mono', name: 'Roboto Mono' },
];

const HIGHLIGHT_COLORS = [
  { name: 'Oro Estelar', hex: '#F3D37A' },
  { name: 'Teal Señal', hex: '#5AC2B0' },
  { name: 'Tiza Nocturna', hex: '#F2F6F7' },
  { name: 'Blanco Puro', hex: '#ffffff' },
  { name: 'Amarillo Spotify', hex: '#facc15' },
  { name: 'Cian Neón', hex: '#38bdf8' },
  { name: 'Verde Neón', hex: '#1db954' },
  { name: 'Rosa Vibrante', hex: '#f43f5e' },
];

const FONT_WEIGHTS: { id: TextWeight; label: string }[] = [
  { id: 'normal', label: 'Normal (400)' },
  { id: 'medium', label: 'Medio (500)' },
  { id: 'semibold', label: 'Semibold (600)' },
  { id: 'bold', label: 'Negrita (700)' },
  { id: 'extrabold', label: 'Extra (800)' },
];

const SHADOW_STYLES: { value: TextShadowStyle; label: string }[] = [
  { value: 'subtle', label: 'Sombra Sutil' },
  { value: 'glow', label: 'Aura Difusa' },
  { value: 'strong', label: 'Contorno Alto' },
  { value: 'backdrop', label: 'Cápsula Glass' },
  { value: 'none', label: 'Plano' },
];

interface CustomizerSliderProps {
  label: React.ReactNode;
  ariaLabel: string;
  valueText: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (val: number) => void;
  valueClassName?: string;
}

function CustomizerSlider({
  label,
  ariaLabel,
  valueText,
  min,
  max,
  step = 1,
  value,
  onChange,
  valueClassName = '',
}: CustomizerSliderProps) {
  return (
    <div>
      <div className="flex justify-between font-mono-data text-[9px] text-ink-secondary mb-1">
        <span>{label}</span>
        <span className={valueClassName}>{valueText}</span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={value}
        onValueChange={(next) => onChange(typeof next === 'number' ? next : next[0])}
        className="w-full"
      >
        <SliderControl className="relative flex items-center h-4 w-full cursor-pointer">
          <SliderTrack className="relative w-full h-1 bg-ground-dimmer border border-hairline">
            <SliderIndicator className="h-full bg-signal" />
            <SliderThumb
              aria-label={ariaLabel}
              className="w-3 h-3 bg-signal border border-ground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal"
            />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </div>
  );
}

interface CustomizerSwitchProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  compact?: boolean;
}

function CustomizerSwitch({
  label,
  checked,
  onCheckedChange,
  compact = false,
}: CustomizerSwitchProps) {
  return (
    <label
      className={
        compact
          ? 'flex items-center justify-between text-[10px] cursor-pointer py-0.5'
          : 'flex items-center justify-between text-xs cursor-pointer bg-ground-dimmer p-2 border border-hairline'
      }
    >
      <span className={compact ? 'text-ink' : 'font-bold text-ink text-[11px]'}>{label}</span>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="w-7 h-4 p-0.5 bg-ground border border-hairline flex items-center transition-colors cursor-pointer data-[checked]:bg-signal data-[checked]:border-signal"
      >
        <SwitchThumb className="w-2.5 h-2.5 bg-ink-muted transition-transform data-[checked]:translate-x-3 data-[checked]:bg-ground" />
      </Switch>
    </label>
  );
}

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  theme,
  onChangeTheme,
  className = '',
}) => {
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);

  const bgDim = theme.backgroundDim ?? 50;

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) {
        onChangeTheme({
          backgroundType: 'image',
          backgroundUrl: dataUrl,
        });
      }
    };
    reader.readAsDataURL(file);

    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch('/api/upload/image', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          onChangeTheme({
            backgroundType: 'image',
            backgroundUrl: data.url,
          });
        }
      }
    } catch (err) {
      console.warn('Error subiendo imagen al servidor:', err);
    } finally {
      setIsUploadingImage(false);
      if (imageFileInputRef.current) imageFileInputRef.current.value = '';
    }
  };

  return (
    <div className={`space-y-4 font-mono text-ink ${className}`}>
      {/* Encabezado Técnico de la Suite */}
      <div className="flex items-center justify-between border-b border-hairline pb-2.5">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-signal" />
          <span className="font-display text-xs font-black uppercase tracking-wider text-ink">
            PROPIEDADES DEL TEMA // BENTO STUDIO SUITE
          </span>
        </div>
        <span className="font-mono-meta text-[10px] text-ink-muted hidden sm:inline">
          REMOTION_DYNAMIC_INSPECTOR
        </span>
      </div>

      {/* BENTO GRID DE 4 CELDAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {/* ========================================================================= */}
        {/* CELDA 1: LIENZO & FONDO                                                  */}
        {/* ========================================================================= */}
        <div className="bg-ground border border-hairline p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-hairline pb-2">
              <span className="font-mono-meta text-[10px] text-signal font-bold flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-signal" />
                <span>01 // LIENZO & FONDO</span>
              </span>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-ink-secondary block font-semibold">TIPO DE FONDO</label>
              <SegmentedControl
                aria-label="Tipo de fondo"
                value={theme.backgroundType === 'image' ? 'image' : 'gradient'}
                onValueChange={(next) => {
                  if (next === 'gradient' || next === 'image') {
                    onChangeTheme({ backgroundType: next });
                  }
                }}
                className="grid grid-cols-2 gap-1.5"
              >
                <SegmentedControlItem
                  value="gradient"
                  className="pill-button h-7 text-[10px] bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:border-signal data-[checked]:font-semibold"
                >
                  Degradado
                </SegmentedControlItem>
                <SegmentedControlItem
                  value="image"
                  className="pill-button h-7 text-[10px] bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:border-signal data-[checked]:font-semibold"
                >
                  Carátula
                </SegmentedControlItem>
              </SegmentedControl>
            </div>

            {theme.backgroundType === 'gradient' && (
              <div className="space-y-2">
                <label className="text-[10px] text-ink-secondary block font-semibold">PRESET DE COLOR</label>
                <RadioGroup
                  aria-label="Preset de color de fondo"
                  value={theme.gradientPreset || 'stardust-nocturnal'}
                  onValueChange={(next) => {
                    if (next) onChangeTheme({ gradientPreset: next as VideoTheme['gradientPreset'] });
                  }}
                  className="grid grid-cols-2 gap-1.5"
                >
                  {GRADIENT_PRESETS.map((preset) => (
                    <Radio
                      key={preset.id}
                      value={preset.id}
                      className="p-1.5 text-left border border-hairline text-ink hover:bg-ground-dimmer flex items-center gap-1.5 transition-colors cursor-pointer data-[checked]:border-signal data-[checked]:bg-signal/10 data-[checked]:text-signal data-[checked]:font-bold"
                    >
                      <span
                        className="w-3 h-3 border border-black/20 shrink-0"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span className="text-[10px] truncate">{preset.name}</span>
                    </Radio>
                  ))}
                </RadioGroup>
              </div>
            )}

            {theme.backgroundType === 'image' && (
              <div className="space-y-2.5 p-2.5 bg-ground-dimmer border border-hairline">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-ink">ORIGEN DE IMAGEN</span>
                  <input
                    ref={imageFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => imageFileInputRef.current?.click()}
                    disabled={isUploadingImage}
                    className="pill-button pill-secondary h-6 px-2 text-[9px] flex items-center gap-1"
                    title="Subir archivo local de imagen"
                  >
                    {isUploadingImage ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Upload className="w-2.5 h-2.5" />}
                    <span>Subir Archivo</span>
                  </button>
                </div>

                {/* Input para Enlace / URL directa de imagen */}
                <div className="space-y-1">
                  <div className="flex items-center bg-ground border border-hairline px-2 py-1 gap-1.5 focus-within:border-signal">
                    <Link2 className="w-3 h-3 text-ink-muted shrink-0" />
                    <input
                      type="text"
                      placeholder="https://... enlace de imagen o carátula"
                      value={theme.backgroundUrl || ''}
                      onChange={(e) => onChangeTheme({ backgroundType: 'image', backgroundUrl: e.target.value })}
                      className="w-full bg-transparent text-[10px] text-ink placeholder:text-ink-muted focus:outline-none"
                    />
                    {theme.backgroundUrl && (
                      <button
                        type="button"
                        onClick={() => onChangeTheme({ backgroundUrl: '' })}
                        className="text-ink-muted hover:text-ink p-0.5"
                        title="Borrar enlace"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Vista previa miniatura si hay imagen cargada */}
                {theme.backgroundUrl && (
                  <div className="flex items-center gap-2 p-1 bg-ground border border-hairline">
                    <img
                      src={theme.backgroundUrl}
                      alt="Fondo"
                      className="w-8 h-8 object-cover border border-hairline shrink-0"
                    />
                    <div className="text-[9px] text-ink-secondary truncate flex-1">
                      {theme.backgroundUrl.startsWith('data:') ? 'Imagen local cargada' : theme.backgroundUrl}
                    </div>
                  </div>
                )}

                {/* Controles de Dim y Blur */}
                <div className="space-y-2 text-[10px] pt-1 border-t border-hairline">
                  <CustomizerSlider
                    label="Oscurecimiento (Dim)"
                    ariaLabel="Oscurecimiento de fondo"
                    valueText={`${bgDim}%`}
                    min={10}
                    max={90}
                    value={bgDim}
                    onChange={(val) => onChangeTheme({ backgroundDim: val })}
                  />

                  <CustomizerSlider
                    label="Desenfoque (Blur)"
                    ariaLabel="Desenfoque de fondo"
                    valueText={`${theme.backgroundBlur || 0}px`}
                    min={0}
                    max={20}
                    value={theme.backgroundBlur || 0}
                    onChange={(val) => onChangeTheme({ backgroundBlur: val })}
                  />
                </div>

                {/* Controles de Encuadre, Zoom, Desplazamiento y Espejo */}
                <div className="space-y-2.5 text-[10px] pt-2 border-t border-hairline">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-ink flex items-center gap-1.5 text-[10px]">
                      <Move className="w-3 h-3 text-signal" />
                      <span>ENCUADRE & TRANSFORMACIÓN</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeTheme({
                          imageScale: 100,
                          imagePositionX: 50,
                          imagePositionY: 50,
                          imageMirror: false,
                        })
                      }
                      className="text-[9px] text-ink-muted hover:text-signal flex items-center gap-1 transition-colors cursor-pointer"
                      title="Restablecer posición y zoom al centro"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      <span>Reiniciar</span>
                    </button>
                  </div>

                  <CustomizerSlider
                    label={
                      <span className="flex items-center gap-1">
                        <ZoomIn className="w-2.5 h-2.5 text-signal" />
                        <span>Zoom / Escala</span>
                      </span>
                    }
                    ariaLabel="Zoom o escala de imagen"
                    valueText={`${theme.imageScale || 100}%`}
                    valueClassName="text-signal font-bold"
                    min={100}
                    max={250}
                    step={5}
                    value={theme.imageScale || 100}
                    onChange={(val) => onChangeTheme({ imageScale: val })}
                  />

                  <CustomizerSlider
                    label="Posición Horizontal (X)"
                    ariaLabel="Posición horizontal de imagen"
                    valueText={
                      (theme.imagePositionX ?? 50) === 50
                        ? 'Centro (50%)'
                        : `${theme.imagePositionX ?? 50}%`
                    }
                    min={0}
                    max={100}
                    value={theme.imagePositionX ?? 50}
                    onChange={(val) => onChangeTheme({ imagePositionX: val })}
                  />

                  <CustomizerSlider
                    label="Posición Vertical (Y)"
                    ariaLabel="Posición vertical de imagen"
                    valueText={
                      (theme.imagePositionY ?? 50) === 50
                        ? 'Centro (50%)'
                        : `${theme.imagePositionY ?? 50}%`
                    }
                    min={0}
                    max={100}
                    value={theme.imagePositionY ?? 50}
                    onChange={(val) => onChangeTheme({ imagePositionY: val })}
                  />

                  {/* 4. Modo Espejo (Reflejo Horizontal) */}
                  <div className="pt-1">
                    <Toggle
                      pressed={Boolean(theme.imageMirror)}
                      onPressedChange={(pressed) => onChangeTheme({ imageMirror: pressed })}
                      className="pill-button w-full h-7 text-[10px] flex items-center justify-between px-2.5 transition-all cursor-pointer bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[pressed]:bg-signal data-[pressed]:text-ground data-[pressed]:border-signal data-[pressed]:font-bold"
                    >
                      <span className="flex items-center gap-1.5">
                        <FlipHorizontal className="w-3 h-3" aria-hidden="true" />
                        <span>Modo Espejo (Reflejar)</span>
                      </span>
                      <span className="text-[9px] font-mono-meta px-1.5 py-0.5 border border-current">
                        {theme.imageMirror ? 'ACTIVO' : 'NORMAL'}
                      </span>
                    </Toggle>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CELDA 2: TIPOGRAFÍA & JERARQUÍA                                          */}
        {/* ========================================================================= */}
        <div className="bg-ground border border-hairline p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-hairline pb-2">
              <span className="font-mono-meta text-[10px] text-signal font-bold flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-signal" />
                <span>02 // TIPOGRAFÍA</span>
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-ink-secondary block font-semibold">FAMILIA</label>
              <RadioGroup
                aria-label="Familia tipográfica"
                value={theme.fontPreset || 'stardust-editorial'}
                onValueChange={(next) => {
                  if (next) onChangeTheme({ fontPreset: next as FontPreset });
                }}
                className="grid grid-cols-2 gap-1"
              >
                {FONT_PRESETS.map((f) => (
                  <Radio
                    key={f.id}
                    value={f.id}
                    className="px-2 py-1 text-left border border-hairline text-ink hover:bg-ground-dimmer text-[10px] truncate cursor-pointer data-[checked]:border-signal data-[checked]:bg-signal/10 data-[checked]:text-signal data-[checked]:font-bold"
                  >
                    {f.name}
                  </Radio>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-ink-secondary block font-semibold">PESO PRINCIPAL</label>
              <SegmentedControl
                aria-label="Peso tipográfico principal"
                value={theme.primaryFontWeight || 'bold'}
                onValueChange={(next) => {
                  if (next) onChangeTheme({ primaryFontWeight: next as TextWeight });
                }}
                className="grid grid-cols-3 gap-1"
              >
                {FONT_WEIGHTS.slice(1, 4).map((w) => (
                  <SegmentedControlItem
                    key={w.id}
                    value={w.id}
                    className="px-1.5 py-1 text-center border border-hairline text-ink hover:bg-ground-dimmer text-[9px] truncate cursor-pointer data-[checked]:border-signal data-[checked]:bg-signal/10 data-[checked]:text-signal data-[checked]:font-bold"
                  >
                    {w.label.split(' ')[0]}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </div>

            <div className="space-y-2 pt-1 border-t border-hairline">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] text-ink-secondary block font-semibold mb-1">ALINEACIÓN</label>
                  <SegmentedControl
                    aria-label="Alineación del texto"
                    value={theme.textAlign === 'center' ? 'center' : 'left'}
                    onValueChange={(next) => {
                      if (next === 'left' || next === 'center') {
                        onChangeTheme({ textAlign: next });
                      }
                    }}
                    className="flex gap-1"
                  >
                    <SegmentedControlItem
                      value="left"
                      className="pill-button h-6 px-2 text-[9px] flex items-center gap-1 bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:border-signal data-[checked]:font-semibold"
                    >
                      <AlignLeft className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Izq</span>
                    </SegmentedControlItem>
                    <SegmentedControlItem
                      value="center"
                      className="pill-button h-6 px-2 text-[9px] flex items-center gap-1 bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:border-signal data-[checked]:font-semibold"
                    >
                      <AlignCenter className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Cen</span>
                    </SegmentedControlItem>
                  </SegmentedControl>
                </div>

                <div>
                  <label className="text-[9px] text-ink-secondary block font-semibold mb-1">ORDEN IDIOMA</label>
                  <SegmentedControl
                    aria-label="Orden de idioma en pantalla"
                    value={theme.languageOrder === 'english-top' ? 'english-top' : 'spanish-top'}
                    onValueChange={(next) => {
                      if (next === 'spanish-top' || next === 'english-top') {
                        onChangeTheme({ languageOrder: next });
                      }
                    }}
                    className="flex gap-1"
                  >
                    <SegmentedControlItem
                      value="spanish-top"
                      className="pill-button h-6 px-2 text-[9px] bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:border-signal data-[checked]:font-semibold"
                    >
                      ES Arriba
                    </SegmentedControlItem>
                    <SegmentedControlItem
                      value="english-top"
                      className="pill-button h-6 px-2 text-[9px] bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:border-signal data-[checked]:font-semibold"
                    >
                      EN Arriba
                    </SegmentedControlItem>
                  </SegmentedControl>
                </div>
              </div>

              {/* Selector de Idioma Principal (Texto Grande en Remotion) */}
              <div className="pt-2 border-t border-hairline">
                <label className="text-[9px] text-ink-secondary block font-semibold mb-1">
                  IDIOMA DESTACADO (LETRA GRANDE)
                </label>
                <SegmentedControl
                  aria-label="Idioma destacado"
                  value={theme.primaryText === 'original' ? 'original' : 'translated'}
                  onValueChange={(next) => {
                    if (next === 'translated' || next === 'original') {
                      onChangeTheme({ primaryText: next });
                    }
                  }}
                  className="grid grid-cols-2 gap-1.5"
                >
                  <SegmentedControlItem
                    value="translated"
                    className="pill-button h-6 text-[9px] font-mono bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:border-signal data-[checked]:font-bold"
                  >
                    Español (Grande)
                  </SegmentedControlItem>
                  <SegmentedControlItem
                    value="original"
                    className="pill-button h-6 text-[9px] font-mono bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:border-signal data-[checked]:font-bold"
                  >
                    Original / EN (Grande)
                  </SegmentedControlItem>
                </SegmentedControl>
              </div>

              <div className="pt-2 border-t border-hairline">
                <label className="text-[9px] text-ink-secondary block font-semibold mb-1.5">COLOR TEXTO ACTIVO</label>
                <RadioGroup
                  aria-label="Color de texto activo"
                  value={(theme.highlightColor || '#ffffff').toLowerCase()}
                  onValueChange={(next) => {
                    if (next) onChangeTheme({ highlightColor: next, textColor: next });
                  }}
                  className="flex items-center gap-1.5"
                >
                  {HIGHLIGHT_COLORS.map((c) => (
                    <Radio
                      key={c.hex}
                      value={c.hex.toLowerCase()}
                      aria-label={c.name}
                      title={c.name}
                      className="w-5 h-5 border border-black/30 hover:scale-105 transition-all cursor-pointer data-[checked]:border-signal data-[checked]:ring-1 data-[checked]:ring-signal data-[checked]:scale-110"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </RadioGroup>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CELDA 3: BEAT ENGINE & RITMO                                             */}
        {/* ========================================================================= */}
        <div className="bg-ground border border-hairline p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-hairline pb-2">
              <span className="font-mono-meta text-[10px] text-signal font-bold flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-signal" />
                <span>03 // BEAT ENGINE</span>
              </span>
            </div>

            <CustomizerSwitch
              label="Pulsación de Graves"
              checked={theme.enableBeatEffect ?? true}
              onCheckedChange={(checked) => onChangeTheme({ enableBeatEffect: checked })}
            />

            <div className="space-y-2">
              <CustomizerSlider
                label="Sensibilidad a Transientes"
                ariaLabel="Sensibilidad a transientes"
                valueText={`${((theme.beatSensitivity ?? 0.5) * 100).toFixed(0)}%`}
                min={0.1}
                max={1}
                step={0.05}
                value={theme.beatSensitivity ?? 0.5}
                onChange={(val) => onChangeTheme({ beatSensitivity: val })}
              />

              <CustomizerSlider
                label="Escala de Graves (Bass)"
                ariaLabel="Escala de graves"
                valueText={`${(theme.bassScaleIntensity ?? 1).toFixed(1)}x`}
                min={0}
                max={2}
                step={0.1}
                value={theme.bassScaleIntensity ?? 1}
                onChange={(val) => onChangeTheme({ bassScaleIntensity: val })}
              />
            </div>

            <div className="pt-2 border-t border-hairline space-y-1.5">
              <CustomizerSwitch
                label="Pulso en Bordes (Edge Pulse)"
                checked={theme.enableEdgePulse ?? true}
                onCheckedChange={(checked) => onChangeTheme({ enableEdgePulse: checked })}
                compact
              />

              <CustomizerSwitch
                label="Destellos de Platillos"
                checked={theme.enableCymbalShimmer ?? true}
                onCheckedChange={(checked) => onChangeTheme({ enableCymbalShimmer: checked })}
                compact
              />
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CELDA 4: CAPAS, VISIBILIDAD & EFECTOS                                    */}
        {/* ========================================================================= */}
        <div className="bg-ground border border-hairline p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-hairline pb-2">
              <span className="font-mono-meta text-[10px] text-signal font-bold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-signal" />
                <span>04 // CAPAS & EFECTOS</span>
              </span>
            </div>

            <div className="space-y-2">
              <CustomizerSwitch
                label="Partículas Ambientales"
                checked={theme.enableParticles ?? true}
                onCheckedChange={(checked) => onChangeTheme({ enableParticles: checked })}
              />

              <CustomizerSwitch
                label="Brillo / Aura Vocal"
                checked={theme.enableVocalGlow ?? true}
                onCheckedChange={(checked) => onChangeTheme({ enableVocalGlow: checked })}
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-hairline">
              <label className="text-[10px] text-ink-secondary block font-semibold">VISIBILIDAD DE VERSOS</label>
              <div className="grid grid-cols-2 gap-1.5">
                <Toggle
                  pressed={Boolean(theme.showOriginal)}
                  onPressedChange={(pressed) => onChangeTheme({ showOriginal: pressed })}
                  className="pill-button h-6 text-[9px] bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[pressed]:bg-signal data-[pressed]:text-ground data-[pressed]:border-signal data-[pressed]:font-semibold"
                >
                  Original: {theme.showOriginal ? 'ON' : 'OFF'}
                </Toggle>
                <Toggle
                  pressed={Boolean(theme.showTranslation)}
                  onPressedChange={(pressed) => onChangeTheme({ showTranslation: pressed })}
                  className="pill-button h-6 text-[9px] bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[pressed]:bg-signal data-[pressed]:text-ground data-[pressed]:border-signal data-[pressed]:font-semibold"
                >
                  Traducción: {theme.showTranslation ? 'ON' : 'OFF'}
                </Toggle>
              </div>

              <div>
                <label className="text-[9px] text-ink-secondary block font-semibold mb-1">SOMBRA DE TEXTO</label>
                <Select
                  items={SHADOW_STYLES}
                  value={theme.textShadowStyle || 'subtle'}
                  onValueChange={(next) => {
                    if (next) onChangeTheme({ textShadowStyle: next as TextShadowStyle });
                  }}
                >
                  <SelectTrigger
                    aria-label="Sombra de texto"
                    className="w-full bg-ground-dimmer border border-hairline px-2 py-1 text-[10px] text-ink flex items-center justify-between cursor-pointer focus:outline-none focus:border-signal"
                  >
                    <SelectValue />
                    <ChevronDown className="w-3 h-3 text-ink-muted" aria-hidden="true" />
                  </SelectTrigger>
                  <SelectContent className="min-w-(--anchor-width) z-50 bg-ground border border-hairline shadow-xl p-1 font-mono text-[10px]">
                    {SHADOW_STYLES.map((s) => (
                      <SelectItem
                        key={s.value}
                        value={s.value}
                        className="px-2 py-1.5 cursor-pointer text-ink data-[highlighted]:bg-ground-dimmer data-[selected]:text-signal"
                      >
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
