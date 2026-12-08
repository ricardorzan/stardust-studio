import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { COLORS, EASINGS, RADIUS, SHADOW } from '../../brand';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO, FONT_SERIF } from '../../fonts';
import { CollageBoard, SketchArrow } from '../../lib/collage';
import { Captions, NocturnalBackdrop, SAFE } from '../../lib/shorts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Vox4Redbone',
  durationInSeconds: 59,
  fps: 30,
  width: 1080,
  height: 1920,
};

const layer = (name: string) => staticFile(`projects/vox-4-redbone/layers/${name}`);

// =============================================================================
// CUES (GLOBAL frames @30, synced to vo.gen.ts word timestamps)
// =============================================================================
const CUE = {
  // Scene 1: Hook (0.0s -> 4.24s) + Bass/Synth Groove Swell #1 (4.35s -> 7.00s)
  hookStart: 0,
  swell1Start: 131, // 4.35s
  swell1End: 210, // 7.00s
  hookEnd: 215,

  // Scene 2: Misunderstood Lyric (7.10s -> 22.41s)
  misStart: 212,
  misStayWoke: 332, // "Stay woke" 11.08s
  misNotPolitics: 496, // "no habla de política" 16.55s
  misParanoia: 541, // "paranoia" 18.41s
  misEnd: 675,

  // Scene 3: Lyric Anatomy (22.45s -> 26.67s)
  lyricStart: 672,
  lyricQuoteStart: 741, // "They" 24.71s
  lyricHighlight: 754, // "catch you sleepin'" 25.13s
  lyricEnd: 822,

  // Scene 4: Analog Tape Trick + Swell #2 (27.30s -> 48.11s)
  tapeStart: 818,
  swell2Start: 1041, // 34.70s
  swell2End: 1154, // 38.45s
  tapeFalsetto: 1210, // "falsete" 40.33s
  tapeSpeedUp: 1354, // "aceleró la cinta" 45.14s
  tapeEnd: 1448,

  // Scene 5: Lineage 1976 -> 2016 & Closing (48.20s -> 59.0s)
  closeStart: 1445,
  close1976: 1527, // "1976" 50.89s
  closeAnalog: 1589, // "truco analógico" 52.96s
} as const;

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const CAM = [
  { f: 0, x: 540, y: 960, z: 1 },
  { f: 131, x: 535, y: 950, z: 1.03 },
  { f: 212, x: 540, y: 955, z: 1.01 },
  { f: 496, x: 525, y: 930, z: 1.05 },
  { f: 672, x: 540, y: 955, z: 1.0 },
  { f: 770, x: 535, y: 940, z: 1.04 },
  { f: 818, x: 540, y: 955, z: 1.01 },
  { f: 1095, x: 540, y: 925, z: 1.06 },
  { f: 1354, x: 550, y: 935, z: 1.04 },
  { f: 1445, x: 540, y: 955, z: 1.01 },
  { f: 1620, x: 535, y: 945, z: 1.03 },
  { f: 1769, x: 540, y: 960, z: 1 },
];

// =============================================================================
// REUSABLE NOCTURNAL DOCUMENTARY PRIMITIVES (strictly inside SAFE)
// =============================================================================
const SAFE_BOX: React.CSSProperties = {
  position: 'absolute',
  left: SAFE.left,
  width: 840,
  top: SAFE.top + 28,
  height: 980,
};

const EditorialCard: React.FC<{
  children: React.ReactNode;
  width?: number;
  padding?: number;
  borderColor?: string;
  glowColor?: string;
}> = ({ children, width = 840, padding = 32, borderColor, glowColor }) => (
  <div
    style={{
      width,
      padding,
      backgroundColor: COLORS.surface,
      border: `1px solid ${borderColor ?? COLORS.border}`,
      borderRadius: RADIUS.card,
      boxShadow: glowColor ? `${SHADOW.card}, 0 0 36px ${glowColor}` : `${SHADOW.card}, ${SHADOW.glow}`,
      boxSizing: 'border-box',
    }}
  >
    {children}
  </div>
);

const MonoChip: React.FC<{ label: string; accent?: string; pulse?: boolean }> = ({
  label,
  accent = COLORS.secondary,
  pulse = false,
}) => {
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
        padding: '8px 20px',
        borderRadius: RADIUS.pill,
        backgroundColor: 'rgba(9, 25, 30, 0.84)',
        border: `1px solid ${COLORS.border}`,
        fontFamily: FONT_MONO,
        fontSize: 20,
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

const NocturnalPhoto: React.FC<{
  src: string;
  caption: string;
  localFrame: number;
  enterAt?: number;
  width?: number;
  height?: number;
  rotate?: number;
}> = ({ src, caption, localFrame, enterAt = 0, width = 560, height = 310, rotate = -1.5 }) => {
  const p = interpolate(localFrame, [enterAt, enterAt + 14], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const driftX = Math.sin(localFrame * 0.028) * 4;
  const driftY = Math.cos(localFrame * 0.022) * 3;
  const imgScale = interpolate(localFrame, [enterAt, enterAt + 300], [1.02, 1.1], CLAMP);

  const tapeBase: React.CSSProperties = {
    position: 'absolute',
    width: 96,
    height: 26,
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
        padding: 14,
        paddingBottom: 16,
        backgroundColor: COLORS.surface,
        border: `1px solid ${COLORS.border}`,
        borderRadius: RADIUS.window,
        boxShadow: SHADOW.card,
        opacity: p,
        transform: `translate(${driftX}px, ${(1 - p) * 20 + driftY}px) rotate(${rotate}deg) scale(${0.95 + 0.05 * p})`,
      }}
    >
      <div style={{ ...tapeBase, top: -10, left: -16, transform: 'rotate(-28deg)' }} />
      <div style={{ ...tapeBase, top: -10, right: -16, transform: 'rotate(24deg)' }} />
      <div style={{ width: '100%', height, overflow: 'hidden', borderRadius: 6, backgroundColor: COLORS.background }}>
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
          marginTop: 10,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_MONO,
          fontSize: 17,
          letterSpacing: 1,
          color: COLORS.textSecondary,
        }}
      >
        <span>{caption}</span>
        <span style={{ color: COLORS.primary }}>35MM · ARCHIVE</span>
      </div>
    </div>
  );
};

const riseIn = (localFrame: number, start: number, dur = 12) => {
  const p = interpolate(localFrame, [start, start + dur], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * 16}px)`,
  };
};

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox4Redbone: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 1769], [0, 1], CLAMP);

  const sceneOpacity = (start: number, end: number, fadeOut = 10) => {
    const enter = start === 0 ? 1 : interpolate(frame, [start, start + 10], [0, 1], CLAMP);
    const exit = end >= 1770 ? 1 : interpolate(frame, [end - fadeOut, end], [1, 0], CLAMP);
    return Math.min(enter, exit);
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <NocturnalBackdrop />

      {/* Top thin progress bar inside SAFE.top */}
      <div
        style={{
          position: 'absolute',
          top: SAFE.top - 30,
          left: SAFE.left,
          width: 840,
          height: 3,
          backgroundColor: COLORS.border,
          borderRadius: 999,
          overflow: 'hidden',
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
          }}
        />
      </div>

      <CollageBoard cam={CAM}>
        {/* SCENE 1: HOOK + GROOVE SWELL #1 (0 -> 215) */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook localFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: MISUNDERSTOOD LYRIC (212 -> 675) */}
        <Sequence from={CUE.misStart} durationInFrames={CUE.misEnd - CUE.misStart}>
          <SceneMisunderstood
            localFrame={frame - CUE.misStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.misStart, CUE.misEnd)}
          />
        </Sequence>

        {/* SCENE 3: LYRIC ANATOMY (672 -> 822) */}
        <Sequence from={CUE.lyricStart} durationInFrames={CUE.lyricEnd - CUE.lyricStart}>
          <SceneLyric
            localFrame={frame - CUE.lyricStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.lyricStart, CUE.lyricEnd)}
          />
        </Sequence>

        {/* SCENE 4: ANALOG TAPE TRICK + FALSETTO SWELL #2 (818 -> 1448) */}
        <Sequence from={CUE.tapeStart} durationInFrames={CUE.tapeEnd - CUE.tapeStart}>
          <SceneTapeTrick
            localFrame={frame - CUE.tapeStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.tapeStart, CUE.tapeEnd)}
          />
        </Sequence>

        {/* SCENE 5: 1976 -> 2016 LINEAGE & CLOSING LOOP (1445 -> 1770) */}
        <Sequence from={CUE.closeStart} durationInFrames={1770 - CUE.closeStart}>
          <SceneLineageClosing
            localFrame={frame - CUE.closeStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.closeStart, 1770)}
          />
        </Sequence>
      </CollageBoard>

      {/* Center-top Safe Zone Captions (y = 1280, left = 60, right = 160) */}
      <Captions lines={VO} y={1280} size={48} accent={COLORS.primary} maxWords={4} plate />
    </AbsoluteFill>
  );
};

// =============================================================================
// SCENE 1: HOOK + SWELL #1 (0 -> 215)
// =============================================================================
const EQ_BARS = [0.45, 0.85, 0.62, 1.0, 0.72, 0.92, 0.54, 0.88, 0.65, 0.96, 0.58, 0.78];

const SceneHook: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const spin = interpolate(localFrame, [0, 215], [0, 145], CLAMP);
  const swellIn = interpolate(localFrame, [CUE.swell1Start - 4, CUE.swell1Start + 10], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const isSwell = localFrame >= CUE.swell1Start;

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
      <MonoChip label="CHILDISH GAMBINO · 2016" accent={COLORS.secondary} />

      <EditorialCard width={840} padding={38}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, color: COLORS.textSecondary, letterSpacing: 1.4, marginBottom: 12 }}>
              AWAKEN, MY LOVE! · TRACK 06
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 100, lineHeight: 0.95, color: COLORS.textPrimary, marginBottom: 16 }}>
              Redbone
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: COLORS.primary }}>
              El secreto detrás de “Stay woke”
            </div>
          </div>

          <svg width="176" height="176" viewBox="0 0 180 180" style={{ flexShrink: 0, transform: `rotate(${spin}deg)` }}>
            <circle cx="90" cy="90" r="86" fill="#071216" stroke={COLORS.border} strokeWidth="3" />
            <circle cx="90" cy="90" r="70" fill="none" stroke="rgba(155,178,184,0.16)" strokeWidth="1.5" />
            <circle cx="90" cy="90" r="54" fill="none" stroke="rgba(155,178,184,0.14)" strokeWidth="1.5" />
            <circle cx="90" cy="90" r="32" fill={COLORS.primary} />
            <circle cx="90" cy="90" r="7" fill={COLORS.background} />
            <rect x="87" y="18" width="6" height="16" rx="3" fill={COLORS.secondary} />
          </svg>
        </div>
      </EditorialCard>

      <div style={{ opacity: swellIn, transform: `translateY(${(1 - swellIn) * 16}px)` }}>
        <EditorialCard
          width={840}
          padding={24}
          borderColor={isSwell ? COLORS.primary : COLORS.border}
          glowColor={isSwell ? 'rgba(243, 211, 122, 0.22)' : undefined}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
            <MonoChip label="♪ ESCUCHA EL GROOVE" accent={COLORS.primary} pulse={isSwell} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 52, flex: 1, justifyContent: 'flex-end' }}>
              {EQ_BARS.map((base, i) => {
                const pulse = isSwell ? 0.35 + 0.65 * Math.abs(Math.sin(localFrame * 0.4 + i * 0.7)) : 0.25;
                return (
                  <div
                    key={i}
                    style={{
                      width: 10,
                      height: `${base * pulse * 100}%`,
                      borderRadius: 999,
                      backgroundColor: i % 3 === 0 ? COLORS.primary : COLORS.secondary,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </EditorialCard>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 2: MISUNDERSTOOD LYRIC (212 -> 675)
// =============================================================================
const SceneMisunderstood: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const strikeProg = interpolate(globalFrame, [CUE.misNotPolitics, CUE.misNotPolitics + 22], [0, 100], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const paranoiaP = interpolate(globalFrame, [CUE.misParanoia - 4, CUE.misParanoia + 12], [0.25, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip label="DOBLE SENTIDO · “STAY WOKE”" accent={COLORS.primary} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
        <NocturnalPhoto
          src={layer('night_window.png')}
          caption="PARANOIA NOCTURNA · 2016"
          localFrame={localFrame}
          enterAt={4}
          width={580}
          height={310}
          rotate={-1.3}
        />
      </div>

      {/* Split Comparison: Cultural Slogan (crossed out) -> Real Meaning */}
      <div style={riseIn(localFrame, 16)}>
        <EditorialCard width={840} padding={28}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {/* Left: Misconception */}
            <div
              style={{
                flex: 1,
                padding: 20,
                borderRadius: RADIUS.window,
                backgroundColor: COLORS.background,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.textSecondary, marginBottom: 8 }}>
                LO QUE TODOS CREEN
              </div>
              <div style={{ position: 'relative', display: 'inline-block', fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 600, color: COLORS.textSecondary }}>
                Lema político
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: '52%',
                    height: 3,
                    width: `${strikeProg}%`,
                    backgroundColor: COLORS.danger,
                    borderRadius: 2,
                  }}
                />
              </div>
            </div>

            <SketchArrow
              id="mis-arrow"
              d="M 358 60 Q 400 38 442 60"
              vb={{ w: 780, h: 120 }}
              at={CUE.misParanoia - CUE.misStart - 10}
              dur={18}
              color={COLORS.primary}
              width={4}
              z={6}
            />

            {/* Right: True meaning */}
            <div
              style={{
                flex: 1,
                padding: 20,
                borderRadius: RADIUS.window,
                backgroundColor: 'rgba(243, 211, 122, 0.14)',
                border: `1px solid ${COLORS.primary}`,
                opacity: paranoiaP,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.primary, marginBottom: 8 }}>
                LA LETRA REAL
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 700, color: COLORS.textPrimary }}>
                Paranoia y celos
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 20, color: COLORS.textSecondary, marginTop: 4 }}>
                Miedo a una infidelidad
              </div>
            </div>
          </div>
        </EditorialCard>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 3: LYRIC ANATOMY (672 -> 822)
// =============================================================================
const QUOTE_WORDS: { t: string; atGlobal: number; hl?: boolean }[] = [
  { t: '“They', atGlobal: 741 },
  { t: "gon'", atGlobal: 747 },
  { t: 'catch', atGlobal: 754, hl: true },
  { t: 'you', atGlobal: 764, hl: true },
  { t: "sleepin'.”", atGlobal: 769, hl: true },
];

const SceneLyric: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const hlSweep = interpolate(globalFrame, [CUE.lyricHighlight, CUE.lyricHighlight + 26], [0, 100], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip label="STAY WOKE · ADVERTENCIA EN PAREJA" accent={COLORS.primary} />
      </div>

      <EditorialCard width={840} padding={44} borderColor={COLORS.primary}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 19, color: COLORS.textSecondary, marginBottom: 18 }}>
          CORO · SENTIDO ORIGINAL
        </div>

        <div style={{ fontFamily: FONT_SERIF, fontSize: 80, lineHeight: 1.08, color: COLORS.textPrimary }}>
          {QUOTE_WORDS.map((wd, i) => {
            const p = interpolate(globalFrame, [wd.atGlobal - 6, wd.atGlobal + 8], [0.22, 1], {
              easing: EASINGS.easeOut,
              ...CLAMP,
            });
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  marginRight: 16,
                  opacity: p,
                  color: wd.hl ? COLORS.primary : COLORS.textPrimary,
                  background: wd.hl
                    ? `linear-gradient(to right, rgba(243, 211, 122, 0.28) ${hlSweep}%, transparent ${hlSweep}%)`
                    : undefined,
                  padding: wd.hl ? '0 8px' : undefined,
                  borderRadius: 8,
                }}
              >
                {wd.t}
              </span>
            );
          })}
        </div>

        <div style={{ marginTop: 28, paddingTop: 22, borderTop: `1px solid ${COLORS.border}`, fontFamily: FONT_BODY, fontSize: 25, color: COLORS.textSecondary }}>
          “Mantente alerta”: aviso sobre alguien que busca entrometerse en la relación.
        </div>
      </EditorialCard>
    </div>
  );
};

// =============================================================================
// SCENE 4: ANALOG TAPE TRICK + FALSETTO SWELL #2 (818 -> 1448)
// =============================================================================
const WAVE_BARS = Array.from({ length: 30 }, (_, i) => 22 + Math.abs(Math.sin(i * 0.72)) * 70);

const SceneTapeTrick: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const isSwell = globalFrame >= CUE.swell2Start && globalFrame <= CUE.swell2End;
  const showSpeedCard = globalFrame >= CUE.tapeFalsetto - 10;
  const speedProg = interpolate(globalFrame, [CUE.tapeSpeedUp - 8, CUE.tapeSpeedUp + 28], [0, 1], {
    easing: EASINGS.easeInOut,
    ...CLAMP,
  });
  const tapeSpeed = 0.85 + 0.15 * speedProg;
  const stampP = interpolate(globalFrame, [CUE.tapeSpeedUp + 12, CUE.tapeSpeedUp + 22], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip
          label={isSwell ? '▶ VOZ ORIGINAL · SIN AUTOTUNE' : 'TRUCO DE ESTUDIO · CINTA ANALÓGICA'}
          accent={isSwell ? COLORS.primary : COLORS.secondary}
          pulse={isSwell}
        />
      </div>

      {/* Archival Mic & Tape Photo + Stamp */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', marginTop: 4 }}>
        <NocturnalPhoto
          src={layer('analog_mic.png')}
          caption="CABINA VOCAL · FALSETE REAL"
          localFrame={localFrame}
          enterAt={4}
          width={560}
          height={290}
          rotate={-1.2}
        />

        <div
          style={{
            position: 'absolute',
            right: 26,
            top: 14,
            opacity: stampP,
            transform: `rotate(6deg) scale(${interpolate(stampP, [0, 1], [1.22, 1])})`,
            padding: '10px 18px',
            border: `3px solid ${COLORS.primary}`,
            borderRadius: 8,
            backgroundColor: 'rgba(9, 25, 30, 0.92)',
            fontFamily: FONT_MONO,
            fontSize: 19,
            fontWeight: 700,
            letterSpacing: 1.4,
            color: COLORS.primary,
            boxShadow: SHADOW.card,
            zIndex: 4,
          }}
        >
          SIN PITCH-SHIFTER
        </div>
      </div>

      {/* Waveform Deck */}
      <EditorialCard
        width={840}
        padding={24}
        borderColor={isSwell ? COLORS.primary : COLORS.border}
        glowColor={isSwell ? 'rgba(243, 211, 122, 0.24)' : undefined}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 38, color: isSwell ? COLORS.primary : COLORS.textPrimary }}>
            {isSwell ? '“But stay woke...”' : 'Voz en falsete + cinta'}
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 20, color: isSwell ? COLORS.primary : COLORS.secondary }}>
            {isSwell ? '01:34.5' : `${tapeSpeed.toFixed(2)}× VELOCIDAD`}
          </span>
        </div>

        <div
          style={{
            height: 76,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            backgroundColor: COLORS.background,
            borderRadius: RADIUS.window,
            border: `1px solid ${isSwell ? COLORS.primary : COLORS.border}`,
          }}
        >
          {WAVE_BARS.map((h, i) => {
            const amp = isSwell
              ? 0.45 + 0.55 * Math.abs(Math.sin(globalFrame * 0.42 + i * 0.65))
              : 0.25 + 0.14 * Math.sin(globalFrame * 0.08 + i * 0.5);
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h * amp}%`,
                  borderRadius: 999,
                  backgroundColor: isSwell ? COLORS.primary : COLORS.secondary,
                }}
              />
            );
          })}
        </div>
      </EditorialCard>

      {/* Tape Speed Gauge (0.85x -> 1.00x) */}
      {showSpeedCard ? (
        <div style={riseIn(globalFrame, CUE.tapeFalsetto - 10)}>
          <EditorialCard width={840} padding={22} borderColor={speedProg > 0.5 ? COLORS.secondary : COLORS.border}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 18, marginBottom: 10 }}>
              <span style={{ color: COLORS.textSecondary }}>0.85× PISTA LENTA (FALSETE)</span>
              <span style={{ color: speedProg > 0.5 ? COLORS.primary : COLORS.textSecondary, fontWeight: 700 }}>
                1.00× CINTA ACELERADA
              </span>
            </div>
            <div style={{ height: 10, backgroundColor: COLORS.background, borderRadius: 999, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${25 + 75 * speedProg}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${COLORS.secondary}, ${COLORS.primary})`,
                }}
              />
            </div>
          </EditorialCard>
        </div>
      ) : null}
    </div>
  );
};

// =============================================================================
// SCENE 5: 1976 -> 2016 LINEAGE & CLOSING LOOP (1445 -> 1770)
// =============================================================================
const SceneLineageClosing: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const lineProg = interpolate(globalFrame, [CUE.close1976 - 10, CUE.closeAnalog + 15], [0, 1], {
    easing: EASINGS.easeInOut,
    ...CLAMP,
  });
  const spin = interpolate(globalFrame, [CUE.closeStart, 1770], [0, 110], CLAMP);

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip label="LINAJE ANALÓGICO · 1976 → 2016" accent={COLORS.secondary} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
        <NocturnalPhoto
          src={layer('vintage_bass.png')}
          caption="FUNK ESPACIAL · VÁLVULAS Y CINTA"
          localFrame={localFrame}
          enterAt={4}
          width={580}
          height={300}
          rotate={1.2}
        />
      </div>

      {/* 1976 Bootsy Collins -> 2016 Redbone Timeline */}
      <div style={riseIn(localFrame, 12)}>
        <EditorialCard width={840} padding={24}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 19, marginBottom: 10 }}>
            <span style={{ color: COLORS.primary, fontWeight: 700 }}>1976 · BOOTSY COLLINS</span>
            <span style={{ color: COLORS.secondary, fontWeight: 700 }}>2016 · REDBONE</span>
          </div>
          <div style={{ height: 6, backgroundColor: COLORS.border, borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                width: `${lineProg * 100}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
              }}
            />
          </div>
        </EditorialCard>
      </div>

      {/* Closing Serif Statement + Vinyl */}
      <div style={riseIn(globalFrame, CUE.closeAnalog - 8)}>
        <EditorialCard width={840} padding={30}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 50, lineHeight: 1.08, color: COLORS.textPrimary, flex: 1 }}>
              Un truco analógico para el sonido más{' '}
              <span style={{ color: COLORS.primary }}>hipnótico</span> del siglo.
            </div>
            <svg width="110" height="110" viewBox="0 0 180 180" style={{ flexShrink: 0, transform: `rotate(${spin}deg)` }}>
              <circle cx="90" cy="90" r="86" fill="#071216" stroke={COLORS.border} strokeWidth="3" />
              <circle cx="90" cy="90" r="64" fill="none" stroke="rgba(155,178,184,0.16)" strokeWidth="1.5" />
              <circle cx="90" cy="90" r="32" fill={COLORS.primary} />
              <circle cx="90" cy="90" r="7" fill={COLORS.background} />
            </svg>
          </div>
        </EditorialCard>
      </div>
    </div>
  );
};

export default Vox4Redbone;
