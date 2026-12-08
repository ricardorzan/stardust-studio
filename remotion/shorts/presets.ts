import { COLORS } from '../brand';
import {
  FONT_BODY,
  FONT_DISPLAY,
  FONT_EDITORIAL,
  FONT_MONO,
  FONT_SERIF,
} from '../fonts';
import type {
  ShortCaptionStyle,
  ShortMotionIntensity,
  ShortPresetId,
  ShortStyleConfig,
  ShortTransitionKind,
} from '@/types/shorts';

export interface ShortPresetDefinition {
  id: ShortPresetId;
  label: string;
  tagline: string;
  bgBase: string;
  bgSecondary: string;
  surface: string;
  surfaceBorder: string;
  textPrimary: string;
  textSecondary: string;
  defaultAccent: string;
  defaultSecondary: string;
  headlineFont: string;
  bodyFont: string;
  monoFont: string;
  defaultCaptionStyle: ShortCaptionStyle;
  defaultTransition: ShortTransitionKind;
  defaultMotion: ShortMotionIntensity;
  stickerCards: boolean;
  paperCards: boolean;
}

export const SHORT_PRESETS: Record<ShortPresetId, ShortPresetDefinition> = {
  'nocturnal-archive': {
    id: 'nocturnal-archive',
    label: 'Nocturnal Archive',
    tagline: 'Estética oficial @stardustletras: teal profundo, dorado cálido e Instrument Serif.',
    bgBase: COLORS.background,
    bgSecondary: COLORS.surface,
    surface: 'rgba(17, 40, 48, 0.92)',
    surfaceBorder: COLORS.border,
    textPrimary: COLORS.textPrimary,
    textSecondary: COLORS.textSecondary,
    defaultAccent: COLORS.primary,
    defaultSecondary: COLORS.secondary,
    headlineFont: FONT_SERIF,
    bodyFont: FONT_DISPLAY,
    monoFont: FONT_MONO,
    defaultCaptionStyle: 'kinetic-pop',
    defaultTransition: 'whip-slide',
    defaultMotion: 'dynamic',
    stickerCards: false,
    paperCards: false,
  },
  'editorial-collage': {
    id: 'editorial-collage',
    label: 'Editorial Collage',
    tagline: 'Documental estilo Vox: recortes con borde blanco, papel archival y Source Serif.',
    bgBase: '#12100E',
    bgSecondary: '#1F1B18',
    surface: 'rgba(28, 24, 21, 0.94)',
    surfaceBorder: '#3D352E',
    textPrimary: '#F7F2E8',
    textSecondary: '#C8BEB0',
    defaultAccent: '#F3D37A',
    defaultSecondary: '#E8879F',
    headlineFont: FONT_EDITORIAL,
    bodyFont: FONT_BODY,
    monoFont: FONT_MONO,
    defaultCaptionStyle: 'pill-highlight',
    defaultTransition: 'editorial-wipe',
    defaultMotion: 'dynamic',
    stickerCards: true,
    paperCards: true,
  },
  'tiktok-kinetic': {
    id: 'tiktok-kinetic',
    label: 'TikTok Kinetic',
    tagline: 'Alto impacto móvil: negro obsidiana, tipografía extragrande y energía cinética.',
    bgBase: '#07090D',
    bgSecondary: '#111623',
    surface: 'rgba(16, 21, 34, 0.94)',
    surfaceBorder: '#27314A',
    textPrimary: '#FFFFFF',
    textSecondary: '#A8B6D1',
    defaultAccent: '#F3D37A',
    defaultSecondary: '#38BDF8',
    headlineFont: FONT_DISPLAY,
    bodyFont: FONT_DISPLAY,
    monoFont: FONT_MONO,
    defaultCaptionStyle: 'kinetic-pop',
    defaultTransition: 'whip-slide',
    defaultMotion: 'high-energy',
    stickerCards: false,
    paperCards: false,
  },
};

export const DEFAULT_SHORT_STYLE: Required<ShortStyleConfig> = {
  preset: 'nocturnal-archive',
  accentColor: COLORS.primary,
  secondaryColor: COLORS.secondary,
  fontScale: 1.0,
  captionStyle: 'kinetic-pop',
  captionSize: 72,
  captionY: 1320,
  motionIntensity: 'dynamic',
  transition: 'whip-slide',
  showStarfield: true,
  showFilmGrain: true,
  showBpmBars: true,
  showProgressBar: true,
};

export interface ResolvedShortStyle {
  presetDef: ShortPresetDefinition;
  preset: ShortPresetId;
  accentColor: string;
  secondaryColor: string;
  fontScale: number;
  captionStyle: ShortCaptionStyle;
  captionSize: number;
  captionY: number;
  motionIntensity: ShortMotionIntensity;
  transition: ShortTransitionKind;
  showStarfield: boolean;
  showFilmGrain: boolean;
  showBpmBars: boolean;
  showProgressBar: boolean;
  springConfig: { damping: number; stiffness: number; mass: number };
  kenBurnsZoom: number;
  parallaxPx: number;
  driftPx: number;
}

export function resolveShortStyle(input?: ShortStyleConfig): ResolvedShortStyle {
  const presetId: ShortPresetId =
    input?.preset && SHORT_PRESETS[input.preset] ? input.preset : 'nocturnal-archive';
  const presetDef = SHORT_PRESETS[presetId];

  const motionIntensity: ShortMotionIntensity =
    input?.motionIntensity || presetDef.defaultMotion;

  const springConfig =
    motionIntensity === 'high-energy'
      ? { damping: 12, stiffness: 230, mass: 0.72 }
      : motionIntensity === 'dynamic'
      ? { damping: 16, stiffness: 175, mass: 0.85 }
      : { damping: 24, stiffness: 130, mass: 1.0 };

  const kenBurnsZoom =
    motionIntensity === 'high-energy' ? 0.1 : motionIntensity === 'dynamic' ? 0.065 : 0.03;
  const parallaxPx =
    motionIntensity === 'high-energy' ? 26 : motionIntensity === 'dynamic' ? 16 : 8;
  const driftPx =
    motionIntensity === 'high-energy' ? 8 : motionIntensity === 'dynamic' ? 5 : 2.5;

  const rawScale = typeof input?.fontScale === 'number' ? input.fontScale : 1.0;
  const fontScale = Math.max(0.85, Math.min(1.3, rawScale));

  const rawCapSize = typeof input?.captionSize === 'number' ? input.captionSize : 72;
  const captionSize = Math.max(48, Math.min(96, rawCapSize));

  const rawCapY = typeof input?.captionY === 'number' ? input.captionY : 1320;
  const captionY = Math.max(1150, Math.min(1480, rawCapY));

  return {
    presetDef,
    preset: presetId,
    accentColor: input?.accentColor || presetDef.defaultAccent,
    secondaryColor: input?.secondaryColor || presetDef.defaultSecondary,
    fontScale,
    captionStyle: input?.captionStyle || presetDef.defaultCaptionStyle,
    captionSize,
    captionY,
    motionIntensity,
    transition: input?.transition || presetDef.defaultTransition,
    showStarfield: input?.showStarfield ?? presetId !== 'editorial-collage',
    showFilmGrain: input?.showFilmGrain ?? true,
    showBpmBars: input?.showBpmBars ?? true,
    showProgressBar: input?.showProgressBar ?? true,
    springConfig,
    kenBurnsZoom,
    parallaxPx,
    driftPx,
  };
}
