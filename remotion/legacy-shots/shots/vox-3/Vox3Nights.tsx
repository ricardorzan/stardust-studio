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
  id: 'Vox3Nights',
  durationInSeconds: 59,
  fps: 30,
  width: 1080,
  height: 1920,
};

const layer = (name: string) => staticFile(`projects/vox-3-nights/layers/${name}`);

// =============================================================================
// CUES (GLOBAL frames @30, synced to vo.gen.ts word timestamps)
// =============================================================================
const CUE = {
  // Scene 1: Hook (0.0s -> 4.80s) + Intro Groove Swell #1 (4.85s -> 7.25s)
  hookStart: 0,
  swell1Start: 146, // 4.85s
  swell1End: 218, // 7.25s
  hookEnd: 222,

  // Scene 2: Blonde 60-min Architecture (7.35s -> 21.88s)
  archStart: 219,
  archSplitMark: 360, // "secreto escondido en su estructura" 12.0s
  archTrack9: 450, // "pista nueve, llamada Nights" 15.0s
  archEnd: 658,

  // Scene 3: First Half Day Stress & Lyric (21.95s -> 28.44s)
  dayStart: 655,
  dayQuoteStart: 787, // "Every" 26.25s
  dayHighlight: 807, // "patches the night up" 26.90s
  dayEnd: 860,

  // Scene 4: 30:04 / 3:30 Beat Switch Feature Swell #2 (28.60s -> 38.55s)
  switchStart: 856,
  swell2Start: 1043, // 34.75s (1.40s break -> drop at f1085)
  beatSwitchDrop: 1085, // 36.15s — exact 3:30.3 drop!
  swell2End: 1157, // 38.55s
  switchEnd: 1162,

  // Scene 5: Second Half Midnight Shift (38.65s -> 52.63s)
  nightStart: 1158,
  nightChaos: 1435, // "abandona el caos del día" 47.8s
  nightMadrugada: 1518, // "nostalgia de la madrugada" 50.6s
  nightEnd: 1586,

  // Scene 6: Closing / Loop (52.85s -> 59.0s)
  closeStart: 1582,
} as const;

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const CAM = [
  { f: 0, x: 540, y: 960, z: 1 },
  { f: 146, x: 535, y: 950, z: 1.03 },
  { f: 219, x: 540, y: 955, z: 1.01 },
  { f: 450, x: 525, y: 930, z: 1.05 },
  { f: 655, x: 540, y: 955, z: 1.01 },
  { f: 790, x: 550, y: 935, z: 1.05 },
  { f: 856, x: 540, y: 955, z: 1.0 },
  { f: 1085, x: 540, y: 925, z: 1.07 },
  { f: 1158, x: 540, y: 955, z: 1.01 },
  { f: 1460, x: 530, y: 935, z: 1.05 },
  { f: 1582, x: 540, y: 955, z: 1.02 },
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
}> = ({ src, caption, localFrame, enterAt = 0, width = 560, height = 330, rotate = -1.6 }) => {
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

// Split Day/Night Vinyl emblem
const SplitVinyl: React.FC<{ size?: number; spinDeg: number }> = ({ size = 180, spinDeg }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 180 180"
    style={{ flexShrink: 0, transform: `rotate(${spinDeg}deg)` }}
  >
    <defs>
      <clipPath id="left-day">
        <rect x="0" y="0" width="90" height="180" />
      </clipPath>
      <clipPath id="right-night">
        <rect x="90" y="0" width="90" height="180" />
      </clipPath>
    </defs>
    <circle cx="90" cy="90" r="86" fill="#071216" stroke={COLORS.border} strokeWidth="3" />
    <circle cx="90" cy="90" r="70" fill="none" stroke="rgba(155,178,184,0.16)" strokeWidth="1.5" />
    <circle cx="90" cy="90" r="54" fill="none" stroke="rgba(155,178,184,0.14)" strokeWidth="1.5" />
    {/* Split center label: Amber (Day) vs Teal (Night) */}
    <circle cx="90" cy="90" r="32" fill={COLORS.primary} clipPath="url(#left-day)" />
    <circle cx="90" cy="90" r="32" fill={COLORS.secondary} clipPath="url(#right-night)" />
    <line x1="90" y1="58" x2="90" y2="122" stroke={COLORS.background} strokeWidth="3" />
    <circle cx="90" cy="90" r="7" fill={COLORS.background} />
  </svg>
);

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox3Nights: React.FC = () => {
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
        {/* SCENE 1: HOOK + INTRO SWELL #1 (0 -> 222) */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook localFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: 60-MIN ARCHITECTURE + TAPE CONSOLE (219 -> 658) */}
        <Sequence from={CUE.archStart} durationInFrames={CUE.archEnd - CUE.archStart}>
          <SceneArchitecture
            localFrame={frame - CUE.archStart}
            opacity={sceneOpacity(CUE.archStart, CUE.archEnd)}
          />
        </Sequence>

        {/* SCENE 3: FIRST HALF DAY STRESS + LYRIC ANATOMY (655 -> 860) */}
        <Sequence from={CUE.dayStart} durationInFrames={CUE.dayEnd - CUE.dayStart}>
          <SceneDayLyric
            localFrame={frame - CUE.dayStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.dayStart, CUE.dayEnd)}
          />
        </Sequence>

        {/* SCENE 4: 3:30 / 30:04 BEAT SWITCH FEATURE SWELL #2 (856 -> 1162) */}
        <Sequence from={CUE.switchStart} durationInFrames={CUE.switchEnd - CUE.switchStart}>
          <SceneBeatSwitch
            localFrame={frame - CUE.switchStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.switchStart, CUE.switchEnd)}
          />
        </Sequence>

        {/* SCENE 5: SECOND HALF MIDNIGHT SHIFT (1158 -> 1586) */}
        <Sequence from={CUE.nightStart} durationInFrames={CUE.nightEnd - CUE.nightStart}>
          <SceneMidnight
            localFrame={frame - CUE.nightStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.nightStart, CUE.nightEnd)}
          />
        </Sequence>

        {/* SCENE 6: CLOSING / LOOP (1582 -> 1770) */}
        <Sequence from={CUE.closeStart} durationInFrames={1770 - CUE.closeStart}>
          <SceneClosing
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
// SCENE 1: HOOK + SWELL #1 (0 -> 222)
// =============================================================================
const EQ_BARS = [0.45, 0.85, 0.62, 1.0, 0.72, 0.92, 0.54, 0.88, 0.65, 0.96, 0.58, 0.78];

const SceneHook: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const spin = interpolate(localFrame, [0, 222], [0, 150], CLAMP);
  const swellIn = interpolate(localFrame, [CUE.swell1Start - 4, CUE.swell1Start + 10], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const isSwell = localFrame >= CUE.swell1Start;

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
      <MonoChip label="FRANK OCEAN · BLONDE · 2016" accent={COLORS.secondary} />

      <EditorialCard width={840} padding={38}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, color: COLORS.textSecondary, letterSpacing: 1.4, marginBottom: 12 }}>
              TRACK 09 · DURACIÓN 05:07
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 102, lineHeight: 0.95, color: COLORS.textPrimary, marginBottom: 16 }}>
              Nights
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: COLORS.primary }}>
              El segundo exacto que parte el álbum en dos
            </div>
          </div>
          <SplitVinyl size={180} spinDeg={spin} />
        </div>
      </EditorialCard>

      {/* Musical Swell #1 Indicator (4.85s -> 7.25s) */}
      <div style={{ opacity: swellIn, transform: `translateY(${(1 - swellIn) * 16}px)` }}>
        <EditorialCard
          width={840}
          padding={24}
          borderColor={isSwell ? COLORS.primary : COLORS.border}
          glowColor={isSwell ? 'rgba(243, 211, 122, 0.22)' : undefined}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
            <MonoChip label="♪ ESCUCHA EL INICIO" accent={COLORS.primary} pulse={isSwell} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 52, flex: 1, justifyContent: 'flex-end' }}>
              {EQ_BARS.map((base, i) => {
                const pulse = isSwell ? 0.35 + 0.65 * Math.abs(Math.sin(localFrame * 0.42 + i * 0.7)) : 0.25;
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
// SCENE 2: 60-MIN ARCHITECTURE + TAPE CONSOLE (219 -> 658)
// =============================================================================
const SceneArchitecture: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const rulerProg = interpolate(localFrame, [24, CUE.archSplitMark - CUE.archStart + 25], [0, 0.5], {
    easing: EASINGS.easeInOut,
    ...CLAMP,
  });
  const track9At = CUE.archTrack9 - CUE.archStart;

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip label="BLONDE · ESTRUCTURA OCULTA (60:08)" accent={COLORS.primary} />
      </div>

      {/* Archival Tape Console Photo */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', marginTop: 6 }}>
        <NocturnalPhoto
          src={layer('tape_console.png')}
          caption="CINTA ANALÓGICA · 2016"
          localFrame={localFrame}
          enterAt={4}
          width={580}
          height={310}
          rotate={-1.4}
        />
      </div>

      {/* Graduated 60-minute Album Ruler stopping dead-center at 30:04 */}
      <div style={{ position: 'relative', ...riseIn(localFrame, 16) }}>
        <EditorialCard width={840} padding={26}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 19, color: COLORS.textSecondary, marginBottom: 12 }}>
            <span>00:00</span>
            <span style={{ color: COLORS.primary, fontWeight: 700 }}>30:04 · PUNTO MEDIO</span>
            <span>60:08</span>
          </div>

          <div style={{ position: 'relative', height: 14, backgroundColor: COLORS.background, borderRadius: 999, border: `1px solid ${COLORS.border}` }}>
            <div
              style={{
                width: `${rulerProg * 100}%`,
                height: '100%',
                borderRadius: 999,
                background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
              }}
            />
            {/* Exact center marker */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: -6,
                width: 4,
                height: 24,
                backgroundColor: COLORS.primary,
                transform: 'translateX(-50%)',
                borderRadius: 2,
              }}
            />
          </div>
        </EditorialCard>

        <SketchArrow
          id="arch-arrow"
          d="M 420 104 Q 406 122 420 140"
          vb={{ w: 840, h: 150 }}
          at={track9At - 10}
          dur={20}
          color={COLORS.primary}
          width={5}
          z={10}
        />
      </div>

      {/* Track 09 Callout Card */}
      <div style={riseIn(localFrame, track9At)}>
        <EditorialCard width={840} padding={26}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: COLORS.secondary, marginBottom: 4 }}>
                PISTA 09 · PRIMERA MITAD
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 32, fontWeight: 700, color: COLORS.textPrimary }}>
                “Nights” arranca acelerada y tensa
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 22, color: COLORS.textSecondary, marginTop: 4 }}>
                Estrés cotidiano antes del quiebre exacto
              </div>
            </div>
            <MonoChip label="03:30" accent={COLORS.primary} />
          </div>
        </EditorialCard>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 3: FIRST HALF DAY STRESS + LYRIC ANATOMY (655 -> 860)
// =============================================================================
const LYRIC_WORDS: { t: string; atGlobal: number; hl?: boolean }[] = [
  { t: '“Every', atGlobal: 787 },
  { t: 'day', atGlobal: 798 },
  { t: 'patches', atGlobal: 807, hl: true },
  { t: 'the', atGlobal: 820, hl: true },
  { t: 'night', atGlobal: 825, hl: true },
  { t: 'up.”', atGlobal: 833, hl: true },
];

const SceneDayLyric: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const hlSweep = interpolate(globalFrame, [CUE.dayHighlight, CUE.dayHighlight + 28], [0, 100], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip label="MITAD 1 · ESTRÉS DEL DÍA" accent={COLORS.primary} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
        <NocturnalPhoto
          src={layer('city_rush.png')}
          caption="HORA PICO · RUTINA SIN PAUSA"
          localFrame={localFrame}
          enterAt={4}
          width={580}
          height={310}
          rotate={1.4}
        />
      </div>

      {/* Word-synced Lyric Quote */}
      <div style={riseIn(localFrame, 14)}>
        <EditorialCard width={840} padding={34}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: COLORS.textSecondary, marginBottom: 12 }}>
            ANATOMÍA DEL VERSO
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 64, lineHeight: 1.1, color: COLORS.textPrimary }}>
            {LYRIC_WORDS.map((wd, i) => {
              const p = interpolate(globalFrame, [wd.atGlobal - 6, wd.atGlobal + 8], [0.22, 1], {
                easing: EASINGS.easeOut,
                ...CLAMP,
              });
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    marginRight: 14,
                    opacity: p,
                    color: wd.hl ? COLORS.primary : COLORS.textPrimary,
                    background: wd.hl
                      ? `linear-gradient(to right, rgba(243, 211, 122, 0.28) ${hlSweep}%, transparent ${hlSweep}%)`
                      : undefined,
                    padding: wd.hl ? '0 6px' : undefined,
                    borderRadius: 6,
                  }}
                >
                  {wd.t}
                </span>
              );
            })}
          </div>

          <div style={{ position: 'relative', marginTop: 26, paddingTop: 20, borderTop: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <MonoChip label="RUTINA DIARIA" accent={COLORS.primary} />
            <SketchArrow
              id="day-arrow"
              d="M 275 24 Q 360 4 445 24"
              vb={{ w: 760, h: 48 }}
              at={88}
              dur={20}
              color={COLORS.primary}
              width={4}
              z={5}
            />
            <MonoChip label="DESGASTE" accent={COLORS.secondary} />
          </div>
        </EditorialCard>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 4: 3:30 / 30:04 BEAT SWITCH FEATURE SWELL #2 (856 -> 1162)
// =============================================================================
const WAVE_BARS = Array.from({ length: 30 }, (_, i) => 22 + Math.abs(Math.sin(i * 0.72)) * 70);

const SceneBeatSwitch: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const isSwell = globalFrame >= CUE.swell2Start && globalFrame <= CUE.swell2End;
  const switched = globalFrame >= CUE.beatSwitchDrop;

  // Album physically fractures & separates right at beatSwitchDrop (f1085)!
  const splitGap = interpolate(globalFrame, [CUE.beatSwitchDrop - 2, CUE.beatSwitchDrop + 16], [0, 34], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  // Live song timecode during Swell #2: 03:28.9 -> 03:32.7 (drop hits at 03:30.3!)
  const songSec = interpolate(
    globalFrame,
    [CUE.swell2Start, CUE.swell2End],
    [208.9, 212.7],
    CLAMP
  );
  const mm = Math.floor(songSec / 60);
  const ss = (songSec % 60).toFixed(1).padStart(4, '0');

  const activeColor = switched ? COLORS.secondary : COLORS.primary;

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip
          label={switched ? '▶ BEAT SWITCH · 03:30' : isSwell ? '⚡ QUIEBRE EN VIVO · 03:29' : 'MINUTO 30:04 DEL ÁLBUM'}
          accent={activeColor}
          pulse={isSwell}
        />
      </div>

      {/* Physical Album Split Animation */}
      <EditorialCard width={840} padding={34} borderColor={switched ? COLORS.secondary : COLORS.border}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: COLORS.textSecondary, marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <span>BLONDE · 60:08 TOTAL</span>
          <span style={{ color: activeColor }}>{switched ? 'PARTICIÓN EXACTA 50 / 50' : 'ACERCÁNDOSE AL 30:04...'}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: splitGap }}>
          {/* Left Half: Day (Amber) */}
          <div
            style={{
              flex: 1,
              padding: '22px 24px',
              borderRadius: RADIUS.window,
              backgroundColor: 'rgba(243, 211, 122, 0.14)',
              border: `2px solid ${COLORS.primary}`,
              transform: `rotate(${-splitGap * 0.04}deg)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 17, color: COLORS.primary }}>MITAD 1 · DÍA</div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 48, color: COLORS.textPrimary }}>30:04</div>
          </div>

          {/* Right Half: Night (Teal) */}
          <div
            style={{
              flex: 1,
              padding: '22px 24px',
              borderRadius: RADIUS.window,
              backgroundColor: switched ? 'rgba(90, 194, 176, 0.22)' : 'rgba(90, 194, 176, 0.1)',
              border: `2px solid ${COLORS.secondary}`,
              transform: `rotate(${splitGap * 0.04}deg)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 17, color: COLORS.secondary }}>MITAD 2 · NOCHE</div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 48, color: COLORS.textPrimary }}>30:04</div>
          </div>
        </div>
      </EditorialCard>

      {/* Studio Waveform Deck switching Amber -> Teal at exact 3:30 drop */}
      <EditorialCard
        width={840}
        padding={30}
        borderColor={isSwell ? activeColor : COLORS.border}
        glowColor={isSwell ? (switched ? 'rgba(90, 194, 176, 0.28)' : 'rgba(243, 211, 122, 0.22)') : undefined}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 42, color: activeColor }}>
            {switched ? 'Atmósfera nocturna' : '“Nights” · Pista 09'}
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: activeColor }}>
            {isSwell ? `0${mm}:${ss}` : '03:30.0'}
          </span>
        </div>

        <div
          style={{
            height: 100,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            backgroundColor: COLORS.background,
            borderRadius: RADIUS.window,
            border: `1px solid ${isSwell ? activeColor : COLORS.border}`,
          }}
        >
          {WAVE_BARS.map((h, i) => {
            const amp = isSwell
              ? switched
                ? 0.35 + 0.5 * Math.abs(Math.sin(globalFrame * 0.24 + i * 0.5))
                : 0.6 + 0.4 * Math.abs(Math.sin(globalFrame * 0.65 + i * 0.9))
              : 0.22 + 0.12 * Math.sin(globalFrame * 0.08 + i * 0.5);
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h * amp}%`,
                  borderRadius: 999,
                  backgroundColor: isSwell ? activeColor : COLORS.muted,
                }}
              />
            );
          })}
        </div>
      </EditorialCard>
    </div>
  );
};

// =============================================================================
// SCENE 5: SECOND HALF MIDNIGHT SHIFT (1158 -> 1586)
// =============================================================================
const SceneMidnight: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const shiftNight = interpolate(globalFrame, [CUE.nightChaos, CUE.nightMadrugada], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip label="MITAD 2 · NOSTALGIA DE MADRUGADA" accent={COLORS.secondary} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
        <NocturnalPhoto
          src={layer('midnight_highway.png')}
          caption="MADRUGADA · ATMÓSFERA SOLITARIA"
          localFrame={localFrame}
          enterAt={4}
          width={600}
          height={330}
          rotate={-1.2}
        />
      </div>

      {/* Contrast Comparison Table */}
      <div style={riseIn(localFrame, 18)}>
        <EditorialCard width={840} padding={28}>
          <div style={{ display: 'flex', gap: 20 }}>
            <div
              style={{
                flex: 1,
                padding: 22,
                borderRadius: RADIUS.window,
                backgroundColor: COLORS.background,
                border: `1px solid ${COLORS.border}`,
                opacity: 1 - 0.45 * shiftNight,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 17, color: COLORS.primary, marginBottom: 8 }}>
                PRIMERA MITAD
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 700, color: COLORS.textPrimary }}>
                Caos del día
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 21, color: COLORS.textSecondary, marginTop: 6 }}>
                Guitarras tensas, prisa y rutina
              </div>
            </div>

            <div
              style={{
                flex: 1,
                padding: 22,
                borderRadius: RADIUS.window,
                backgroundColor: 'rgba(90, 194, 176, 0.14)',
                border: `1px solid ${COLORS.secondary}`,
                transform: `scale(${1 + 0.03 * shiftNight})`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 17, color: COLORS.secondary, marginBottom: 8 }}>
                SEGUNDA MITAD
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 700, color: COLORS.textPrimary }}>
                Madrugada
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 21, color: COLORS.textSecondary, marginTop: 6 }}>
                Beat lento, oscuro y solitario
              </div>
            </div>
          </div>
        </EditorialCard>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 6: CLOSING / LOOP (1582 -> 1770)
// =============================================================================
const SceneClosing: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const spin = interpolate(globalFrame, [CUE.closeStart, 1770], [0, 90], CLAMP);
  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
      <MonoChip label="FRANK OCEAN · NIGHTS" accent={COLORS.secondary} />
      <EditorialCard width={840} padding={40}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
          <div style={{ ...riseIn(localFrame, 0), fontFamily: FONT_SERIF, fontSize: 64, lineHeight: 1.08, color: COLORS.textPrimary, flex: 1 }}>
            El punto exacto donde el{' '}
            <span style={{ color: COLORS.primary }}>día</span> se vuelve{' '}
            <span style={{ color: COLORS.secondary }}>noche</span>.
          </div>
          <SplitVinyl size={140} spinDeg={spin} />
        </div>
      </EditorialCard>
    </div>
  );
};

export default Vox3Nights;
