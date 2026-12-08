import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ACCENT_GRADIENT,
  COLORS,
  EASINGS,
  IG_SAFE,
  MOTION_LIMITS,
  RADIUS,
  SAFE_PIVOT,
  SHADOW,
} from '../brand';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO, FONT_SERIF } from '../fonts';
import { CollageBoard, type CamKey } from './collage';
import { OnScreenTrack, type OnScreenCardItem } from './onscreen';
import { Captions, NocturnalBackdrop, type VoLine } from './shorts';
import { AlbumVinylCover } from './vinyl';
import type { ModularScene, ModularVoxSpec } from './modular-schema';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const STAGE_BOX: React.CSSProperties = {
  position: 'absolute',
  left: IG_SAFE.left,
  width: IG_SAFE.width,
  top: IG_SAFE.top + 112,
  height: IG_SAFE.bottom - IG_SAFE.top - 122,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
};

function clampZoom(z?: number): number {
  if (typeof z !== 'number' || Number.isNaN(z)) return 1.01;
  return Math.max(1.0, Math.min(MOTION_LIMITS.maxZoom, z));
}

function buildCameraKeys(spec: ModularVoxSpec, fps: number, totalFrames: number): CamKey[] {
  const keys: CamKey[] = [{ f: 0, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.0 }];
  const sorted = [...spec.scenes].sort((a, b) => a.startSec - b.startSec);

  sorted.forEach((scene, idx) => {
    const arrivalFrame = Math.max(1, Math.min(totalFrames - 2, Math.round((scene.startSec + 0.35) * fps)));
    const prevF = keys[keys.length - 1].f;
    if (arrivalFrame > prevF + 2) {
      const dx = idx % 2 === 0 ? 2 : -2;
      const dy = idx % 3 === 0 ? -6 : 5;
      keys.push({
        f: arrivalFrame,
        x: SAFE_PIVOT.x + dx,
        y: SAFE_PIVOT.y + dy,
        z: clampZoom(scene.camZoom),
      });
    }
  });

  const endFrame = Math.max(keys[keys.length - 1].f + 2, totalFrames - 1);
  keys.push({ f: endFrame, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.0 });
  return keys;
}

const SceneFrameCard: React.FC<{
  src: string;
  tag?: string;
  caption?: string;
  height?: number;
  fadeIn?: number;
  idleOffset?: number;
}> = ({ src, tag, caption, height = 340, fadeIn = 1, idleOffset = 0 }) => {
  const frame = useCurrentFrame();
  const driftY = Math.sin(frame * 0.024 + idleOffset) * MOTION_LIMITS.idleDriftY;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: RADIUS.panel,
        overflow: 'hidden',
        backgroundColor: COLORS.surface,
        border: `1.5px solid ${COLORS.border}`,
        boxShadow: SHADOW.card,
        opacity: fadeIn,
        transform: `translateY(${driftY}px)`,
      }}
    >
      <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(9,25,30,0.08) 0%, rgba(9,25,30,0.05) 55%, rgba(9,25,30,0.82) 100%)',
        }}
      />
      {tag ? (
        <div
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            padding: '5px 12px',
            borderRadius: 8,
            backgroundColor: 'rgba(9, 25, 30, 0.88)',
            border: `1px solid ${COLORS.primary}`,
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: 1.1,
            color: COLORS.primary,
          }}
        >
          {tag}
        </div>
      ) : null}
      {caption ? (
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 14,
            fontFamily: FONT_MONO,
            fontSize: 15,
            letterSpacing: 1.2,
            textTransform: 'uppercase',
            color: COLORS.textSecondary,
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
};

const SceneStepSequencer: React.FC<{
  presetName: string;
  bpm: number;
  pattern: Array<'primary' | 'secondary' | 'off'>;
  fadeIn: number;
}> = ({ presetName, bpm, pattern, fadeIn }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stepsPerSec = (bpm / 60) * 2;
  const activeStep = Math.floor((frame / fps) * stepsPerSec) % Math.max(1, pattern.length);

  return (
    <div
      style={{
        width: '100%',
        padding: '16px 18px',
        borderRadius: RADIUS.panel,
        backgroundColor: COLORS.surface,
        border: `1.5px solid ${COLORS.border}`,
        boxShadow: SHADOW.soft,
        opacity: fadeIn,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_MONO,
          fontSize: 14,
          letterSpacing: 1.2,
        }}
      >
        <span style={{ color: COLORS.textSecondary }}>
          ● PRESET: {presetName.toUpperCase()} · {bpm} BPM
        </span>
        <span style={{ color: COLORS.secondary }}>ACTIVE LOOP</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${pattern.length}, 1fr)`, gap: 8 }}>
        {pattern.map((slot, idx) => {
          const isHead = idx === activeStep;
          const isPrimary = slot === 'primary';
          const isSecondary = slot === 'secondary';
          const bg = isPrimary
            ? COLORS.primary
            : isSecondary
            ? 'rgba(90, 194, 176, 0.25)'
            : COLORS.background;
          const borderColor = isHead
            ? COLORS.textPrimary
            : isPrimary
            ? COLORS.primary
            : isSecondary
            ? COLORS.secondary
            : COLORS.border;

          return (
            <div
              key={idx}
              style={{
                height: 44,
                borderRadius: 8,
                backgroundColor: bg,
                border: `1.5px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${isHead ? 1.04 : 1})`,
              }}
            >
              <div
                style={{
                  width: 5,
                  height: 16,
                  borderRadius: 3,
                  backgroundColor: isPrimary
                    ? COLORS.background
                    : isSecondary
                    ? COLORS.secondary
                    : COLORS.border,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ModularSceneRenderer: React.FC<{
  scene: ModularScene;
  spec: ModularVoxSpec;
  isFirstScene: boolean;
  layerUrl: (filename?: string) => string;
  coverSrc: string;
}> = ({ scene, spec, isFirstScene, layerUrl, coverSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durFrames = Math.max(12, Math.round((scene.endSec - scene.startSec) * fps));

  const enterOpacity = isFirstScene
    ? 1
    : interpolate(frame, [0, 10], [0, 1], { ...CLAMP, easing: EASINGS.easeOut });
  const exitOpacity = interpolate(frame, [durFrames - 8, durFrames], [1, 0], {
    ...CLAMP,
    easing: EASINGS.easeIn,
  });
  const opacity = Math.min(enterOpacity, exitOpacity);
  const slideY = isFirstScene
    ? 0
    : interpolate(frame, [0, 12], [18, 0], { ...CLAMP, easing: EASINGS.easeOut });

  const photoSrc = scene.imageFile ? layerUrl(scene.imageFile) : coverSrc;

  if (scene.type === 'vinyl-intro' || scene.type === 'closing-loop') {
    const pattern = scene.pattern ?? ['primary', 'off', 'secondary', 'off', 'secondary', 'secondary', 'primary', 'off'];
    return (
      <div style={{ ...STAGE_BOX, gap: 22, opacity, transform: `translateY(${slideY}px)` }}>
        <AlbumVinylCover
          src={coverSrc}
          size={360}
          vinylPeek={112}
          cornerTag={`${spec.artist.toUpperCase()} ${spec.year ? `· ${spec.year}` : ''}`}
          localFrame={frame}
        />
        <div style={{ textAlign: 'center', padding: '0 12px' }}>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 64,
              lineHeight: 0.96,
              color: COLORS.textPrimary,
            }}
          >
            {scene.headline || spec.title}
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              letterSpacing: 2.2,
              textTransform: 'uppercase',
              color: COLORS.textSecondary,
              marginTop: 8,
            }}
          >
            {scene.subtitle || `${spec.artist} ${spec.bpm ? `· ${spec.bpm} BPM` : ''}`}
          </div>
        </div>
        <SceneStepSequencer
          presetName={scene.presetName || spec.title}
          bpm={scene.bpm || spec.bpm || 96}
          pattern={pattern}
          fadeIn={opacity}
        />
      </div>
    );
  }

  if (scene.type === 'step-sequencer') {
    const pattern = scene.pattern ?? ['primary', 'off', 'secondary', 'secondary', 'off', 'primary', 'secondary', 'off'];
    return (
      <div style={{ ...STAGE_BOX, gap: 20, opacity, transform: `translateY(${slideY}px)` }}>
        <SceneFrameCard
          src={photoSrc}
          tag={scene.imageTag}
          caption={scene.subtitle}
          height={410}
          fadeIn={opacity}
        />
        <SceneStepSequencer
          presetName={scene.presetName || scene.headline || 'PATTERN'}
          bpm={scene.bpm || spec.bpm || 96}
          pattern={pattern}
          fadeIn={opacity}
        />
      </div>
    );
  }

  if (scene.type === 'daw-rack') {
    const tracks = scene.tracks ?? [
      { index: '01', label: 'RITMO BASE', activeAtSec: scene.startSec, accent: 'primary' as const },
      { index: '02', label: 'ARMONÍA PRINCIPAL', activeAtSec: scene.startSec + 1.5, accent: 'secondary' as const },
    ];
    const globalSec = scene.startSec + frame / fps;

    return (
      <div style={{ ...STAGE_BOX, gap: 18, opacity, transform: `translateY(${slideY}px)` }}>
        <SceneFrameCard
          src={photoSrc}
          tag={scene.imageTag}
          caption={scene.subtitle}
          height={310}
          fadeIn={opacity}
        />
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tracks.map((tr, i) => {
            const activeAt = tr.activeAtSec ?? scene.startSec + i * 1.4;
            const isOn = globalSec >= activeAt;
            const accentColor = tr.accent === 'secondary' ? COLORS.secondary : COLORS.primary;
            return (
              <div
                key={tr.index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: RADIUS.window,
                  backgroundColor: isOn ? COLORS.surface : 'rgba(17, 40, 48, 0.42)',
                  border: `1.5px solid ${isOn ? accentColor : COLORS.border}`,
                  opacity: isOn ? 1 : 0.48,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 15,
                      fontWeight: 700,
                      color: isOn ? accentColor : COLORS.textSecondary,
                    }}
                  >
                    {tr.index}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontSize: 21,
                      fontWeight: 700,
                      color: COLORS.textPrimary,
                      letterSpacing: 0.4,
                    }}
                  >
                    {tr.label}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 14,
                    fontWeight: 700,
                    color: isOn ? accentColor : COLORS.textSecondary,
                  }}
                >
                  {isOn ? '● ON' : 'OFF'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (scene.type === 'split-compare') {
    const sweepProgress = interpolate(frame, [6, 28], [0, 1], { ...CLAMP, easing: EASINGS.easeOut });
    return (
      <div style={{ ...STAGE_BOX, gap: 20, opacity, transform: `translateY(${slideY}px)` }}>
        <SceneFrameCard
          src={photoSrc}
          tag={scene.imageTag}
          caption={scene.subtitle}
          height={330}
          fadeIn={opacity}
        />
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 230,
            borderRadius: RADIUS.panel,
            overflow: 'hidden',
            border: `1.5px solid ${COLORS.border}`,
            backgroundColor: COLORS.surface,
            boxShadow: SHADOW.card,
          }}
        >
          <div
            style={{
              height: '50%',
              padding: '18px 22px',
              background: 'linear-gradient(180deg, rgba(90,194,176,0.22), rgba(17,40,48,0.6))',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 34, color: COLORS.primary }}>
              {scene.topLabel || scene.headline || 'SUPERFICIE LUMINOSA'}
            </div>
          </div>
          <div
            style={{
              height: '50%',
              padding: '18px 22px',
              background: 'linear-gradient(180deg, rgba(17,40,48,0.8), rgba(9,25,30,0.95))',
              borderTop: `2px solid ${COLORS.danger}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 34, color: COLORS.danger }}>
              {scene.bottomLabel || scene.subtitle || 'FONDO OSCURO'}
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: '50%',
              height: 3,
              width: `${sweepProgress * 100}%`,
              background: ACCENT_GRADIENT,
              transform: 'translateY(-50%)',
            }}
          />
        </div>
      </div>
    );
  }

  if (scene.type === 'lyric-swell') {
    const lineProgress = interpolate(frame, [4, durFrames - 6], [0, 1], CLAMP);
    return (
      <div style={{ ...STAGE_BOX, gap: 26, opacity, transform: `translateY(${slideY}px)` }}>
        <div
          style={{
            width: '100%',
            padding: '44px 32px',
            borderRadius: RADIUS.card,
            background: `linear-gradient(160deg, ${COLORS.surface}, ${COLORS.background})`,
            border: `1.5px solid ${COLORS.primary}`,
            boxShadow: SHADOW.card,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 18,
          }}
        >
          {scene.kicker ? (
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 15,
                letterSpacing: 2,
                textTransform: 'uppercase',
                color: COLORS.secondary,
              }}
            >
              {scene.kicker}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 42,
              fontWeight: 800,
              fontStyle: 'italic',
              lineHeight: 1.15,
              color: COLORS.primary,
            }}
          >
            {scene.lyricEs || scene.headline || spec.title}
          </div>
          {scene.lyricEn ? (
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 34,
                fontStyle: 'italic',
                lineHeight: 1.2,
                color: COLORS.textPrimary,
                opacity: 0.9,
              }}
            >
              {scene.lyricEn}
            </div>
          ) : null}
          <div
            style={{
              width: '100%',
              height: 4,
              borderRadius: 999,
              backgroundColor: COLORS.border,
              overflow: 'hidden',
              marginTop: 8,
            }}
          >
            <div
              style={{
                width: `${lineProgress * 100}%`,
                height: '100%',
                background: ACCENT_GRADIENT,
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Default: photo-card
  return (
    <div style={{ ...STAGE_BOX, gap: 22, opacity, transform: `translateY(${slideY}px)` }}>
      <SceneFrameCard
        src={photoSrc}
        tag={scene.imageTag}
        caption={scene.subtitle}
        height={470}
        fadeIn={opacity}
      />
      {scene.headline ? (
        <div
          style={{
            width: '100%',
            padding: '18px 22px',
            borderRadius: RADIUS.panel,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
          }}
        >
          {scene.kicker ? (
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 14,
                letterSpacing: 1.8,
                color: COLORS.secondary,
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              {scene.kicker}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 28,
              fontWeight: 600,
              color: COLORS.textPrimary,
              lineHeight: 1.25,
            }}
          >
            {scene.headline}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const ModularVoxComposition: React.FC<{
  spec: ModularVoxSpec;
  vo?: VoLine[];
}> = ({ spec, vo }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const layerUrl = (filename?: string) =>
    staticFile(`projects/${spec.projectId}/layers/${filename || spec.coverFile || 'cover.jpg'}`);
  const coverSrc = layerUrl(spec.coverFile || 'cover.jpg');

  const camKeys = useMemo(
    () => buildCameraKeys(spec, fps, durationInFrames),
    [spec, fps, durationInFrames]
  );

  const onScreenItems: OnScreenCardItem[] = useMemo(
    () =>
      spec.onScreenCards.map((c, idx) => ({
        from: idx === 0 ? 0 : Math.max(1, Math.round(c.fromSec * fps)),
        duration: Math.max(24, Math.round(c.durationSec * fps)),
        variant: idx === 0 ? 'hook' : c.variant,
        kicker: c.kicker,
        text: c.text,
      })),
    [spec.onScreenCards, fps]
  );

  const activeVo: VoLine[] = vo && vo.length > 0 ? vo : spec.voFallback ?? [];
  const progressPct = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 100], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <NocturnalBackdrop twinkle={true} />

      {/* Top safe-zone progress hairline */}
      <div
        style={{
          position: 'absolute',
          left: IG_SAFE.left,
          width: IG_SAFE.width,
          top: IG_SAFE.top - 32,
          height: 3,
          borderRadius: 999,
          backgroundColor: 'rgba(30, 58, 68, 0.7)',
          overflow: 'hidden',
          zIndex: 25,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            background: ACCENT_GRADIENT,
          }}
        />
      </div>

      <CollageBoard cam={camKeys} pivot={SAFE_PIVOT}>
        {spec.scenes.map((scene, idx) => {
          const from = idx === 0 ? 0 : Math.max(0, Math.round(scene.startSec * fps));
          const dur = Math.max(18, Math.round((scene.endSec - scene.startSec) * fps));
          return (
            <Sequence key={scene.id} layout="none" from={from} durationInFrames={dur}>
              <ModularSceneRenderer
                scene={scene}
                spec={spec}
                isFirstScene={idx === 0}
                layerUrl={layerUrl}
                coverSrc={coverSrc}
              />
            </Sequence>
          );
        })}
      </CollageBoard>

      <OnScreenTrack cards={onScreenItems} />

      <Captions lines={activeVo} y={1280} size={50} accent={COLORS.primary} maxWords={4} />
    </AbsoluteFill>
  );
};
