import React from 'react';
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { COLORS, EASINGS, IG_SAFE, MOTION_LIMITS, RADIUS, SAFE_PIVOT, SHADOW } from '../../brand';
import { FONT_BODY, FONT_DISPLAY, FONT_EDITORIAL, FONT_MONO, FONT_SERIF } from '../../fonts';
import { CollageBoard } from '../../lib/collage';
import { OnScreenTrack, type OnScreenCardItem } from '../../lib/onscreen';
import { Captions, NocturnalBackdrop } from '../../lib/shorts';
import { AlbumVinylCover } from '../../lib/vinyl';
import { SWELL2_META, SWELL2_WORDS, type SongWord } from './lyrics.gen';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG (55.5s @30fps = 1665 frames, <60s rule)
// =============================================================================
export const compositionConfig = {
  id: 'Vox12PumpedUpKicks',
  durationInSeconds: 55.5,
  fps: 30,
  width: 1080,
  height: 1920,
};

const FPS = 30;
const TOTAL_FRAMES = 1665;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const layer = (name: string) => staticFile(`projects/vox-12-pumped-up-kicks/layers/${name}`);
const COVER = layer('cover.jpg');
const RADIO = layer('summer_radio.png');
const STUDIO = layer('studio_desk.png');
const SNEAKERS = layer('sneakers_cutout.png');

// Safe stage strictly inside IG_SAFE (x: 60..850, y: 230..1215) so nothing collides
// with IG top chrome, right 230px action rail, or y=1280 VO captions.
const STAGE_STYLE: React.CSSProperties = {
  position: 'absolute',
  left: IG_SAFE.left,
  width: IG_SAFE.width,
  top: IG_SAFE.top,
  height: IG_SAFE.bottom - IG_SAFE.top, // 985px
};

const SWELL_START_SEC = 41.3;
const SWELL_END_SEC = SWELL_START_SEC + (SWELL2_META.songEnd - SWELL2_META.songStart); // 49.40s (8.10s)

// =============================================================================
// CUES (GLOBAL frames @30fps — synced to exact ElevenLabs vo.gen.ts word times)
// =============================================================================
const CUE = {
  // Scene 1: Hook (0.00s -> 3.30s)
  hookFlip: 42, // "Kicks" (1.39s)
  hookEnd: 102,

  // Scene 2: Summer 2010 Radio (3.00s -> 12.50s)
  summerStart: 90,
  summerShadow: 287, // "fiestas" (9.57s)
  summerEnd: 376,

  // Scene 3: 5 Hours / Mark Foster Trap (12.20s -> 23.20s)
  trapStart: 366,
  trapFiveHours: 509, // "5" (16.97s)
  trapCrack: 576, // "Disfrazó" (19.20s) -> "oscura" (20.38s)
  trapEnd: 696,

  // Scene 4: Robert + Pumped Up Kicks + Warning (22.90s -> 41.30s)
  kicksStart: 686,
  kicksLand: 736, // "Robert," (24.72s)
  kicksTranslate: 905, // '"pumped' (30.17s)
  kicksWarning: 1076, // "fiesta." (35.88s) -> "amenaza." (36.90s)
  kicksEnd: 1242,

  // Scene 5: Bilingual Chorus Swell (41.00s -> 49.60s)
  swellSceneStart: 1230,
  swellStart: Math.round(SWELL_START_SEC * FPS), // 1239 (41.30s)
  swellLine2: Math.round((SWELL_START_SEC + 3.82) * FPS), // 1354 ("You better run...")
  swellEnd: Math.round(SWELL_END_SEC * FPS), // 1482 (49.40s)
  swellSceneEnd: 1492,

  // Scene 6: Closing + Clean Loop Return to Frame 0 (49.30s -> 55.50s)
  closeStart: 1480,
  closeReturnStart: 1605,
  closeReturnFull: 1650,
} as const;

// On-screen cards mirroring `## On-Screen Cards` in script.md (<=6 words, IG_SAFE)
const ON_SCREEN_CARDS: readonly OnScreenCardItem[] = [
  {
    from: 0,
    duration: 92,
    variant: 'hook',
    kicker: 'FOSTER THE PEOPLE · 2010',
    text: 'NO DICE LO QUE CREES',
    y: IG_SAFE.top + 8,
  },
  {
    from: CUE.trapStart + 10,
    duration: 145,
    variant: 'beat',
    kicker: 'MARK FOSTER',
    text: 'ESCRITA EN 5 HORAS',
    y: IG_SAFE.top + 8,
  },
  {
    from: CUE.kicksTranslate - 12,
    duration: 90,
    variant: 'beat',
    kicker: 'EN INGLÉS CALLEJERO',
    text: '"KICKS" = TENIS DE MODA',
    y: IG_SAFE.top + 8,
  },
  {
    from: CUE.kicksWarning,
    duration: 86,
    variant: 'beat',
    kicker: 'EL CORO REAL',
    text: 'NO ES UNA FIESTA',
    accent: COLORS.danger,
    y: IG_SAFE.top + 8,
  },
];

// Camera keyframes locked to SAFE_PIVOT (490, 680) within MOTION_LIMITS
const CAM = [
  { f: 0, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: CUE.hookEnd, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 6, z: 1.012 },
  { f: CUE.summerShadow, x: SAFE_PIVOT.x + 3, y: SAFE_PIVOT.y - 4, z: 1.018 },
  { f: CUE.trapStart, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.006 },
  { f: CUE.trapCrack, x: SAFE_PIVOT.x - 3, y: SAFE_PIVOT.y - 8, z: 1.02 },
  { f: CUE.kicksStart, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: CUE.kicksWarning, x: SAFE_PIVOT.x + 3, y: SAFE_PIVOT.y - 10, z: MOTION_LIMITS.maxZoom },
  { f: CUE.swellStart, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.008 },
  { f: CUE.swellLine2, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 9, z: MOTION_LIMITS.maxZoom },
  { f: CUE.swellEnd, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.006 },
  { f: CUE.closeReturnFull, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: TOTAL_FRAMES - 1, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
];

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox12PumpedUpKicks: React.FC = () => {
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
          top: 196,
          left: IG_SAFE.left,
          width: IG_SAFE.width,
          height: 3,
          backgroundColor: 'rgba(30, 58, 68, 0.72)',
          borderRadius: 999,
          overflow: 'hidden',
          zIndex: 25,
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
        {/* SCENE 1: HOOK — VINYL COVER + BOUNCY GOLDEN BASSLINE */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook globalFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: SUMMER 2010 — BRIGHT RADIO WAVE STAINED BY SHADOW */}
        <Sequence from={CUE.summerStart} durationInFrames={CUE.summerEnd - CUE.summerStart}>
          <SceneSummer globalFrame={frame} opacity={sceneOpacity(CUE.summerStart, CUE.summerEnd)} />
        </Sequence>

        {/* SCENE 3: 5 HOURS — DIAGONAL BRIGHT/DARK SPLIT + STUDIO DESK */}
        <Sequence from={CUE.trapStart} durationInFrames={CUE.trapEnd - CUE.trapStart}>
          <SceneTrap globalFrame={frame} opacity={sceneOpacity(CUE.trapStart, CUE.trapEnd)} />
        </Sequence>

        {/* SCENE 4: ROBERT & PUMPED UP KICKS — SNEAKERS CUTOUT + WARNING */}
        <Sequence from={CUE.kicksStart} durationInFrames={CUE.kicksEnd - CUE.kicksStart}>
          <SceneKicks globalFrame={frame} opacity={sceneOpacity(CUE.kicksStart, CUE.kicksEnd)} />
        </Sequence>

        {/* SCENE 5: BILINGUAL CHORUS SWELL — ALIGNED TO SONG.MP3 */}
        <Sequence from={CUE.swellSceneStart} durationInFrames={CUE.swellSceneEnd - CUE.swellSceneStart}>
          <SceneSwell globalFrame={frame} opacity={sceneOpacity(CUE.swellSceneStart, CUE.swellSceneEnd)} />
        </Sequence>

        {/* SCENE 6: CLOSING + CLEAN LOOP RETURN TO FRAME 0 */}
        <Sequence from={CUE.closeStart} durationInFrames={TOTAL_FRAMES - CUE.closeStart}>
          <SceneClose globalFrame={frame} opacity={sceneOpacity(CUE.closeStart, TOTAL_FRAMES)} />
        </Sequence>
      </CollageBoard>

      {/* Safe-zone ig-reel On-Screen Cards (Frame-0 hook + mid-video punches) */}
      <OnScreenTrack cards={ON_SCREEN_CARDS} />

      {/* Word-synced VO captions at y = 1280 (hidden during sung swell) */}
      {frame < CUE.swellStart || frame > CUE.swellEnd ? <Captions lines={VO} y={1280} /> : null}
    </AbsoluteFill>
  );
};

// =============================================================================
// BESPOKE SVG HELPERS (this video's visual metaphor: bright pop wave vs dark crack)
// =============================================================================
const BouncyBassWaveSVG: React.FC<{
  frame: number;
  width: number;
  height: number;
  darkness: number; // 0 = warm sunlit pop, 1 = dark ominous undercurrent
}> = ({ frame, width, height, darkness }) => {
  const segs = 36;
  const midY = height * 0.52;
  let dBright = `M 0 ${midY.toFixed(1)}`;
  let dShadow = `M 0 ${midY.toFixed(1)}`;

  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const x = t * width;
    const env = Math.sin(t * Math.PI);
    // Iconic bouncy 128bpm bassline groove
    const bounce = Math.sin(t * Math.PI * 6 - frame * 0.22) * (18 + (1 - darkness) * 12) * env;
    const whistle = Math.sin(t * Math.PI * 10 + frame * 0.34) * 8 * env * (1 - darkness * 0.5);
    const jagged = darkness > 0.15 ? Math.sin(i * 3.1 + frame * 0.45) * darkness * 18 * env : 0;
    dBright += ` L ${x.toFixed(1)} ${(midY + bounce + whistle).toFixed(1)}`;
    dShadow += ` L ${x.toFixed(1)} ${(midY + bounce * 0.6 + jagged + darkness * 16).toFixed(1)}`;
  }

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      {/* Soft whistle arc */}
      <path d={dBright} fill="none" stroke={COLORS.primary} strokeWidth={4} strokeOpacity={0.92 - darkness * 0.35} strokeLinecap="round" />
      {/* Dark shadow wave creeping underneath */}
      <path
        d={dShadow}
        fill="none"
        stroke={darkness > 0.45 ? COLORS.danger : COLORS.secondary}
        strokeWidth={3.2}
        strokeOpacity={0.28 + darkness * 0.72}
        strokeDasharray={darkness > 0.5 ? '10 6' : undefined}
        strokeLinecap="round"
      />
    </svg>
  );
};

// =============================================================================
// SCENE 1: HOOK (0 -> 3.3s) — <OnScreenCard /> sits cleanly at top of IG_SAFE,
// Vinyl + Song identity + Bouncy bassline sit below it with zero overlap.
// =============================================================================
const SceneHook: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;
  const darkness = interpolate(globalFrame, [0, CUE.hookFlip, CUE.hookEnd], [0.05, 0.25, 0.5], CLAMP);

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Reserve top 148px for the Frame-0 OnScreenCard ("NO DICE LO QUE CREES") */}
      <div
        style={{
          marginTop: 162,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <AlbumVinylCover
          src={COVER}
          size={390}
          vinylPeek={116}
          cornerTag="TORCHES · 2011"
          spinSpeed={0.85}
          localFrame={globalFrame}
        />

        {/* Song title + subtle subtitle */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            transform: `translateY(${driftY}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 64,
              lineHeight: 1.02,
              color: COLORS.textPrimary,
              letterSpacing: -0.6,
              textAlign: 'center',
            }}
          >
            Pumped Up Kicks
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              letterSpacing: 2.2,
              color: COLORS.textSecondary,
              textTransform: 'uppercase',
            }}
          >
            FOSTER THE PEOPLE · 128 BPM
          </div>
        </div>

        {/* Iconic bouncing bassline + whistle waveform */}
        <div
          style={{
            width: '100%',
            padding: '18px 24px',
            borderRadius: RADIUS.card,
            backgroundColor: 'rgba(17, 40, 48, 0.78)',
            border: `1px solid ${COLORS.border}`,
            boxShadow: SHADOW.soft,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: FONT_MONO,
              fontSize: 14,
              letterSpacing: 1.5,
              color: COLORS.primary,
              marginBottom: 8,
            }}
          >
            <span>MELODÍA: POP DE VERANO</span>
            <span style={{ color: COLORS.danger }}>LETRA: ???</span>
          </div>
          <BouncyBassWaveSVG frame={globalFrame} width={742} height={86} darkness={darkness} />
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 2: SUMMER 2010 — Vintage summer radio photo + shadow stain rising
// =============================================================================
const SceneSummer: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const local = globalFrame - CUE.summerStart;
  const enterY = interpolate(local, [0, 18], [32, 0], { ...CLAMP, easing: EASINGS.easeOut });
  const shadowRise = interpolate(globalFrame, [CUE.summerStart + 60, CUE.summerShadow, CUE.summerEnd - 10], [0, 0.55, 0.85], CLAMP);
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Year kicker */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 18px',
          borderRadius: RADIUS.pill,
          backgroundColor: 'rgba(17, 40, 48, 0.9)',
          border: `1px solid ${COLORS.primary}`,
          fontFamily: FONT_MONO,
          fontSize: 16,
          letterSpacing: 2,
          color: COLORS.primary,
          marginTop: 12,
        }}
      >
        <span>VERANO 2010 · RADIO & PLAYLISTS</span>
      </div>

      {/* Archival 35mm summer radio frame (never 100% full-bleed) */}
      <div
        style={{
          marginTop: 26,
          position: 'relative',
          borderRadius: RADIUS.card,
          padding: 14,
          backgroundColor: '#F2EDE2',
          boxShadow: SHADOW.card,
          transform: `translateY(${enterY + driftY}px) rotate(-1.2deg)`,
        }}
      >
        <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', height: 470 }}>
          <Img
            src={RADIO}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: `brightness(${1 - shadowRise * 0.28}) contrast(${1 + shadowRise * 0.14})`,
            }}
          />
          {/* Rising nocturnal shadow veil symbolizing the hidden dark meaning */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(180deg, rgba(9,25,30,0) ${Math.round((1 - shadowRise) * 65)}%, rgba(9,25,30,0.92) 100%)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 22,
              right: 22,
              bottom: 20,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: FONT_MONO,
              fontSize: 16,
              letterSpacing: 1.6,
              color: COLORS.primary,
            }}
          >
            <span>BAJO + SILBIDO · 128 BPM</span>
            <span style={{ color: shadowRise > 0.4 ? COLORS.danger : COLORS.textPrimary }}>
              {shadowRise > 0.4 ? 'SEÑAL OCULTA' : 'FM 2010'}
            </span>
          </div>
        </div>
      </div>

      {/* Live waveform below photo */}
      <div
        style={{
          marginTop: 34,
          padding: '18px 22px',
          borderRadius: RADIUS.panel,
          backgroundColor: 'rgba(17, 40, 48, 0.88)',
          border: `1px solid ${COLORS.border}`,
        }}
      >
        <BouncyBassWaveSVG frame={globalFrame} width={746} height={92} darkness={shadowRise} />
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 3: 5 HOURS / THE TRAP — Diagonal canvas split (Pop vs Shadow) + Studio
// =============================================================================
const SceneTrap: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const local = globalFrame - CUE.trapStart;
  const crackProg = interpolate(globalFrame, [CUE.trapCrack - 10, CUE.trapCrack + 26], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const timerHours = interpolate(local, [12, 130], [0, 5], CLAMP);
  const hh = Math.floor(timerHours);
  const mm = Math.floor((timerHours - hh) * 60);
  const timerStr = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00`;
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  const crackPath = 'M 20 120 L 210 175 L 360 142 L 560 218 L 770 164';
  const crackDraw = evolvePath(crackProg, crackPath);

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Leave top 148px clear for beat card "ESCRITA EN 5 HORAS" */}
      <div style={{ marginTop: 156, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Studio desk archival photo */}
        <div
          style={{
            borderRadius: RADIUS.card,
            padding: 12,
            backgroundColor: '#162F38',
            border: `1px solid ${COLORS.border}`,
            boxShadow: SHADOW.card,
            transform: `translateY(${driftY}px)`,
          }}
        >
          <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', height: 390 }}>
            <Img src={STUDIO} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            {/* Monotonic 5-hour session timer badge */}
            <div
              style={{
                position: 'absolute',
                top: 18,
                right: 18,
                padding: '10px 16px',
                borderRadius: RADIUS.window,
                backgroundColor: 'rgba(9, 25, 30, 0.92)',
                border: `1.5px solid ${COLORS.primary}`,
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 700,
                color: COLORS.primary,
                letterSpacing: 1.5,
              }}
            >
              REC · {timerStr}
            </div>
            <div
              style={{
                position: 'absolute',
                left: 18,
                bottom: 16,
                padding: '6px 14px',
                borderRadius: RADIUS.pill,
                backgroundColor: 'rgba(9, 25, 30, 0.88)',
                fontFamily: FONT_MONO,
                fontSize: 15,
                color: COLORS.textSecondary,
                letterSpacing: 1.4,
              }}
            >
              EX-COMPOSITOR DE JINGLES · MAQUETA EN 5H
            </div>
          </div>
        </div>

        {/* Bespoke visual metaphor: Bright Pop surface cracking into Dark Story */}
        <div
          style={{
            position: 'relative',
            height: 290,
            borderRadius: RADIUS.card,
            overflow: 'hidden',
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            boxShadow: SHADOW.soft,
          }}
        >
          {/* Top bright golden half */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(135deg, rgba(243,211,122,0.24), rgba(90,194,176,0.12))',
              clipPath: 'polygon(0 0, 100% 0, 100% 54%, 0 42%)',
            }}
          />
          {/* Bottom deep nocturnal half */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(9,25,30,0.92), rgba(24,14,22,0.96))',
              clipPath: 'polygon(0 44%, 100% 56%, 100% 100%, 0 100%)',
            }}
          />
          {/* Animated diagonal crack SVG */}
          <svg
            width={IG_SAFE.width}
            height={290}
            viewBox={`0 0 ${IG_SAFE.width} 290`}
            style={{ position: 'absolute', inset: 0 }}
          >
            <path
              d={crackPath}
              fill="none"
              stroke={COLORS.danger}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray={crackDraw.strokeDasharray}
              strokeDashoffset={crackDraw.strokeDashoffset}
            />
          </svg>

          <div
            style={{
              position: 'absolute',
              top: 26,
              left: 26,
              fontFamily: FONT_EDITORIAL,
              fontSize: 34,
              fontWeight: 700,
              color: COLORS.primary,
            }}
          >
            SONIDO: POP LUMINOSO
          </div>
          <div
            style={{
              position: 'absolute',
              bottom: 26,
              right: 26,
              fontFamily: FONT_EDITORIAL,
              fontSize: 34,
              fontWeight: 700,
              color: COLORS.danger,
              opacity: 0.35 + crackProg * 0.65,
            }}
          >
            FONDO: HISTORIA OSCURA
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 4: ROBERT & "PUMPED UP KICKS" — Die-cut sneakers + SketchArrow + Flip
// =============================================================================
const SceneKicks: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const landProg = interpolate(globalFrame, [CUE.kicksStart + 6, CUE.kicksLand], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const arrowProg = interpolate(globalFrame, [CUE.kicksTranslate - 8, CUE.kicksTranslate + 22], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const warnProg = interpolate(globalFrame, [CUE.kicksWarning, CUE.kicksWarning + 20], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  const arrowPath = 'M 52 138 C 72 64, 138 42, 198 76';
  const arrowDraw = evolvePath(arrowProg, arrowPath);

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Reserve top 148px for beat cards ("KICKS" = TENIS DE MODA -> NO ES UNA FIESTA) */}
      <div style={{ marginTop: 158, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        {/* Sneakers cutout stage */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 440,
            borderRadius: RADIUS.card,
            backgroundColor: 'rgba(17, 40, 48, 0.72)',
            border: `1px solid ${warnProg > 0.3 ? COLORS.danger : COLORS.border}`,
            boxShadow: SHADOW.card,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <Img
            src={SNEAKERS}
            style={{
              width: 500,
              height: 'auto',
              transform: `translateY(${(1 - landProg) * -44 + driftY}px) scale(${0.92 + landProg * 0.08}) rotate(-4deg)`,
              filter: 'drop-shadow(0 22px 26px rgba(0,0,0,0.55))',
            }}
          />

          {/* Hand-drawn annotation arrow */}
          <svg
            width={420}
            height={140}
            viewBox="0 0 420 140"
            style={{ position: 'absolute', top: 18, left: 26, pointerEvents: 'none' }}
          >
            <path
              d={arrowPath}
              fill="none"
              stroke={COLORS.primary}
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={arrowDraw.strokeDasharray}
              strokeDashoffset={arrowDraw.strokeDashoffset}
            />
            {arrowProg > 0.85 ? (
              <path
                d="M 182 62 L 200 77 L 180 86"
                fill="none"
                stroke={COLORS.primary}
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={interpolate(arrowProg, [0.85, 1], [0, 1], CLAMP)}
              />
            ) : null}
          </svg>

          {/* Character dossier chip */}
          <div
            style={{
              position: 'absolute',
              bottom: 18,
              left: 22,
              padding: '8px 16px',
              borderRadius: RADIUS.pill,
              backgroundColor: 'rgba(9, 25, 30, 0.92)',
              border: `1px solid ${COLORS.secondary}`,
              fontFamily: FONT_MONO,
              fontSize: 15,
              color: COLORS.secondary,
              letterSpacing: 1.5,
            }}
          >
            NARRADOR: ROBERT · TENIS DE MODA
          </div>
        </div>

        {/* Contrast flip strip: FIESTA (struck through) -> AMENAZA */}
        <div
          style={{
            width: '100%',
            padding: '24px 28px',
            borderRadius: RADIUS.card,
            backgroundColor: 'rgba(17, 40, 48, 0.92)',
            border: `1.5px solid ${warnProg > 0.2 ? COLORS.danger : COLORS.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <span
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 42,
                fontWeight: 700,
                color: COLORS.textSecondary,
                opacity: 1 - warnProg * 0.55,
              }}
            >
              FIESTA
            </span>
            {/* Animated red strike-through line */}
            <div
              style={{
                position: 'absolute',
                left: -6,
                top: '52%',
                width: `${warnProg * 112}%`,
                height: 6,
                backgroundColor: COLORS.danger,
                borderRadius: 4,
                transform: 'rotate(-4deg)',
              }}
            />
          </div>

          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              color: COLORS.primary,
              opacity: warnProg,
            }}
          >
            →
          </div>

          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 44,
              fontWeight: 700,
              color: COLORS.danger,
              opacity: warnProg,
              transform: `scale(${0.92 + warnProg * 0.08})`,
            }}
          >
            AMENAZA
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 5: BILINGUAL CHORUS SWELL — Aligned word-for-word to lyrics.gen.ts
// Follows voice.md §3: Bold Italic Spanish on top, Italic English below.
// =============================================================================
const SceneSwell: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const isLine2 = globalFrame >= CUE.swellLine2;
  const activeLineIdx = isLine2 ? 1 : 0;
  const lineWords = SWELL2_WORDS.filter((w: SongWord) => w.line === activeLineIdx);

  const spanishTop = isLine2
    ? 'Más te vale correr, correr más rápido que mi arma.'
    : 'Todos los demás chicos con tenis de moda.';

  const lineSwapOpacity = isLine2
    ? interpolate(globalFrame, [CUE.swellLine2, CUE.swellLine2 + 8], [0, 1], CLAMP)
    : interpolate(globalFrame, [CUE.swellStart, CUE.swellStart + 10], [0, 1], CLAMP);

  const swellProgress = interpolate(globalFrame, [CUE.swellStart, CUE.swellEnd], [0, 1], CLAMP);

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Compact spinning vinyl header so song identity stays anchored */}
      <div
        style={{
          marginTop: 18,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          padding: '16px 20px',
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(17, 40, 48, 0.88)',
          border: `1px solid ${COLORS.border}`,
        }}
      >
        <AlbumVinylCover src={COVER} size={136} vinylPeek={42} spinSpeed={1.25} idleFloat={false} localFrame={globalFrame} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, letterSpacing: 2, color: COLORS.danger }}>
            ● AUDIO ORIGINAL · CORO (01:03)
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 40, color: COLORS.textPrimary, lineHeight: 1.05 }}>
            Pumped Up Kicks
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, color: COLORS.textSecondary }}>
            Foster the People · 2010
          </div>
        </div>
      </div>

      {/* Bilingual Lyric Card (Bold Italic Spanish top, word-synced Italic English below) */}
      <div
        style={{
          marginTop: 34,
          padding: '38px 30px',
          borderRadius: RADIUS.card,
          backgroundColor: 'rgba(9, 25, 30, 0.94)',
          border: `1.5px solid ${isLine2 ? COLORS.danger : COLORS.primary}`,
          boxShadow: SHADOW.card,
          opacity: lineSwapOpacity,
          display: 'flex',
          flexDirection: 'column',
          gap: 26,
        }}
      >
        {/* Spanish interpreted translation (Bold Italic) */}
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 44,
            fontWeight: 700,
            fontStyle: 'italic',
            lineHeight: 1.18,
            color: COLORS.textPrimary,
          }}
        >
          “{spanishTop}”
        </div>

        <div style={{ height: 1, width: '100%', backgroundColor: COLORS.border }} />

        {/* Original English synced word-by-word to (SWELL_START_SEC + w.relStart) * FPS */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px 12px',
            fontFamily: FONT_EDITORIAL,
            fontSize: 34,
            fontStyle: 'italic',
            lineHeight: 1.3,
          }}
        >
          {lineWords.map((w: SongWord, idx: number) => {
            const wordStartFrame = (SWELL_START_SEC + w.relStart) * FPS;
            const active = globalFrame >= wordStartFrame;
            const color = active ? (w.hl ? COLORS.danger : COLORS.primary) : 'rgba(155, 178, 184, 0.36)';
            return (
              <span
                key={`${w.line}-${idx}`}
                style={{
                  color,
                  fontWeight: active && w.hl ? 700 : 600,
                  transform: active && w.hl ? 'scale(1.06)' : 'scale(1)',
                  display: 'inline-block',
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      </div>

      {/* Bouncy bassline + monotonic swell playhead */}
      <div style={{ marginTop: 28 }}>
        <BouncyBassWaveSVG frame={globalFrame} width={IG_SAFE.width} height={90} darkness={isLine2 ? 0.92 : 0.62} />
        <div
          style={{
            marginTop: 12,
            height: 6,
            borderRadius: 999,
            backgroundColor: 'rgba(30, 58, 68, 0.8)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${swellProgress * 100}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.danger})`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 6: CLOSING + SEAMLESS LOOP RETURN TO FRAME 0
// =============================================================================
const SceneClose: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const returnProg = interpolate(globalFrame, [CUE.closeReturnStart, CUE.closeReturnFull], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeInOut,
  });
  const darkness = interpolate(returnProg, [0, 1], [0.85, 0.05], CLAMP);

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      <div
        style={{
          marginTop: 162,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <AlbumVinylCover
          src={COVER}
          size={390}
          vinylPeek={116}
          cornerTag="TORCHES · 2011"
          spinSpeed={0.85}
          localFrame={globalFrame}
        />

        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 64,
              lineHeight: 1.02,
              color: COLORS.textPrimary,
              letterSpacing: -0.6,
              textAlign: 'center',
            }}
          >
            Pumped Up Kicks
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              letterSpacing: 2.2,
              color: COLORS.textSecondary,
              textTransform: 'uppercase',
            }}
          >
            FOSTER THE PEOPLE · 128 BPM
          </div>
        </div>

        <div
          style={{
            width: '100%',
            padding: '18px 24px',
            borderRadius: RADIUS.card,
            backgroundColor: 'rgba(17, 40, 48, 0.78)',
            border: `1px solid ${COLORS.border}`,
            boxShadow: SHADOW.soft,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: FONT_MONO,
              fontSize: 14,
              letterSpacing: 1.5,
              color: COLORS.primary,
              marginBottom: 8,
            }}
          >
            <span>MELODÍA: POP DE VERANO</span>
            <span style={{ color: COLORS.danger }}>LETRA: ???</span>
          </div>
          <BouncyBassWaveSVG frame={globalFrame} width={742} height={86} darkness={darkness} />
        </div>
      </div>
    </div>
  );
};

export default Vox12PumpedUpKicks;
