import React, { useMemo } from 'react';
import { Audio, useVideoConfig } from 'remotion';
import { GOOGLE_FONTS_CSS_URL } from '../fonts';
import {
  TransitionSeries,
  linearTiming,
  springTiming,
} from '@remotion/transitions';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { fade } from '@remotion/transitions/fade';
import { flip } from '@remotion/transitions/flip';
import type {
  ModularScene,
  ModularVoxSpec,
  SafeZonePlatform,
  ShortBeatVoLine,
} from '@/types/shorts';
import { resolveShortStyle, type ResolvedShortStyle } from './presets';
import {
  DynamicBackdrop,
  KineticCaptions,
  OnScreenHookTrack,
} from './motion';
import { ShortSceneRenderer } from './scenes';
import { SafeZoneOverlay } from './safeZones';

export interface StardustShortCompositionProps {
  spec: ModularVoxSpec;
  vo?: ShortBeatVoLine[];
  /** Prefix for loading content/ files, e.g. '/api/shorts/asset?path=' or 'http://localhost:3000/api/shorts/asset?path=' */
  assetBaseUrl?: string;
  /** Optional voiceover audio URL (e.g., '/api/shorts/asset?path=vox-shorts/slug/voice/voice.wav') */
  voiceAudioUrl?: string;
  /** Optional interactive safe-zone overlay for Live Player preview */
  previewSafeZone?: SafeZonePlatform;
}

const TRANSITION_FRAMES = 10;

function resolveAssetUrl(
  projectId: string,
  filename: string | undefined,
  assetBaseUrl: string
): string | undefined {
  if (!filename) return undefined;
  const trimmed = filename.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  const rel = `media/projects/${projectId}/layers/${trimmed}`;
  return `${assetBaseUrl}${encodeURIComponent(rel)}`;
}

function buildTransitionNode(
  kind: ResolvedShortStyle['transition'],
  key: string
) {
  if (kind === 'editorial-wipe') {
    return (
      <TransitionSeries.Transition
        key={key}
        presentation={wipe({ direction: 'from-left' })}
        timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
      />
    );
  }
  if (kind === 'zoom-fade') {
    return (
      <TransitionSeries.Transition
        key={key}
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
      />
    );
  }
  if (kind === 'flip-card') {
    return (
      <TransitionSeries.Transition
        key={key}
        presentation={flip({ direction: 'from-right' })}
        timing={springTiming({
          config: { damping: 20, stiffness: 165 },
          durationInFrames: TRANSITION_FRAMES,
        })}
      />
    );
  }
  return (
    <TransitionSeries.Transition
      key={key}
      presentation={slide({ direction: 'from-right' })}
      timing={springTiming({
        config: { damping: 18, stiffness: 190 },
        durationInFrames: TRANSITION_FRAMES,
      })}
    />
  );
}

export const StardustShortComposition: React.FC<StardustShortCompositionProps> = ({
  spec,
  vo,
  assetBaseUrl = '/api/shorts/asset?path=',
  voiceAudioUrl,
  previewSafeZone = 'none',
}) => {
  const { fps } = useVideoConfig();
  const resolvedStyle = useMemo(() => resolveShortStyle(spec.style), [spec.style]);

  const coverSrc = useMemo(
    () => resolveAssetUrl(spec.projectId, spec.coverFile, assetBaseUrl),
    [spec.projectId, spec.coverFile, assetBaseUrl]
  );

  const resolveLayerUrl = useMemo(
    () => (filename?: string) => resolveAssetUrl(spec.projectId, filename, assetBaseUrl),
    [spec.projectId, assetBaseUrl]
  );

  const scenes: ModularScene[] = useMemo(() => {
    if (spec.scenes && spec.scenes.length > 0) return spec.scenes;
    return [
      {
        id: 'fallback-intro',
        type: 'vinyl-intro',
        startSec: 0,
        endSec: spec.durationSec || 45,
        headline: spec.title,
        subtitle: spec.artist,
      },
    ];
  }, [spec.scenes, spec.durationSec, spec.title, spec.artist]);

  const captionLines: ShortBeatVoLine[] = useMemo(() => {
    if (vo && vo.length > 0) return vo;
    return (spec.voFallback || []).map((line, i) => ({
      beat: `fallback_${i}`,
      text: line.text,
      start: line.start,
      end: line.end,
    }));
  }, [vo, spec.voFallback]);

  const hideCaptionIntervals = useMemo(
    () =>
      scenes
        .filter((s) => s.type === 'lyric-swell')
        .map((s) => ({ start: s.startSec, end: s.endSec })),
    [scenes]
  );

  const sceneDurations = useMemo(() => {
    return scenes.map((sc, idx) => {
      const rawDur = Math.max(24, Math.round((sc.endSec - sc.startSec) * fps));
      const overlapCompensation = idx < scenes.length - 1 ? TRANSITION_FRAMES : 0;
      return Math.max(TRANSITION_FRAMES + 8, rawDur + overlapCompensation);
    });
  }, [scenes, fps]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <style>{`@import url('${GOOGLE_FONTS_CSS_URL}');`}</style>
      <DynamicBackdrop style={resolvedStyle} bpm={spec.bpm || 96} />

      <TransitionSeries>
        {scenes.map((scene, idx) => (
          <React.Fragment key={`${scene.id}-${idx}`}>
            <TransitionSeries.Sequence durationInFrames={sceneDurations[idx]}>
              <ShortSceneRenderer
                scene={scene}
                spec={spec}
                style={resolvedStyle}
                coverSrc={coverSrc}
                resolveLayerUrl={resolveLayerUrl}
              />
            </TransitionSeries.Sequence>
            {idx < scenes.length - 1
              ? buildTransitionNode(resolvedStyle.transition, `tr-${scene.id}-${idx}`)
              : null}
          </React.Fragment>
        ))}
      </TransitionSeries>

      <OnScreenHookTrack cards={spec.onScreenCards || []} style={resolvedStyle} />

      <KineticCaptions
        lines={captionLines}
        style={resolvedStyle}
        hideIntervals={hideCaptionIntervals}
      />

      {voiceAudioUrl ? <Audio src={voiceAudioUrl} /> : null}

      <SafeZoneOverlay
        platform={previewSafeZone}
        captionY={resolvedStyle.captionY}
      />
    </div>
  );
};
