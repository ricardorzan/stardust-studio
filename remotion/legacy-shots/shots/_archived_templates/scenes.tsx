// ARCHIVED LEGACY TEMPLATES (vox-5..vox-8 ONLY) — DO NOT IMPORT IN NEW SHORTS.
import React from 'react';
import { Img, interpolate, useCurrentFrame } from 'remotion';
import { COLORS, EASINGS, MOTION_LIMITS, RADIUS, SHADOW } from '../../brand';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO, FONT_SERIF } from '../../fonts';
import { SketchArrow } from '../../lib/collage';
import {
  EditorialCard,
  MonoChip,
  NocturnalPhoto,
  SAFE_STAGE_BOX,
  STAGE,
  TrackTimelineDeck,
  type TimelineSection,
  riseIn,
} from './music';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const HERO_EQ_MINI = [0.42, 0.85, 0.56, 0.94, 0.65, 0.88, 0.5, 0.92, 0.6, 0.82];

// =============================================================================
// FRAME-0 COVER HERO VARIANT B — HERO MAGAZINE SPREAD
// =============================================================================
export const HeroMagazineSpread: React.FC<{
  coverSrc: string;
  artist: string;
  year: string;
  album: string;
  issueTag: string;
  trackLabel: string;
  bpmLabel?: string;
  keyLabel?: string;
  title: string;
  titleFontSize?: number;
  pullQuote: string;
  hook: string;
  playerLabel?: string;
  timecode?: string;
  cornerTag?: string;
  swellActive?: boolean;
  progressPct?: number;
  localFrame?: number;
}> = ({
  coverSrc,
  artist,
  year,
  album,
  issueTag,
  trackLabel,
  bpmLabel,
  keyLabel,
  title,
  titleFontSize,
  pullQuote,
  hook,
  playerLabel = '♪ ESCUCHA EL INICIO',
  timecode = '00:00.0',
  cornerTag,
  swellActive = false,
  progressPct = 10,
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;
  const floatY = Math.sin(f * 0.024) * MOTION_LIMITS.idleDriftY;
  const clampedPct = Math.max(0, Math.min(100, progressPct));

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 16,
      }}
    >
      {/* Top editorial masthead row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <MonoChip label={`${artist.toUpperCase()} · ${year}`} accent={COLORS.primary} />
        <span style={{ fontFamily: FONT_MONO, fontSize: 16, letterSpacing: 1, color: COLORS.textSecondary }}>
          {trackLabel}
        </span>
      </div>

      {/* Asymmetric Magazine Spread Row: Left 416x416 Sleeve + Right Vertical Editorial Spine */}
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          gap: 16,
          height: 416,
          transform: `translateY(${floatY}px)`,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 416,
            height: 416,
            flexShrink: 0,
            borderRadius: RADIUS.window,
            overflow: 'hidden',
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.border}`,
            boxShadow: '0 22px 54px rgba(4, 14, 18, 0.78)',
          }}
        >
          <Img src={coverSrc} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(9,25,30,0) 65%, rgba(9,25,30,0.52) 100%)',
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
                color: COLORS.primary,
              }}
            >
              {cornerTag}
            </div>
          ) : null}
        </div>

        {/* Right Editorial Spine Panel */}
        <EditorialCard
          width={404}
          padding={24}
          borderColor={swellActive ? COLORS.primary : COLORS.border}
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: 'linear-gradient(165deg, rgba(17, 40, 48, 0.96), rgba(9, 25, 30, 0.96))',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 12,
                borderBottom: `1px solid ${COLORS.border}`,
              }}
            >
              <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: COLORS.secondary }}>
                {issueTag}
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.textSecondary }}>
                {year}
              </span>
            </div>

            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_MONO,
                fontSize: 14,
                letterSpacing: 1.2,
                color: COLORS.textSecondary,
              }}
            >
              {album.toUpperCase()}
            </div>

            <div
              style={{
                marginTop: 10,
                fontFamily: FONT_SERIF,
                fontSize: 38,
                lineHeight: 1.08,
                color: COLORS.textPrimary,
              }}
            >
              “{pullQuote}”
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 14, borderTop: `1px solid ${COLORS.border}` }}>
            {bpmLabel ? (
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(243, 211, 122, 0.14)',
                  border: `1px solid ${COLORS.primary}`,
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  fontWeight: 700,
                  color: COLORS.primary,
                }}
              >
                {bpmLabel}
              </span>
            ) : null}
            {keyLabel ? (
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(90, 194, 176, 0.14)',
                  border: `1px solid ${COLORS.secondary}`,
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  fontWeight: 700,
                  color: COLORS.secondary,
                }}
              >
                {keyLabel}
              </span>
            ) : null}
          </div>
        </EditorialCard>
      </div>

      {/* Lower Full-Width Headline Block */}
      <EditorialCard width={STAGE.innerWidth} padding={24}>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: titleFontSize ?? (title.length > 20 ? 52 : 74),
            lineHeight: title.length > 20 ? 1.04 : 0.96,
            color: COLORS.textPrimary,
            marginBottom: 8,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 25,
            fontWeight: 600,
            lineHeight: 1.22,
            color: COLORS.primary,
          }}
        >
          {hook}
        </div>
      </EditorialCard>

      {/* Monotonic Real-Progress Player Strip */}
      <EditorialCard
        width={STAGE.innerWidth}
        padding={18}
        borderColor={swellActive ? COLORS.primary : COLORS.border}
        glowColor={swellActive ? 'rgba(243, 211, 122, 0.22)' : undefined}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <MonoChip label={playerLabel} accent={swellActive ? COLORS.primary : COLORS.secondary} pulse fontSize={17} />
            <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: COLORS.textSecondary }}>
              {timecode}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 32 }}>
            {HERO_EQ_MINI.map((base, i) => {
              const amp = swellActive
                ? 0.44 + 0.56 * Math.abs(Math.sin(f * 0.4 + i * 0.6))
                : 0.28 + 0.22 * Math.abs(Math.sin(f * 0.14 + i * 0.5));
              return (
                <div
                  key={i}
                  style={{
                    width: 7,
                    height: `${base * amp * 100}%`,
                    borderRadius: 999,
                    backgroundColor: i % 2 === 0 ? COLORS.primary : COLORS.secondary,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: 10, height: 4, borderRadius: 999, backgroundColor: COLORS.background, overflow: 'hidden' }}>
          <div
            style={{
              width: `${clampedPct}%`,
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
// FRAME-0 COVER HERO VARIANT C — HERO EVIDENCE DOSSIER
// =============================================================================
export const HeroEvidenceDossier: React.FC<{
  coverSrc: string;
  artist: string;
  year: string;
  album: string;
  caseLabel: string;
  statValue: string;
  statLabel: string;
  title: string;
  titleFontSize?: number;
  hook: string;
  playerLabel?: string;
  timecode?: string;
  cornerTag?: string;
  swellActive?: boolean;
  progressPct?: number;
  arrowAt?: number;
  localFrame?: number;
}> = ({
  coverSrc,
  artist,
  year,
  album,
  caseLabel,
  statValue,
  statLabel,
  title,
  titleFontSize,
  hook,
  playerLabel = '♪ ESCUCHA EL ARCHIVO',
  timecode = '00:00.0',
  cornerTag,
  swellActive = false,
  progressPct = 10,
  arrowAt = 8,
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;
  const floatY = Math.sin(f * 0.024) * MOTION_LIMITS.idleDriftY;
  const clampedPct = Math.max(0, Math.min(100, progressPct));

  const tapeStyle: React.CSSProperties = {
    position: 'absolute',
    width: 76,
    height: 20,
    backgroundColor: 'rgba(243, 211, 122, 0.25)',
    border: '1px solid rgba(243, 211, 122, 0.42)',
    zIndex: 4,
  };

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 16,
      }}
    >
      {/* Top dossier header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <MonoChip label={caseLabel} accent={COLORS.secondary} />
        <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.textSecondary }}>
          {artist.toUpperCase()} · {year}
        </span>
      </div>

      {/* Evidence Board Row: Left Monumental Stat Card + Arrow + Right Taped Cover (410x410) */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          height: 432,
          transform: `translateY(${floatY}px)`,
        }}
      >
        {/* Left Dossier Callout Card */}
        <EditorialCard
          width={408}
          padding={26}
          borderColor={COLORS.primary}
          style={{
            height: 400,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderStyle: 'dashed',
            backgroundColor: 'rgba(17, 40, 48, 0.92)',
          }}
        >
          <div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.primary, letterSpacing: 1.4 }}>
              DATO CLAVE DEL TRACK
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SERIF,
                fontSize: 78,
                lineHeight: 0.95,
                color: COLORS.textPrimary,
              }}
            >
              {statValue}
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: COLORS.secondary }}>
              {statLabel}
            </div>
          </div>

          <div
            style={{
              paddingTop: 14,
              borderTop: `1px solid ${COLORS.border}`,
              fontFamily: FONT_BODY,
              fontSize: 21,
              lineHeight: 1.32,
              color: COLORS.textPrimary,
            }}
          >
            {hook}
          </div>
        </EditorialCard>

        {/* Right Taped Real Album Cover (>= 400x400) */}
        <div
          style={{
            position: 'relative',
            width: 410,
            height: 410,
            flexShrink: 0,
            transform: 'rotate(1.1deg)',
          }}
        >
          <div style={{ ...tapeStyle, top: -8, left: -4, transform: 'rotate(-20deg)' }} />
          <div style={{ ...tapeStyle, top: -8, right: -4, transform: 'rotate(22deg)' }} />
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: RADIUS.window,
              overflow: 'hidden',
              backgroundColor: COLORS.surface,
              border: `2px solid ${COLORS.border}`,
              boxShadow: '0 22px 54px rgba(4, 14, 18, 0.78)',
            }}
          >
            <Img src={coverSrc} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(9,25,30,0) 65%, rgba(9,25,30,0.52) 100%)',
              }}
            />
            {cornerTag ? (
              <div
                style={{
                  position: 'absolute',
                  right: 14,
                  bottom: 14,
                  padding: '5px 12px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(9, 25, 30, 0.90)',
                  border: `1px solid ${COLORS.secondary}`,
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                  color: COLORS.secondary,
                }}
              >
                {cornerTag}
              </div>
            ) : null}
          </div>
        </div>

        <SketchArrow
          id="dossier-cover-arrow"
          d="M 388 185 Q 422 152 446 176"
          vb={{ w: STAGE.innerWidth, h: 432 }}
          at={arrowAt}
          dur={14}
          color={COLORS.primary}
          width={4}
          z={6}
        />
      </div>

      {/* Unified Lower Title + Synced Scrub Footer */}
      <EditorialCard
        width={STAGE.innerWidth}
        padding={24}
        borderColor={swellActive ? COLORS.primary : COLORS.border}
        glowColor={swellActive ? 'rgba(243, 211, 122, 0.22)' : undefined}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16 }}>
          <div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.textSecondary, marginBottom: 4 }}>
              {album.toUpperCase()}
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: titleFontSize ?? (title.length > 20 ? 52 : 70),
                lineHeight: 0.98,
                color: COLORS.textPrimary,
              }}
            >
              {title}
            </div>
          </div>

          <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: COLORS.primary }}>
            {timecode}
          </span>
        </div>

        <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          <MonoChip label={playerLabel} accent={swellActive ? COLORS.primary : COLORS.secondary} pulse fontSize={17} />
          <div style={{ flex: 1, height: 6, borderRadius: 999, backgroundColor: COLORS.background, overflow: 'hidden' }}>
            <div
              style={{
                width: `${clampedPct}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
              }}
            />
          </div>
        </div>
      </EditorialCard>
    </div>
  );
};

// =============================================================================
// ARCHETYPE 1 — ORIGIN TIMELINE STAGE (Origen / Sample / Cronología)
// =============================================================================
export const OriginTimelineStage: React.FC<{
  chipLabel: string;
  fromYear: string;
  fromTitle: string;
  toYear: string;
  toTitle: string;
  photoSrc: string;
  photoCaption: string;
  archiveTag: string;
  headline: string;
  description: string;
  revealToAt?: number;
  localFrame?: number;
}> = ({
  chipLabel,
  fromYear,
  fromTitle,
  toYear,
  toTitle,
  photoSrc,
  photoCaption,
  archiveTag,
  headline,
  description,
  revealToAt = 12,
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;
  const lineProg = interpolate(f, [revealToAt - 6, revealToAt + 14], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const driftY = Math.sin(f * 0.024) * MOTION_LIMITS.idleDriftY;
  const imgScale = interpolate(f, [0, 260], [1.02, 1.07], CLAMP);

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <MonoChip label={chipLabel} accent={COLORS.primary} />
        <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.secondary }}>
          {fromYear} → {toYear}
        </span>
      </div>

      {/* Chronological Connector Header */}
      <EditorialCard width={STAGE.innerWidth} padding={20}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ minWidth: 210 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.primary, fontWeight: 700 }}>
              ORIGEN · {fromYear}
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 32, color: COLORS.textPrimary, lineHeight: 1.05 }}>
              {fromTitle}
            </div>
          </div>

          <div style={{ flex: 1, position: 'relative', height: 4, backgroundColor: COLORS.background, borderRadius: 999 }}>
            <div
              style={{
                width: `${lineProg * 100}%`,
                height: '100%',
                borderRadius: 999,
                background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
              }}
            />
          </div>

          <div style={{ minWidth: 210, textAlign: 'right', opacity: 0.35 + 0.65 * lineProg }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.secondary, fontWeight: 700 }}>
              HITO · {toYear}
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 32, color: COLORS.textPrimary, lineHeight: 1.05 }}>
              {toTitle}
            </div>
          </div>
        </div>
      </EditorialCard>

      {/* Full-Width Panoramic Archival Photo (836x340, driftX = 0) */}
      <div
        style={{
          position: 'relative',
          width: STAGE.innerWidth,
          height: 340,
          borderRadius: RADIUS.card,
          overflow: 'hidden',
          border: `1px solid ${COLORS.border}`,
          boxShadow: SHADOW.card,
          backgroundColor: COLORS.surface,
          transform: `translateY(${driftY}px)`,
        }}
      >
        <Img
          src={photoSrc}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imgScale})`,
            filter: 'contrast(1.06) brightness(0.92)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(9,25,30,0) 55%, rgba(9,25,30,0.82) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: FONT_MONO,
            fontSize: 16,
            color: COLORS.textPrimary,
          }}
        >
          <span>{photoCaption}</span>
          <span style={{ color: COLORS.primary }}>ARCHIVO · 35MM</span>
        </div>
      </div>

      {/* Archival Credit Card (replaces TrackTimelineDeck for Origin scenes) */}
      <EditorialCard width={STAGE.innerWidth} padding={24} borderColor={COLORS.secondary}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.secondary, letterSpacing: 1.2, marginBottom: 6 }}>
          {archiveTag}
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 40, lineHeight: 1.08, color: COLORS.textPrimary, marginBottom: 8 }}>
          {headline}
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 22, lineHeight: 1.35, color: COLORS.textSecondary }}>
          {description}
        </div>
      </EditorialCard>
    </div>
  );
};

// =============================================================================
// ARCHETYPE 2 — STORY BACKDROP STAGE (Contexto / Historia / Lugar)
// =============================================================================
export const StoryBackdropStage: React.FC<{
  locationChip: string;
  dateReadout: string;
  photoSrc: string;
  photoCaption: string;
  storyHeadline: string;
  storyBody: string;
  sideLabel: string;
  sideValue: string;
  accent?: string;
  localFrame?: number;
}> = ({
  locationChip,
  dateReadout,
  photoSrc,
  photoCaption,
  storyHeadline,
  storyBody,
  sideLabel,
  sideValue,
  accent = COLORS.primary,
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;
  const driftY = Math.sin(f * 0.024) * MOTION_LIMITS.idleDriftY;
  const imgScale = interpolate(f, [0, 280], [1.02, 1.075], CLAMP);

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 20,
      }}
    >
      {/* Large Cinema-Frame Backdrop Photo (836x440) */}
      <div
        style={{
          position: 'relative',
          width: STAGE.innerWidth,
          height: 440,
          borderRadius: RADIUS.card,
          overflow: 'hidden',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: SHADOW.card,
          backgroundColor: COLORS.surface,
          transform: `translateY(${driftY}px)`,
        }}
      >
        <Img
          src={photoSrc}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imgScale})`,
            filter: 'contrast(1.06) brightness(0.92)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(9,25,30,0.45) 0%, rgba(9,25,30,0) 35%, rgba(9,25,30,0.85) 100%)',
          }}
        />
        <div style={{ position: 'absolute', top: 18, left: 18, right: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <MonoChip label={locationChip} accent={accent} />
          <span
            style={{
              padding: '6px 14px',
              borderRadius: RADIUS.pill,
              backgroundColor: 'rgba(9, 25, 30, 0.84)',
              border: `1px solid ${COLORS.border}`,
              fontFamily: FONT_MONO,
              fontSize: 15,
              color: COLORS.textPrimary,
            }}
          >
            {dateReadout}
          </span>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 20,
            bottom: 16,
            fontFamily: FONT_MONO,
            fontSize: 16,
            color: COLORS.textSecondary,
          }}
        >
          {photoCaption}
        </div>
      </div>

      {/* Unified Editorial Narrative Card Below (NO TrackTimelineDeck) */}
      <EditorialCard
        width={STAGE.innerWidth}
        padding={26}
        borderColor={accent}
        style={{ borderLeft: `6px solid ${accent}` }}
      >
        <div style={{ display: 'flex', alignItems: 'stretch', justifyContent: 'space-between', gap: 22 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 44, lineHeight: 1.06, color: COLORS.textPrimary, marginBottom: 10 }}>
              {storyHeadline}
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, lineHeight: 1.36, color: COLORS.textSecondary }}>
              {storyBody}
            </div>
          </div>

          <div
            style={{
              width: 196,
              flexShrink: 0,
              padding: '18px 16px',
              borderRadius: RADIUS.window,
              backgroundColor: 'rgba(9, 25, 30, 0.88)',
              border: `1px dashed ${accent}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: accent, letterSpacing: 1.2 }}>
              {sideLabel}
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 56, color: COLORS.textPrimary, lineHeight: 1.02, marginTop: 6 }}>
              {sideValue}
            </div>
          </div>
        </div>
      </EditorialCard>
    </div>
  );
};

// =============================================================================
// ARCHETYPE 3 — SPLIT CONTRAST STAGE (Contraste / Dualidad / Dilema 50/50)
// =============================================================================
export type ContrastColumn = {
  kicker: string;
  title: string;
  body: string;
  detail: string;
  photoSrc?: string;
};

export const SplitContrastStage: React.FC<{
  chipLabel: string;
  rightMeta: string;
  dividerLabel?: string;
  left: ContrastColumn;
  right: ContrastColumn;
  synthesisLabel: string;
  synthesisText: string;
  leftAt?: number;
  rightAt?: number;
  localFrame?: number;
}> = ({
  chipLabel,
  rightMeta,
  dividerLabel = 'VS',
  left,
  right,
  synthesisLabel,
  synthesisText,
  leftAt = 0,
  rightAt = 16,
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;
  const leftActive = f >= leftAt;
  const rightActive = f >= rightAt;

  const renderPanel = (col: ContrastColumn, accent: string, active: boolean, enterAt: number) => (
    <div
      style={{
        ...riseIn(f, enterAt),
        flex: 1,
        padding: 20,
        borderRadius: RADIUS.card,
        backgroundColor: active ? COLORS.surface : 'rgba(17, 40, 48, 0.72)',
        border: `1.5px solid ${active ? accent : COLORS.border}`,
        boxShadow: SHADOW.card,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 14,
      }}
    >
      <div>
        {col.photoSrc ? (
          <div
            style={{
              width: '100%',
              height: 175,
              borderRadius: RADIUS.window,
              overflow: 'hidden',
              marginBottom: 14,
              border: `1px solid ${COLORS.border}`,
            }}
          >
            <Img src={col.photoSrc} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        ) : null}

        <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: accent, letterSpacing: 1.2 }}>
          {col.kicker}
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 40, lineHeight: 1.05, color: COLORS.textPrimary, margin: '8px 0' }}>
          {col.title}
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 20, lineHeight: 1.35, color: COLORS.textSecondary }}>
          {col.body}
        </div>
      </div>

      <div
        style={{
          padding: '10px 14px',
          borderRadius: 8,
          backgroundColor: 'rgba(9, 25, 30, 0.85)',
          borderLeft: `4px solid ${accent}`,
          fontFamily: FONT_MONO,
          fontSize: 15,
          color: COLORS.textPrimary,
        }}
      >
        {col.detail}
      </div>
    </div>
  );

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <MonoChip label={chipLabel} accent={COLORS.primary} />
        <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.textSecondary }}>
          {rightMeta}
        </span>
      </div>

      {/* 50/50 Vertical Duality Columns */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'stretch', gap: 18, minHeight: 490 }}>
        {renderPanel(left, COLORS.primary, leftActive, leftAt)}
        {renderPanel(right, COLORS.secondary, rightActive, rightAt)}

        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 56,
            height: 56,
            borderRadius: 999,
            backgroundColor: COLORS.background,
            border: `2px solid ${COLORS.primary}`,
            boxShadow: SHADOW.soft,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_MONO,
            fontSize: 18,
            fontWeight: 700,
            color: COLORS.primary,
            zIndex: 4,
          }}
        >
          {dividerLabel}
        </div>
      </div>

      {/* Full-Width Synthesis Strip */}
      <EditorialCard width={STAGE.innerWidth} padding={18}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: COLORS.primary }}>
            {synthesisLabel}
          </span>
          <span style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600, color: COLORS.textPrimary }}>
            {synthesisText}
          </span>
        </div>
      </EditorialCard>
    </div>
  );
};

// =============================================================================
// ARCHETYPE 4 — STUDIO DIAGRAM STAGE (Anatomía Musical / Truco de Estudio)
// =============================================================================
export type DiagramNode = {
  step: string;
  title: string;
  sub: string;
  at: number;
};

export const StudioDiagramStage: React.FC<{
  chipLabel: string;
  rightMeta: string;
  nodes: DiagramNode[];
  photoSrc: string;
  photoCaption: string;
  insightTitle: string;
  insightBody: string;
  deckTitle: string;
  deckSubtitle?: string;
  deckSkin?: 'oscilloscope' | 'waveform' | 'tape-reels';
  deckTimecode: string;
  deckPlayheadPct: number;
  deckActive?: boolean;
  deckSections: TimelineSection[];
  localFrame?: number;
}> = ({
  chipLabel,
  rightMeta,
  nodes,
  photoSrc,
  photoCaption,
  insightTitle,
  insightBody,
  deckTitle,
  deckSubtitle,
  deckSkin = 'oscilloscope',
  deckTimecode,
  deckPlayheadPct,
  deckActive = true,
  deckSections,
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <MonoChip label={chipLabel} accent={COLORS.secondary} pulse />
        <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.primary }}>
          {rightMeta}
        </span>
      </div>

      {/* Horizontal 3-Node Signal Chain Board */}
      <EditorialCard width={STAGE.innerWidth} padding={20} borderColor={COLORS.secondary}>
        <div style={{ display: 'flex', alignItems: 'stretch', gap: 10 }}>
          {nodes.map((nd, idx) => {
            const passed = f >= nd.at;
            const nextAt = nodes[idx + 1]?.at ?? Number.POSITIVE_INFINITY;
            const isCurrent = passed && f < nextAt;
            return (
              <React.Fragment key={nd.step}>
                <div
                  style={{
                    flex: 1,
                    padding: '14px 14px',
                    borderRadius: RADIUS.window,
                    backgroundColor: isCurrent ? 'rgba(243, 211, 122, 0.16)' : 'rgba(9, 25, 30, 0.86)',
                    border: `1.5px solid ${isCurrent ? COLORS.primary : passed ? COLORS.secondary : COLORS.border}`,
                  }}
                >
                  <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: isCurrent ? COLORS.primary : COLORS.secondary }}>
                    {nd.step}
                  </div>
                  <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: COLORS.textPrimary, margin: '4px 0' }}>
                    {nd.title}
                  </div>
                  <div style={{ fontFamily: FONT_BODY, fontSize: 16, lineHeight: 1.3, color: COLORS.textSecondary }}>
                    {nd.sub}
                  </div>
                </div>
                {idx < nodes.length - 1 ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      fontFamily: FONT_MONO,
                      fontSize: 24,
                      fontWeight: 700,
                      color: f >= nodes[idx + 1].at ? COLORS.primary : COLORS.border,
                    }}
                  >
                    →
                  </div>
                ) : null}
              </React.Fragment>
            );
          })}
        </div>
      </EditorialCard>

      {/* Mid Row: Compact Studio Photo Left + Technical Insight Right */}
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 18 }}>
        <NocturnalPhoto
          src={photoSrc}
          caption={photoCaption}
          tagRight="35MM"
          localFrame={f}
          enterAt={0}
          width={318}
          height={186}
          rotate={-1.0}
        />

        <EditorialCard
          width={500}
          padding={22}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.primary, marginBottom: 6 }}>
            POR QUÉ FUNCIONA
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 34, lineHeight: 1.08, color: COLORS.textPrimary, marginBottom: 8 }}>
            {insightTitle}
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, lineHeight: 1.35, color: COLORS.textSecondary }}>
            {insightBody}
          </div>
        </EditorialCard>
      </div>

      {/* Honest Audio Timeline Deck with Live Timecode & Monotonic Playhead */}
      <TrackTimelineDeck
        title={deckTitle}
        subtitle={deckSubtitle}
        timecode={deckTimecode}
        skin={deckSkin}
        playheadPct={deckPlayheadPct}
        active={deckActive}
        localFrame={f}
        sections={deckSections}
      />
    </div>
  );
};

// =============================================================================
// ARCHETYPE 5 — STAT IMPACT STAGE (Legado / Cifra / Giro Final — foto derecha)
// =============================================================================
export const StatImpactStage: React.FC<{
  chipLabel: string;
  rightMeta: string;
  statKicker: string;
  statText: string;
  statSub: string;
  beforeLabel: string;
  beforeText: string;
  afterLabel: string;
  afterText: string;
  photoSrc: string;
  photoCaption: string;
  takeawayLeft: string;
  takeawayRight: string;
  localFrame?: number;
}> = ({
  chipLabel,
  rightMeta,
  statKicker,
  statText,
  statSub,
  beforeLabel,
  beforeText,
  afterLabel,
  afterText,
  photoSrc,
  photoCaption,
  takeawayLeft,
  takeawayRight,
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <MonoChip label={chipLabel} accent={COLORS.primary} />
        <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.secondary }}>
          {rightMeta}
        </span>
      </div>

      {/* Monumental Typography Hero Card */}
      <EditorialCard width={STAGE.innerWidth} padding={26} borderColor={COLORS.primary}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.primary, letterSpacing: 1.3 }}>
          {statKicker}
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 82, lineHeight: 0.96, color: COLORS.textPrimary, margin: '8px 0 10px' }}>
          {statText}
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 22, lineHeight: 1.32, color: COLORS.textSecondary }}>
          {statSub}
        </div>
      </EditorialCard>

      {/* Asymmetric Split: Before/After Cards LEFT + Nocturnal Photo RIGHT */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18, marginTop: 8 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              padding: '16px 18px',
              borderRadius: RADIUS.window,
              backgroundColor: 'rgba(90, 194, 176, 0.14)',
              border: `1.5px solid ${COLORS.secondary}`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.secondary }}>
              {beforeLabel}
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: COLORS.textPrimary, marginTop: 4 }}>
              {beforeText}
            </div>
          </div>

          <div
            style={{
              padding: '16px 18px',
              borderRadius: RADIUS.window,
              backgroundColor: 'rgba(243, 211, 122, 0.16)',
              border: `1.5px solid ${COLORS.primary}`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.primary }}>
              {afterLabel}
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: COLORS.textPrimary, marginTop: 4 }}>
              {afterText}
            </div>
          </div>
        </div>

        <NocturnalPhoto
          src={photoSrc}
          caption={photoCaption}
          localFrame={f}
          enterAt={0}
          width={412}
          height={268}
          rotate={1.2}
        />
      </div>

      {/* Bottom Takeaway Bar */}
      <EditorialCard width={STAGE.innerWidth} padding={16}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT_MONO, fontSize: 16 }}>
          <span style={{ color: COLORS.secondary }}>{takeawayLeft}</span>
          <span style={{ color: COLORS.primary, fontWeight: 700 }}>{takeawayRight}</span>
        </div>
      </EditorialCard>
    </div>
  );
};
