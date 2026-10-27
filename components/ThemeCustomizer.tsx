'use client';

import React, { useRef, useState } from 'react';
import { VideoTheme, TextWeight, TextShadowStyle, FontPreset } from '@/types/lyrics';
import {
  Palette,
  Zap,
  Type,
  AlignLeft,
  AlignCenter,
  Upload,
  Loader2,
  Sparkles,
  Sliders,
  Layers,
  Activity,
  Maximize2,
  Link2,
  X,
  FlipHorizontal,
  ZoomIn,
  Move,
  RotateCcw,
} from 'lucide-react';

interface ThemeCustomizerProps {
  theme: VideoTheme;
  onChangeTheme: (updated: Partial<VideoTheme>) => void;
  className?: string;
}

const GRADIENT_PRESETS = [
  { id: 'spotify-moss', name: 'Spotify Oliva', hex: '#3a4736' },
  { id: 'spotify', name: 'Spotify Verde', hex: '#065f46' },
  { id: 'midnight', name: 'Midnight Dark', hex: '#0f172a' },
  { id: 'sunset', name: 'Sunset Glow', hex: '#881337' },
  { id: 'cyberpunk', name: 'Cyberpunk', hex: '#581c87' },
  { id: 'emerald', name: 'Emerald Wave', hex: '#134e4a' },
];

const FONT_PRESETS: { id: FontPreset; name: string }[] = [
  { id: 'spotify-sans', name: 'Spotify Sans' },
  { id: 'modern-inter', name: 'Inter' },
  { id: 'poppins', name: 'Poppins' },
  { id: 'montserrat', name: 'Montserrat' },
  { id: 'playfair-serif', name: 'Playfair Serif' },
  { id: 'roboto-mono', name: 'Roboto Mono' },
];

const HIGHLIGHT_COLORS = [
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

const SHADOW_STYLES: { id: TextShadowStyle; name: string }[] = [
  { id: 'subtle', name: 'Sombra Sutil' },
  { id: 'glow', name: 'Aura Difusa' },
  { id: 'strong', name: 'Contorno Alto' },
  { id: 'backdrop', name: 'Cápsula Glass' },
  { id: 'none', name: 'Plano' },
];

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  theme,
  onChangeTheme,
  className = '',
}) => {
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);

  const isImageBg = theme.backgroundType === 'image';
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
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeTheme({ backgroundType: 'gradient' })}
                  className={`pill-button h-7 text-[10px] ${
                    theme.backgroundType === 'gradient' ? 'pill-primary' : 'pill-secondary'
                  }`}
                >
                  Degradado
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme({ backgroundType: 'image' })}
                  className={`pill-button h-7 text-[10px] ${
                    theme.backgroundType === 'image' ? 'pill-primary' : 'pill-secondary'
                  }`}
                >
                  Carátula
                </button>
              </div>
            </div>

            {theme.backgroundType === 'gradient' && (
              <div className="space-y-2">
                <label className="text-[10px] text-ink-secondary block font-semibold">PRESET DE COLOR</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {GRADIENT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChangeTheme({ gradientPreset: preset.id as any })}
                      className={`p-1.5 text-left border flex items-center gap-1.5 transition-colors ${
                        theme.gradientPreset === preset.id
                          ? 'border-signal bg-signal/10 text-signal font-bold'
                          : 'border-hairline text-ink hover:bg-ground-dimmer'
                      }`}
                    >
                      <span
                        className="w-3 h-3 border border-black/20 shrink-0"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span className="text-[10px] truncate">{preset.name}</span>
                    </button>
                  ))}
                </div>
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
                  <div>
                    <div className="flex justify-between font-mono-data text-[9px] mb-1">
                      <span>Oscurecimiento (Dim)</span>
                      <span>{bgDim}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="90"
                      value={bgDim}
                      onChange={(e) => onChangeTheme({ backgroundDim: parseInt(e.target.value) })}
                      className="w-full accent-signal h-1 bg-ground"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-mono-data text-[9px] mb-1">
                      <span>Desenfoque (Blur)</span>
                      <span>{theme.backgroundBlur || 0}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      value={theme.backgroundBlur || 0}
                      onChange={(e) => onChangeTheme({ backgroundBlur: parseInt(e.target.value) })}
                      className="w-full accent-signal h-1 bg-ground"
                    />
                  </div>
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

                  {/* 1. Zoom (Escala) */}
                  <div>
                    <div className="flex justify-between font-mono-data text-[9px] mb-1">
                      <span className="flex items-center gap-1">
                        <ZoomIn className="w-2.5 h-2.5 text-signal" />
                        <span>Zoom / Escala</span>
                      </span>
                      <span className="text-signal font-bold">{theme.imageScale || 100}%</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="250"
                      step="5"
                      value={theme.imageScale || 100}
                      onChange={(e) => onChangeTheme({ imageScale: parseInt(e.target.value) })}
                      className="w-full accent-signal h-1 bg-ground cursor-pointer"
                    />
                  </div>

                  {/* 2. Desplazamiento Horizontal (X) */}
                  <div>
                    <div className="flex justify-between font-mono-data text-[9px] mb-1">
                      <span>Posición Horizontal (X)</span>
                      <span>
                        {(theme.imagePositionX ?? 50) === 50
                          ? 'Centro (50%)'
                          : `${theme.imagePositionX ?? 50}%`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={theme.imagePositionX ?? 50}
                      onChange={(e) => onChangeTheme({ imagePositionX: parseInt(e.target.value) })}
                      className="w-full accent-signal h-1 bg-ground cursor-pointer"
                    />
                  </div>

                  {/* 3. Desplazamiento Vertical (Y) */}
                  <div>
                    <div className="flex justify-between font-mono-data text-[9px] mb-1">
                      <span>Posición Vertical (Y)</span>
                      <span>
                        {(theme.imagePositionY ?? 50) === 50
                          ? 'Centro (50%)'
                          : `${theme.imagePositionY ?? 50}%`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={theme.imagePositionY ?? 50}
                      onChange={(e) => onChangeTheme({ imagePositionY: parseInt(e.target.value) })}
                      className="w-full accent-signal h-1 bg-ground cursor-pointer"
                    />
                  </div>

                  {/* 4. Modo Espejo (Reflejo Horizontal) */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onChangeTheme({ imageMirror: !theme.imageMirror })}
                      className={`pill-button w-full h-7 text-[10px] flex items-center justify-between px-2.5 transition-all cursor-pointer ${
                        theme.imageMirror ? 'pill-primary font-bold' : 'pill-secondary'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <FlipHorizontal className="w-3 h-3" />
                        <span>Modo Espejo (Reflejar)</span>
                      </span>
                      <span className="text-[9px] font-mono-meta px-1.5 py-0.5 border border-current">
                        {theme.imageMirror ? 'ACTIVO' : 'NORMAL'}
                      </span>
                    </button>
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
              <div className="grid grid-cols-2 gap-1">
                {FONT_PRESETS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChangeTheme({ fontPreset: f.id })}
                    className={`px-2 py-1 text-left border text-[10px] truncate ${
                      theme.fontPreset === f.id
                        ? 'border-signal bg-signal/10 text-signal font-bold'
                        : 'border-hairline text-ink hover:bg-ground-dimmer'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-ink-secondary block font-semibold">PESO PRINCIPAL</label>
              <div className="grid grid-cols-3 gap-1">
                {FONT_WEIGHTS.slice(1, 4).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onChangeTheme({ primaryFontWeight: w.id })}
                    className={`px-1.5 py-1 text-center border text-[9px] truncate ${
                      theme.primaryFontWeight === w.id
                        ? 'border-signal bg-signal/10 text-signal font-bold'
                        : 'border-hairline text-ink hover:bg-ground-dimmer'
                    }`}
                  >
                    {w.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1 border-t border-hairline">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] text-ink-secondary block font-semibold mb-1">ALINEACIÓN</label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onChangeTheme({ textAlign: 'left' })}
                      className={`pill-button h-6 px-2 text-[9px] flex items-center gap-1 ${
                        theme.textAlign === 'left' ? 'pill-primary' : 'pill-secondary'
                      }`}
                    >
                      <AlignLeft className="w-2.5 h-2.5" />
                      <span>Izq</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeTheme({ textAlign: 'center' })}
                      className={`pill-button h-6 px-2 text-[9px] flex items-center gap-1 ${
                        theme.textAlign === 'center' ? 'pill-primary' : 'pill-secondary'
                      }`}
                    >
                      <AlignCenter className="w-2.5 h-2.5" />
                      <span>Cen</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[9px] text-ink-secondary block font-semibold mb-1">ORDEN IDIOMA</label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onChangeTheme({ languageOrder: 'spanish-top' })}
                      className={`pill-button h-6 px-2 text-[9px] ${
                        theme.languageOrder === 'spanish-top' ? 'pill-primary' : 'pill-secondary'
                      }`}
                    >
                      ES Arriba
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeTheme({ languageOrder: 'english-top' })}
                      className={`pill-button h-6 px-2 text-[9px] ${
                        theme.languageOrder === 'english-top' ? 'pill-primary' : 'pill-secondary'
                      }`}
                    >
                      EN Arriba
                    </button>
                  </div>
                </div>
              </div>

              {/* Selector de Idioma Principal (Texto Grande en Remotion) */}
              <div className="pt-2 border-t border-hairline">
                <label className="text-[9px] text-ink-secondary block font-semibold mb-1">
                  IDIOMA DESTACADO (LETRA GRANDE)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeTheme({ primaryText: 'translated' })}
                    className={`pill-button h-6 text-[9px] font-mono ${
                      theme.primaryText !== 'original' ? 'pill-primary font-bold' : 'pill-secondary'
                    }`}
                  >
                    Español (Grande)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTheme({ primaryText: 'original' })}
                    className={`pill-button h-6 text-[9px] font-mono ${
                      theme.primaryText === 'original' ? 'pill-primary font-bold' : 'pill-secondary'
                    }`}
                  >
                    Original / EN (Grande)
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-hairline">
                <label className="text-[9px] text-ink-secondary block font-semibold mb-1.5">COLOR TEXTO ACTIVO</label>
                <div className="flex items-center gap-1.5">
                  {HIGHLIGHT_COLORS.map((c) => {
                    const current = theme.highlightColor || '#ffffff';
                    const isSelected = current.toLowerCase() === c.hex.toLowerCase();
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => onChangeTheme({ highlightColor: c.hex, textColor: c.hex })}
                        className={`w-5 h-5 border transition-all ${
                          isSelected ? 'border-signal ring-1 ring-signal scale-110' : 'border-black/30 hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    );
                  })}
                </div>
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

            <label className="flex items-center justify-between text-xs cursor-pointer bg-ground-dimmer p-2 border border-hairline">
              <span className="font-bold text-ink text-[11px]">Pulsación de Graves</span>
              <input
                type="checkbox"
                checked={theme.enableBeatEffect ?? true}
                onChange={(e) => onChangeTheme({ enableBeatEffect: e.target.checked })}
                className="accent-signal w-3.5 h-3.5"
              />
            </label>

            <div className="space-y-2">
              <div>
                <div className="flex justify-between font-mono-data text-[9px] text-ink-secondary mb-1">
                  <span>Sensibilidad a Transientes</span>
                  <span>{((theme.beatSensitivity ?? 0.5) * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={theme.beatSensitivity ?? 0.5}
                  onChange={(e) => onChangeTheme({ beatSensitivity: parseFloat(e.target.value) })}
                  className="w-full accent-signal h-1 bg-ground-dimmer"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono-data text-[9px] text-ink-secondary mb-1">
                  <span>Escala de Graves (Bass)</span>
                  <span>{(theme.bassScaleIntensity ?? 1).toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={theme.bassScaleIntensity ?? 1}
                  onChange={(e) => onChangeTheme({ bassScaleIntensity: parseFloat(e.target.value) })}
                  className="w-full accent-signal h-1 bg-ground-dimmer"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-hairline space-y-1.5">
              <label className="flex items-center justify-between text-[10px] cursor-pointer">
                <span className="text-ink">Pulso en Bordes (Edge Pulse)</span>
                <input
                  type="checkbox"
                  checked={theme.enableEdgePulse ?? true}
                  onChange={(e) => onChangeTheme({ enableEdgePulse: e.target.checked })}
                  className="accent-signal w-3 h-3"
                />
              </label>

              <label className="flex items-center justify-between text-[10px] cursor-pointer">
                <span className="text-ink">Destellos de Platillos</span>
                <input
                  type="checkbox"
                  checked={theme.enableCymbalShimmer ?? true}
                  onChange={(e) => onChangeTheme({ enableCymbalShimmer: e.target.checked })}
                  className="accent-signal w-3 h-3"
                />
              </label>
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
              <label className="flex items-center justify-between text-xs cursor-pointer bg-ground-dimmer p-2 border border-hairline">
                <span className="font-bold text-ink text-[11px]">Partículas Ambientales</span>
                <input
                  type="checkbox"
                  checked={theme.enableParticles ?? true}
                  onChange={(e) => onChangeTheme({ enableParticles: e.target.checked })}
                  className="accent-signal w-3.5 h-3.5"
                />
              </label>

              <label className="flex items-center justify-between text-xs cursor-pointer bg-ground-dimmer p-2 border border-hairline">
                <span className="font-bold text-ink text-[11px]">Brillo / Aura Vocal</span>
                <input
                  type="checkbox"
                  checked={theme.enableVocalGlow ?? true}
                  onChange={(e) => onChangeTheme({ enableVocalGlow: e.target.checked })}
                  className="accent-signal w-3.5 h-3.5"
                />
              </label>
            </div>

            <div className="space-y-2 pt-2 border-t border-hairline">
              <label className="text-[10px] text-ink-secondary block font-semibold">VISIBILIDAD DE VERSOS</label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeTheme({ showOriginal: !theme.showOriginal })}
                  className={`pill-button h-6 text-[9px] ${
                    theme.showOriginal ? 'pill-primary' : 'pill-secondary'
                  }`}
                >
                  Original: {theme.showOriginal ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme({ showTranslation: !theme.showTranslation })}
                  className={`pill-button h-6 text-[9px] ${
                    theme.showTranslation ? 'pill-primary' : 'pill-secondary'
                  }`}
                >
                  Traducción: {theme.showTranslation ? 'ON' : 'OFF'}
                </button>
              </div>

              <div>
                <label className="text-[9px] text-ink-secondary block font-semibold mb-1">SOMBRA DE TEXTO</label>
                <select
                  value={theme.textShadowStyle || 'subtle'}
                  onChange={(e) => onChangeTheme({ textShadowStyle: e.target.value as any })}
                  className="w-full bg-ground-dimmer border border-hairline px-2 py-1 text-[10px] text-ink focus:outline-none"
                >
                  {SHADOW_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
