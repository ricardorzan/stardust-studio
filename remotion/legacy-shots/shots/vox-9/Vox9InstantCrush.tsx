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
// COMPOSITION CONFIG (53.0s @30fps = 1590 frames)
// =============================================================================
export const compositionConfig = {
  id: 'Vox9InstantCrush',
  durationInSeconds: 53.0,
  fps: 30,
  width: 1080,
  height: 1920,
};

const TOTAL_FRAMES = 1590;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const layer = (name: string) => staticFile(`projects/vox-9-instant-crush/layers/${name}`);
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
  // Scene 1: Bespoke Cover + Synth Waves + Swell #1 (0.00s -> 11.33s)
  hookStrokes: 219, // "The Strokes" (7.31s)
  swell1Start: 258, // 8.60s (song 3.23s..5.83s)
  swell1End: 336, // 11.20s
  hookEnd: 340,

  // Scene 2: Vault Demo 2010 & Daft Punk <-> Julian Casablancas Merge (11.20s -> 20.50s)
  vaultStart: 336,
  vault2010: 395, // "2010" (13.16s)
  vaultJulian: 483, // "Julian" (16.11s)
  vaultRam: 549, // "Random Access Memories" (18.30s)
  vaultEnd: 615,

  // Scene 3: Unspoken Crush — Two Orbs Stopping Before Glass Fracture (20.36s -> 27.90s)
  crushStart: 611,
  crushFlechazo: 704, // "flechazo" (23.48s)
  crushCrack: 767, // "miedo" (25.56s)
  crushEnd: 837,

  // Scene 4: The Vocoder Prism — Organic Wave -> Fragmented Harmonics (27.76s -> 41.00s)
  prismStart: 833,
  prismVocoder: 916, // "vocoder" (30.53s)
  prismFragil: 1041, // "frágil" (34.69s)
  prismDistante: 1091, // "distante" (36.38s)
  prismQuiebra: 1181, // "se quiebra" (39.36s)
  prismEnd: 1230,

  // Scene 5: Swell #2 — Vocoder Chorus Kinetic Type (40.86s -> 46.00s)
  chorusStart: 1226,
  swell2Start: 1229, // 40.95s (song 90.80s..95.70s — Chorus 1A aligned via Scribe)
  secondLineHit: 1304, // 43.45s (song 93.30s — "'Cause it doesn't happen every day")
  swell2End: 1376, // 45.85s
  chorusEnd: 1380,

  // Scene 6: Closing / Clean Loop Back to Frame 0 (45.86s -> 53.00s)
  closeStart: 1376,
  closeLoopBlend: 1536, // 51.20s — smooth return to frame 0 visual state
} as const;

// Camera keyframes locked to SAFE_PIVOT (490, 680) within MOTION_LIMITS
const CAM = [
  { f: 0, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: 258, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 6, z: 1.018 },
  { f: 336, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 549, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 6, z: 1.018 },
  { f: 611, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.006 },
  { f: 767, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 8, z: 1.022 },
  { f: 833, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 1041, x: SAFE_PIVOT.x + 2, y: SAFE_PIVOT.y - 6, z: 1.02 },
  { f: 1226, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 1286, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 8, z: MOTION_LIMITS.maxZoom },
  { f: 1376, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.01 },
  { f: 1589, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
];

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox9InstantCrush: React.FC = () => {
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

      {/* Minimal top 3px progress hairline only — no shared header box */}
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
        {/* SCENE 1: FRAME-0 ALBUM COVER + SYNTH WAVES + SWELL #1 */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook localFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: 2010 VAULT DEMO & DAFT PUNK <-> THE STROKES CONVERGENCE */}
        <Sequence from={CUE.vaultStart} durationInFrames={CUE.vaultEnd - CUE.vaultStart}>
          <SceneDemoVault
            localFrame={frame - CUE.vaultStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.vaultStart, CUE.vaultEnd)}
          />
        </Sequence>

        {/* SCENE 3: UNSPOKEN CRUSH — TWO ORBS FROZEN BY A GLASS FRACTURE */}
        <Sequence from={CUE.crushStart} durationInFrames={CUE.crushEnd - CUE.crushStart}>
          <SceneUnspokenCrush
            localFrame={frame - CUE.crushStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.crushStart, CUE.crushEnd)}
          />
        </Sequence>

        {/* SCENE 4: VOCODER PRISM — HUMAN SINE WAVE -> GEOMETRIC HARMONICS */}
        <Sequence from={CUE.prismStart} durationInFrames={CUE.prismEnd - CUE.prismStart}>
          <SceneVocoderPrism
            localFrame={frame - CUE.prismStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.prismStart, CUE.prismEnd)}
          />
        </Sequence>

        {/* SCENE 5: SWELL #2 — VOCODER CHORUS KINETIC TYPOGRAPHY */}
        <Sequence from={CUE.chorusStart} durationInFrames={CUE.chorusEnd - CUE.chorusStart}>
          <SceneVocoderChorus
            localFrame={frame - CUE.chorusStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.chorusStart, CUE.chorusEnd)}
          />
        </Sequence>

        {/* SCENE 6: CLOSING / CLEAN LOOP TO FRAME 0 */}
        <Sequence from={CUE.closeStart} durationInFrames={TOTAL_FRAMES - CUE.closeStart}>
          <SceneClosing
            globalFrame={frame}
            opacity={sceneOpacity(CUE.closeStart, TOTAL_FRAMES)}
          />
        </Sequence>
      </CollageBoard>

      {/* Safe-Zone Captions at y = 1280 */}
      <Captions lines={VO} y={1280} size={46} accent={COLORS.primary} maxWords={4} plate />
    </AbsoluteFill>
  );
};

// =============================================================================
// BESPOKE HELPER: CUSTOM SYNTH RESONANCE WAVES (drawn raw in SVG)
// =============================================================================
const SynthBackdropWaves: React.FC<{ f: number; energy: number }> = ({ f, energy }) => {
  const buildWave = (ampBase: number, freq: number, phaseShift: number) =>
    Array.from({ length: 48 }, (_, i) => {
      const x = (i / 47) * 836;
      const env = Math.sin((i / 47) * Math.PI);
      const y = 110 + Math.sin((i / 47) * Math.PI * freq + f * 0.14 + phaseShift) * ampBase * energy * env;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');

  return (
    <svg
      width="836"
      height="220"
      viewBox="0 0 836 220"
      style={{
        position: 'absolute',
        left: 0,
        top: 156,
        pointerEvents: 'none',
        opacity: 0.45 + 0.45 * (energy - 0.35),
      }}
    >
      <path d={buildWave(44, 5, 0)} fill="none" stroke={COLORS.primary} strokeWidth="2.5" />
      <path d={buildWave(32, 7, 1.4)} fill="none" stroke={COLORS.secondary} strokeWidth="2" opacity="0.75" />
      <path d={buildWave(20, 9, 2.8)} fill="none" stroke={COLORS.textPrimary} strokeWidth="1.2" opacity="0.35" />
    </svg>
  );
};

// =============================================================================
// SCENE 1: FRAME-0 <AlbumVinylCover /> + SYNTH WAVES + SWELL #1
// =============================================================================
const SceneHook: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const isSwell = localFrame >= CUE.swell1Start && localFrame <= CUE.swell1End;
  const hitStrokes = localFrame >= CUE.hookStrokes;
  const energy = isSwell ? 1.45 : 0.55;
  const songSec = isSwell
    ? interpolate(localFrame, [CUE.swell1Start, CUE.swell1End], [3.23, 5.83], CLAMP)
    : 3.23;
  const linePct = isSwell
    ? interpolate(localFrame, [CUE.swell1Start, CUE.swell1End], [0, 100], CLAMP)
    : 0;

  return (
    <div
      style={{
        ...STAGE_STYLE,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <SynthBackdropWaves f={localFrame} energy={energy} />

      {/* Top minimal unboxed metadata */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: FONT_MONO,
          fontSize: 17,
          letterSpacing: 1.3,
          color: COLORS.textSecondary,
        }}
      >
        <span style={{ color: COLORS.secondary }}>DAFT PUNK × JULIAN CASABLANCAS</span>
        <span>2013 · 110 BPM</span>
      </div>

      {/* Standalone AlbumVinylCover prop ONLY — free of any template wrapper */}
      <div style={{ position: 'relative', marginTop: 6, marginBottom: 6 }}>
        <AlbumVinylCover
          src={COVER}
          size={420}
          vinylPeek={128}
          cornerTag="TRACK 05 · LP"
          splitVinyl
          spinSpeed={isSwell ? 1.4 : 0.75}
          localFrame={localFrame}
        />
      </div>

      {/* Free typography block — no box/card chrome */}
      <div style={{ width: '100%', textAlign: 'center' }}>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 82,
            lineHeight: 0.96,
            color: COLORS.textPrimary,
            marginBottom: 12,
          }}
        >
          Instant Crush
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 27,
            fontWeight: 600,
            color: hitStrokes ? COLORS.primary : COLORS.textSecondary,
          }}
        >
          {hitStrokes ? 'Con el vocalista de The Strokes' : 'Una demo instrumental guardada por años'}
        </div>
      </div>

      {/* Minimal hairline scrub bar (monotonic clamp, ZERO modulo %) */}
      <div style={{ width: '88%', marginTop: 6 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 16,
            color: isSwell ? COLORS.primary : COLORS.textSecondary,
            marginBottom: 8,
          }}
        >
          <span>{isSwell ? '♪ PULSO SINTÉTICO · SWELL #1' : 'RANDOM ACCESS MEMORIES'}</span>
          <span>{formatTimecode(songSec)}</span>
        </div>
        <div style={{ height: 4, borderRadius: 999, backgroundColor: COLORS.border, overflow: 'hidden' }}>
          <div
            style={{
              width: `${linePct}%`,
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
// SCENE 2: VAULT DEMO (2010) UNLOCKS -> TWO ARTISTS COLLIDE AT CENTER
// =============================================================================
const SceneDemoVault: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const driftY = Math.sin(localFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  // Vault sleeve physically slides down off the tape ribbon on "2010"
  const unlock = interpolate(globalFrame, [CUE.vault2010 - 10, CUE.vault2010 + 18], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const tapeRiseY = (1 - unlock) * 24 + driftY;
  const sealSlideX = unlock * 460;
  const sealOpacity = 1 - unlock;

  // Two artists converge physically toward center between "Julian" and "Random Access Memories"
  const merge = interpolate(globalFrame, [CUE.vaultJulian - 8, CUE.vaultRam + 12], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const offsetPx = (1 - merge) * 136;
  const merged = globalFrame >= CUE.vaultRam;

  return (
    <div
      style={{
        ...STAGE_STYLE,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      {/* Top kicker */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 17 }}>
        <span style={{ color: COLORS.primary }}>ARCHIVO DE ESTUDIO · 2010 → 2013</span>
        <span style={{ color: COLORS.textSecondary }}>{merged ? 'ENCUENTRO EN PARÍS' : 'BASE ARCHIVADA'}</span>
      </div>

      {/* Physical Metaphor 1: Sealed Demo Vault slides open exposing the 2010 magnetic tape */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 350,
          borderRadius: RADIUS.card,
          overflow: 'hidden',
          border: `1.5px solid ${unlock > 0.6 ? COLORS.primary : COLORS.border}`,
          backgroundColor: COLORS.surface,
          boxShadow: SHADOW.card,
          transform: `translateY(${tapeRiseY}px)`,
        }}
      >
        <Img
          src={layer('tape_vault.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${interpolate(localFrame, [0, 260], [1.02, 1.07], CLAMP)})`,
            opacity: 0.35 + 0.65 * unlock,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(9,25,30,0.2) 40%, rgba(9,25,30,0.86) 100%)',
          }}
        />

        {/* Sliding Vault Door Overlay (unlocks at 2010) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#0A1A20',
            borderLeft: `3px solid ${COLORS.primary}`,
            transform: `translateX(${sealSlideX}px)`,
            opacity: sealOpacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <span style={{ fontFamily: FONT_MONO, fontSize: 18, color: COLORS.primary, letterSpacing: 2 }}>
            BÓVEDA · TRON ERA
          </span>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 54, color: COLORS.textPrimary }}>
            Demo 2010
          </span>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            bottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
          }}
        >
          <span style={{ fontFamily: FONT_SERIF, fontSize: 38, color: COLORS.textPrimary }}>
            Cinta instrumental archivada desde 2010
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.primary }}>3 AÑOS GUARDADA</span>
        </div>
      </div>

      {/* Physical Metaphor 2: Two Musical Worlds Travel Inward and Collide */}
      <div
        style={{
          position: 'relative',
          height: 280,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Horizontal magnetic bridge track */}
        <div
          style={{
            position: 'absolute',
            left: 110,
            right: 110,
            height: 2,
            background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
            opacity: 0.4 + 0.6 * merge,
          }}
        />

        {/* Left Pole: Daft Punk */}
        <div
          style={{
            position: 'absolute',
            transform: `translateX(${-156 - offsetPx}px)`,
            width: 236,
            padding: '18px 18px',
            borderRadius: RADIUS.window,
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.primary}`,
            boxShadow: SHADOW.card,
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.primary }}>PARÍS · ELECTRÓNICA</div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 36, color: COLORS.textPrimary, marginTop: 4 }}>
            Daft Punk
          </div>
        </div>

        {/* Right Pole: Julian Casablancas */}
        <div
          style={{
            position: 'absolute',
            transform: `translateX(${156 + offsetPx}px)`,
            width: 236,
            padding: '18px 18px',
            borderRadius: RADIUS.window,
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.secondary}`,
            boxShadow: SHADOW.card,
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.secondary }}>THE STROKES · VOZ</div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 36, color: COLORS.textPrimary, marginTop: 4 }}>
            Casablancas
          </div>
        </div>

        {/* Center Collision Spark */}
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 999,
            backgroundColor: merged ? COLORS.primary : COLORS.background,
            border: `2px solid ${merged ? COLORS.textPrimary : COLORS.border}`,
            boxShadow: merged ? '0 0 42px rgba(243, 211, 122, 0.7)' : 'none',
            transform: `scale(${0.6 + 0.5 * merge})`,
            zIndex: 5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
            color: merged ? COLORS.background : COLORS.textSecondary,
          }}
        >
          ×
        </div>
      </div>

      <div style={{ textAlign: 'center', fontFamily: FONT_SERIF, fontSize: 40, color: merged ? COLORS.primary : COLORS.textSecondary }}>
        {merged ? 'Random Access Memories · 2013' : 'Esperando al vocalista adecuado...'}
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 3: UNSPOKEN CRUSH — TWO ORBS STOP SHORT & GLASS FRACTURES BETWEEN THEM
// =============================================================================
const CRACK_PATH = 'M 418 70 L 404 128 L 430 184 L 402 248 L 424 316 L 408 378';

const SceneUnspokenCrush: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const approach = interpolate(globalFrame, [CUE.crushStart, CUE.crushFlechazo + 12], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  // Stops abruptly at 42px from center (gap of 84px — NEVER touches!)
  const distFromCenter = interpolate(approach, [0, 1], [210, 56], CLAMP);

  const crackProg = interpolate(globalFrame, [CUE.crushCrack, CUE.crushCrack + 22], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const crackState = evolvePath(crackProg, CRACK_PATH);
  const broken = globalFrame >= CUE.crushCrack;
  const driftY = Math.sin(localFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  return (
    <div
      style={{
        ...STAGE_STYLE,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
      }}
    >
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 17 }}>
        <span style={{ color: broken ? COLORS.primary : COLORS.secondary }}>
          {broken ? 'MIEDO A ROMPER LA ILUSIÓN' : 'HISTORIA DE UN FLECHAZO'}
        </span>
        <span style={{ color: COLORS.textSecondary }}>SIN CONCRETAR</span>
      </div>

      {/* Main Physical Canvas over Rainy Window Glass */}
      <div
        style={{
          position: 'relative',
          width: 836,
          height: 460,
          borderRadius: RADIUS.card,
          overflow: 'hidden',
          border: `1.5px solid ${broken ? COLORS.primary : COLORS.border}`,
          backgroundColor: COLORS.surface,
          boxShadow: SHADOW.card,
          transform: `translateY(${driftY}px)`,
        }}
      >
        <Img
          src={layer('glass_reflection.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.48,
            transform: `scale(${interpolate(localFrame, [0, 220], [1.02, 1.07], CLAMP)})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 50%, rgba(9,25,30,0.35), rgba(9,25,30,0.88) 90%)',
          }}
        />

        {/* Amber Orb (Left) */}
        <div
          style={{
            position: 'absolute',
            left: 418 - distFromCenter - 44,
            top: 186,
            width: 88,
            height: 88,
            borderRadius: 999,
            background: `radial-gradient(circle, ${COLORS.primary} 0%, rgba(243, 211, 122, 0.25) 60%, transparent 100%)`,
            border: `2px solid ${COLORS.primary}`,
            boxShadow: '0 0 38px rgba(243, 211, 122, 0.55)',
          }}
        />

        {/* Teal Orb (Right) */}
        <div
          style={{
            position: 'absolute',
            left: 418 + distFromCenter - 44,
            top: 186,
            width: 88,
            height: 88,
            borderRadius: 999,
            background: `radial-gradient(circle, ${COLORS.secondary} 0%, rgba(90, 194, 176, 0.25) 60%, transparent 100%)`,
            border: `2px solid ${COLORS.secondary}`,
            boxShadow: '0 0 38px rgba(90, 194, 176, 0.55)',
          }}
        />

        {/* Vertical Glass Fracture Drawn Between Both Orbs */}
        <svg width="836" height="460" viewBox="0 0 836 460" style={{ position: 'absolute', inset: 0 }}>
          <path
            d={CRACK_PATH}
            fill="none"
            stroke={COLORS.textPrimary}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={crackState.strokeDasharray}
            strokeDashoffset={crackState.strokeDashoffset}
            style={{ filter: 'drop-shadow(0 0 10px rgba(243, 211, 122, 0.7))' }}
          />
        </svg>

        <div
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            bottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 16,
            color: COLORS.textSecondary,
          }}
        >
          <span style={{ color: COLORS.primary }}>ATRACCIÓN INMEDIATA</span>
          <span style={{ color: broken ? COLORS.textPrimary : COLORS.secondary }}>
            {broken ? 'DISTANCIA INTENCIONAL' : 'A CENTÍMETROS...'}
          </span>
        </div>
      </div>

      {/* Bespoke Serif Statement */}
      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 58, lineHeight: 1.04, color: COLORS.textPrimary }}>
          “Por miedo a romper la ilusión”
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 24, color: COLORS.textSecondary, marginTop: 10 }}>
          Dos personas a punto de tocarse, congeladas antes del primer paso.
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 4: VOCODER PRISM — HUMAN WAVE PASSES GATE & SPLITS INTO HARMONICS
// =============================================================================
const SceneVocoderPrism: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const gateOn = globalFrame >= CUE.prismVocoder;
  const hitFragil = globalFrame >= CUE.prismFragil;
  const hitDistante = globalFrame >= CUE.prismDistante;
  const hitQuiebra = globalFrame >= CUE.prismQuiebra;

  // Left continuous organic human vocal curve (x: 24 -> 400)
  const humanWave = Array.from({ length: 34 }, (_, i) => {
    const t = i / 33;
    const x = 24 + t * 376;
    const env = 0.35 + 0.65 * Math.sin(t * Math.PI);
    const y = 170 + Math.sin(t * Math.PI * 5 - localFrame * 0.22) * 58 * env;
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  // Right quantized vocoder bars (14 harmonic bands, x: 448 -> 812)
  const harmonicBars = Array.from({ length: 14 }, (_, i) => {
    const base = 24 + Math.abs(Math.sin(i * 0.72 + 0.4)) * 96;
    const amp = gateOn ? 0.5 + 0.5 * Math.abs(Math.sin(localFrame * 0.28 + i * 0.55)) : 0.25;
    return Math.round(base * amp);
  });

  return (
    <div
      style={{
        ...STAGE_STYLE,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 24,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 17 }}>
        <span style={{ color: gateOn ? COLORS.primary : COLORS.secondary }}>
          {hitQuiebra ? 'A PUNTO DE QUEBRARSE EN EL CORO' : 'DECISIÓN DELIBERADA · VOCODER'}
        </span>
        <span style={{ color: COLORS.textSecondary }}>110 BPM · Bbm</span>
      </div>

      {/* Bespoke Signal Transformation Stage over Vocoder Console */}
      <div
        style={{
          position: 'relative',
          width: 836,
          height: 390,
          borderRadius: RADIUS.card,
          overflow: 'hidden',
          border: `1.5px solid ${gateOn ? COLORS.primary : COLORS.border}`,
          backgroundColor: COLORS.surface,
          boxShadow: SHADOW.card,
        }}
      >
        <Img
          src={layer('vocoder_console.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.26,
            transform: `scale(${interpolate(localFrame, [0, 320], [1.02, 1.07], CLAMP)})`,
          }}
        />

        {/* Labels Top */}
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 28,
            right: 28,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 16,
          }}
        >
          <span style={{ color: COLORS.primary }}>VOZ HUMANA ORGÁNICA</span>
          <span style={{ color: COLORS.secondary }}>SALIDA VOCODER</span>
        </div>

        {/* SVG Signal Split: Left Continuous Curve -> Center Gate -> Right Harmonic Bars */}
        <svg width="836" height="340" viewBox="0 0 836 340" style={{ position: 'absolute', left: 0, top: 36 }}>
          {/* Organic Human Sine Wave */}
          <path
            d={humanWave}
            fill="none"
            stroke={COLORS.primary}
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* Center Vertical Vocoder Prism Gate */}
          <rect
            x="408"
            y="44"
            width="20"
            height="252"
            rx="10"
            fill={gateOn ? 'rgba(243, 211, 122, 0.28)' : 'rgba(17, 40, 48, 0.9)'}
            stroke={gateOn ? COLORS.primary : COLORS.border}
            strokeWidth="2.5"
          />
          <text
            x="418"
            y="322"
            textAnchor="middle"
            fill={gateOn ? COLORS.primary : COLORS.textSecondary}
            fontFamily={FONT_MONO}
            fontSize="14"
            fontWeight="700"
          >
            VOCODER
          </text>

          {/* Quantized Geometric Harmonic Bars */}
          {harmonicBars.map((h, i) => {
            const bx = 450 + i * 26;
            const by = 170 - h / 2;
            return (
              <rect
                key={i}
                x={bx}
                y={by}
                width="14"
                height={h}
                rx="4"
                fill={i % 3 === 0 ? COLORS.primary : COLORS.secondary}
                opacity={gateOn ? 0.95 : 0.35}
              />
            );
          })}
        </svg>
      </div>

      {/* Emotional Descriptors Synchronized to Voice */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 18 }}>
        <div
          style={{
            flex: 1,
            padding: '18px 20px',
            borderRadius: RADIUS.window,
            backgroundColor: hitFragil ? 'rgba(243, 211, 122, 0.16)' : 'rgba(17, 40, 48, 0.72)',
            border: `1.5px solid ${hitFragil ? COLORS.primary : COLORS.border}`,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.primary }}>EN LA ENTONACIÓN</div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 38, color: COLORS.textPrimary, marginTop: 4 }}>
            Frágil y vulnerable
          </div>
        </div>

        <div
          style={{
            flex: 1,
            padding: '18px 20px',
            borderRadius: RADIUS.window,
            backgroundColor: hitDistante ? 'rgba(90, 194, 176, 0.16)' : 'rgba(17, 40, 48, 0.72)',
            border: `1.5px solid ${hitDistante ? COLORS.secondary : COLORS.border}`,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.secondary }}>EN EL FILTRO</div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 38, color: COLORS.textPrimary, marginTop: 4 }}>
            Distante y robótica
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontFamily: FONT_BODY, fontSize: 22, color: COLORS.textSecondary }}>
        No era para esconder la voz: era para amplificar la fragilidad.
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 5: SWELL #2 CHORUS — KINETIC LYRICS OVER BREATHING VOCODER SPECTRUM
// =============================================================================
const SWELL2_OUT_START = 40.95;
const CHORUS_LINE1 = SWELL2_WORDS.filter((w) => w.line === 0);
const CHORUS_LINE2 = SWELL2_WORDS.filter((w) => w.line === 1);

const SceneVocoderChorus: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const onSecond = globalFrame >= CUE.secondLineHit;
  const songSec = interpolate(
    globalFrame,
    [CUE.swell2Start, CUE.swell2End],
    [SWELL2_META.songStart, SWELL2_META.songEnd],
    CLAMP,
  );
  const barPct = interpolate(globalFrame, [CUE.swell2Start, CUE.swell2End], [0, 100], CLAMP);
  const splitLineProg = interpolate(globalFrame, [CUE.secondLineHit - 4, CUE.secondLineHit + 16], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  const renderWords = (items: SongWord[]) =>
    items.map((wd, idx) => {
      const startF = Math.round((SWELL2_OUT_START + wd.relStart) * 30);
      const endF = Math.round((SWELL2_OUT_START + wd.relEnd) * 30);
      const lit = globalFrame >= startF;
      const isCurrent = globalFrame >= startF && globalFrame <= endF + 4;
      const enter = interpolate(globalFrame, [startF - 2, startF + 3], [0.2, 1], {
        easing: EASINGS.easeOut,
        ...CLAMP,
      });
      const wordColor = isCurrent
        ? COLORS.primary
        : lit
          ? wd.hl
            ? COLORS.primary
            : COLORS.textPrimary
          : COLORS.textPrimary;
      const scale = isCurrent ? 1.05 : lit ? 1 : 0.97;
      return (
        <span
          key={idx}
          style={{
            display: 'inline-block',
            marginRight: 16,
            opacity: enter,
            color: wordColor,
            transform: `scale(${scale})`,
            transformOrigin: 'center bottom',
            textShadow: isCurrent
              ? '0 0 32px rgba(243, 211, 122, 0.52)'
              : lit && wd.hl
                ? '0 0 22px rgba(243, 211, 122, 0.28)'
                : undefined,
          }}
        >
          {wd.text}
        </span>
      );
    });

  return (
    <div
      style={{
        ...STAGE_STYLE,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 32,
      }}
    >
      {/* Background Breathing 24-Band Vocoder Equalizer */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 230,
          height: 360,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          opacity: 0.22,
          pointerEvents: 'none',
        }}
      >
        {Array.from({ length: 24 }, (_, i) => {
          const env = 0.45 + 0.55 * Math.sin((i / 23) * Math.PI);
          const amp = 0.4 + 0.6 * Math.abs(Math.sin(localFrame * 0.32 + i * 0.52));
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${env * amp * 100}%`,
                borderRadius: 6,
                backgroundColor: i % 2 === 0 ? COLORS.secondary : COLORS.primary,
              }}
            />
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 18 }}>
        <span style={{ color: onSecond ? COLORS.primary : COLORS.secondary }}>
          ▶ CORO CON VOCODER · SWELL #2
        </span>
        <span style={{ color: COLORS.primary, fontWeight: 700 }}>{formatTimecode(songSec)}</span>
      </div>

      {/* Full-Stage Unboxed Kinetic Lyric Quote */}
      <div style={{ zIndex: 2, paddingLeft: 12, paddingRight: 12 }}>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 64, lineHeight: 1.12 }}>
          {renderWords(CHORUS_LINE1)}
        </div>

        {/* Golden Separation Hairline between the 2 chorus lines */}
        <div style={{ margin: '26px 0', height: 3, backgroundColor: 'rgba(30, 58, 68, 0.55)', borderRadius: 999 }}>
          <div
            style={{
              width: `${splitLineProg * 100}%`,
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
            }}
          />
        </div>

        <div style={{ fontFamily: FONT_SERIF, fontSize: 62, lineHeight: 1.12 }}>
          {renderWords(CHORUS_LINE2)}
        </div>
      </div>

      {/* Synced Scrub Hairline */}
      <div style={{ zIndex: 2, marginTop: 12 }}>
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
          VOZ ROBÓTICA · JULIAN CASABLANCAS PASADO POR VOCODER
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 6: CLOSING / CLEAN LOOP TO FRAME 0 (1376 -> 1590)
// =============================================================================
const SceneClosing: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const loopBack = globalFrame >= CUE.closeLoopBlend;
  const f = loopBack ? 0 : globalFrame;
  const linePct = loopBack ? 0 : interpolate(globalFrame, [CUE.closeStart, CUE.closeLoopBlend], [84, 0], CLAMP);
  const songSec = loopBack
    ? 3.23
    : interpolate(globalFrame, [CUE.closeStart, CUE.closeLoopBlend], [SWELL2_META.songEnd, 3.23], CLAMP);

  return (
    <div
      style={{
        ...STAGE_STYLE,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <SynthBackdropWaves f={f} energy={0.55} />

      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: FONT_MONO,
          fontSize: 17,
          letterSpacing: 1.3,
          color: COLORS.textSecondary,
        }}
      >
        <span style={{ color: COLORS.secondary }}>DAFT PUNK × JULIAN CASABLANCAS</span>
        <span>2013 · 110 BPM</span>
      </div>

      <div style={{ position: 'relative', marginTop: 6, marginBottom: 6 }}>
        <AlbumVinylCover
          src={COVER}
          size={420}
          vinylPeek={128}
          cornerTag="TRACK 05 · LP"
          splitVinyl
          spinSpeed={0.75}
          localFrame={f}
        />
      </div>

      <div style={{ width: '100%', textAlign: 'center' }}>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 82,
            lineHeight: 0.96,
            color: COLORS.textPrimary,
            marginBottom: 12,
          }}
        >
          Instant Crush
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 27,
            fontWeight: 600,
            color: COLORS.textSecondary,
          }}
        >
          {loopBack ? 'Una demo instrumental guardada por años' : 'La voz robótica más humana del pop'}
        </div>
      </div>

      <div style={{ width: '88%', marginTop: 6 }}>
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
          <span>RANDOM ACCESS MEMORIES</span>
          <span>{formatTimecode(songSec)}</span>
        </div>
        <div style={{ height: 4, borderRadius: 999, backgroundColor: COLORS.border, overflow: 'hidden' }}>
          <div
            style={{
              width: `${linePct}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Vox9InstantCrush;
