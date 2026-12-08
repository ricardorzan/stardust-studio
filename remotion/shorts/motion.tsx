import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { noise2D } from '@remotion/noise';
import { evolvePath } from '@remotion/paths';
import { EASINGS, RADIUS, SHADOW, TEXTURE } from '../brand';
import { FONT_DISPLAY, FONT_MONO } from '../fonts';
import type { ModularOnScreenCard, ShortBeatVoLine } from '@/types/shorts';
import type { ResolvedShortStyle } from './presets';
import { STAGE_CENTERED } from './safeZones';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const STARS = Array.from({ length: TEXTURE.starfieldCount }, (_, i) => {
  const sx = Math.abs(noise2D(`sx-${i}`, 1.1, 2.3));
  const sy = Math.abs(noise2D(`sy-${i}`, 3.7, 0.9));
  const sr = Math.abs(noise2D(`sr-${i}`, 5.2, 4.1));
  return {
    x: 40 + sx * 1000,
    y: 40 + sy * 1840,
    r: 1.2 + sr * 2.2,
    phase: i * 0.63,
  };
});

export const DynamicBackdrop: React.FC<{
  style: ResolvedShortStyle;
  bpm?: number;
}> = ({ style, bpm = 96 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const beatFreq = (bpm / 60) * Math.PI * 2;
  const beatPulse = Math.pow(Math.max(0, Math.sin(t * beatFreq * 0.5)), 4);
  const driftX = noise2D('bg-x', frame * 0.004, 0) * 65;
  const driftY = noise2D('bg-y', 0, frame * 0.004) * 85;
  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames - 1)) * 100));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: style.presetDef.bgBase,
        overflow: 'hidden',
      }}
    >
      {/* Ambient radial gradient glow reacting to BPM + organic noise drift */}
      <div
        style={{
          position: 'absolute',
          inset: -160,
          background: `radial-gradient(circle at ${52 + driftX * 0.14}% ${36 + driftY * 0.12}%, ${style.secondaryColor}2b 0%, ${style.presetDef.bgSecondary}88 44%, ${style.presetDef.bgBase} 78%)`,
          transform: `scale(${1 + beatPulse * 0.035})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: -120,
          background: `radial-gradient(circle at ${38 - driftX * 0.1}% ${72 - driftY * 0.1}%, ${style.accentColor}22 0%, transparent 55%)`,
          opacity: 0.65 + beatPulse * 0.35,
        }}
      />

      {/* Editorial paper grid for collage preset */}
      {style.preset === 'editorial-collage' ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(247,242,232,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(247,242,232,0.045) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
      ) : null}

      {/* Twinkling starfield */}
      {style.showStarfield ? (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          {STARS.map((st, idx) => {
            const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(frame * 0.045 + st.phase));
            return (
              <circle
                key={idx}
                cx={st.x}
                cy={st.y}
                r={st.r}
                fill={idx % 5 === 0 ? style.accentColor : style.presetDef.textPrimary}
                opacity={twinkle * TEXTURE.starfieldMaxOpacity}
              />
            );
          })}
        </svg>
      ) : null}

      {/* Subtle animated film grain */}
      {style.showFilmGrain ? (
        <svg
          width={1080}
          height={1920}
          style={{
            position: 'absolute',
            inset: 0,
            opacity: TEXTURE.filmGrainOpacity,
            pointerEvents: 'none',
            mixBlendMode: 'overlay',
          }}
        >
          <filter id="stardust-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves={2}
              seed={Math.floor(frame / 2)}
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#stardust-grain)" />
        </svg>
      ) : null}

      {/* Monotonic top progress bar inside safe zone */}
      {style.showProgressBar ? (
        <div
          style={{
            position: 'absolute',
            top: STAGE_CENTERED.top - 24,
            left: STAGE_CENTERED.left,
            width: STAGE_CENTERED.width,
            height: 6,
            borderRadius: 999,
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            overflow: 'hidden',
            zIndex: 40,
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${style.accentColor}, ${style.secondaryColor})`,
              borderRadius: 999,
            }}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const SpringPop: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style: ResolvedShortStyle;
  offsetY?: number;
  className?: string;
  cssStyle?: React.CSSProperties;
}> = ({ children, delay = 0, style, offsetY = 28, cssStyle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: style.springConfig,
  });

  const scale = interpolate(prog, [0, 1], [0.9, 1]);
  const translateY = interpolate(prog, [0, 1], [offsetY, 0]);
  const opacity = interpolate(prog, [0, 0.4, 1], [0, 0.85, 1], CLAMP);

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        transformOrigin: 'center center',
        ...cssStyle,
      }}
    >
      {children}
    </div>
  );
};

export const MaskedTextReveal: React.FC<{
  text: string;
  highlightWord?: string;
  delay?: number;
  style: ResolvedShortStyle;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  textAlign?: 'left' | 'center';
  italic?: boolean;
}> = ({
  text,
  highlightWord,
  delay = 0,
  style,
  fontSize = 68,
  fontFamily,
  color,
  textAlign = 'center',
  italic = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 20, stiffness: 150, mass: 0.9 },
  });

  const clipBottom = interpolate(prog, [0, 1], [100, 0], CLAMP);
  const y = interpolate(prog, [0, 1], [32, 0], CLAMP);

  const markerProg = interpolate(
    frame - delay,
    [8, 26],
    [0, 1],
    { ...CLAMP, easing: EASINGS.easeOut }
  );

  const tokens = text.split(' ');
  const hlLower = (highlightWord || '').trim().toLowerCase();

  return (
    <div
      style={{
        overflow: 'hidden',
        textAlign,
      }}
    >
      <div
        style={{
          fontFamily: fontFamily || style.presetDef.headlineFont,
          fontSize: Math.round(fontSize * style.fontScale),
          lineHeight: 1.06,
          fontStyle: italic ? 'italic' : 'normal',
          fontWeight: 700,
          color: color || style.presetDef.textPrimary,
          transform: `translateY(${y}px)`,
          clipPath: `inset(0% 0% ${clipBottom}% 0%)`,
          textShadow: '0 8px 28px rgba(0,0,0,0.45)',
        }}
      >
        {tokens.map((tok, i) => {
          const clean = tok.toLowerCase().replace(/[^a-záéíóúñ0-9]/gi, '');
          const isHl = Boolean(hlLower && clean === hlLower);
          if (!isHl) {
            return (
              <React.Fragment key={i}>
                {tok}
                {i < tokens.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          }
          return (
            <React.Fragment key={i}>
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  padding: '0 10px',
                  color: '#09191E',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    inset: '4px 0',
                    backgroundColor: style.accentColor,
                    borderRadius: 8,
                    transform: `scaleX(${markerProg})`,
                    transformOrigin: 'left center',
                    zIndex: -1,
                  }}
                />
                {tok}
              </span>
              {i < tokens.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const TiltCard3D: React.FC<{
  src?: string;
  tag?: string;
  caption?: string;
  height?: number;
  style: ResolvedShortStyle;
  delay?: number;
  tiltDeg?: number;
}> = ({ src, tag, caption, height = 430, style, delay = 0, tiltDeg = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: style.springConfig,
  });

  const rotX = interpolate(enter, [0, 1], [10, 0], CLAMP);
  const rotY = interpolate(enter, [0, 1], [-8, tiltDeg], CLAMP);
  const translateY = interpolate(enter, [0, 1], [34, 0], CLAMP);
  const opacity = interpolate(enter, [0, 0.35, 1], [0, 0.9, 1], CLAMP);

  const zoom = 1 + interpolate(frame, [0, Math.max(30, durationInFrames)], [0, style.kenBurnsZoom], CLAMP);
  const idleY = Math.sin(frame * 0.05) * style.driftPx;
  const sheenX = interpolate(frame - delay, [4, 34], [-120, 150], CLAMP);

  const isSticker = style.presetDef.stickerCards;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height,
        opacity,
        transform: `perspective(1200px) translateY(${translateY + idleY}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
        borderRadius: isSticker ? 10 : RADIUS.card,
        overflow: 'hidden',
        backgroundColor: style.presetDef.bgSecondary,
        border: isSticker
          ? '8px solid #F7F2E8'
          : `2px solid ${style.presetDef.surfaceBorder}`,
        boxShadow: isSticker
          ? '0 24px 54px rgba(0,0,0,0.65)'
          : SHADOW.card,
      }}
    >
      {src ? (
        <Img
          src={src}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${zoom})`,
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            background: `linear-gradient(135deg, ${style.presetDef.bgSecondary}, ${style.secondaryColor}33, ${style.accentColor}22)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: style.presetDef.monoFont,
            fontSize: 26,
            color: style.presetDef.textSecondary,
            letterSpacing: 2,
          }}
        >
          STARDUST ARCHIVE VISUAL
        </div>
      )}

      {/* Bottom readability scrim */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(9,25,30,0.06) 0%, rgba(9,25,30,0.10) 52%, rgba(9,25,30,0.88) 100%)',
        }}
      />

      {/* Specular diagonal sheen */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.16) 50%, transparent 65%)',
          transform: `translateX(${sheenX}%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Archival masking tape for collage preset */}
      {isSticker ? (
        <div
          style={{
            position: 'absolute',
            top: -8,
            left: '50%',
            width: 150,
            height: 28,
            transform: 'translateX(-50%) rotate(-2deg)',
            backgroundColor: 'rgba(243, 211, 122, 0.78)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.28)',
          }}
        />
      ) : null}

      {tag ? (
        <div
          style={{
            position: 'absolute',
            top: 18,
            right: 18,
            padding: '8px 18px',
            borderRadius: 10,
            backgroundColor: 'rgba(9, 25, 30, 0.90)',
            border: `2px solid ${style.accentColor}`,
            fontFamily: style.presetDef.monoFont,
            fontSize: Math.round(24 * style.fontScale),
            fontWeight: 700,
            letterSpacing: 1.4,
            color: style.accentColor,
            textTransform: 'uppercase',
          }}
        >
          {tag}
        </div>
      ) : null}

      {caption ? (
        <div
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            bottom: 20,
            fontFamily: style.presetDef.monoFont,
            fontSize: Math.round(24 * style.fontScale),
            fontWeight: 600,
            letterSpacing: 1.2,
            textTransform: 'uppercase',
            color: '#F2F6F7',
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
};

export const AudioSpectrumBars: React.FC<{
  style: ResolvedShortStyle;
  bpm?: number;
  barCount?: number;
  height?: number;
}> = ({ style, bpm = 96, barCount = 22, height = 56 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!style.showBpmBars) return null;

  const t = frame / fps;
  const bps = bpm / 60;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 8,
        height,
      }}
    >
      {Array.from({ length: barCount }, (_, i) => {
        const wave = 0.5 + 0.5 * Math.sin(t * bps * Math.PI * 2 + i * 0.55);
        const jitter = Math.abs(noise2D(`eq-${i}`, t * 1.4, 0));
        const val = 0.22 + 0.78 * (wave * 0.65 + jitter * 0.35);
        const barH = Math.max(8, Math.round(val * height));
        const isCenter = Math.abs(i - barCount / 2) < 4;
        return (
          <div
            key={i}
            style={{
              width: 10,
              height: barH,
              borderRadius: 999,
              backgroundColor: isCenter ? style.accentColor : style.secondaryColor,
              opacity: isCenter ? 0.95 : 0.65,
            }}
          />
        );
      })}
    </div>
  );
};

export const KineticCounter: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  label?: string;
  style: ResolvedShortStyle;
  delay?: number;
}> = ({ value, prefix = '', suffix = '', label, style, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 22, stiffness: 120, mass: 1 },
  });

  const currentVal = Number.isInteger(value)
    ? Math.round(value * prog)
    : Number((value * prog).toFixed(1));

  const underlineProg = interpolate(frame - delay, [6, 28], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const evolved = evolvePath(underlineProg, 'M 10 18 Q 220 4 440 16');

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: Math.round(132 * style.fontScale),
          fontWeight: 800,
          lineHeight: 0.92,
          letterSpacing: -3,
          color: style.accentColor,
          textShadow: `0 12px 38px ${style.accentColor}44`,
        }}
      >
        {prefix}
        {currentVal.toLocaleString('es-MX')}
        {suffix}
      </div>

      <svg width={450} height={28} viewBox="0 0 450 28">
        <path
          d="M 10 18 Q 220 4 440 16"
          fill="none"
          stroke={style.secondaryColor}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
        />
      </svg>

      {label ? (
        <div
          style={{
            fontFamily: style.presetDef.bodyFont,
            fontSize: Math.round(38 * style.fontScale),
            fontWeight: 700,
            color: style.presetDef.textPrimary,
            textAlign: 'center',
            maxWidth: 780,
            lineHeight: 1.2,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

export const AnimatedCallout: React.FC<{
  text: string;
  style: ResolvedShortStyle;
  delay?: number;
}> = ({ text, style, delay = 8 }) => {
  const frame = useCurrentFrame();
  const prog = interpolate(frame - delay, [0, 22], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const pathStr = 'M 18 74 Q 58 18 130 24';
  const evolved = evolvePath(prog, pathStr);

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        opacity: interpolate(prog, [0, 0.25, 1], [0, 1, 1], CLAMP),
      }}
    >
      <svg width={148} height={86} viewBox="0 0 148 86">
        <path
          d={pathStr}
          fill="none"
          stroke={style.accentColor}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
        />
        <circle
          cx={18}
          cy={74}
          r={8}
          fill={style.accentColor}
          opacity={prog}
        />
      </svg>
      <div
        style={{
          padding: '10px 20px',
          borderRadius: 999,
          backgroundColor: style.presetDef.surface,
          border: `2px solid ${style.accentColor}`,
          fontFamily: style.presetDef.monoFont,
          fontSize: Math.round(24 * style.fontScale),
          fontWeight: 700,
          color: style.accentColor,
          textTransform: 'uppercase',
          letterSpacing: 1.2,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const VinylHero: React.FC<{
  coverSrc?: string;
  badge?: string;
  bpm?: number;
  size?: number;
  style: ResolvedShortStyle;
}> = ({ coverSrc, badge, bpm = 96, size = 380, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: style.springConfig,
  });

  const spinDeg = frame * ((bpm / 60) * 1.15);
  const discSize = Math.round(size * 0.88);
  const peek = Math.round(size * 0.34);
  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * (bpm / 60) * Math.PI * 2);

  return (
    <div
      style={{
        position: 'relative',
        width: size + peek,
        height: size,
        display: 'flex',
        alignItems: 'center',
        transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])}) translateY(${Math.sin(frame * 0.045) * style.driftPx}px)`,
      }}
    >
      {/* Spinning vinyl disc */}
      <div
        style={{
          position: 'absolute',
          left: size - discSize * 0.45,
          width: discSize,
          height: discSize,
          borderRadius: '50%',
          transform: `rotate(${spinDeg}deg)`,
          background:
            'radial-gradient(circle, #181B20 0%, #0A0C0F 48%, #1C2028 50%, #090B0E 70%, #171B22 86%, #090B0E 100%)',
          boxShadow: `0 18px 44px rgba(0,0,0,0.65), 0 0 ${18 + pulse * 18}px ${style.accentColor}33`,
          border: '2px solid rgba(255,255,255,0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: Math.round(discSize * 0.34),
            height: Math.round(discSize * 0.34),
            borderRadius: '50%',
            backgroundColor: style.accentColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '4px solid #09191E',
          }}
        >
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              backgroundColor: '#09191E',
            }}
          />
        </div>
      </div>

      {/* Album sleeve */}
      <div
        style={{
          position: 'relative',
          width: size,
          height: size,
          borderRadius: 18,
          overflow: 'hidden',
          backgroundColor: style.presetDef.bgSecondary,
          border: style.presetDef.stickerCards
            ? '6px solid #F7F2E8'
            : `2px solid ${style.presetDef.surfaceBorder}`,
          boxShadow: '0 22px 54px rgba(0,0,0,0.6)',
        }}
      >
        {coverSrc ? (
          <Img
            src={coverSrc}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: `linear-gradient(145deg, ${style.presetDef.bgSecondary}, ${style.secondaryColor}44)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: style.presetDef.monoFont,
              fontSize: 28,
              color: style.accentColor,
              fontWeight: 700,
            }}
          >
            STARDUST VINYL
          </div>
        )}

        {badge ? (
          <div
            style={{
              position: 'absolute',
              left: 16,
              bottom: 16,
              padding: '7px 15px',
              borderRadius: 999,
              backgroundColor: 'rgba(9, 25, 30, 0.90)',
              border: `1.5px solid ${style.accentColor}`,
              fontFamily: style.presetDef.monoFont,
              fontSize: Math.round(22 * style.fontScale),
              fontWeight: 700,
              color: style.accentColor,
              letterSpacing: 1.2,
            }}
          >
            {badge}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const OnScreenHookTrack: React.FC<{
  cards: ModularOnScreenCard[];
  style: ResolvedShortStyle;
}> = ({ cards, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = cards.find((c) => {
    const startF = Math.round(c.fromSec * fps);
    const endF = startF + Math.max(24, Math.round(c.durationSec * fps));
    return frame >= startF && frame < endF;
  });

  if (!active) return null;

  const startF = Math.round(active.fromSec * fps);
  const endF = startF + Math.max(24, Math.round(active.durationSec * fps));
  const local = frame - startF;
  const dur = endF - startF;

  // Frame 0 hook is IMMEDIATELY legible (opacity 1 on frame 0)
  const enterOpacity =
    startF === 0
      ? 1
      : interpolate(local, [0, 7], [0, 1], { ...CLAMP, easing: EASINGS.easeOut });
  const exitOpacity = interpolate(local, [dur - 8, dur], [1, 0], {
    ...CLAMP,
    easing: EASINGS.easeIn,
  });
  const opacity = Math.min(enterOpacity, exitOpacity);

  const settleProg = spring({
    frame: startF === 0 ? Math.max(4, local) : local,
    fps,
    config: style.springConfig,
  });
  const translateY = startF === 0 ? 0 : interpolate(settleProg, [0, 1], [16, 0]);

  const isHook = active.variant === 'hook';
  const accent = isHook ? style.accentColor : style.secondaryColor;

  return (
    <div
      style={{
        position: 'absolute',
        left: STAGE_CENTERED.left,
        width: STAGE_CENTERED.width,
        top: STAGE_CENTERED.top + 8,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 35,
        pointerEvents: 'none',
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: active.kicker ? 8 : 0,
          maxWidth: STAGE_CENTERED.width,
          padding: isHook ? '18px 30px' : '14px 26px',
          borderRadius: 18,
          backgroundColor: 'rgba(9, 25, 30, 0.90)',
          border: `2px solid ${accent}`,
          boxShadow: `0 16px 42px rgba(0, 0, 0, 0.55), 0 0 24px ${accent}25`,
          backdropFilter: 'blur(8px)',
        }}
      >
        {active.kicker ? (
          <div
            style={{
              fontFamily: style.presetDef.monoFont,
              fontSize: Math.round(24 * style.fontScale),
              fontWeight: 700,
              letterSpacing: 2,
              textTransform: 'uppercase',
              color: accent,
              lineHeight: 1.1,
            }}
          >
            {active.kicker}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: Math.round((isHook ? 52 : 42) * style.fontScale),
            fontWeight: 800,
            letterSpacing: -0.5,
            lineHeight: 1.08,
            color: '#F2F6F7',
            textTransform: 'uppercase',
          }}
        >
          {active.text}
        </div>
      </div>
    </div>
  );
};

interface CaptionWord {
  w: string;
  start: number;
  end: number;
}

function getTimedWords(line: ShortBeatVoLine): CaptionWord[] {
  if (line.words && line.words.length > 0) return line.words;
  const parts = line.text.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return [];
  const dur = Math.max(0.4, line.end - line.start);
  const step = dur / parts.length;
  return parts.map((w, i) => ({
    w,
    start: line.start + i * step,
    end: line.start + (i + 1) * step,
  }));
}

export const KineticCaptions: React.FC<{
  lines: ShortBeatVoLine[];
  style: ResolvedShortStyle;
  hideIntervals?: Array<{ start: number; end: number }>;
}> = ({ lines, style, hideIntervals = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (hideIntervals.some((iv) => t >= iv.start && t <= iv.end)) {
    return null;
  }

  const activeLine = lines.find((l) => t >= l.start && t <= l.end + 0.12);
  if (!activeLine) return null;

  const words = getTimedWords(activeLine);
  if (words.length === 0) return null;

  const chunkSize = 3;
  let activeIdx = words.findIndex((w) => t >= w.start && t <= w.end);
  if (activeIdx === -1) {
    activeIdx = words.findIndex((w) => w.start > t);
    if (activeIdx === -1) activeIdx = words.length - 1;
    else activeIdx = Math.max(0, activeIdx - 1);
  }

  const chunkIdx = Math.floor(activeIdx / chunkSize);
  const chunk = words.slice(chunkIdx * chunkSize, chunkIdx * chunkSize + chunkSize);

  const captionStyle = style.captionStyle;
  const fontSize = Math.round(style.captionSize * style.fontScale);

  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        width: 940,
        top: style.captionY,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 45,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '10px 16px',
          padding: captionStyle === 'editorial-clean' ? '14px 26px' : '10px 18px',
          borderRadius: 20,
          backgroundColor:
            captionStyle === 'editorial-clean'
              ? 'rgba(9, 25, 30, 0.84)'
              : 'rgba(6, 18, 22, 0.56)',
          border:
            captionStyle === 'editorial-clean'
              ? `1.5px solid ${style.presetDef.surfaceBorder}`
              : 'none',
        }}
      >
        {chunk.map((item, idx) => {
          const isCurrent = t >= item.start && t <= item.end + 0.08;
          const isPast = t > item.end;
          const wordLocalFrame = Math.max(0, Math.round((t - item.start) * fps));
          const popScale =
            isCurrent && captionStyle === 'kinetic-pop'
              ? interpolate(
                  spring({
                    frame: wordLocalFrame,
                    fps,
                    config: { damping: 12, stiffness: 280, mass: 0.6 },
                  }),
                  [0, 1],
                  [0.92, 1.12]
                )
              : isCurrent
              ? 1.05
              : 1;

          const pillBg =
            captionStyle === 'pill-highlight' && isCurrent
              ? style.accentColor
              : 'transparent';

          const textColor =
            captionStyle === 'pill-highlight' && isCurrent
              ? '#09191E'
              : isCurrent
              ? style.accentColor
              : captionStyle === 'karaoke-glow' && isPast
              ? style.secondaryColor
              : '#FFFFFF';

          return (
            <span
              key={`${chunkIdx}-${idx}`}
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize,
                fontWeight: 800,
                lineHeight: 1.08,
                textTransform: 'uppercase',
                letterSpacing: 0.4,
                color: textColor,
                backgroundColor: pillBg,
                padding: captionStyle === 'pill-highlight' ? '4px 14px' : '0 2px',
                borderRadius: 12,
                transform: `scale(${popScale})`,
                display: 'inline-block',
                textShadow:
                  captionStyle === 'pill-highlight' && isCurrent
                    ? 'none'
                    : isCurrent && captionStyle === 'karaoke-glow'
                    ? `0 0 26px ${style.accentColor}aa, 0 6px 18px rgba(0,0,0,0.85)`
                    : '0 6px 18px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.95)',
              }}
            >
              {item.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
