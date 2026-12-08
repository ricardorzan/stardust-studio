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
// COMPOSITION CONFIG (52.0s @30fps = 1560 frames)
// =============================================================================
export const compositionConfig = {
  id: 'Vox11Creep',
  durationInSeconds: 52.0,
  fps: 30,
  width: 1080,
  height: 1920,
};

const FPS = 30;
const TOTAL_FRAMES = 1560;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const layer = (name: string) => staticFile(`projects/vox-11-creep/layers/${name}`);
const COVER = layer('cover.jpg');
const STUDIO = layer('studio_room.png');
const GUITAR = layer('guitar_close.png');
const CONSOLE = layer('console_vu.png');

const STAGE_STYLE: React.CSSProperties = {
  position: 'absolute',
  left: 72,
  width: 836,
  top: 164,
  height: 1016,
};

const SWELL_START_SEC = 41.55;
const SWELL_END_SEC = 46.75; // 5.20s matching song.mp3 [58.40..63.60s]

const formatTimecode = (sec: number): string => {
  const safe = Math.max(0, sec);
  const mm = Math.floor(safe / 60);
  const ss = (safe % 60).toFixed(1).padStart(4, '0');
  return `${String(mm).padStart(2, '0')}:${ss}`;
};

// =============================================================================
// CUES (GLOBAL frames @30fps, synced to real ElevenLabs vo.gen.ts + song-cues.json)
// =============================================================================
const CUE = {
  // Scene 1: Gancho (0.00s -> 8.07s)
  hookSabotear: 112, // "sabotearla" (3.72s)
  hookIconico: 203, // "icónico." (6.75s)
  hookEnd: 242,

  // Scene 2: Estudio 1992 / Hartazgo (7.73s -> 16.50s)
  studioStart: 232,
  studioJonny: 351, // "Jonny" (11.71s)
  studioSuave: 461, // "suave." (15.37s)
  studioEnd: 495,

  // Scene 3: Chug. Chug. (16.17s -> 27.27s)
  chugStart: 485,
  chugHit1: 619, // "Chug." #1 (20.62s)
  chugHit2: 648, // "Chug." #2 (21.62s)
  chugAsperos: 714, // "ásperos," (23.80s)
  chugFrustracion: 783, // "frustración." (26.09s)
  chugEnd: 818,

  // Scene 4: Los productores (26.93s -> 41.60s)
  prodStart: 808,
  prodApprove: 896, // "instante:" (29.88s)
  prodKeep: 1012, // "dejan" (33.73s)
  prodSusurro: 1111, // "susurro" (37.04s)
  prodEscucha: 1175, // "Escucha" (39.18s)
  prodEnd: 1248,

  // Scene 5: Swell — Chug-Chug -> "But I'm a creep." (41.27s -> 47.00s)
  swellSceneStart: 1238,
  swellStart: Math.round(SWELL_START_SEC * FPS), // 1247 (song 58.40s)
  swellChug1: Math.round((SWELL_START_SEC + 0.55) * FPS), // 1263 (song 58.95s)
  swellChug2: Math.round((SWELL_START_SEC + 0.85) * FPS), // 1272 (song 59.25s)
  swellChorus: Math.round((SWELL_START_SEC + 1.72) * FPS), // 1298 (song 60.12s)
  swellEnd: Math.round(SWELL_END_SEC * FPS), // 1403 (song 63.60s)
  swellSceneEnd: 1410,

  // Scene 6: Cierre y loop limpio a Frame 0 (46.67s -> 52.00s)
  closeStart: 1400,
  closeInmortal: 1474, // "inmortal." (49.12s)
  closeReturnStart: 1505,
  closeReturnFull: 1545,
} as const;

// Camera keyframes locked to SAFE_PIVOT (490, 680) within MOTION_LIMITS
const CAM = [
  { f: 0, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: CUE.hookSabotear, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 6, z: 1.016 },
  { f: CUE.hookEnd, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.004 },
  { f: CUE.studioSuave, x: SAFE_PIVOT.x + 3, y: SAFE_PIVOT.y - 6, z: 1.018 },
  { f: CUE.chugStart, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: CUE.chugHit1, x: SAFE_PIVOT.x - 4, y: SAFE_PIVOT.y - 10, z: 1.022 },
  { f: CUE.chugHit2, x: SAFE_PIVOT.x + 4, y: SAFE_PIVOT.y - 11, z: MOTION_LIMITS.maxZoom },
  { f: CUE.chugEnd, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.006 },
  { f: CUE.prodApprove, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 6, z: 1.018 },
  { f: CUE.swellStart, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: CUE.swellChug2, x: SAFE_PIVOT.x + 3, y: SAFE_PIVOT.y - 9, z: 1.02 },
  { f: CUE.swellChorus + 12, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 10, z: MOTION_LIMITS.maxZoom },
  { f: CUE.swellEnd, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.008 },
  { f: CUE.closeReturnFull, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: TOTAL_FRAMES - 1, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
];

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox11Creep: React.FC = () => {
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

      {/* Minimal 3px top progress hairline — monotonic, zero % */}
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
        {/* SCENE 1: HOOK — VINYL COVER + VIBRATING GUITAR STRINGS */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook globalFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: 1992 STUDIO — JONNY GREENWOOD'S FRUSTRATION */}
        <Sequence from={CUE.studioStart} durationInFrames={CUE.studioEnd - CUE.studioStart}>
          <SceneStudio globalFrame={frame} opacity={sceneOpacity(CUE.studioStart, CUE.studioEnd)} />
        </Sequence>

        {/* SCENE 3: CHUG. CHUG. — TWO DRY GUITAR HITS */}
        <Sequence from={CUE.chugStart} durationInFrames={CUE.chugEnd - CUE.chugStart}>
          <SceneChug globalFrame={frame} opacity={sceneOpacity(CUE.chugStart, CUE.chugEnd)} />
        </Sequence>

        {/* SCENE 4: PRODUCERS — KEEP THE TAKE */}
        <Sequence from={CUE.prodStart} durationInFrames={CUE.prodEnd - CUE.prodStart}>
          <SceneProducers globalFrame={frame} opacity={sceneOpacity(CUE.prodStart, CUE.prodEnd)} />
        </Sequence>

        {/* SCENE 5: SWELL — CHUG-CHUG -> "BUT I'M A CREEP." */}
        <Sequence from={CUE.swellSceneStart} durationInFrames={CUE.swellSceneEnd - CUE.swellSceneStart}>
          <SceneSwell globalFrame={frame} opacity={sceneOpacity(CUE.swellSceneStart, CUE.swellSceneEnd)} />
        </Sequence>

        {/* SCENE 6: CLOSING + CLEAN LOOP RETURN TO FRAME 0 */}
        <Sequence from={CUE.closeStart} durationInFrames={TOTAL_FRAMES - CUE.closeStart}>
          <SceneClose globalFrame={frame} opacity={sceneOpacity(CUE.closeStart, TOTAL_FRAMES)} />
        </Sequence>
      </CollageBoard>

      {/* Word-synced captions at y = 1280 (hidden during sung swell) */}
      {frame < CUE.swellStart || frame > CUE.swellEnd ? (
        <Captions lines={VO} y={1280} />
      ) : null}
    </AbsoluteFill>
  );
};

// =============================================================================
// SHARED BESPOKE HELPERS (used across scenes of this short only)
// =============================================================================
const GuitarStringsSVG: React.FC<{
  frame: number;
  width: number;
  height: number;
  energy: number; // 0 = taut, 1 = violent chug distortion
  color?: string;
}> = ({ frame, width, height, energy, color = COLORS.primary }) => {
  const strings = [0, 1, 2, 3, 4, 5];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      {strings.map((idx) => {
        const y0 = 18 + idx * ((height - 36) / 5);
        const thickness = 1.2 + idx * 0.42;
        const amp = (1.5 + energy * 18) * (idx % 2 === 0 ? 1 : -1);
        const freq = 0.45 + idx * 0.11;
        const segs = 20;
        let d = `M 0 ${y0.toFixed(1)}`;
        for (let s = 1; s <= segs; s++) {
          const t = s / segs;
          const x = t * width;
          const envelope = Math.sin(t * Math.PI);
          const jagged = energy > 0.45 ? Math.sin(s * 2.9 + frame * 1.4 + idx) * energy * 14 : 0;
          const wave = Math.sin(frame * freq + idx * 1.7 + t * Math.PI * 3) * amp * envelope;
          d += ` L ${x.toFixed(1)} ${(y0 + wave + jagged * envelope).toFixed(1)}`;
        }
        const strokeColor = energy > 0.65 && idx >= 3 ? COLORS.danger : color;
        return (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke={strokeColor}
            strokeWidth={thickness}
            strokeOpacity={0.35 + energy * 0.6}
          />
        );
      })}
    </svg>
  );
};

const VuMeterSVG: React.FC<{
  level: number; // 0 (idle -20dB) -> 1 (peaked +3dB red zone)
  width?: number;
  label?: string;
}> = ({ level, width = 340, label = 'VU · CH 02 GUITAR' }) => {
  const clamped = Math.max(0, Math.min(1, level));
  // Needle angle from -46 deg (left) to +46 deg (right red zone)
  const angle = interpolate(clamped, [0, 1], [-46, 46], CLAMP);
  const peak = clamped > 0.82;
  return (
    <div
      style={{
        width,
        padding: '16px 20px 14px',
        borderRadius: RADIUS.panel,
        backgroundColor: 'rgba(12, 28, 34, 0.94)',
        border: `1.5px solid ${peak ? COLORS.danger : COLORS.border}`,
        boxShadow: peak ? '0 0 28px rgba(232, 135, 159, 0.35)' : SHADOW.card,
      }}
    >
      <svg width={width - 40} height={116} viewBox="0 0 300 116">
        <defs>
          <linearGradient id="vu-arc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={COLORS.secondary} />
            <stop offset="68%" stopColor={COLORS.primary} />
            <stop offset="100%" stopColor={COLORS.danger} />
          </linearGradient>
        </defs>
        {/* Warm meter face */}
        <rect x="8" y="6" width="284" height="94" rx="10" fill="#162F37" stroke="rgba(243,211,122,0.22)" />
        {/* Scale arc */}
        <path d="M 46 88 A 118 118 0 0 1 254 88" fill="none" stroke="url(#vu-arc)" strokeWidth="5" strokeLinecap="round" />
        {/* Tick marks */}
        {[-40, -24, -8, 8, 24, 38].map((deg, i) => {
          const rad = ((deg - 90) * Math.PI) / 180;
          const x1 = 150 + Math.cos(rad) * 86;
          const y1 = 104 + Math.sin(rad) * 86;
          const x2 = 150 + Math.cos(rad) * 96;
          const y2 = 104 + Math.sin(rad) * 96;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={deg >= 24 ? COLORS.danger : COLORS.textSecondary}
              strokeWidth={deg >= 24 ? 2.5 : 1.5}
            />
          );
        })}
        {/* Needle */}
        <g transform={`translate(150, 104) rotate(${angle})`}>
          <line x1="0" y1="0" x2="0" y2="-82" stroke={peak ? COLORS.danger : COLORS.primary} strokeWidth="3" strokeLinecap="round" />
          <circle cx="0" cy="0" r="6" fill={COLORS.textPrimary} />
        </g>
        {/* Peak LED */}
        <circle cx="272" cy="24" r="5.5" fill={peak ? COLORS.danger : 'rgba(232,135,159,0.18)'} />
      </svg>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 4,
          fontFamily: FONT_MONO,
          fontSize: 13,
          letterSpacing: 1.4,
          color: peak ? COLORS.danger : COLORS.textSecondary,
        }}
      >
        <span>{label}</span>
        <span>{peak ? 'PEAK +3dB' : clamped > 0.35 ? '-6 dB' : '-18 dB'}</span>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 1: HOOK — REQUIRED <AlbumVinylCover /> FROM FRAME 0 + VIBRATING STRINGS
// =============================================================================
const SceneHook: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const stringEnergy = interpolate(
    globalFrame,
    [0, CUE.hookSabotear - 8, CUE.hookSabotear + 10, CUE.hookIconico, CUE.hookEnd],
    [0.06, 0.08, 0.85, 0.28, 0.12],
    CLAMP
  );
  const tagReveal = interpolate(globalFrame, [0, 16], [0, 1], { ...CLAMP, easing: EASINGS.easeOut });
  const accentReveal = interpolate(globalFrame, [CUE.hookSabotear, CUE.hookSabotear + 18], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Editorial kicker chip */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 16px',
          borderRadius: RADIUS.pill,
          backgroundColor: 'rgba(17, 40, 48, 0.92)',
          border: `1px solid ${COLORS.border}`,
          fontFamily: FONT_MONO,
          fontSize: 16,
          letterSpacing: 1.8,
          color: COLORS.primary,
          marginTop: 18,
          opacity: 0.7 + tagReveal * 0.3,
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: COLORS.primary }} />
        RADIOHEAD · 1992 · OXFORDSHIRE
      </div>

      {/* Editorial headline */}
      <div
        style={{
          marginTop: 22,
          fontFamily: FONT_SERIF,
          fontSize: 66,
          lineHeight: 1.04,
          color: COLORS.textPrimary,
          letterSpacing: -0.8,
        }}
      >
        Creep
      </div>
      <div
        style={{
          marginTop: 8,
          fontFamily: FONT_BODY,
          fontSize: 25,
          color: COLORS.textSecondary,
          letterSpacing: 0.2,
        }}
      >
        El sabotaje que salvó la canción
      </div>

      {/* Guitar strings stretching behind the vinyl */}
      <div
        style={{
          position: 'absolute',
          left: -12,
          top: 396,
          width: 860,
          height: 150,
          opacity: 0.85,
        }}
      >
        <GuitarStringsSVG frame={globalFrame} width={860} height={150} energy={stringEnergy} />
      </div>

      {/* REQUIRED <AlbumVinylCover /> — framed, never 100% of viewport */}
      <div
        style={{
          position: 'absolute',
          left: 156,
          top: 268 + driftY,
        }}
      >
        <AlbumVinylCover
          src={COVER}
          size={390}
          vinylPeek={126}
          cornerTag="CREEP · 1992"
          spinSpeed={0.85}
          idleFloat={false}
          localFrame={globalFrame}
        />
      </div>

      {/* Sabotage annotation badge that lands on "sabotearla" */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 710,
          width: 616,
          padding: '20px 24px',
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(17, 40, 48, 0.92)',
          border: `1.5px solid ${accentReveal > 0.2 ? COLORS.danger : COLORS.border}`,
          boxShadow: SHADOW.card,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 1.6, color: COLORS.secondary }}>
            CHIPPING NORTON STUDIOS · TOMA ORIGINAL
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 700, color: COLORS.textPrimary, marginTop: 6 }}>
            {accentReveal > 0.35 ? 'Intentó sabotearla en vivo' : 'Grabada en una sola toma'}
          </div>
        </div>
        <div
          style={{
            padding: '8px 14px',
            borderRadius: 10,
            backgroundColor: accentReveal > 0.35 ? 'rgba(232, 135, 159, 0.16)' : 'rgba(243, 211, 122, 0.14)',
            border: `1px solid ${accentReveal > 0.35 ? COLORS.danger : COLORS.primary}`,
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 700,
            color: accentReveal > 0.35 ? COLORS.danger : COLORS.primary,
          }}
        >
          {accentReveal > 0.35 ? 'SABOTAJE' : '00:58.9'}
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 2: 1992 STUDIO — FRAMED ARCHIVAL PHOTO + GUITAR CUTOUT + CROSSED-OUT BALLAD
// =============================================================================
const SceneStudio: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const local = globalFrame - CUE.studioStart;
  const photoIn = interpolate(local, [0, 22], [0, 1], { ...CLAMP, easing: EASINGS.easeOut });
  const guitarIn = interpolate(globalFrame, [CUE.studioJonny - 18, CUE.studioJonny + 6], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const strikeProgress = interpolate(globalFrame, [CUE.studioSuave, CUE.studioSuave + 22], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  const strikePath = 'M 14 48 Q 190 22, 370 46 T 680 34';
  const evolvedStrike = evolvePath(strikeProgress, strikePath);

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Top archival studio photo — FRAMED (640x430, never 100%) */}
      <div
        style={{
          position: 'absolute',
          left: 36,
          top: 38 + driftY + (1 - photoIn) * 28,
          width: 630,
          padding: 12,
          borderRadius: RADIUS.panel,
          backgroundColor: '#132B33',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: SHADOW.card,
          transform: 'rotate(-1.6deg)',
          opacity: photoIn,
        }}
      >
        <div style={{ width: '100%', height: 390, borderRadius: 8, overflow: 'hidden', position: 'relative' }}>
          <Img src={STUDIO} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(9,25,30,0.08) 40%, rgba(9,25,30,0.62) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 16,
              bottom: 14,
              fontFamily: FONT_MONO,
              fontSize: 15,
              letterSpacing: 1.5,
              color: COLORS.primary,
              backgroundColor: 'rgba(9, 25, 30, 0.85)',
              padding: '6px 12px',
              borderRadius: 6,
            }}
          >
            1992 · SESIÓN DE GRABACIÓN
          </div>
        </div>
      </div>

      {/* Die-cut guitar layer floating on right with sticker drop shadow */}
      <div
        style={{
          position: 'absolute',
          right: 4,
          top: 245 - driftY * 1.1 + (1 - guitarIn) * 44,
          width: 340,
          height: 340,
          opacity: guitarIn,
          transform: `rotate(${interpolate(guitarIn, [0, 1], [12, 5], CLAMP)}deg) scale(${interpolate(guitarIn, [0, 1], [0.9, 1], CLAMP)})`,
          filter: 'drop-shadow(0 20px 30px rgba(4, 12, 16, 0.82))',
        }}
      >
        <Img src={GUITAR} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>

      {/* Jonny Greenwood chip */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          top: 492,
          padding: '10px 18px',
          borderRadius: 10,
          backgroundColor: COLORS.primary,
          color: COLORS.background,
          fontFamily: FONT_MONO,
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: 1.6,
          boxShadow: SHADOW.soft,
          opacity: guitarIn,
        }}
      >
        JONNY GREENWOOD · GUITARRA
      </div>

      {/* Editorial strip: "una balada demasiado suave" physically crossed out */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          top: 572,
          width: 740,
          padding: '26px 28px',
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(17, 40, 48, 0.94)',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: SHADOW.card,
        }}
      >
        <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 1.6, color: COLORS.textSecondary }}>
          VEREDICTO DEL GUITARRISTA
        </div>
        <div style={{ position: 'relative', marginTop: 10 }}>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 46,
              lineHeight: 1.12,
              color: strikeProgress > 0.5 ? 'rgba(242, 246, 247, 0.48)' : COLORS.textPrimary,
            }}
          >
            “Una balada demasiado suave.”
          </div>
          <svg
            width={700}
            height={74}
            viewBox="0 0 700 74"
            style={{ position: 'absolute', left: -8, top: -6, pointerEvents: 'none' }}
          >
            <path
              d={strikePath}
              fill="none"
              stroke={COLORS.danger}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={evolvedStrike.strokeDasharray}
              strokeDashoffset={evolvedStrike.strokeDashoffset}
            />
          </svg>
        </div>
      </div>

      {/* Idle VU Meter showing low energy */}
      <div style={{ position: 'absolute', left: 44, top: 774 }}>
        <VuMeterSVG level={0.18 + Math.sin(globalFrame * 0.14) * 0.04} width={350} label="DINÁMICA DEL VERSO · BAJA" />
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 3: CHUG. CHUG. — TWO DRY HITS SLAMMING STRINGS, VU METER & STAMPS
// =============================================================================
const SceneChug: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const hit1Impact = interpolate(globalFrame, [CUE.chugHit1 - 2, CUE.chugHit1 + 3, CUE.chugHit1 + 20], [0, 1, 0.25], CLAMP);
  const hit2Impact = interpolate(globalFrame, [CUE.chugHit2 - 2, CUE.chugHit2 + 3, CUE.chugHit2 + 26], [0, 1, 0.35], CLAMP);
  const combinedHit = Math.max(hit1Impact, hit2Impact);

  const stamp1In = interpolate(globalFrame, [CUE.chugHit1, CUE.chugHit1 + 8], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const stamp2In = interpolate(globalFrame, [CUE.chugHit2, CUE.chugHit2 + 8], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const frustIn = interpolate(globalFrame, [CUE.chugFrustracion, CUE.chugFrustracion + 16], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });

  const vuLevel = Math.min(1, 0.2 + hit1Impact * 0.78 + hit2Impact * 0.85);
  const guitarTilt = -6 - combinedHit * 9;
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Header badge */}
      <div
        style={{
          marginTop: 22,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 16px',
          borderRadius: RADIUS.pill,
          backgroundColor: 'rgba(232, 135, 159, 0.14)',
          border: `1px solid ${COLORS.danger}`,
          fontFamily: FONT_MONO,
          fontSize: 16,
          letterSpacing: 1.8,
          color: COLORS.danger,
        }}
      >
        JUSTO ANTES DEL CORO · TELECASTER PLUS
      </div>

      {/* Amp-grille stage box with 6 violently snapping strings */}
      <div
        style={{
          marginTop: 22,
          width: 836,
          height: 310,
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(13, 29, 36, 0.96)',
          border: `2px solid ${combinedHit > 0.5 ? COLORS.danger : COLORS.border}`,
          boxShadow: combinedHit > 0.5 ? '0 0 36px rgba(232, 135, 159, 0.3)' : SHADOW.card,
          position: 'relative',
          overflow: 'hidden',
          padding: '28px 20px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 24,
            top: 16,
            fontFamily: FONT_MONO,
            fontSize: 14,
            letterSpacing: 1.6,
            color: COLORS.textSecondary,
          }}
        >
          ATAQUE SECO · PALM-MUTED DISTORTION
        </div>
        <div style={{ marginTop: 44 }}>
          <GuitarStringsSVG frame={globalFrame} width={796} height={190} energy={0.14 + combinedHit * 0.86} />
        </div>

        {/* Die-cut guitar reacting on the right */}
        <div
          style={{
            position: 'absolute',
            right: -18,
            top: 12 + driftY,
            width: 280,
            height: 280,
            transform: `rotate(${guitarTilt}deg) scale(${1 + combinedHit * 0.06})`,
            filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.75))',
          }}
        >
          <Img src={GUITAR} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
      </div>

      {/* Two physical CHUG stamps */}
      <div style={{ display: 'flex', gap: 24, marginTop: 28 }}>
        <div
          style={{
            flex: 1,
            padding: '24px 20px',
            borderRadius: RADIUS.card,
            backgroundColor: stamp1In > 0 ? 'rgba(232, 135, 159, 0.16)' : 'rgba(17, 40, 48, 0.55)',
            border: `2px solid ${stamp1In > 0 ? COLORS.danger : COLORS.border}`,
            transform: `scale(${interpolate(stamp1In, [0, 1], [1.14, 1], CLAMP)}) rotate(-1.5deg)`,
            opacity: 0.25 + stamp1In * 0.75,
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, letterSpacing: 2, color: COLORS.textSecondary }}>
            GOLPE #1 · 00:58.95
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 56, fontWeight: 900, color: COLORS.danger, marginTop: 6 }}>
            CHUG.
          </div>
        </div>

        <div
          style={{
            flex: 1,
            padding: '24px 20px',
            borderRadius: RADIUS.card,
            backgroundColor: stamp2In > 0 ? 'rgba(243, 211, 122, 0.16)' : 'rgba(17, 40, 48, 0.55)',
            border: `2px solid ${stamp2In > 0 ? COLORS.primary : COLORS.border}`,
            transform: `scale(${interpolate(stamp2In, [0, 1], [1.14, 1], CLAMP)}) rotate(1.5deg)`,
            opacity: 0.25 + stamp2In * 0.75,
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, letterSpacing: 2, color: COLORS.textSecondary }}>
            GOLPE #2 · 00:59.25
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 56, fontWeight: 900, color: COLORS.primary, marginTop: 6 }}>
            CHUG.
          </div>
        </div>
      </div>

      {/* VU Meter peaking + Frustration callout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 28 }}>
        <VuMeterSVG level={vuLevel} width={380} label="SEÑAL DE GUITARRA" />
        <div
          style={{
            flex: 1,
            padding: '22px 24px',
            borderRadius: RADIUS.card,
            backgroundColor: 'rgba(17, 40, 48, 0.92)',
            border: `1.5px solid ${frustIn > 0.3 ? COLORS.primary : COLORS.border}`,
            opacity: 0.45 + frustIn * 0.55,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 1.5, color: COLORS.secondary }}>
            INTENCIÓN ORIGINAL
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 34, lineHeight: 1.15, color: COLORS.textPrimary, marginTop: 8 }}>
            Ásperos, feos a propósito.{' '}
            <span style={{ color: COLORS.primary }}>Pura frustración.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 4: PRODUCERS — CONSOLE PHOTO + CHECKMARK + WHISPER-TO-EXPLOSION DIAGRAM
// =============================================================================
const SceneProducers: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const local = globalFrame - CUE.prodStart;
  const photoIn = interpolate(local, [0, 20], [0, 1], { ...CLAMP, easing: EASINGS.easeOut });
  const checkProg = interpolate(globalFrame, [CUE.prodApprove, CUE.prodApprove + 18], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const keepIn = interpolate(globalFrame, [CUE.prodKeep, CUE.prodKeep + 16], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const tensionProg = interpolate(globalFrame, [CUE.prodSusurro, CUE.prodEnd - 10], [0, 1], CLAMP);
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  const checkPath = 'M 14 38 L 32 56 L 68 16';
  const evolvedCheck = evolvePath(checkProg, checkPath);

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Framed analog console photo (650x390, never 100%) */}
      <div
        style={{
          position: 'absolute',
          left: 93,
          top: 34 + driftY + (1 - photoIn) * 24,
          width: 650,
          padding: 12,
          borderRadius: RADIUS.panel,
          backgroundColor: '#132B33',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: SHADOW.card,
          transform: 'rotate(1.2deg)',
          opacity: photoIn,
        }}
      >
        <div style={{ width: '100%', height: 370, borderRadius: 8, overflow: 'hidden', position: 'relative' }}>
          <Img src={CONSOLE} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(9,25,30,0.06) 35%, rgba(9,25,30,0.68) 100%)',
            }}
          />
          {/* REC tape indicator */}
          <div
            style={{
              position: 'absolute',
              right: 16,
              top: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              borderRadius: 8,
              backgroundColor: 'rgba(9, 25, 30, 0.88)',
              border: `1px solid ${COLORS.secondary}`,
              fontFamily: FONT_MONO,
              fontSize: 14,
              fontWeight: 700,
              color: COLORS.secondary,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: COLORS.secondary }} />
            TOMA GUARDADA
          </div>
          <div
            style={{
              position: 'absolute',
              left: 16,
              bottom: 14,
              fontFamily: FONT_MONO,
              fontSize: 15,
              letterSpacing: 1.4,
              color: COLORS.primary,
              backgroundColor: 'rgba(9, 25, 30, 0.86)',
              padding: '6px 12px',
              borderRadius: 6,
            }}
          >
            SEAN SLADE & PAUL KOLDERIE · PRODUCTORES
          </div>
        </div>
      </div>

      {/* Producer Approval Card with animated checkmark */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          top: 468,
          width: 748,
          padding: '22px 26px',
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(17, 40, 48, 0.94)',
          border: `1.5px solid ${checkProg > 0.4 ? COLORS.secondary : COLORS.border}`,
          boxShadow: SHADOW.card,
          display: 'flex',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <div
          style={{
            width: 82,
            height: 82,
            borderRadius: 16,
            backgroundColor: 'rgba(90, 194, 176, 0.14)',
            border: `2px solid ${COLORS.secondary}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width={82} height={74} viewBox="0 0 82 74">
            <path
              d={checkPath}
              fill="none"
              stroke={COLORS.secondary}
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={evolvedCheck.strokeDasharray}
              strokeDashoffset={evolvedCheck.strokeDashoffset}
            />
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 1.6, color: COLORS.secondary }}>
            DECISIÓN EN CABINA · {keepIn > 0.3 ? 'NO BORRAR' : 'ESCUCHANDO'}
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 36, lineHeight: 1.12, color: COLORS.textPrimary, marginTop: 6 }}>
            “Ese ruido era justo lo que le faltaba.”
          </div>
        </div>
      </div>

      {/* Whisper -> 2 Chugs -> Explosion visual diagram */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          top: 668,
          width: 748,
          padding: '22px 26px',
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(12, 28, 34, 0.94)',
          border: `1.5px solid ${COLORS.border}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 14,
            letterSpacing: 1.6,
            color: COLORS.textSecondary,
            marginBottom: 14,
          }}
        >
          <span>SUSURRO (VERSO)</span>
          <span style={{ color: COLORS.danger }}>CHUG · CHUG</span>
          <span style={{ color: COLORS.primary }}>ESTALLIDO (CORO)</span>
        </div>

        {/* Custom waveform bars */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 104 }}>
          {Array.from({ length: 48 }).map((_, i) => {
            const pos = i / 47;
            const active = pos <= tensionProg;
            const isChug = i === 22 || i === 25;
            const isChorus = i >= 28;
            const barH = isChug ? 92 : isChorus ? 56 + ((i * 17) % 38) : 12 + ((i * 7) % 14);
            const barColor = isChug ? COLORS.danger : isChorus ? COLORS.primary : COLORS.secondary;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: barH,
                  borderRadius: 4,
                  backgroundColor: barColor,
                  opacity: active ? 0.95 : 0.22,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 5: SWELL — AUDIO-SYNCED CHUG-CHUG + "BUT I'M A CREEP." (lyrics.gen.ts)
// =============================================================================
const SceneSwell: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const relSec = Math.max(0, (globalFrame - CUE.swellStart) / FPS);
  const swellDur = SWELL2_META.songEnd - SWELL2_META.songStart; // 5.20s
  const progress = interpolate(globalFrame, [CUE.swellStart, CUE.swellEnd], [0, 1], CLAMP);
  const currentSongSec = interpolate(
    globalFrame,
    [CUE.swellStart, CUE.swellEnd],
    [SWELL2_META.songStart, SWELL2_META.songEnd],
    CLAMP
  );

  // Exact acoustic impact pulses matching song.mp3 envelope
  const chug1 = interpolate(globalFrame, [CUE.swellChug1 - 2, CUE.swellChug1 + 2, CUE.swellChug1 + 10], [0, 1, 0], CLAMP);
  const chug2 = interpolate(globalFrame, [CUE.swellChug2 - 2, CUE.swellChug2 + 2, CUE.swellChug2 + 12], [0, 1, 0], CLAMP);
  const chorusOn = interpolate(globalFrame, [CUE.swellChorus - 3, CUE.swellChorus + 6], [0, 1], CLAMP);
  const waveEnergy = Math.max(0.08, chug1 * 0.95, chug2 * 1.0, chorusOn * 0.88);
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Listening badge */}
      <div
        style={{
          marginTop: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 16px',
            borderRadius: RADIUS.pill,
            backgroundColor: chorusOn > 0.5 ? 'rgba(243, 211, 122, 0.16)' : 'rgba(232, 135, 159, 0.14)',
            border: `1px solid ${chorusOn > 0.5 ? COLORS.primary : COLORS.danger}`,
            fontFamily: FONT_MONO,
            fontSize: 16,
            letterSpacing: 1.8,
            color: chorusOn > 0.5 ? COLORS.primary : COLORS.danger,
          }}
        >
          ● AUDIO ORIGINAL · {chorusOn > 0.5 ? 'ESTALLIDO DEL CORO' : chug1 > 0 || chug2 > 0 ? 'CHUG · CHUG' : 'SUSURRO'}
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: COLORS.textSecondary }}>
          {formatTimecode(currentSongSec)} / {formatTimecode(SWELL2_META.songEnd)}
        </div>
      </div>

      {/* Compact vinyl cover + real-time distortion strings */}
      <div
        style={{
          marginTop: 28,
          display: 'flex',
          alignItems: 'center',
          gap: 32,
          padding: '24px 28px',
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(13, 29, 36, 0.92)',
          border: `1.5px solid ${chug1 > 0.3 || chug2 > 0.3 ? COLORS.danger : chorusOn > 0.5 ? COLORS.primary : COLORS.border}`,
          boxShadow: chorusOn > 0.5 ? '0 0 40px rgba(243, 211, 122, 0.22)' : SHADOW.card,
        }}
      >
        <div style={{ transform: `translateY(${driftY}px)` }}>
          <AlbumVinylCover
            src={COVER}
            size={210}
            vinylPeek={68}
            spinSpeed={chorusOn > 0.5 ? 1.8 : 0.9}
            idleFloat={false}
            localFrame={globalFrame}
          />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 1.6, color: COLORS.secondary }}>
            RADIOHEAD · CREEP (1992)
          </div>
          <div style={{ marginTop: 14 }}>
            <GuitarStringsSVG frame={globalFrame} width={440} height={120} energy={waveEnergy} />
          </div>
        </div>
      </div>

      {/* Kinetic sung lyrics driven strictly by SWELL2_WORDS (lyrics.gen.ts) */}
      <div
        style={{
          marginTop: 34,
          minHeight: 280,
          padding: '44px 36px',
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(17, 40, 48, 0.94)',
          border: `2px solid ${chorusOn > 0.5 ? COLORS.primary : COLORS.border}`,
          boxShadow: SHADOW.card,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        {chorusOn < 0.15 ? (
          <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 64,
                fontWeight: 900,
                color: globalFrame >= CUE.swellChug1 ? COLORS.danger : 'rgba(155,178,184,0.22)',
                transform: `scale(${1 + chug1 * 0.16})`,
              }}
            >
              CHUG
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, color: COLORS.textSecondary }}>·</div>
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 64,
                fontWeight: 900,
                color: globalFrame >= CUE.swellChug2 ? COLORS.primary : 'rgba(155,178,184,0.22)',
                transform: `scale(${1 + chug2 * 0.16})`,
              }}
            >
              CHUG
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '14px 20px' }}>
            {SWELL2_WORDS.map((word: SongWord, i: number) => {
              const wordStartFrame = (SWELL_START_SEC + word.relStart) * FPS;
              const wordIn = interpolate(globalFrame, [wordStartFrame - 2, wordStartFrame + 5], [0, 1], {
                ...CLAMP,
                easing: EASINGS.easeOut,
              });
              const isActive = globalFrame >= wordStartFrame;
              return (
                <span
                  key={`${word.text}-${i}`}
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: word.hl ? 96 : 74,
                    fontWeight: 700,
                    lineHeight: 1.05,
                    color: word.hl ? COLORS.primary : COLORS.textPrimary,
                    opacity: isActive ? 0.35 + wordIn * 0.65 : 0.14,
                    transform: `translateY(${(1 - wordIn) * 16}px) scale(${word.hl && isActive ? 1.04 : 1})`,
                    textShadow: word.hl && isActive ? '0 0 28px rgba(243, 211, 122, 0.45)' : 'none',
                    display: 'inline-block',
                  }}
                >
                  {word.text}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Monotonic song-synced progress bar (zero %) */}
      <div style={{ marginTop: 28 }}>
        <div
          style={{
            width: '100%',
            height: 10,
            borderRadius: 999,
            backgroundColor: 'rgba(30, 58, 68, 0.85)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${COLORS.danger}, ${COLORS.primary})`,
            }}
          />
        </div>
        <div
          style={{
            marginTop: 10,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 14,
            color: COLORS.textSecondary,
          }}
        >
          <span>0.0s SUSURRO</span>
          <span>0.55s / 0.85s CHUG-CHUG</span>
          <span>{relSec.toFixed(1)}s / {swellDur.toFixed(1)}s</span>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 6: CLOSING + CLEAN LOOP RETURN TO FRAME 0
// =============================================================================
const SceneClose: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const returnProg = interpolate(globalFrame, [CUE.closeReturnStart, CUE.closeReturnFull], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeInOut,
  });
  const quoteOpacity = interpolate(globalFrame, [CUE.closeStart + 10, CUE.closeReturnStart + 6, CUE.closeReturnFull - 6], [1, 1, 0], CLAMP);
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Same top elements as Frame 0 fading back cleanly */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 16px',
          borderRadius: RADIUS.pill,
          backgroundColor: 'rgba(17, 40, 48, 0.92)',
          border: `1px solid ${COLORS.border}`,
          fontFamily: FONT_MONO,
          fontSize: 16,
          letterSpacing: 1.8,
          color: COLORS.primary,
          marginTop: 18,
          opacity: 0.7 + returnProg * 0.3,
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: COLORS.primary }} />
        RADIOHEAD · 1992 · OXFORDSHIRE
      </div>

      <div
        style={{
          marginTop: 22,
          fontFamily: FONT_SERIF,
          fontSize: 66,
          lineHeight: 1.04,
          color: COLORS.textPrimary,
          letterSpacing: -0.8,
        }}
      >
        Creep
      </div>
      <div
        style={{
          marginTop: 8,
          fontFamily: FONT_BODY,
          fontSize: 25,
          color: COLORS.textSecondary,
        }}
      >
        El sabotaje que salvó la canción
      </div>

      {/* Settling guitar strings */}
      <div style={{ position: 'absolute', left: -12, top: 396, width: 860, height: 150, opacity: 0.85 }}>
        <GuitarStringsSVG frame={globalFrame} width={860} height={150} energy={interpolate(returnProg, [0, 1], [0.22, 0.06], CLAMP)} />
      </div>

      {/* AlbumVinylCover returning to exact Frame 0 position */}
      <div style={{ position: 'absolute', left: 156, top: 268 + driftY }}>
        <AlbumVinylCover
          src={COVER}
          size={390}
          vinylPeek={126}
          cornerTag="CREEP · 1992"
          spinSpeed={0.85}
          idleFloat={false}
          localFrame={globalFrame}
        />
      </div>

      {/* Closing statement fades out into exact Frame 0 badge */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 710,
          width: 616,
          padding: '20px 24px',
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(17, 40, 48, 0.92)',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: SHADOW.card,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 1.6, color: COLORS.secondary }}>
            {quoteOpacity > 0.4 ? 'HISTORIA DEL ROCK · 1992' : 'CHIPPING NORTON STUDIOS · TOMA ORIGINAL'}
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 700, color: COLORS.textPrimary, marginTop: 6 }}>
            {quoteOpacity > 0.4 ? 'Quiso arruinarla… y la volvió inmortal.' : 'Grabada en una sola toma'}
          </div>
        </div>
        <div
          style={{
            padding: '8px 14px',
            borderRadius: 10,
            backgroundColor: 'rgba(243, 211, 122, 0.14)',
            border: `1px solid ${COLORS.primary}`,
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 700,
            color: COLORS.primary,
          }}
        >
          00:58.9
        </div>
      </div>
    </div>
  );
};

export default Vox11Creep;
