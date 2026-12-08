'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import { ShieldCheck, Smartphone } from 'lucide-react';
import { StardustShortComposition } from '@/remotion/shorts/StardustShortComposition';
import type {
  ModularVoxSpec,
  SafeZonePlatform,
  ShortBeatVoLine,
} from '@/types/shorts';

interface ShortLivePlayerProps {
  spec: ModularVoxSpec;
  vo?: ShortBeatVoLine[];
  voiceAudioUrl?: string;
  safeZone: SafeZonePlatform;
  onChangeSafeZone: (next: SafeZonePlatform) => void;
}

const SCENE_TYPE_LABELS: Record<string, string> = {
  'vinyl-intro': 'Vinilo Intro',
  'photo-card': 'Foto Editorial',
  'daw-rack': 'Rack Pistas DAW',
  'step-sequencer': 'Step Sequencer',
  'split-compare': 'Comparación Split',
  'lyric-swell': 'Coro Bilingüe',
  'kinetic-stat': 'Dato Cinético',
  'quote-spotlight': 'Cita Destacada',
  'closing-loop': 'Cierre Loop',
};

class ShortLivePlayerErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset?: () => void },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="w-full h-full flex flex-col items-center justify-center p-5 text-center space-y-3 bg-ground-deep"
        >
          <p className="font-mono text-xs text-danger font-bold">
            Error al cargar el monitor 9:16
          </p>
          <p className="font-mono text-[11px] text-ink-secondary leading-relaxed">
            {this.state.error.message}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ error: null });
              this.props.onReset?.();
            }}
            className="pill-button pill-secondary min-h-9 px-4 text-xs"
          >
            Reintentar reproductor
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const SAFE_ZONE_OPTIONS: Array<{ value: SafeZonePlatform; label: string }> = [
  { value: 'none', label: 'Off' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'reels', label: 'Reels' },
  { value: 'shorts', label: 'YT' },
  { value: 'universal', label: 'All' },
];

export const ShortLivePlayer: React.FC<ShortLivePlayerProps> = ({
  spec,
  vo,
  voiceAudioUrl,
  safeZone,
  onChangeSafeZone,
}) => {
  const playerRef = useRef<PlayerRef | null>(null);
  const fps = 30;
  const durationInFrames = Math.max(60, Math.round((spec.durationSec || 45) * fps));
  const [currentSec, setCurrentSec] = useState(0);
  const [playerKey, setPlayerKey] = useState(0);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const handleFrame = (e: { detail: { frame: number } }) => {
      setCurrentSec(e.detail.frame / fps);
    };

    player.addEventListener('frameupdate', handleFrame);
    player.addEventListener('timeupdate', handleFrame);
    player.addEventListener('seeked', handleFrame);

    return () => {
      player.removeEventListener('frameupdate', handleFrame);
      player.removeEventListener('timeupdate', handleFrame);
      player.removeEventListener('seeked', handleFrame);
    };
  }, [fps, durationInFrames]);

  const inputProps = useMemo(
    () => ({
      spec,
      vo,
      assetBaseUrl: '/api/shorts/asset?path=',
      voiceAudioUrl,
      previewSafeZone: safeZone,
    }),
    [spec, vo, voiceAudioUrl, safeZone]
  );

  const jumpToScene = (startSec: number) => {
    const targetFrame = Math.max(0, Math.min(durationInFrames - 1, Math.round(startSec * fps)));
    playerRef.current?.seekTo(targetFrame);
    setCurrentSec(targetFrame / fps);
  };

  return (
    <div className="rounded-2xl bg-ground-dimmer border border-hairline p-4 space-y-3.5 shadow-sm">
      {/* Header + Safe Zone Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-hairline/70">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-signal" aria-hidden="true" />
          <Smartphone className="w-4 h-4 text-signal" aria-hidden="true" />
          <span className="font-display text-xs font-bold tracking-tight text-ink">
            MONITOR 9:16 EN VIVO
          </span>
          <span className="font-mono text-[10px] text-ink-secondary hidden sm:inline">
            {currentSec.toFixed(1)}s / {(spec.durationSec || 45).toFixed(1)}s
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-signal-lift hidden sm:inline" aria-hidden="true" />
          <SegmentedControl
            aria-label="Guía de zona segura"
            value={safeZone}
            onValueChange={(next) => {
              if (
                next === 'none' ||
                next === 'tiktok' ||
                next === 'reels' ||
                next === 'shorts' ||
                next === 'universal'
              ) {
                onChangeSafeZone(next);
              }
            }}
            className="flex items-center gap-1 bg-ground p-1 rounded-full border border-hairline font-mono text-[10px]"
          >
            {SAFE_ZONE_OPTIONS.map((opt) => (
              <SegmentedControlItem
                key={opt.value}
                value={opt.value}
                className="px-2.5 py-1.5 min-h-7 rounded-full cursor-pointer transition text-ink-secondary hover:text-ink data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:font-bold"
              >
                {opt.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
      </div>

      {/* 9:16 Vertical Stage */}
      <div className="flex items-center justify-center bg-ground-deep/80 rounded-xl p-3 border border-hairline/50">
        <div
          className="w-full mx-auto rounded-xl overflow-hidden border border-hairline shadow-lg bg-ground-deep"
          style={{ maxWidth: '330px', aspectRatio: '9/16' }}
        >
          <ShortLivePlayerErrorBoundary
            key={playerKey}
            onReset={() => setPlayerKey((k) => k + 1)}
          >
            <Player
              ref={playerRef}
              component={StardustShortComposition}
              inputProps={inputProps}
              compositionWidth={1080}
              compositionHeight={1920}
              fps={fps}
              durationInFrames={durationInFrames}
              controls
              loop
              style={{ width: '100%', height: '100%' }}
            />
          </ShortLivePlayerErrorBoundary>
        </div>
      </div>

      {/* Quick Scene Jump Bar */}
      {spec.scenes && spec.scenes.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            Saltar a escena ({spec.scenes.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {spec.scenes.map((sc, idx) => {
              const isActive = currentSec >= sc.startSec && currentSec < sc.endSec;
              const sceneLabel = SCENE_TYPE_LABELS[sc.type] || sc.type;
              return (
                <button
                  key={`${sc.id}-${idx}`}
                  type="button"
                  onClick={() => jumpToScene(sc.startSec)}
                  className={`px-3 py-1.5 min-h-8 rounded-full border font-mono text-[11px] transition cursor-pointer ${
                    isActive
                      ? 'border-signal bg-signal/20 text-signal font-bold'
                      : 'border-hairline bg-ground text-ink-secondary hover:text-ink hover:border-signal/60'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')} {sceneLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
