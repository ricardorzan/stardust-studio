import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASINGS, RADIUS } from '../brand';
import { FONT_EDITORIAL } from '../fonts';
import type { ModularScene, ModularVoxSpec } from '@/types/shorts';
import type { ResolvedShortStyle } from './presets';
import { STAGE_CENTERED } from './safeZones';
import {
  AnimatedCallout,
  AudioSpectrumBars,
  KineticCounter,
  MaskedTextReveal,
  SpringPop,
  TiltCard3D,
  VinylHero,
} from './motion';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const STAGE_INNER: React.CSSProperties = {
  position: 'absolute',
  left: STAGE_CENTERED.left,
  width: STAGE_CENTERED.width,
  top: STAGE_CENTERED.top + 135,
  height: STAGE_CENTERED.height - 145,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 28,
};

const KickerPill: React.FC<{
  text: string;
  style: ResolvedShortStyle;
  accent?: string;
}> = ({ text, style, accent }) => {
  const color = accent || style.secondaryColor;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 20px',
        borderRadius: 999,
        backgroundColor: style.presetDef.surface,
        border: `1.5px solid ${color}`,
        fontFamily: style.presetDef.monoFont,
        fontSize: Math.round(24 * style.fontScale),
        fontWeight: 700,
        letterSpacing: 1.8,
        textTransform: 'uppercase',
        color,
      }}
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          backgroundColor: color,
        }}
      />
      <span>{text}</span>
    </div>
  );
};

export const ShortSceneRenderer: React.FC<{
  scene: ModularScene;
  spec: ModularVoxSpec;
  style: ResolvedShortStyle;
  coverSrc?: string;
  resolveLayerUrl: (filename?: string) => string | undefined;
}> = ({ scene, spec, style, coverSrc, resolveLayerUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photoSrc = scene.imageFile ? resolveLayerUrl(scene.imageFile) : coverSrc;
  const bpm = scene.bpm || spec.bpm || 96;

  if (scene.type === 'vinyl-intro' || scene.type === 'closing-loop') {
    const isClosing = scene.type === 'closing-loop';
    return (
      <div style={STAGE_INNER}>
        <VinylHero
          coverSrc={coverSrc}
          badge={
            isClosing
              ? '@STARDUSTLETRAS'
              : `${spec.artist.toUpperCase()}${spec.year ? ` · ${spec.year}` : ''}`
          }
          bpm={bpm}
          size={390}
          style={style}
        />

        <div style={{ textAlign: 'center', padding: '0 16px', maxWidth: 860 }}>
          <MaskedTextReveal
            text={scene.headline || spec.title}
            highlightWord={scene.highlightWord}
            delay={4}
            style={style}
            fontSize={78}
          />
          <SpringPop delay={8} style={style} offsetY={16}>
            <div
              style={{
                fontFamily: style.presetDef.monoFont,
                fontSize: Math.round(26 * style.fontScale),
                fontWeight: 600,
                letterSpacing: 2.2,
                textTransform: 'uppercase',
                color: style.presetDef.textSecondary,
                marginTop: 12,
              }}
            >
              {scene.subtitle || `${spec.artist} · ${bpm} BPM`}
            </div>
          </SpringPop>
        </div>

        <SpringPop delay={12} style={style} offsetY={16}>
          <AudioSpectrumBars style={style} bpm={bpm} barCount={20} height={54} />
        </SpringPop>
      </div>
    );
  }

  if (scene.type === 'photo-card') {
    return (
      <div style={STAGE_INNER}>
        {scene.kicker ? (
          <SpringPop delay={0} style={style} offsetY={14}>
            <KickerPill text={scene.kicker} style={style} />
          </SpringPop>
        ) : null}

        <TiltCard3D
          src={photoSrc}
          tag={scene.imageTag}
          caption={scene.subtitle}
          height={480}
          style={style}
          delay={2}
          tiltDeg={-2.5}
        />

        {scene.headline ? (
          <div style={{ maxWidth: 860 }}>
            <MaskedTextReveal
              text={scene.headline}
              highlightWord={scene.highlightWord}
              delay={6}
              style={style}
              fontSize={60}
            />
          </div>
        ) : null}

        {scene.calloutText ? (
          <AnimatedCallout text={scene.calloutText} style={style} delay={10} />
        ) : null}
      </div>
    );
  }

  if (scene.type === 'daw-rack') {
    const tracks =
      scene.tracks && scene.tracks.length > 0
        ? scene.tracks
        : [
            { index: '01', label: 'RITMO PRINCIPAL', activeAtSec: scene.startSec, accent: 'primary' as const },
            { index: '02', label: 'ARMONÍA / SINTE', activeAtSec: scene.startSec + 1.2, accent: 'secondary' as const },
            { index: '03', label: 'BAJO / TEXTURA', activeAtSec: scene.startSec + 2.4, accent: 'primary' as const },
          ];

    return (
      <div style={{ ...STAGE_INNER, gap: 22 }}>
        {scene.kicker ? (
          <SpringPop delay={0} style={style} offsetY={14}>
            <KickerPill text={scene.kicker} style={style} accent={style.accentColor} />
          </SpringPop>
        ) : null}

        {scene.headline ? (
          <MaskedTextReveal
            text={scene.headline}
            highlightWord={scene.highlightWord}
            delay={2}
            style={style}
            fontSize={58}
          />
        ) : null}

        {photoSrc ? (
          <TiltCard3D
            src={photoSrc}
            tag={scene.imageTag || 'ESTUDIO'}
            height={280}
            style={style}
            delay={3}
          />
        ) : null}

        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {tracks.slice(0, 4).map((tr, idx) => {
            const relStart = Math.max(0, Math.round(((tr.activeAtSec ?? scene.startSec) - scene.startSec) * fps));
            const prog = spring({
              frame: Math.max(0, frame - relStart),
              fps,
              config: style.springConfig,
            });
            const isActive = frame >= relStart;
            const accent = tr.accent === 'secondary' ? style.secondaryColor : style.accentColor;

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '18px 22px',
                  borderRadius: RADIUS.panel,
                  backgroundColor: style.presetDef.surface,
                  border: `2px solid ${isActive ? accent : style.presetDef.surfaceBorder}`,
                  transform: `translateX(${interpolate(prog, [0, 1], [-28, 0])}px) scale(${isActive ? 1 : 0.98})`,
                  opacity: interpolate(prog, [0, 1], [0.45, 1], CLAMP),
                  boxShadow: isActive ? `0 10px 28px ${accent}22` : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span
                    style={{
                      fontFamily: style.presetDef.monoFont,
                      fontSize: Math.round(24 * style.fontScale),
                      fontWeight: 700,
                      color: accent,
                    }}
                  >
                    {tr.index}
                  </span>
                  <span
                    style={{
                      fontFamily: style.presetDef.bodyFont,
                      fontSize: Math.round(30 * style.fontScale),
                      fontWeight: 700,
                      color: style.presetDef.textPrimary,
                    }}
                  >
                    {tr.label}
                  </span>
                </div>
                <span
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: isActive ? `${accent}26` : 'rgba(255,255,255,0.06)',
                    fontFamily: style.presetDef.monoFont,
                    fontSize: Math.round(20 * style.fontScale),
                    fontWeight: 700,
                    color: isActive ? accent : style.presetDef.textSecondary,
                  }}
                >
                  {isActive ? 'ON' : 'MUTE'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (scene.type === 'step-sequencer') {
    const pattern =
      scene.pattern && scene.pattern.length > 0
        ? scene.pattern
        : (['primary', 'off', 'secondary', 'off', 'primary', 'secondary', 'off', 'primary'] as const);
    const stepsPerSec = (bpm / 60) * 2;
    const activeStep = Math.floor((frame / fps) * stepsPerSec) % pattern.length;

    return (
      <div style={{ ...STAGE_INNER, gap: 24 }}>
        {scene.kicker ? (
          <KickerPill text={scene.kicker} style={style} accent={style.accentColor} />
        ) : null}

        {scene.headline ? (
          <MaskedTextReveal
            text={scene.headline}
            highlightWord={scene.highlightWord}
            delay={2}
            style={style}
            fontSize={60}
          />
        ) : null}

        {photoSrc ? (
          <TiltCard3D
            src={photoSrc}
            tag={scene.imageTag || `${bpm} BPM`}
            height={360}
            style={style}
            delay={3}
          />
        ) : null}

        <SpringPop delay={6} style={style} cssStyle={{ width: '100%' }}>
          <div
            style={{
              width: '100%',
              padding: '22px 24px',
              borderRadius: RADIUS.card,
              backgroundColor: style.presetDef.surface,
              border: `2px solid ${style.presetDef.surfaceBorder}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: style.presetDef.monoFont,
                fontSize: Math.round(22 * style.fontScale),
                fontWeight: 700,
                letterSpacing: 1.4,
              }}
            >
              <span style={{ color: style.accentColor }}>
                ● PRESET: {(scene.presetName || 'ROCK 1').toUpperCase()}
              </span>
              <span style={{ color: style.secondaryColor }}>{bpm} BPM</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${pattern.length}, 1fr)`,
                gap: 10,
              }}
            >
              {pattern.map((slot, idx) => {
                const isHead = idx === activeStep;
                const isPrimary = slot === 'primary';
                const isSecondary = slot === 'secondary';
                const bg = isPrimary
                  ? style.accentColor
                  : isSecondary
                  ? `${style.secondaryColor}44`
                  : style.presetDef.bgBase;
                const borderColor = isHead
                  ? '#FFFFFF'
                  : isPrimary
                  ? style.accentColor
                  : isSecondary
                  ? style.secondaryColor
                  : style.presetDef.surfaceBorder;

                return (
                  <div
                    key={idx}
                    style={{
                      height: 76,
                      borderRadius: 12,
                      backgroundColor: bg,
                      border: `2.5px solid ${borderColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: `scale(${isHead ? 1.09 : 1})`,
                      boxShadow: isHead ? `0 0 22px ${style.accentColor}66` : 'none',
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 26,
                        borderRadius: 4,
                        backgroundColor: isPrimary
                          ? '#09191E'
                          : isSecondary
                          ? style.secondaryColor
                          : style.presetDef.surfaceBorder,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </SpringPop>
      </div>
    );
  }

  if (scene.type === 'split-compare') {
    const enterL = spring({ frame, fps, config: style.springConfig });
    const enterR = spring({ frame: Math.max(0, frame - 6), fps, config: style.springConfig });

    return (
      <div style={{ ...STAGE_INNER, gap: 22 }}>
        {scene.headline ? (
          <MaskedTextReveal
            text={scene.headline}
            highlightWord={scene.highlightWord}
            delay={0}
            style={style}
            fontSize={58}
          />
        ) : null}

        <div
          style={{
            width: '100%',
            padding: '28px 30px',
            borderRadius: RADIUS.card,
            backgroundColor: style.presetDef.surface,
            border: `2px solid ${style.secondaryColor}`,
            transform: `translateX(${interpolate(enterL, [0, 1], [-80, 0])}px)`,
            opacity: enterL,
          }}
        >
          <div
            style={{
              fontFamily: style.presetDef.monoFont,
              fontSize: Math.round(22 * style.fontScale),
              fontWeight: 700,
              color: style.secondaryColor,
              marginBottom: 8,
            }}
          >
            VERSIÓN A
          </div>
          <div
            style={{
              fontFamily: style.presetDef.bodyFont,
              fontSize: Math.round(38 * style.fontScale),
              fontWeight: 700,
              color: style.presetDef.textPrimary,
              lineHeight: 1.2,
            }}
          >
            {scene.topLabel || 'Antes'}
          </div>
        </div>

        <SpringPop delay={4} style={style}>
          <div
            style={{
              padding: '8px 24px',
              borderRadius: 999,
              backgroundColor: style.accentColor,
              color: '#09191E',
              fontFamily: style.presetDef.monoFont,
              fontSize: Math.round(24 * style.fontScale),
              fontWeight: 800,
              letterSpacing: 2,
            }}
          >
            VS
          </div>
        </SpringPop>

        <div
          style={{
            width: '100%',
            padding: '28px 30px',
            borderRadius: RADIUS.card,
            backgroundColor: style.presetDef.surface,
            border: `2px solid ${style.accentColor}`,
            transform: `translateX(${interpolate(enterR, [0, 1], [80, 0])}px)`,
            opacity: enterR,
          }}
        >
          <div
            style={{
              fontFamily: style.presetDef.monoFont,
              fontSize: Math.round(22 * style.fontScale),
              fontWeight: 700,
              color: style.accentColor,
              marginBottom: 8,
            }}
          >
            VERSIÓN B
          </div>
          <div
            style={{
              fontFamily: style.presetDef.bodyFont,
              fontSize: Math.round(38 * style.fontScale),
              fontWeight: 700,
              color: style.presetDef.textPrimary,
              lineHeight: 1.2,
            }}
          >
            {scene.bottomLabel || 'Después'}
          </div>
        </div>
      </div>
    );
  }

  if (scene.type === 'lyric-swell') {
    const enter = spring({ frame, fps, config: style.springConfig });
    const glowPulse = 0.6 + 0.4 * Math.sin((frame / fps) * 3.2);

    return (
      <div style={{ ...STAGE_INNER, gap: 28 }}>
        <KickerPill text={scene.kicker || 'LETRA BILINGÜE'} style={style} accent={style.accentColor} />

        <div
          style={{
            width: '100%',
            padding: '42px 34px',
            borderRadius: 24,
            backgroundColor: style.presetDef.surface,
            border: `2px solid ${style.accentColor}`,
            boxShadow: `0 22px 60px rgba(0,0,0,0.55), 0 0 ${28 * glowPulse}px ${style.accentColor}2b`,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            transform: `scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
            opacity: enter,
          }}
        >
          {/* Spanish Bold Italic on top per Brand contract */}
          <div
            style={{
              fontFamily: FONT_EDITORIAL,
              fontSize: Math.round(58 * style.fontScale),
              fontWeight: 700,
              fontStyle: 'italic',
              lineHeight: 1.16,
              color: style.presetDef.textPrimary,
            }}
          >
            “{scene.lyricEs || scene.headline || 'Traducción poética en español'}”
          </div>

          <div
            style={{
              width: 140,
              height: 3,
              backgroundColor: style.accentColor,
              margin: '0 auto',
              borderRadius: 999,
            }}
          />

          {/* English Italic below */}
          <div
            style={{
              fontFamily: style.presetDef.bodyFont,
              fontSize: Math.round(42 * style.fontScale),
              fontStyle: 'italic',
              fontWeight: 600,
              lineHeight: 1.24,
              color: style.accentColor,
            }}
          >
            {scene.lyricEn || scene.subtitle || 'Original lyric line'}
          </div>
        </div>

        <AudioSpectrumBars style={style} bpm={bpm} barCount={24} height={64} />
      </div>
    );
  }

  if (scene.type === 'kinetic-stat') {
    const val = typeof scene.statValue === 'number' ? scene.statValue : spec.year || 1998;
    return (
      <div style={{ ...STAGE_INNER, gap: 28 }}>
        {scene.kicker ? (
          <KickerPill text={scene.kicker} style={style} accent={style.secondaryColor} />
        ) : null}

        <KineticCounter
          value={val}
          prefix={scene.statPrefix}
          suffix={scene.statSuffix}
          label={scene.statLabel || scene.headline}
          style={style}
          delay={2}
        />

        {scene.subtitle ? (
          <SpringPop delay={10} style={style}>
            <div
              style={{
                fontFamily: style.presetDef.monoFont,
                fontSize: Math.round(26 * style.fontScale),
                color: style.presetDef.textSecondary,
                textAlign: 'center',
                maxWidth: 780,
                lineHeight: 1.35,
              }}
            >
              {scene.subtitle}
            </div>
          </SpringPop>
        ) : null}

        <AudioSpectrumBars style={style} bpm={bpm} barCount={18} height={46} />
      </div>
    );
  }

  // 'quote-spotlight'
  const quoteText = scene.quote || scene.headline || spec.title;
  return (
    <div style={{ ...STAGE_INNER, gap: 28 }}>
      {scene.kicker ? (
        <KickerPill text={scene.kicker} style={style} accent={style.accentColor} />
      ) : null}

      <div
        style={{
          width: '100%',
          padding: '44px 36px',
          borderRadius: 24,
          backgroundColor: style.presetDef.surface,
          border: `2px solid ${style.presetDef.surfaceBorder}`,
          boxShadow: '0 24px 58px rgba(0,0,0,0.55)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <MaskedTextReveal
          text={`“${quoteText}”`}
          highlightWord={scene.highlightWord}
          delay={3}
          style={style}
          fontSize={62}
          italic
        />

        {scene.quoteAuthor || scene.subtitle ? (
          <SpringPop delay={10} style={style}>
            <div
              style={{
                fontFamily: style.presetDef.monoFont,
                fontSize: Math.round(25 * style.fontScale),
                fontWeight: 700,
                letterSpacing: 1.6,
                textTransform: 'uppercase',
                color: style.accentColor,
              }}
            >
              — {scene.quoteAuthor || scene.subtitle}
            </div>
          </SpringPop>
        ) : null}
      </div>

      {scene.calloutText ? (
        <AnimatedCallout text={scene.calloutText} style={style} delay={12} />
      ) : null}
    </div>
  );
};
