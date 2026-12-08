// ARCHIVED LEGACY TEMPLATES (vox-5..vox-8 ONLY) — DO NOT IMPORT IN NEW SHORTS.
import React from 'react';
import { Img, interpolate, useCurrentFrame } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { COLORS, EASINGS, MOTION_LIMITS, RADIUS, SHADOW } from '../../brand';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO, FONT_SERIF } from '../../fonts';

export const STAGE = {
  left: 60,
  right: 160,
  width: 860,
  innerLeft: 72,
  innerWidth: 836,
  centerX: 490,
  headerTop: 150,
  headerHeight: 64,
  bodyTop: 228,
  bodyHeight: 700,
  footerTop: 944,
  footerHeight: 226,
  captionsY: 1280,
} as const;

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// =============================================================================
// STAGE GEOMETRY & MOTION HELPERS (strictly inside SAFE, aligned to x = 490)
// =============================================================================
export const SAFE_STAGE_BOX: React.CSSProperties = {
  position: 'absolute',
  left: STAGE.innerLeft,
  width: STAGE.innerWidth,
  top: STAGE.bodyTop,
  height: STAGE.footerTop + STAGE.footerHeight - STAGE.bodyTop,
};

export const riseIn = (localFrame: number, start: number, dur = 12) => {
  const p = interpolate(localFrame, [start, start + dur], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * 14}px)`,
  };
};

export const formatTimecode = (sec: number): string => {
  const safe = Math.max(0, sec);
  const mm = Math.floor(safe / 60);
  const ss = (safe % 60).toFixed(1).padStart(4, '0');
  return `${String(mm).padStart(2, '0')}:${ss}`;
};

export const clipProgress = (
  frame: number,
  startFrame: number,
  endFrame: number,
  fromPct = 0,
  toPct = 100
): number => interpolate(frame, [startFrame, endFrame], [fromPct, toPct], CLAMP);

// =============================================================================
// SHARED NOCTURNAL PRIMITIVES
// =============================================================================
export const EditorialCard: React.FC<{
  children: React.ReactNode;
  width?: number;
  padding?: number;
  borderColor?: string;
  glowColor?: string;
  style?: React.CSSProperties;
}> = ({ children, width = STAGE.innerWidth, padding = 28, borderColor, glowColor, style }) => (
  <div
    style={{
      width,
      padding,
      backgroundColor: COLORS.surface,
      border: `1px solid ${borderColor ?? COLORS.border}`,
      borderRadius: RADIUS.card,
      boxShadow: glowColor
        ? `${SHADOW.card}, 0 0 36px ${glowColor}`
        : `${SHADOW.card}, ${SHADOW.glow}`,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

export const MonoChip: React.FC<{
  label: string;
  accent?: string;
  pulse?: boolean;
  fontSize?: number;
}> = ({ label, accent = COLORS.secondary, pulse = false, fontSize = 19 }) => {
  const frame = useCurrentFrame();
  const dotOpacity = pulse ? 0.45 + 0.55 * Math.sin(frame * 0.35) : 1;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        alignSelf: 'flex-start',
        width: 'fit-content',
        whiteSpace: 'nowrap',
        gap: 10,
        padding: '7px 18px',
        borderRadius: RADIUS.pill,
        backgroundColor: 'rgba(9, 25, 30, 0.86)',
        border: `1px solid ${COLORS.border}`,
        fontFamily: FONT_MONO,
        fontSize,
        fontWeight: 500,
        letterSpacing: 1.2,
        color: accent,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          flexShrink: 0,
          borderRadius: 999,
          backgroundColor: accent,
          opacity: dotOpacity,
        }}
      />
      {label}
    </div>
  );
};

// Archival photo print: vertical-only soft idle drift (driftX = 0) + internal Ken Burns
export const NocturnalPhoto: React.FC<{
  src: string;
  caption: string;
  localFrame: number;
  enterAt?: number;
  width?: number;
  height?: number;
  rotate?: number;
  tagRight?: string;
}> = ({
  src,
  caption,
  localFrame,
  enterAt = 0,
  width = 540,
  height = 310,
  rotate = -1.4,
  tagRight = '35MM · ARCHIVE',
}) => {
  const p = interpolate(localFrame, [enterAt, enterAt + 14], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const driftY = Math.sin(localFrame * 0.024) * MOTION_LIMITS.idleDriftY;
  const imgScale = interpolate(localFrame, [enterAt, enterAt + 280], [1.02, 1.08], CLAMP);

  const tapeBase: React.CSSProperties = {
    position: 'absolute',
    width: 84,
    height: 22,
    backgroundColor: 'rgba(243, 211, 122, 0.24)',
    border: '1px solid rgba(243, 211, 122, 0.35)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.35)',
    zIndex: 3,
  };

  return (
    <div
      style={{
        position: 'relative',
        width,
        padding: 13,
        paddingBottom: 15,
        backgroundColor: COLORS.surface,
        border: `1px solid ${COLORS.border}`,
        borderRadius: RADIUS.window,
        boxShadow: SHADOW.card,
        opacity: p,
        transform: `translate(0px, ${(1 - p) * 18 + driftY}px) rotate(${rotate}deg) scale(${0.96 + 0.04 * p})`,
      }}
    >
      <div style={{ ...tapeBase, top: -9, left: -6, transform: 'rotate(-24deg)' }} />
      <div style={{ ...tapeBase, top: -9, right: -6, transform: 'rotate(22deg)' }} />
      <div
        style={{
          width: '100%',
          height,
          overflow: 'hidden',
          borderRadius: 6,
          backgroundColor: COLORS.background,
        }}
      >
        <Img
          src={src}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imgScale})`,
            filter: 'contrast(1.06) brightness(0.95)',
          }}
        />
      </div>
      <div
        style={{
          marginTop: 9,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_MONO,
          fontSize: 16,
          letterSpacing: 1,
          color: COLORS.textSecondary,
        }}
      >
        <span>{caption}</span>
        <span style={{ color: COLORS.primary }}>{tagRight}</span>
      </div>
    </div>
  );
};

// =============================================================================
// BAND A — PERSISTENT NOW-PLAYING HEADER (mounted outside CollageBoard)
// =============================================================================
export const NowPlayingHeader: React.FC<{
  coverSrc: string;
  artist: string;
  title: string;
  chapterLabel: string;
  progress: number; // 0..1
  accent?: string;
  hideMiniCover?: boolean;
}> = ({ coverSrc, artist, title, chapterLabel, progress, accent = COLORS.primary, hideMiniCover = false }) => {
  const frame = useCurrentFrame();
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.22);
  const isLongHeader = title.length + artist.length > 30;

  return (
    <div
      style={{
        position: 'absolute',
        top: STAGE.headerTop - 6,
        left: STAGE.innerLeft,
        width: STAGE.innerWidth,
        zIndex: 25,
        pointerEvents: 'none',
      }}
    >
      {/* Top 3px progress bar */}
      <div
        style={{
          width: '100%',
          height: 3,
          backgroundColor: COLORS.border,
          borderRadius: 999,
          overflow: 'hidden',
          marginBottom: 10,
        }}
      >
        <div
          style={{
            width: `${Math.max(0, Math.min(1, progress)) * 100}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
          }}
        />
      </div>

      {/* Persistent mini-cover + track + chapter badge */}
      {!hideMiniCover ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            padding: '8px 14px',
            backgroundColor: 'rgba(17, 40, 48, 0.86)',
            border: `1px solid ${COLORS.border}`,
            borderRadius: RADIUS.window,
            boxShadow: SHADOW.soft,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 6,
                overflow: 'hidden',
                border: `1px solid ${COLORS.border}`,
                flexShrink: 0,
              }}
            >
              <Img src={coverSrc} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: isLongHeader ? 18 : 21,
                  fontWeight: 700,
                  color: COLORS.textPrimary,
                  lineHeight: 1.1,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {title}{' '}
                <span style={{ fontWeight: 500, color: COLORS.textSecondary, fontSize: isLongHeader ? 16 : 18 }}>
                  · {artist}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 14px',
              borderRadius: RADIUS.pill,
              backgroundColor: 'rgba(9, 25, 30, 0.88)',
              border: `1px solid ${COLORS.border}`,
              fontFamily: FONT_MONO,
              fontSize: 16,
              fontWeight: 600,
              color: accent,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: 999,
                backgroundColor: accent,
                opacity: pulse,
              }}
            />
            {chapterLabel}
          </div>
        </div>
      ) : null}
    </div>
  );
};

// =============================================================================
// FRAME 0 HERO — ALBUM COVER + PEEKING VINYL + LIVE PLAYER BAR (f = 0!)
// =============================================================================
const HERO_EQ = [0.45, 0.82, 0.58, 0.96, 0.68, 0.9, 0.52, 0.86, 0.64, 0.95, 0.55, 0.78, 0.88, 0.6, 0.92, 0.5];

export const HeroCoverCard: React.FC<{
  coverSrc: string;
  artist: string;
  year: string;
  album: string;
  trackLabel: string;
  title: string;
  titleFontSize?: number;
  hook: string;
  playerLabel?: string;
  timecode?: string;
  cornerTag?: string;
  bpmLabel?: string;
  swellActive?: boolean;
  splitVinyl?: boolean;
  progressPct?: number;
  localFrame?: number;
}> = ({
  coverSrc,
  artist,
  year,
  album,
  trackLabel,
  title,
  titleFontSize,
  hook,
  playerLabel = '♪ ESCUCHA EL INICIO',
  timecode = '00:00',
  cornerTag,
  bpmLabel,
  swellActive = false,
  splitVinyl = false,
  progressPct,
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;
  const spin = f * 0.75;
  const floatY = Math.sin(f * 0.024) * 2.5;
  const resolvedProgressPct =
    progressPct !== undefined
      ? Math.max(0, Math.min(100, progressPct))
      : swellActive
        ? interpolate(f, [0, 120], [18, 92], CLAMP)
        : interpolate(f, [0, 300], [6, 22], CLAMP);

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 18,
      }}
    >
      {/* Top metadata row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <MonoChip label={`${artist.toUpperCase()} · ${year}`} accent={COLORS.secondary} />
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 17,
            letterSpacing: 1,
            color: COLORS.textSecondary,
            whiteSpace: 'nowrap',
          }}
        >
          {trackLabel}
          {bpmLabel ? <span style={{ color: COLORS.primary }}> · {bpmLabel}</span> : null}
        </div>
      </div>

      {/* Centerpiece: Real 430x430 Album Cover + Peeking Spinning Vinyl */}
      <div
        style={{
          position: 'relative',
          width: STAGE.innerWidth,
          height: 446,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateY(${floatY}px)`,
        }}
      >
        {/* Subtle nocturnal glow behind sleeve */}
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: 20,
            width: 580,
            height: 400,
            borderRadius: 999,
            background:
              'radial-gradient(circle at 42% 50%, rgba(243, 211, 122, 0.18), rgba(90, 194, 176, 0.10) 55%, transparent 75%)',
            filter: 'blur(18px)',
            pointerEvents: 'none',
          }}
        />

        {/* Peeking spinning vinyl behind right side of cover */}
        <svg
          width="376"
          height="376"
          viewBox="0 0 180 180"
          style={{
            position: 'absolute',
            left: 344,
            top: 35,
            transform: `rotate(${spin}deg)`,
            filter: 'drop-shadow(0 16px 32px rgba(0, 0, 0, 0.55))',
          }}
        >
          {splitVinyl ? (
            <defs>
              <clipPath id="hero-left-day">
                <rect x="0" y="0" width="90" height="180" />
              </clipPath>
              <clipPath id="hero-right-night">
                <rect x="90" y="0" width="90" height="180" />
              </clipPath>
            </defs>
          ) : null}
          <circle cx="90" cy="90" r="87" fill="#071216" stroke={COLORS.border} strokeWidth="2.5" />
          <circle cx="90" cy="90" r="76" fill="none" stroke="rgba(155,178,184,0.16)" strokeWidth="1" />
          <circle cx="90" cy="90" r="64" fill="none" stroke="rgba(155,178,184,0.14)" strokeWidth="1" />
          <circle cx="90" cy="90" r="52" fill="none" stroke="rgba(155,178,184,0.12)" strokeWidth="1" />
          {splitVinyl ? (
            <>
              <circle cx="90" cy="90" r="31" fill={COLORS.primary} clipPath="url(#hero-left-day)" />
              <circle cx="90" cy="90" r="31" fill={COLORS.secondary} clipPath="url(#hero-right-night)" />
              <line x1="90" y1="59" x2="90" y2="121" stroke={COLORS.background} strokeWidth="3" />
            </>
          ) : (
            <circle cx="90" cy="90" r="31" fill={COLORS.primary} />
          )}
          <circle cx="90" cy="90" r="7" fill={COLORS.background} />
          <rect x="88" y="14" width="4" height="14" rx="2" fill={COLORS.secondary} />
        </svg>

        {/* Real square album sleeve (430x430 >= 400px minimum) */}
        <div
          style={{
            position: 'absolute',
            left: 152,
            top: 8,
            width: 430,
            height: 430,
            borderRadius: 14,
            overflow: 'hidden',
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.border}`,
            boxShadow: '0 22px 54px rgba(4, 14, 18, 0.78), 0 0 0 1px rgba(242, 246, 247, 0.08)',
            zIndex: 2,
          }}
        >
          <Img src={coverSrc} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          {/* Subtle inner vignette + corner badge */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(9,25,30,0) 65%, rgba(9,25,30,0.48) 100%)',
            }}
          />
          {cornerTag ? (
            <div
              style={{
                position: 'absolute',
                left: 14,
                bottom: 14,
                padding: '5px 12px',
                borderRadius: 8,
                backgroundColor: 'rgba(9, 25, 30, 0.88)',
                border: `1px solid ${COLORS.primary}`,
                fontFamily: FONT_MONO,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: 1.1,
                color: COLORS.primary,
              }}
            >
              {cornerTag}
            </div>
          ) : null}
        </div>
      </div>

      {/* Title & Hook Thesis Card */}
      <EditorialCard width={STAGE.innerWidth} padding={26}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 17,
            color: COLORS.textSecondary,
            letterSpacing: 1.2,
            marginBottom: 6,
          }}
        >
          {album.toUpperCase()}
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: titleFontSize ?? (title.length > 20 ? 54 : 78),
            lineHeight: title.length > 20 ? 1.04 : 0.96,
            color: COLORS.textPrimary,
            marginBottom: 10,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 26,
            fontWeight: 600,
            lineHeight: 1.22,
            color: COLORS.primary,
          }}
        >
          {hook}
        </div>
      </EditorialCard>

      {/* Active Player / Spectrum Footer (live from frame 0) */}
      <EditorialCard
        width={STAGE.innerWidth}
        padding={20}
        borderColor={swellActive ? COLORS.primary : COLORS.border}
        glowColor={swellActive ? 'rgba(243, 211, 122, 0.24)' : undefined}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <MonoChip label={playerLabel} accent={swellActive ? COLORS.primary : COLORS.secondary} pulse />
            <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, color: COLORS.textSecondary }}>
              {timecode}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 42, flex: 1, justifyContent: 'flex-end' }}>
            {HERO_EQ.map((base, i) => {
              const amp = swellActive
                ? 0.42 + 0.58 * Math.abs(Math.sin(f * 0.42 + i * 0.65))
                : 0.28 + 0.24 * Math.abs(Math.sin(f * 0.14 + i * 0.55));
              return (
                <div
                  key={i}
                  style={{
                    width: 8,
                    height: `${base * amp * 100}%`,
                    borderRadius: 999,
                    backgroundColor: i % 3 === 0 ? COLORS.primary : COLORS.secondary,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Thin scrub bar */}
        <div
          style={{
            marginTop: 12,
            height: 4,
            borderRadius: 999,
            backgroundColor: COLORS.background,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${resolvedProgressPct}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
            }}
          />
        </div>
      </EditorialCard>
    </div>
  );
};

// =============================================================================
// RESOURCE 2 — TRACK TIMELINE DECK (3 interchangeable audio skins)
// =============================================================================
export type TimelineSection = {
  label: string;
  startPct: number; // 0..100
  endPct: number; // 0..100
  color?: string;
  active?: boolean;
};

const DECK_BARS = Array.from({ length: 36 }, (_, i) => {
  const env = 0.45 + 0.55 * Math.sin((i / 35) * Math.PI);
  return 24 + env * (28 + Math.abs(Math.sin(i * 0.83 + 0.4)) * 46);
});

export const TrackTimelineDeck: React.FC<{
  title: string;
  subtitle?: string;
  timecode: string;
  skin: 'waveform' | 'tape-reels' | 'oscilloscope';
  sections: TimelineSection[];
  playheadPct: number; // 0..1
  active?: boolean;
  speedLabel?: string;
  localFrame?: number;
}> = ({
  title,
  subtitle,
  timecode,
  skin,
  sections,
  playheadPct,
  active = false,
  speedLabel = '1.00×',
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;
  const clampedHead = Math.max(0, Math.min(1, playheadPct));
  const accent = active ? COLORS.primary : COLORS.secondary;

  // Build oscilloscope SVG polyline points
  const oscPoints = Array.from({ length: 44 }, (_, i) => {
    const x = (i / 43) * 770;
    const norm = i / 43;
    const amp = active ? 24 : 14;
    const freq = active ? 0.42 : 0.24;
    const y =
      36 +
      Math.sin(norm * Math.PI * 6 + f * freq) * amp * Math.sin(norm * Math.PI) +
      Math.cos(norm * Math.PI * 11 - f * 0.18) * (amp * 0.35);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const reelSpin = f * (active ? 4.2 : 1.8);

  return (
    <EditorialCard
      width={STAGE.innerWidth}
      padding={20}
      borderColor={active ? COLORS.primary : COLORS.border}
      glowColor={active ? 'rgba(243, 211, 122, 0.22)' : undefined}
    >
      {/* Deck header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 34, lineHeight: 1, color: active ? COLORS.primary : COLORS.textPrimary }}>
            {title}
          </span>
          {subtitle ? (
            <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.textSecondary }}>{subtitle}</span>
          ) : null}
        </div>
        <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, color: accent }}>{timecode}</span>
      </div>

      {/* Interchangeable Audio Skin */}
      {skin === 'waveform' ? (
        <div
          style={{
            position: 'relative',
            height: 76,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            backgroundColor: COLORS.background,
            borderRadius: RADIUS.window,
            border: `1px solid ${active ? COLORS.primary : COLORS.border}`,
          }}
        >
          {DECK_BARS.map((h, i) => {
            const pct = i / (DECK_BARS.length - 1);
            const passed = pct <= clampedHead;
            const mod = active
              ? 0.45 + 0.55 * Math.abs(Math.sin(f * 0.38 + i * 0.55))
              : 0.35 + 0.2 * Math.abs(Math.sin(f * 0.1 + i * 0.45));
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h * mod}%`,
                  borderRadius: 999,
                  backgroundColor: passed ? accent : COLORS.muted,
                  opacity: passed ? 1 : 0.45,
                }}
              />
            );
          })}
          {/* Playhead cursor */}
          <div
            style={{
              position: 'absolute',
              left: `calc(12px + ${clampedHead} * (100% - 24px))`,
              top: 4,
              bottom: 4,
              width: 3,
              borderRadius: 999,
              backgroundColor: COLORS.textPrimary,
              boxShadow: `0 0 12px ${accent}`,
            }}
          />
        </div>
      ) : null}

      {skin === 'tape-reels' ? (
        <div
          style={{
            height: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 18,
            padding: '6px 18px',
            backgroundColor: COLORS.background,
            borderRadius: RADIUS.window,
            border: `1px solid ${active ? COLORS.primary : COLORS.border}`,
          }}
        >
          {/* Left Reel */}
          <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform: `rotate(${reelSpin}deg)`, flexShrink: 0 }}>
            <circle cx="32" cy="32" r="29" fill={COLORS.surface} stroke={accent} strokeWidth="2" />
            <circle cx="32" cy="32" r="20" fill="none" stroke={COLORS.border} strokeWidth="4" strokeDasharray="8 6" />
            <circle cx="32" cy="32" r="7" fill={accent} />
          </svg>

          {/* Magnetic tape bridge + speed readout */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 15, color: COLORS.textSecondary }}>
              <span>CINTA MAGNÉTICA · CABEZAL</span>
              <span style={{ color: COLORS.primary, fontWeight: 700 }}>{speedLabel}</span>
            </div>
            <div style={{ position: 'relative', height: 6, backgroundColor: COLORS.surface, borderRadius: 999, border: `1px solid ${COLORS.border}` }}>
              <div
                style={{
                  width: `${clampedHead * 100}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${COLORS.secondary}, ${COLORS.primary})`,
                }}
              />
            </div>
          </div>

          {/* Right Reel */}
          <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform: `rotate(${reelSpin}deg)`, flexShrink: 0 }}>
            <circle cx="32" cy="32" r="29" fill={COLORS.surface} stroke={COLORS.secondary} strokeWidth="2" />
            <circle cx="32" cy="32" r="20" fill="none" stroke={COLORS.border} strokeWidth="4" strokeDasharray="8 6" />
            <circle cx="32" cy="32" r="7" fill={COLORS.secondary} />
          </svg>
        </div>
      ) : null}

      {skin === 'oscilloscope' ? (
        <div
          style={{
            height: 76,
            padding: '4px 12px',
            backgroundColor: COLORS.background,
            borderRadius: RADIUS.window,
            border: `1px solid ${active ? COLORS.primary : COLORS.border}`,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <svg width="770" height="72" viewBox="0 0 770 72" style={{ width: '100%', height: '100%' }}>
            <line x1="0" y1="36" x2="770" y2="36" stroke={COLORS.border} strokeWidth="1" strokeDasharray="4 6" />
            <polyline fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" points={oscPoints} />
            <circle cx={clampedHead * 770} cy="36" r="6" fill={COLORS.primary} />
          </svg>
        </div>
      ) : null}

      {/* Persistent DAW Song Structure Strip */}
      <div style={{ position: 'relative', marginTop: 12 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {sections.map((sec, idx) => {
            const wPct = Math.max(12, sec.endPct - sec.startPct);
            const c = sec.color ?? (sec.active ? COLORS.primary : COLORS.secondary);
            return (
              <div
                key={idx}
                style={{
                  width: `${wPct}%`,
                  padding: '5px 8px',
                  borderRadius: 6,
                  backgroundColor: sec.active ? 'rgba(243, 211, 122, 0.14)' : 'rgba(9, 25, 30, 0.72)',
                  border: `1px solid ${sec.active ? c : COLORS.border}`,
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  fontWeight: sec.active ? 700 : 500,
                  color: sec.active ? c : COLORS.textSecondary,
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                }}
              >
                {sec.label}
              </div>
            );
          })}
        </div>
      </div>
    </EditorialCard>
  );
};

// =============================================================================
// RESOURCE 3 — ANNOTATED LYRIC NOTEBOOK (liner-notes with hand-drawn underline)
// =============================================================================
export type LyricToken = { t: string; at: number; hl?: boolean };
export type LyricAnnotation = { label: string; text: string; at: number; accent?: string };

export const AnnotatedLyricNotebook: React.FC<{
  sectionLabel: string;
  timestampLabel: string;
  words: LyricToken[];
  annotations: LyricAnnotation[];
  underlineAt?: number;
  underlinePath?: string;
  localFrame?: number;
}> = ({
  sectionLabel,
  timestampLabel,
  words,
  annotations,
  underlineAt = 20,
  underlinePath = 'M 14 14 Q 210 4 420 12 T 710 10',
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;
  const drawProg = interpolate(f, [underlineAt, underlineAt + 22], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const pathState = evolvePath(drawProg, underlinePath);

  return (
    <EditorialCard
      width={STAGE.innerWidth}
      padding={30}
      borderColor={COLORS.primary}
      style={{
        position: 'relative',
        overflow: 'hidden',
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent 0px, transparent 42px, rgba(30, 58, 68, 0.32) 43px)',
      }}
    >
      {/* Left editorial margin rule */}
      <div
        style={{
          position: 'absolute',
          left: 20,
          top: 0,
          bottom: 0,
          width: 2,
          backgroundColor: 'rgba(243, 211, 122, 0.24)',
        }}
      />

      <div style={{ paddingLeft: 14 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: FONT_MONO,
            fontSize: 17,
            color: COLORS.textSecondary,
            marginBottom: 16,
          }}
        >
          <span>{sectionLabel}</span>
          <span style={{ color: COLORS.primary }}>{timestampLabel}</span>
        </div>

        {/* Word-synced serif lyric quote */}
        <div style={{ position: 'relative', paddingBottom: 22 }}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, lineHeight: 1.12, color: COLORS.textPrimary }}>
            {words.map((wd, i) => {
              const p = interpolate(f, [wd.at - 4, wd.at + 8], [0.22, 1], {
                easing: EASINGS.easeOut,
                ...CLAMP,
              });
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    marginRight: 15,
                    opacity: p,
                    color: wd.hl ? COLORS.primary : COLORS.textPrimary,
                    backgroundColor: wd.hl ? 'rgba(243, 211, 122, 0.16)' : undefined,
                    padding: wd.hl ? '0 8px' : undefined,
                    borderRadius: 6,
                  }}
                >
                  {wd.t}
                </span>
              );
            })}
          </div>

          {/* Organic hand-drawn underline */}
          <svg
            width="720"
            height="24"
            viewBox="0 0 720 24"
            style={{ position: 'absolute', left: 0, bottom: 0, overflow: 'visible' }}
          >
            <path
              d={underlinePath}
              fill="none"
              stroke={COLORS.primary}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={pathState.strokeDasharray}
              strokeDashoffset={pathState.strokeDashoffset}
            />
          </svg>
        </div>

        {/* Sequential marginalia cards */}
        <div
          style={{
            marginTop: 18,
            paddingTop: 18,
            borderTop: `1px solid ${COLORS.border}`,
            display: 'flex',
            gap: 16,
          }}
        >
          {annotations.map((ann, idx) => {
            const accent = ann.accent ?? (idx % 2 === 0 ? COLORS.secondary : COLORS.primary);
            return (
              <div
                key={idx}
                style={{
                  ...riseIn(f, ann.at),
                  flex: 1,
                  padding: '14px 18px',
                  borderRadius: RADIUS.window,
                  backgroundColor: 'rgba(9, 25, 30, 0.85)',
                  border: `1px solid ${COLORS.border}`,
                  borderLeft: `4px solid ${accent}`,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: accent, marginBottom: 4 }}>
                  {ann.label}
                </div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 21, lineHeight: 1.32, color: COLORS.textPrimary }}>
                  {ann.text}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </EditorialCard>
  );
};
