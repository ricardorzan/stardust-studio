import React from 'react';
import { Composition } from 'remotion';
import {
  SpotifyLyricsComposition,
} from './SpotifyLyricsComposition';
import { StardustShortComposition } from './shorts/StardustShortComposition';
import { LyricLine, VideoTheme } from '@/types/lyrics';
import type { ModularVoxSpec } from '@/types/shorts';

const defaultLyrics: LyricLine[] = [];

const defaultTheme: VideoTheme = {
  aspectRatio: '16:9',
  fps: 30,
  backgroundType: 'gradient',
  gradientPreset: 'stardust-nocturnal',
  accentColor: '#F3D37A',
  highlightColor: '#F3D37A',
  textColor: '#F2F6F7',
  fontSize: 56,
  secondaryFontSize: 38,
  showOriginal: true,
  showTranslation: true,
  enableBeatEffect: true,
  enableEdgePulse: true,
  edgePulseColor: '#09191E',
  enableCymbalShimmer: true,
  beatSensitivity: 0.5,
  fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  textAlign: 'left',
  primaryText: 'translated',
  languageOrder: 'spanish-top',
  backgroundDim: 40,
  backgroundBlur: 0,
  imageScale: 100,
  imagePositionX: 50,
  imagePositionY: 50,
  primaryFontWeight: 'bold',
  secondaryFontWeight: 'medium',
  textShadowStyle: 'subtle',
  fontPreset: 'stardust-editorial',
  beatOffsetMs: 0,
  beatDecaySpeed: 'punchy',
  enableVocalGlow: true,
  enableParticles: true,
  bassScaleIntensity: 1.0,
  transitionDuration: 0.8,
  transitionCurve: 'smooth',
  dimInactiveOpacity: 38,
  enableMicroScale: true,
};

const DEFAULT_SHORT_SPEC: ModularVoxSpec = {
  projectId: 'stardust-preview',
  compositionId: 'StardustShort',
  title: 'Ode to the Mets',
  artist: 'The Strokes',
  year: 2020,
  bpm: 92,
  durationSec: 12,
  style: {
    preset: 'nocturnal-archive',
    captionStyle: 'kinetic-pop',
    captionSize: 72,
    captionY: 1320,
    motionIntensity: 'dynamic',
    transition: 'whip-slide',
  },
  onScreenCards: [
    {
      fromSec: 0,
      durationSec: 3.5,
      variant: 'hook',
      kicker: 'THE STROKES · 2020',
      text: 'LA BATERÍA NACIÓ DE UN ACCIDENTE',
    },
  ],
  scenes: [
    {
      id: 'intro',
      type: 'vinyl-intro',
      startSec: 0,
      endSec: 6,
      headline: 'Ode to the Mets',
      subtitle: 'The Strokes · 92 BPM',
    },
    {
      id: 'stat',
      type: 'kinetic-stat',
      startSec: 6,
      endSec: 12,
      kicker: 'PRODUCCIÓN',
      statValue: 2020,
      statLabel: 'El álbum que revivió a The Strokes',
    },
  ],
  voFallback: [
    { text: 'Esta línea de batería empezó como una broma en el estudio.', start: 0.3, end: 4.5 },
    { text: 'Y terminó cerrando el mejor disco de la década.', start: 5.0, end: 9.5 },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Composición YouTube 16:9 */}
      <Composition<any, any>
        id="SpotifyLyricsLandscape"
        component={SpotifyLyricsComposition}
        durationInFrames={30 * 30}
        fps={30}
        width={1920}
        height={1080}
        calculateMetadata={({ props }) => {
          const themeObj = props?.theme as VideoTheme | undefined;
          const fps = themeObj?.fps === 60 ? 60 : 30;
          return {
            fps,
            durationInFrames: Math.max(fps, Math.ceil(Number(props?.audioDuration || 30) * fps)),
            props,
          };
        }}
        defaultProps={{
          lyrics: defaultLyrics,
          theme: defaultTheme,
          audioDuration: 30,
          beats: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5, 13.5],
          cymbals: [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0, 11.0, 12.0, 13.0],
        }}
      />

      {/* Composición Shorts / TikTok 9:16 (Lyrics) */}
      <Composition<any, any>
        id="SpotifyLyricsPortrait"
        component={SpotifyLyricsComposition}
        durationInFrames={30 * 30}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={({ props }) => {
          const themeObj = props?.theme as VideoTheme | undefined;
          const fps = themeObj?.fps === 60 ? 60 : 30;
          return {
            fps,
            durationInFrames: Math.max(fps, Math.ceil(Number(props?.audioDuration || 30) * fps)),
            props,
          };
        }}
        defaultProps={{
          lyrics: defaultLyrics,
          theme: { ...defaultTheme, aspectRatio: '9:16' },
          audioDuration: 30,
          beats: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5, 13.5],
          cymbals: [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0, 11.0, 12.0, 13.0],
        }}
      />

      {/* Composición Unificada FaceLess Shorts (Motion Graphics v2) */}
      <Composition<any, any>
        id="StardustShort"
        component={StardustShortComposition}
        durationInFrames={12 * 30}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={({ props }) => {
          const spec = props?.spec as ModularVoxSpec | undefined;
          return {
            fps: 30,
            durationInFrames: Math.max(60, Math.round(Number(spec?.durationSec || 45) * 30)),
            props,
          };
        }}
        defaultProps={{
          spec: DEFAULT_SHORT_SPEC,
          vo: [],
          assetBaseUrl: '/api/shorts/asset?path=',
          previewSafeZone: 'none',
        }}
      />
    </>
  );
};
