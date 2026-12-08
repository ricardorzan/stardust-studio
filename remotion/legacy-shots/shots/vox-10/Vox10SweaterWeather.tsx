import React from 'react';
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { COLORS, EASINGS, MOTION_LIMITS, RADIUS, SAFE_PIVOT, SHADOW } from '../../brand';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO, FONT_SERIF } from '../../fonts';
import { CollageBoard } from '../../lib/collage';
import { Captions, NocturnalBackdrop } from '../../lib/shorts';
import { AlbumVinylCover } from '../../lib/vinyl';
import { SWELL2_META, SWELL2_WORDS, type SongWord } from './lyrics.gen';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG (55.0s @30fps = 1650 frames)
// =============================================================================
export const compositionConfig = {
  id: 'Vox10SweaterWeather',
  durationInSeconds: 55.0,
  fps: 30,
  width: 1080,
  height: 1920,
};

const TOTAL_FRAMES = 1650;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const layer = (name: string) => staticFile(`projects/vox-10-sweater-weather/layers/${name}`);
const COVER = layer('cover.jpg');

const STAGE_STYLE: React.CSSProperties = {
  position: 'absolute',
  left: 72,
  width: 836,
  top: 164,
  height: 1016,
};

const formatTimecode = (sec: number): string => {
  const safe = Math.max(0, sec);
  const mm = Math.floor(safe / 60);
  const ss = (safe % 60).toFixed(1).padStart(4, '0');
  return `${String(mm).padStart(2, '0')}:${ss}`;
};

// =============================================================================
// CUES (GLOBAL frames @30fps, synced to vo.gen.ts + song-cues.json)
// =============================================================================
const CUE = {
  // Scene 1: Bespoke Cover + Vibrating Guitar Strings + Swell #1 (0.00s -> 11.27s)
  hookAccidente: 57, // "accidente" (1.91s)
  hookImprov: 98, // "improvisación" (3.26s)
  hookGeneracion: 205, // "generación" (6.84s)
  swell1Start: 249, // 8.30s (song 0.05s..2.85s)
  swell1End: 333, // 11.10s
  hookEnd: 338,

  // Scene 2: Accidental Jam & Physical REC Bracket (10.93s -> 22.40s)
  jamStart: 328,
  jamZach: 431, // "Zach Abels" (14.36s)
  jamRiff: 482, // "riff" (16.08s)
  jamJesse: 572, // "Jesse Rutherford" (19.05s)
  jamRec: 603, // "frenó" / "grabarlo al instante" (20.11s)
  jamEnd: 672,

  // Scene 3: Cold Nostalgic Intimacy — Thermal Cores Shelter (22.07s -> 34.27s)
  coldStart: 662,
  coldFria: 725, // "fría" (24.18s)
  coldManos: 788, // "manos" (26.27s)
  coldCalor: 814, // "calor" (27.14s)
  coldSueter: 847, // "suéter" (28.23s)
  coldGolpe: 939, // "golpe emocional" (31.31s)
  coldEnd: 1028,

  // Scene 4: Abrupt Tempo Brake — Euphoria -> Melancholy (33.93s -> 43.73s)
  brakeStart: 1018,
  brakeFrena: 1057, // "frena en seco" (35.23s)
  brakeDesacelera: 1122, // "desacelera de golpe" (37.39s)
  brakeEuforia: 1169, // "euforia juvenil" (38.95s)
  brakeMelancolia: 1201, // "melancolía pura" (40.03s)
  brakeEscucha: 1249, // "Escucha justo ese quiebre" (41.64s)
  brakeEnd: 1312,

  // Scene 5: Swell #2 — Abrupt Tempo-Drop Outro Kinetic Type (43.40s -> 48.67s)
  outroStart: 1302,
  swell2Start: 1310, // 43.65s (song 186.90s..191.70s — aligned via Scribe)
  outroDropHit: 1350, // 45.00s (song 188.25s — abrupt tempo drop)
  outroLine1: 1360, // 45.33s (song 188.58s — "'Cause it's too cold")
  outroColdEnd: 1424, // 47.47s (song 190.72s — end of "cold")
  swell2End: 1454, // 48.45s
  outroEnd: 1460,

  // Scene 6: Closing & Clean Loop Return to Frame 0 (48.33s -> 55.00s)
  closeStart: 1450,
  closeAbrazo: 1513, // "abrazo en el frío" (50.42s)
  closeFreno: 1549, // "freno más triste" (51.62s)
  closeReturnStart: 1595,
  closeReturnFull: 1635,
} as const;

// Camera keyframes locked to SAFE_PIVOT (490, 680) within MOTION_LIMITS
const CAM = [
  { f: 0, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: 249, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 6, z: 1.018 },
  { f: 333, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.004 },
  { f: 603, x: SAFE_PIVOT.x + 2, y: SAFE_PIVOT.y - 6, z: 1.018 },
  { f: 662, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 847, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 8, z: 1.022 },
  { f: 1018, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 1201, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 6, z: 1.02 },
  { f: 1310, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.006 },
  { f: 1365, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 8, z: MOTION_LIMITS.maxZoom },
  { f: 1454, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.01 },
  { f: 1635, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: 1649, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
];

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox10SweaterWeather: React.FC = () => {
  const frame = useCurrentFrame();
  const globalBar = interpolate(frame, [0, TOTAL_FRAMES - 1], [0, 1], CLAMP);

  const sceneOpacity = (start: number, end: number, fadeOut = 10) => {
    const enter = start === 0 ? 1 : interpolate(frame, [start, start + 10], [0, 1], CLAMP);
    const exit = end >= TOTAL_FRAMES ? 1 : interpolate(frame, [end - fadeOut, end], [1, 0], CLAMP);
    return Math.min(enter, exit);
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <NocturnalBackdrop />

      {/* Minimal 3px top progress hairline — zero shared header card */}
      <div
        style={{
          position: 'absolute',
          top: 146,
          left: 72,
          width: 836,
          height: 3,
          backgroundColor: 'rgba(30, 58, 68, 0.72)',
          borderRadius: 999,
          overflow: 'hidden',
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: `${globalBar * 100}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
          }}
        />
      </div>

      <CollageBoard cam={CAM} pivot={SAFE_PIVOT}>
        {/* SCENE 1: FRAME-0 ALBUM COVER + GUITAR STRINGS + SWELL #1 */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook localFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: ACCIDENTAL JAM WAVEFORM & PHYSICAL ● REC BRACKET */}
        <Sequence from={CUE.jamStart} durationInFrames={CUE.jamEnd - CUE.jamStart}>
          <SceneAccidentalJam globalFrame={frame} opacity={sceneOpacity(CUE.jamStart, CUE.jamEnd)} />
        </Sequence>

        {/* SCENE 3: COLD NOSTALGIC INTIMACY — THERMAL REFUGE HALO */}
        <Sequence from={CUE.coldStart} durationInFrames={CUE.coldEnd - CUE.coldStart}>
          <SceneColdWarmth globalFrame={frame} opacity={sceneOpacity(CUE.coldStart, CUE.coldEnd)} />
        </Sequence>

        {/* SCENE 4: ABRUPT TEMPO BRAKE — EUPHORIA -> MELANCHOLY */}
        <Sequence from={CUE.brakeStart} durationInFrames={CUE.brakeEnd - CUE.brakeStart}>
          <SceneTempoBrake globalFrame={frame} opacity={sceneOpacity(CUE.brakeStart, CUE.brakeEnd)} />
        </Sequence>

        {/* SCENE 5: SWELL #2 — TEMPO-DROP OUTRO KINETIC TYPOGRAPHY */}
        <Sequence from={CUE.outroStart} durationInFrames={CUE.outroEnd - CUE.outroStart}>
          <SceneTempoDropOutro globalFrame={frame} opacity={sceneOpacity(CUE.outroStart, CUE.outroEnd)} />
        </Sequence>

        {/* SCENE 6: CLOSING & CLEAN RETURN TO EXACT FRAME 0 */}
        <Sequence from={CUE.closeStart} durationInFrames={TOTAL_FRAMES - CUE.closeStart}>
          <SceneClosing globalFrame={frame} opacity={sceneOpacity(CUE.closeStart, TOTAL_FRAMES)} />
        </Sequence>
      </CollageBoard>

      <Captions lines={VO} y={1280} size={40} />
    </AbsoluteFill>
  );
};

// =============================================================================
// SHARED BESPOKE BACKDROP PROP: 6 VIBRATING GUITAR STRINGS
// =============================================================================
const GuitarStringsBackdrop: React.FC<{
  f: number;
  pluckGain: number;
  tint?: string;
}> = ({ f, pluckGain, tint = COLORS.secondary }) => {
  const w = 836;
  const rows = [148, 224, 300, 376, 452, 528];

  return (
    <svg
      width={w}
      height={640}
      viewBox={`0 0 ${w} 640`}
      style={{ position: 'absolute', top: 150, left: 0, pointerEvents: 'none', opacity: 0.72 }}
    >
      {rows.map((yBase, idx) => {
        const freq = 0.022 + idx * 0.004;
        const amp = (2.5 + pluckGain * 14) * (1 - idx * 0.08);
        const pts: string[] = [];
        for (let x = 0; x <= w; x += 28) {
          const env = Math.sin((x / w) * Math.PI);
          const wave = Math.sin(x * freq - f * (0.16 + idx * 0.03) + idx * 1.1) * amp * env;
          pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${(yBase + wave).toFixed(1)}`);
        }
        const isWarm = idx % 2 === 0;
        return (
          <path
            key={idx}
            d={pts.join(' ')}
            fill="none"
            stroke={isWarm ? COLORS.primary : tint}
            strokeOpacity={0.2 + pluckGain * 0.34}
            strokeWidth={1.2 + idx * 0.18}
          />
        );
      })}
    </svg>
  );
};

// =============================================================================
// SCENE 1: HOOK — FRAME-0 I LOVE YOU. COVER + GUITAR STRINGS + SWELL #1
// =============================================================================
const SceneHook: React.FC<{ localFrame: number; opacity: number; freezeForLoop?: boolean }> = ({
  localFrame,
  opacity,
  freezeForLoop = false,
}) => {
  const swellActive = freezeForLoop
    ? 0
    : interpolate(localFrame, [CUE.swell1Start - 6, CUE.swell1Start + 10], [0, 1], CLAMP);

  const pluckPulse = freezeForLoop
    ? 0
    : swellActive * (0.65 + 0.35 * Math.sin(localFrame * 0.24));

  const accidentReveal = freezeForLoop ? 0 : interpolate(localFrame, [CUE.hookAccidente, CUE.hookAccidente + 14], [0, 1], CLAMP);
  const improvReveal = freezeForLoop ? 0 : interpolate(localFrame, [CUE.hookImprov, CUE.hookImprov + 16], [0, 1], CLAMP);
  const genReveal = freezeForLoop ? 0 : interpolate(localFrame, [CUE.hookGeneracion, CUE.hookGeneracion + 16], [0, 1], CLAMP);

  const songSec = freezeForLoop
    ? 0.05
    : localFrame < CUE.swell1Start
      ? 0.05
      : interpolate(localFrame, [CUE.swell1Start, CUE.swell1End], [0.05, 2.85], CLAMP);

  const barPct = freezeForLoop
    ? 0
    : localFrame < CUE.swell1Start
      ? 0
      : interpolate(localFrame, [CUE.swell1Start, CUE.swell1End], [0, 26], CLAMP);

  const tagCopy =
    swellActive > 0.45
      ? '▶ RIFF INICIAL · SESIÓN DE IMPROVISACIÓN'
      : accidentReveal > 0.5
        ? 'PRIMERA CANCIÓN DE LA BANDA · 2012'
        : 'THE NEIGHBOURHOOD · I LOVE YOU. (2013)';

  return (
    <div
      style={{
        ...STAGE_STYLE,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 26,
      }}
    >
      <GuitarStringsBackdrop f={localFrame} pluckGain={pluckPulse} />

      {/* Minimal live editorial header (text only, no box) */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: FONT_MONO,
          fontSize: 17,
          letterSpacing: 1.3,
          color: COLORS.textSecondary,
          zIndex: 2,
        }}
      >
        <span style={{ color: COLORS.secondary }}>THE NEIGHBOURHOOD</span>
        <span>2013 · 124 BPM</span>
      </div>

      {/* Mandatory frame-0 420x420 AlbumVinylCover prop */}
      <div style={{ position: 'relative', marginTop: 6, marginBottom: 6, zIndex: 2 }}>
        <AlbumVinylCover
          src={COVER}
          size={420}
          vinylPeek={128}
          cornerTag="TRACK 04 · LP"
          spinSpeed={0.75}
          idleFloat={!freezeForLoop}
          localFrame={localFrame}
        />
      </div>

      {/* Title + reactive hook line */}
      <div style={{ width: '100%', textAlign: 'center', zIndex: 2 }}>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 82,
            lineHeight: 0.96,
            color: COLORS.textPrimary,
            marginBottom: 12,
          }}
        >
          Sweater Weather
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 27,
            fontWeight: 600,
            color: swellActive > 0.45 || genReveal > 0.5 ? COLORS.primary : COLORS.textSecondary,
          }}
        >
          {improvReveal > 0.5 ? 'Nació casi por accidente improvisando' : 'Un himno nocturno nacido al vuelo'}
        </div>
      </div>

      {/* Strict monotonic playhead line during Swell #1 (no %) */}
      <div style={{ width: '88%', marginTop: 6, zIndex: 2 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 16,
            color: COLORS.textSecondary,
            marginBottom: 8,
          }}
        >
          <span style={{ color: swellActive > 0.45 ? COLORS.primary : COLORS.textSecondary }}>{tagCopy}</span>
          <span>{formatTimecode(songSec)}</span>
        </div>
        <div style={{ height: 4, borderRadius: 999, backgroundColor: COLORS.border, overflow: 'hidden' }}>
          <div
            style={{
              width: `${barPct}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 2: ACCIDENTAL JAM WAVEFORM & PHYSICAL ● REC BRACKET (328 -> 672)
// =============================================================================
const SceneAccidentalJam: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const zachIn = interpolate(globalFrame, [CUE.jamZach - 16, CUE.jamZach + 12], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const riffProgress = interpolate(globalFrame, [CUE.jamStart + 35, CUE.jamRec + 4], [0, 1], CLAMP);
  const riffHighlight = interpolate(globalFrame, [CUE.jamRiff, CUE.jamRiff + 16], [0, 1], CLAMP);
  const jesseIn = interpolate(globalFrame, [CUE.jamJesse - 12, CUE.jamJesse + 14], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const recDrop = interpolate(globalFrame, [CUE.jamRec, CUE.jamRec + 14], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  // Hand-drawn free guitar riff path inside 760x220 SVG
  const riffPath =
    'M 20 112 C 58 64, 88 158, 128 110 C 168 62, 198 164, 240 108 C 282 54, 316 170, 358 106 C 402 44, 434 176, 476 112 C 516 52, 554 166, 594 108 C 632 58, 672 152, 740 112';
  const evolved = evolvePath(Math.max(0.02, riffProgress), riffPath);
  const driftY = Math.sin(globalFrame * 0.024) * 2.5;
  const recPulse = recDrop > 0.5 ? 0.55 + 0.45 * Math.sin((globalFrame - CUE.jamRec) * 0.25) : 0;

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Atmospheric studio/guitar background cutout */}
      <div
        style={{
          position: 'relative',
          width: 836,
          height: 410,
          borderRadius: RADIUS.card,
          overflow: 'hidden',
          border: `1px solid ${COLORS.border}`,
          boxShadow: SHADOW.card,
          transform: `translateY(${driftY}px)`,
        }}
      >
        <Img
          src={layer('garage_amp.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.56,
            transform: `scale(${1.02 + riffProgress * 0.03})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(9,19,24,0.3) 0%, rgba(9,19,24,0.88) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 26,
            right: 26,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 16,
            color: COLORS.textSecondary,
          }}
        >
          <span>THOUSAND OAKS · CALIFORNIA</span>
          <span style={{ color: recDrop > 0.5 ? '#FF6B5A' : COLORS.primary }}>
            {recDrop > 0.5 ? '● REC · GRABANDO TOMA' : 'ENSAYO INFORMAL'}
          </span>
        </div>

        <div style={{ position: 'absolute', bottom: 26, left: 28, right: 28 }}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 52, lineHeight: 1.05, color: COLORS.textPrimary }}>
            Primera canción juntos
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 23, color: COLORS.textSecondary, marginTop: 8 }}>
            En casa de los padres de Zach Abels
          </div>
        </div>
      </div>

      {/* Physical Metaphor Canvas: Freehand Guitar Waveform frozen by ● REC Bracket */}
      <div
        style={{
          position: 'relative',
          marginTop: 34,
          width: 836,
          height: 360,
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(13, 27, 34, 0.9)',
          border: `1px solid ${recDrop > 0.5 ? 'rgba(243,211,122,0.5)' : COLORS.border}`,
          padding: 28,
          boxShadow: SHADOW.card,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: FONT_MONO,
            fontSize: 17,
            marginBottom: 8,
          }}
        >
          <span style={{ color: zachIn > 0.3 ? COLORS.secondary : COLORS.textSecondary }}>
            ZACH ABELS · RIFF SIN PRETENSIONES
          </span>
          <span style={{ color: riffHighlight > 0.5 ? COLORS.primary : COLORS.textSecondary }}>
            {recDrop > 0.5 ? 'TOMA CAPTURADA' : 'TRAZO LIBRE'}
          </span>
        </div>

        {/* SVG free waveform + dropping mechanical tape bracket */}
        <svg width={780} height={220} viewBox="0 0 760 220" style={{ display: 'block', margin: '0 auto' }}>
          {/* Grid baseline */}
          <line x1={20} y1={110} x2={740} y2={110} stroke={COLORS.border} strokeWidth={1.5} strokeDasharray="6 6" />

          {/* Freehand guitar waveform */}
          <path
            d={riffPath}
            fill="none"
            stroke={recDrop > 0.5 ? COLORS.primary : COLORS.secondary}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
          />

          {/* Mechanical ● REC tape caliper dropping onto window [360..600] */}
          <g
            style={{
              opacity: recDrop,
              transform: `translateY(${(1 - recDrop) * -58}px)`,
            }}
          >
            <rect
              x={354}
              y={22}
              width={254}
              height={176}
              rx={12}
              fill="rgba(243, 211, 122, 0.08)"
              stroke={COLORS.primary}
              strokeWidth={2.5}
            />
            <circle cx={380} cy={46} r={7} fill="#FF6B5A" opacity={0.5 + 0.5 * recPulse} />
            <text
              x={396}
              y={52}
              fill={COLORS.textPrimary}
              fontSize={18}
              fontFamily={FONT_MONO}
              fontWeight={700}
            >
              REC · AL INSTANTE
            </text>
          </g>
        </svg>

        {/* Footer callout appearing when Jesse stops Zach to record */}
        <div
          style={{
            marginTop: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: jesseIn,
            transform: `translateY(${(1 - jesseIn) * 14}px)`,
          }}
        >
          <span style={{ fontFamily: FONT_DISPLAY, fontSize: 25, fontWeight: 700, color: COLORS.textPrimary }}>
            Jesse Rutherford: “¡Espera, graba eso!”
          </span>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              color: COLORS.background,
              backgroundColor: recDrop > 0.5 ? COLORS.primary : COLORS.secondary,
              padding: '6px 14px',
              borderRadius: 999,
              fontWeight: 700,
            }}
          >
            {recDrop > 0.5 ? '● LOCKED' : 'LIVE JAM'}
          </span>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 3: COLD NOSTALGIC INTIMACY — THERMAL REFUGE HALO (662 -> 1028)
// =============================================================================
const FROST_SPECS = [
  { x: 96, y: 120, r: 4, sp: 0.9 },
  { x: 210, y: 68, r: 3, sp: 1.2 },
  { x: 340, y: 160, r: 5, sp: 0.7 },
  { x: 520, y: 92, r: 3.5, sp: 1.1 },
  { x: 690, y: 130, r: 4.5, sp: 0.8 },
  { x: 760, y: 270, r: 3, sp: 1.3 },
  { x: 118, y: 420, r: 4, sp: 1.0 },
  { x: 718, y: 460, r: 4, sp: 0.9 },
  { x: 185, y: 650, r: 3.5, sp: 1.15 },
  { x: 660, y: 640, r: 4.5, sp: 0.85 },
];

const SceneColdWarmth: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const coldSpread = interpolate(globalFrame, [CUE.coldFria - 10, CUE.coldFria + 20], [0.4, 1], CLAMP);
  const mergeProg = interpolate(globalFrame, [CUE.coldManos - 8, CUE.coldSueter + 8], [0, 1], {
    easing: EASINGS.easeInOut,
    ...CLAMP,
  });
  const warmGlow = interpolate(globalFrame, [CUE.coldCalor, CUE.coldSueter + 24], [0.25, 1], CLAMP);
  const golpeHint = interpolate(globalFrame, [CUE.coldGolpe, CUE.coldGolpe + 18], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  // Two thermal cores start 152px apart and converge into one sweater shelter halo
  const sep = (1 - mergeProg) * 152;
  const cxLeft = 418 - sep;
  const cxRight = 418 + sep;
  const coreY = 390;

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Foggy night coastal backdrop */}
      <div
        style={{
          position: 'relative',
          width: 836,
          height: 820,
          borderRadius: RADIUS.card,
          overflow: 'hidden',
          border: `1px solid ${COLORS.border}`,
          boxShadow: SHADOW.card,
        }}
      >
        <Img
          src={layer('cold_coast.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.44,
            transform: `scale(${1.01 + mergeProg * 0.03}) translateY(${Math.sin(globalFrame * 0.024) * 2.5}px)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 48%, rgba(243,211,122,0.08) 0%, rgba(16,42,52,0.58) 52%, rgba(9,19,24,0.94) 100%)',
          }}
        />

        {/* Deterministic cold mist particles outside central refuge */}
        <svg width={836} height={820} viewBox="0 0 836 820" style={{ position: 'absolute', inset: 0 }}>
          {FROST_SPECS.map((p, idx) => {
            const dy = ((globalFrame - CUE.coldStart) * p.sp * 1.4 + idx * 55) % 780;
            return (
              <circle
                key={idx}
                cx={p.x}
                cy={20 + dy}
                r={p.r}
                fill={COLORS.secondary}
                opacity={(0.22 + 0.18 * coldSpread) * (1 - 0.55 * warmGlow)}
              />
            );
          })}

          {/* Expanding refuge circle pushing back winter mist */}
          <circle
            cx={418}
            cy={coreY}
            r={120 + warmGlow * 130}
            fill="rgba(243, 211, 122, 0.07)"
            stroke={COLORS.primary}
            strokeOpacity={0.22 + 0.42 * mergeProg}
            strokeWidth={2}
            strokeDasharray="8 8"
          />

          {/* Two hands / two thermal cores converging into one */}
          <circle cx={cxLeft} cy={coreY} r={58 + warmGlow * 20} fill="rgba(243, 211, 122, 0.24)" />
          <circle cx={cxRight} cy={coreY} r={58 + warmGlow * 20} fill="rgba(90, 194, 176, 0.22)" />

          <circle cx={cxLeft} cy={coreY} r={22} fill={COLORS.primary} opacity={0.92} />
          <circle cx={cxRight} cy={coreY} r={22} fill={COLORS.primary} opacity={0.92} />

          {/* Unified central warmth pulse once merged */}
          {mergeProg > 0.72 && (
            <circle
              cx={418}
              cy={coreY}
              r={42 + (mergeProg - 0.72) * 44}
              fill="rgba(243, 211, 122, 0.34)"
              stroke={COLORS.primary}
              strokeWidth={2.5}
            />
          )}
        </svg>

        {/* Top header tags */}
        <div
          style={{
            position: 'absolute',
            top: 28,
            left: 30,
            right: 30,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 17,
          }}
        >
          <span style={{ color: COLORS.secondary }}>INTIMIDAD FRÍA Y NOSTÁLGICA</span>
          <span style={{ color: warmGlow > 0.6 ? COLORS.primary : COLORS.textSecondary }}>
            {mergeProg > 0.7 ? 'REFUGIO EN EL SUÉTER' : 'EL FRÍO EXTERIOR'}
          </span>
        </div>

        {/* Center lyric anchor above/below core */}
        <div
          style={{
            position: 'absolute',
            bottom: 42,
            left: 34,
            right: 34,
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 54, lineHeight: 1.06, color: COLORS.textPrimary }}>
            “Both your hands in the holes of my sweater”
          </div>
          <div
            style={{
              marginTop: 18,
              display: 'inline-block',
              opacity: golpeHint,
              transform: `translateY(${(1 - golpeHint) * 14}px)`,
              fontFamily: FONT_MONO,
              fontSize: 18,
              color: COLORS.primary,
              letterSpacing: 1.2,
              padding: '8px 18px',
              borderRadius: 999,
              border: `1px solid rgba(243,211,122,0.45)`,
              backgroundColor: 'rgba(9,19,24,0.75)',
            }}
          >
            PERO EL GOLPE EMOCIONAL LLEGA AL FINAL · 03:08
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 4: ABRUPT TEMPO BRAKE — EUPHORIA -> MELANCHOLY (1018 -> 1312)
// =============================================================================
// Continuous integral phase for metronome pendulum so speed drops smoothly without snap-back
const continuousPendulumPhase = (f: number): number => {
  const fBrake = CUE.brakeDesacelera;
  const omegaFast = 0.21;
  const omegaSlow = 0.085;
  const dt0 = Math.max(0, Math.min(f, fBrake) - CUE.brakeStart);
  if (f <= fBrake) return dt0 * omegaFast;
  const tBrake = fBrake - CUE.brakeStart;
  const blendLen = 22;
  const u = Math.min(1, (f - fBrake) / blendLen);
  const dtAfter = f - fBrake;
  // Integral of smoothly decaying omega(t) across blendLen + steady omegaSlow afterward
  const slowPhase =
    u < 1
      ? dtAfter * (omegaFast + (omegaSlow - omegaFast) * (u * 0.5))
      : blendLen * 0.5 * (omegaFast + omegaSlow) + (dtAfter - blendLen) * omegaSlow;
  return tBrake * omegaFast + slowPhase;
};

const SceneTempoBrake: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const frenaProg = interpolate(globalFrame, [CUE.brakeFrena, CUE.brakeDesacelera + 14], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const euforiaIn = interpolate(globalFrame, [CUE.brakeEuforia - 8, CUE.brakeEuforia + 12], [0, 1], CLAMP);
  const melancoliaIn = interpolate(globalFrame, [CUE.brakeMelancolia - 6, CUE.brakeMelancolia + 16], [0, 1], CLAMP);
  const escuchaIn = interpolate(globalFrame, [CUE.brakeEscucha, CUE.brakeEscucha + 16], [0, 1], CLAMP);

  const phase = continuousPendulumPhase(globalFrame);
  const swingDeg = Math.sin(phase) * (28 - frenaProg * 8);

  // Beat tick spacing stretches physically from tight 20px (fast) -> 52px (slow melancholic)
  const tickSpacing = interpolate(frenaProg, [0, 1], [20, 52], CLAMP);
  const liveBpm = Math.round(interpolate(frenaProg, [0, 1], [124, 68], CLAMP));

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      <div
        style={{
          position: 'relative',
          width: 836,
          height: 820,
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(13, 27, 34, 0.92)',
          border: `1px solid ${melancoliaIn > 0.5 ? 'rgba(90,194,176,0.45)' : 'rgba(243,211,122,0.4)'}`,
          padding: 34,
          boxShadow: SHADOW.card,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top live tempo counter */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: COLORS.textSecondary }}>
            DINÁMICA DE TEMPO · QUIEBRE FINAL
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              color: frenaProg > 0.5 ? COLORS.secondary : COLORS.primary,
            }}
          >
            {liveBpm} BPM {frenaProg > 0.5 ? '· FRENO' : '· PULSO'}
          </div>
        </div>

        {/* Center Bespoke Pendulum SVG */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <svg width={640} height={330} viewBox="0 0 640 330">
            {/* Arc track */}
            <path
              d="M 150 260 A 210 210 0 0 1 490 260"
              fill="none"
              stroke={COLORS.border}
              strokeWidth={3}
              strokeDasharray="7 7"
            />
            {/* Pivot */}
            <circle cx={320} cy={46} r={10} fill={COLORS.textSecondary} />
            {/* Rotating arm from pivot (320, 46) */}
            <g transform={`rotate(${swingDeg} 320 46)`}>
              <line
                x1={320}
                y1={46}
                x2={320}
                y2={264}
                stroke={frenaProg > 0.5 ? COLORS.secondary : COLORS.primary}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <circle
                cx={320}
                cy={264}
                r={26 + frenaProg * 8}
                fill={frenaProg > 0.5 ? COLORS.secondary : COLORS.primary}
                opacity={0.92}
              />
              <circle cx={320} cy={264} r={42} fill={frenaProg > 0.5 ? COLORS.secondary : COLORS.primary} opacity={0.18} />
            </g>
          </svg>

          {/* Emotional state contrast: Euforia -> Melancolía */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 8,
            }}
          >
            <div style={{ opacity: 0.35 + 0.65 * (1 - melancoliaIn * 0.65) * euforiaIn }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.primary }}>PULSO RÁPIDO</div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 44, color: COLORS.textPrimary }}>Euforia juvenil</div>
            </div>

            <div style={{ fontFamily: FONT_MONO, fontSize: 28, color: COLORS.textSecondary }}>→</div>

            <div style={{ textAlign: 'right', opacity: 0.2 + 0.8 * melancoliaIn }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.secondary }}>DESACELERACIÓN</div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 44, color: COLORS.secondary }}>Melancolía pura</div>
            </div>
          </div>
        </div>

        {/* Physical Stretched Beat-Tick Rail */}
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.textSecondary, marginBottom: 12 }}>
            {escuchaIn > 0.4 ? '▶ PREPARANDO SWELL DEL QUIEBRE (03:08)' : 'ESPACIADO ENTRE GOLPES DE BATERÍA'}
          </div>
          <svg width={768} height={66} viewBox="0 0 768 66">
            <line x1={0} y1={33} x2={768} y2={33} stroke={COLORS.border} strokeWidth={2} />
            {Array.from({ length: 18 }).map((_, i) => {
              const xPos = 24 + i * tickSpacing;
              if (xPos > 756) return null;
              const h = i % 2 === 0 ? 44 : 24;
              return (
                <rect
                  key={i}
                  x={xPos}
                  y={33 - h / 2}
                  width={frenaProg > 0.5 ? 7 : 5}
                  height={h}
                  rx={3}
                  fill={frenaProg > 0.5 ? COLORS.secondary : COLORS.primary}
                  opacity={0.78}
                />
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 5: SWELL #2 — TEMPO-DROP OUTRO KINETIC TYPOGRAPHY (1302 -> 1460)
// =============================================================================
const SWELL2_OUT_START = 43.65;

const SceneTempoDropOutro: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const dropHappened = globalFrame >= CUE.outroDropHit;
  const lineActive = globalFrame >= CUE.outroLine1;
  const tailActive = globalFrame >= CUE.outroColdEnd;
  const dropFade = interpolate(globalFrame, [CUE.outroDropHit - 4, CUE.outroDropHit + 12], [0, 1], CLAMP);
  const preBrakePct = interpolate(globalFrame, [CUE.swell2Start, CUE.outroDropHit], [0, 100], CLAMP);
  const tailFade = interpolate(globalFrame, [CUE.outroColdEnd, CUE.outroColdEnd + 10], [0, 1], CLAMP);
  const songSec = interpolate(
    globalFrame,
    [CUE.swell2Start, CUE.swell2End],
    [SWELL2_META.songStart, SWELL2_META.songEnd],
    CLAMP,
  );
  const barPct = interpolate(globalFrame, [CUE.swell2Start, CUE.swell2End], [0, 100], CLAMP);
  const dividerW = interpolate(globalFrame, [CUE.outroDropHit, CUE.outroColdEnd], [0, 1], CLAMP);

  const renderWords = (items: SongWord[], size: number) =>
    items.map((w, idx) => {
      const startF = Math.round((SWELL2_OUT_START + w.relStart) * 30);
      const endF = Math.round((SWELL2_OUT_START + w.relEnd) * 30);
      const lit = globalFrame >= startF;
      const isCurrent = globalFrame >= startF && globalFrame <= endF + 4;
      const enter = interpolate(globalFrame, [startF - 2, startF + 3], [0.22, 1], {
        easing: EASINGS.easeOut,
        ...CLAMP,
      });
      const wordColor = isCurrent
        ? COLORS.primary
        : lit
          ? w.hl
            ? COLORS.secondary
            : COLORS.textPrimary
          : COLORS.textPrimary;
      const scale = isCurrent ? 1.06 : lit ? 1 : 0.97;
      return (
        <span
          key={idx}
          style={{
            display: 'inline-block',
            marginRight: Math.round(size * 0.26),
            opacity: enter,
            color: wordColor,
            transform: `scale(${scale})`,
            transformOrigin: 'center bottom',
            textShadow: isCurrent
              ? '0 0 34px rgba(243, 211, 122, 0.55)'
              : lit && w.hl
                ? '0 0 24px rgba(90, 194, 176, 0.35)'
                : undefined,
          }}
        >
          {w.text}
        </span>
      );
    });

  return (
    <div
      style={{
        ...STAGE_STYLE,
        opacity,
        borderRadius: RADIUS.card,
        overflow: 'hidden',
        border: `1px solid ${dropHappened ? 'rgba(90,194,176,0.5)' : COLORS.border}`,
        padding: 38,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: SHADOW.card,
      }}
    >
      {/* Dimmed rainy night highway photo */}
      <Img
        src={layer('night_highway.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.44,
          transform: `scale(${1.02 + dropFade * 0.02})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(9,19,24,0.52) 0%, rgba(9,19,24,0.84) 58%, rgba(9,19,24,0.92) 100%)',
        }}
      />

      {/* Slow-breathing stretched half-time pulse columns behind lyrics */}
      <svg
        width={836}
        height={420}
        viewBox="0 0 836 420"
        style={{ position: 'absolute', left: 0, top: 250, pointerEvents: 'none', opacity: 0.34 }}
      >
        {Array.from({ length: 18 }).map((_, i) => {
          const speed = dropHappened ? 0.06 : 0.19;
          const breath = 0.45 + 0.55 * Math.sin(globalFrame * speed + i * 0.65);
          const h = Math.round(70 + breath * 190);
          const barW = dropHappened ? 24 : 16;
          const x = 44 + i * 43;
          return (
            <rect
              key={i}
              x={x}
              y={210 - h / 2}
              width={barW}
              height={h}
              rx={barW / 2}
              fill={dropHappened ? COLORS.secondary : COLORS.primary}
              opacity={0.45 + 0.35 * breath}
            />
          );
        })}
      </svg>

      {/* Top Swell #2 status + live song timecode */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: FONT_MONO,
          fontSize: 18,
          letterSpacing: 1.3,
        }}
      >
        <span style={{ color: dropHappened ? COLORS.secondary : COLORS.primary }}>
          {dropHappened ? '▼ QUIEBRE DE RITMO · HALF-TIME' : '▶ PUENTE ACELERADO · SWELL #2'}
        </span>
        <span style={{ color: COLORS.textPrimary }}>{formatTimecode(songSec)}</span>
      </div>

      {/* Kinetic Typography synced word-for-word to 186.90..191.70s */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        {/* Pre-brake live tempo cue -> switches to FRENO indicator at 03:08.3 */}
        <div
          style={{
            marginBottom: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              fontWeight: 700,
              color: COLORS.background,
              backgroundColor: dropHappened ? COLORS.secondary : COLORS.primary,
              padding: '6px 14px',
              borderRadius: 999,
              opacity: dropHappened ? Math.max(0.85, dropFade) : 1,
            }}
          >
            {dropHappened ? '▼ FRENO · 03:08.3 · HALF-TIME' : '124 BPM · PULSO RÁPIDO'}
          </span>
          <div style={{ flex: 1, height: 3, backgroundColor: 'rgba(30,58,68,0.6)', borderRadius: 999 }}>
            <div
              style={{
                width: `${(dropHappened ? dividerW : preBrakePct / 100) * 100}%`,
                height: '100%',
                background: dropHappened
                  ? `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`
                  : COLORS.primary,
              }}
            />
          </div>
        </div>

        <div style={{ fontFamily: FONT_SERIF, fontSize: 86, lineHeight: 1.06, marginBottom: 24 }}>
          {renderWords(SWELL2_WORDS, 86)}
        </div>

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            letterSpacing: 1.4,
            color: tailActive ? COLORS.secondary : COLORS.textSecondary,
            opacity: lineActive ? (tailActive ? 0.5 + 0.5 * tailFade : 0.72) : 0.55,
          }}
        >
          {tailActive
            ? '● HALF-TIME · 68 BPM · RESPIRO INSTRUMENTAL'
            : dropHappened
              ? 'DESACELERACIÓN EN TIEMPO REAL'
              : 'ENTRA LA VOZ DESPUÉS DEL QUIEBRE...'}
        </div>
      </div>

      {/* Monotonic scrub hairline */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ height: 4, borderRadius: 999, backgroundColor: COLORS.border, overflow: 'hidden' }}>
          <div
            style={{
              width: `${barPct}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
            }}
          />
        </div>
        <div style={{ marginTop: 10, fontFamily: FONT_MONO, fontSize: 15, color: COLORS.textSecondary }}>
          THE NEIGHBOURHOOD · AUDIO ORIGINAL SIN CORTES
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 6: CLOSING & CLEAN LOOP BACK TO EXACT FRAME 0 (1450 -> 1650)
// =============================================================================
const SceneClosing: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const loopBlend = interpolate(globalFrame, [CUE.closeReturnStart, CUE.closeReturnFull], [0, 1], {
    easing: EASINGS.easeInOut,
    ...CLAMP,
  });
  const abrazoIn = interpolate(globalFrame, [CUE.closeAbrazo - 10, CUE.closeAbrazo + 12], [0, 1], CLAMP);
  const frenoIn = interpolate(globalFrame, [CUE.closeFreno - 10, CUE.closeFreno + 14], [0, 1], CLAMP);

  const summaryOpacity = (1 - loopBlend) * opacity;
  const frame0Opacity = loopBlend * opacity;

  return (
    <div style={{ ...STAGE_STYLE }}>
      {/* Poetic 3-beat closing summary fading cleanly before loop return */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: summaryOpacity,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: 28,
          padding: 36,
        }}
      >
        <GuitarStringsBackdrop f={globalFrame} pluckGain={0.18} tint={COLORS.secondary} />
        <div style={{ fontFamily: FONT_MONO, fontSize: 17, color: COLORS.secondary, letterSpacing: 1.6, zIndex: 2 }}>
          SWEATER WEATHER · 2012–2013
        </div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 60, lineHeight: 1.08, color: COLORS.textPrimary, zIndex: 2 }}>
          Una improvisación casual
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 56,
            lineHeight: 1.08,
            color: COLORS.primary,
            opacity: abrazoIn,
            zIndex: 2,
          }}
        >
          un abrazo en el frío
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 56,
            lineHeight: 1.08,
            color: COLORS.secondary,
            opacity: frenoIn,
            zIndex: 2,
          }}
        >
          el freno más triste del indie
        </div>
      </div>

      {/* Smoothly cross-dissolved Frame 0 visual state -> pixel-exact at frame 1649 */}
      {loopBlend > 0.001 && <SceneHook localFrame={0} opacity={frame0Opacity} freezeForLoop />}
    </div>
  );
};

export default Vox10SweaterWeather;
