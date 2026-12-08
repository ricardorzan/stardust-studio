'use client';

import React, { useRef, useEffect } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import { SpotifyLyricsComposition } from '@/remotion/SpotifyLyricsComposition';
import { LyricLine, VideoTheme } from '@/types/lyrics';
import { Monitor, Smartphone, Play } from 'lucide-react';

export interface VideoPlayerController {
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seekTo: (seconds: number) => void;
  getCurrentTime: () => number;
  isPlaying: () => boolean;
}

interface VideoPreviewPlayerProps {
  lyrics: LyricLine[];
  theme: VideoTheme;
  audioUrl?: string;
  audioDuration: number;
  beats: number[];
  cymbals?: number[];
  onChangeAspectRatio: (ratio: '16:9' | '9:16') => void;
  onTimeUpdate?: (seconds: number) => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  controllerRef?: React.MutableRefObject<VideoPlayerController | null>;
  className?: string;
}

export const VideoPreviewPlayer: React.FC<VideoPreviewPlayerProps> = ({
  lyrics,
  theme,
  audioUrl,
  audioDuration,
  beats,
  cymbals,
  onChangeAspectRatio,
  onTimeUpdate,
  onPlayStateChange,
  controllerRef,
  className = '',
}) => {
  const playerRef = useRef<PlayerRef | null>(null);

  const isVertical = theme.aspectRatio === '9:16';
  const compositionWidth = isVertical ? 1080 : 1920;
  const compositionHeight = isVertical ? 1920 : 1080;
  const fps = theme.fps === 60 ? 60 : 30;
  const durationInFrames = Math.max(fps, Math.ceil((audioDuration || 30) * fps));

  // Mantener referencias estables de callbacks para evitar recrear event listeners en cada tick
  const onTimeUpdateRef = useRef(onTimeUpdate);
  onTimeUpdateRef.current = onTimeUpdate;

  const onPlayStateChangeRef = useRef(onPlayStateChange);
  onPlayStateChangeRef.current = onPlayStateChange;

  // Registrar controlador y escuchar eventos de Remotion Player de forma 100% estable
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    if (controllerRef) {
      controllerRef.current = {
        play: () => {
          try {
            playerRef.current?.play();
          } catch (e) {
            console.warn('Error al reproducir video:', e);
          }
        },
        pause: () => {
          try {
            playerRef.current?.pause();
          } catch (e) {
            console.warn('Error al pausar video:', e);
          }
        },
        toggle: () => {
          try {
            playerRef.current?.toggle();
          } catch (e) {
            console.warn('Error al alternar reproducción de video:', e);
          }
        },
        seekTo: (seconds: number) => {
          try {
            const targetFrame = Math.max(0, Math.min(durationInFrames - 1, Math.round(seconds * fps)));
            playerRef.current?.seekTo(targetFrame);
          } catch (e) {
            console.warn('Error al buscar frame en video:', e);
          }
        },
        getCurrentTime: () => {
          const frame = playerRef.current?.getCurrentFrame() ?? 0;
          return frame / fps;
        },
        isPlaying: () => playerRef.current?.isPlaying() ?? false,
      };
    }

    const handleTimeUpdate = (e: { detail: { frame: number } }) => {
      const sec = e.detail.frame / fps;
      onTimeUpdateRef.current?.(sec);
    };

    const handlePlay = () => {
      onPlayStateChangeRef.current?.(true);
    };

    const handlePause = () => {
      onPlayStateChangeRef.current?.(false);
    };

    const handleSeeked = (e: { detail: { frame: number } }) => {
      const sec = e.detail.frame / fps;
      onTimeUpdateRef.current?.(sec);
    };

    player.addEventListener('timeupdate', handleTimeUpdate);
    player.addEventListener('frameupdate', handleTimeUpdate);
    player.addEventListener('play', handlePlay);
    player.addEventListener('pause', handlePause);
    player.addEventListener('seeked', handleSeeked);

    return () => {
      if (controllerRef) {
        controllerRef.current = null;
      }
      player.removeEventListener('timeupdate', handleTimeUpdate);
      player.removeEventListener('frameupdate', handleTimeUpdate);
      player.removeEventListener('play', handlePlay);
      player.removeEventListener('pause', handlePause);
      player.removeEventListener('seeked', handleSeeked);
    };
  }, [fps, durationInFrames, controllerRef]);

  return (
    <div className={`bg-ground rounded-2xl border border-hairline/80 p-4 sm:p-5 flex flex-col gap-4 text-ink h-full shadow-sm ${className}`}>
      {/* Cabecera Limpia: Título y Selector de Formato */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-hairline/60">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-signal animate-pulse" />
          <h2 className="font-display text-sm font-bold tracking-tight text-ink">
            MONITOR DE VIDEO
          </h2>
          <span className="text-[11px] text-ink-muted font-mono hidden sm:inline">
            · Remotion {fps} FPS
          </span>
        </div>

        {/* Selector de Aspect Ratio Moderno (Pill Segmentado) */}
        <SegmentedControl
          aria-label="Relación de aspecto"
          value={theme.aspectRatio}
          onValueChange={(val) => {
            if (val === '16:9' || val === '9:16') {
              onChangeAspectRatio(val);
            }
          }}
          className="flex items-center gap-1 bg-ground-dimmer/70 p-1 rounded-full border border-hairline/60"
        >
          <SegmentedControlItem
            value="16:9"
            className="h-7 px-3 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer text-ink-secondary hover:text-ink hover:bg-ground/50 data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:shadow-sm"
            title="Formato Horizontal (16:9 para YouTube / TV)"
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            <span>16:9</span>
          </SegmentedControlItem>
          <SegmentedControlItem
            value="9:16"
            className="h-7 px-3 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer text-ink-secondary hover:text-ink hover:bg-ground/50 data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:shadow-sm"
            title="Formato Vertical (9:16 para TikTok / Shorts / Reels)"
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>9:16</span>
          </SegmentedControlItem>
        </SegmentedControl>
      </div>

      {/* Visor de Video: Escenario Limpio y Des-encapsulado */}
      <div className="flex-1 flex items-center justify-center min-h-[360px] bg-ground-dimmer/50 rounded-xl p-3 sm:p-5 relative overflow-hidden">
        <div
          className="w-full transition-all duration-300 ease-out flex items-center justify-center mx-auto"
          style={{
            maxWidth: isVertical ? '320px' : '680px',
            aspectRatio: isVertical ? '9/16' : '16/9',
          }}
        >
          <div className="w-full h-full rounded-xl overflow-hidden shadow-md border border-hairline/60 bg-black">
            <Player
              ref={playerRef}
              component={SpotifyLyricsComposition}
              inputProps={{
                lyrics,
                theme,
                audioUrl: audioUrl || undefined,
                audioDuration,
                beats,
                cymbals,
              }}
              durationInFrames={durationInFrames}
              fps={fps}
              compositionWidth={compositionWidth}
              compositionHeight={compositionHeight}
              style={{
                width: '100%',
                height: '100%',
              }}
              controls
              autoPlay={false}
              loop
            />
          </div>
        </div>
      </div>

      {/* Pie de Información Limpio */}
      <div className="flex items-center justify-between text-xs text-ink-secondary px-1 pt-0.5 font-mono">
        <span className="flex items-center gap-2">
          <Play className="w-3 h-3 text-signal" />
          <span>Controles de video sincronizados en tiempo real</span>
        </span>
        <span className="text-ink font-semibold">
          {isVertical ? '1080 × 1920 (Vertical)' : '1920 × 1080 (Horizontal)'}
        </span>
      </div>
    </div>
  );
};
