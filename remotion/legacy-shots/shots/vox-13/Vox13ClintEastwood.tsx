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
// COMPOSITION CONFIG (50.0s @30fps = 1500 frames, <60s rule)
// =============================================================================
export const compositionConfig = {
  id: 'Vox13ClintEastwood',
  durationInSeconds: 50.0,
  fps: 30,
  width: 1080,
  height: 1920,
};

const FPS = 30;
const TOTAL_FRAMES = 1500;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const layer = (name: string) => staticFile(`projects/vox-13-clint-eastwood/layers/${name}`);
const COVER = layer('cover.jpg');
const OMNICHORD = layer('omnichord_cutout.png');
const MELODICA = layer('melodica_studio.png');
const DRUMS = layer('drum_machine_desk.png');

const STAGE_STYLE: React.CSSProperties = {
  position: 'absolute',
  left: IG_SAFE.left,
  width: IG_SAFE.width,
  top: IG_SAFE.top,
  height: IG_SAFE.bottom - IG_SAFE.top, // 985px inside IG_SAFE
};

const SWELL_START_SEC = 36.5;
const SWELL_END_SEC = SWELL_START_SEC + (SWELL2_META.songEnd - SWELL2_META.songStart); // 42.95s (6.45s)

// =============================================================================
// CUES (GLOBAL frames @30fps — synced to exact ElevenLabs vo.gen.ts word times)
// =============================================================================
const CUE = {
  // Scene 1: Hook (0.00s -> 3.30s)
  hookEnd: 100,

  // Scene 2: Suzuki Omnichord 1981 (3.00s -> 11.80s)
  omniStart: 90,
  omniLand: 132,
  omniArrow: 270, // lands on "Suzuki Omnichord" (9.87s)
  omniEnd: 356,

  // Scene 3: The ROCK 1 Button (11.50s -> 23.20s)
  rockStart: 344,
  rockPress: 476, // "Rock 1." (15.88s)
  rockEnd: 698,

  // Scene 4: 4-Track Console Layering (22.90s -> 36.50s)
  layersStart: 686,
  layerMelodica: 771, // "melódica" (25.69s)
  layerChords: 812, // "acordes" (27.07s)
  layerRap: 870, // "Del" (29.01s)
  layersEnd: 1098,

  // Scene 5: Bilingual Chorus Swell (36.20s -> 43.10s)
  swellSceneStart: 1086,
  swellStart: Math.round(SWELL_START_SEC * FPS), // 1095 (36.50s)
  swellLine2: Math.round((SWELL_START_SEC + 3.42) * FPS), // 1198 ("I got sunshine in a bag.")
  swellEnd: Math.round(SWELL_END_SEC * FPS), // 1289 (42.95s)
  swellSceneEnd: 1296,

  // Scene 6: Closing + Clean Loop Return to Frame 0 (42.85s -> 50.00s)
  closeStart: 1286,
  closeReturnStart: 1445,
  closeReturnFull: 1488,
} as const;

// On-screen cards mirroring `## On-Screen Cards` in script.md (<=6 words, IG_SAFE)
const ON_SCREEN_CARDS: readonly OnScreenCardItem[] = [
  {
    from: 0,
    duration: 90,
    variant: 'hook',
    kicker: 'GORILLAZ · 2001',
    text: 'ERA UN PRESET DE FÁBRICA',
    y: IG_SAFE.top + 8,
  },
  {
    from: CUE.omniStart + 12,
    duration: 145,
    variant: 'beat',
    kicker: 'INSTRUMENTO DE 1981',
    text: 'SUZUKI OMNICHORD',
    y: IG_SAFE.top + 8,
  },
  {
    from: CUE.rockStart + 12,
    duration: 180,
    variant: 'beat',
    kicker: 'UN SOLO BOTÓN',
    text: 'PRESET: ROCK 1',
    accent: COLORS.primary,
    y: IG_SAFE.top + 8,
  },
  {
    from: CUE.layersStart + 12,
    duration: 280,
    variant: 'beat',
    kicker: 'LAS CAPAS ENCIMA',
    text: 'PRESET + MELÓDICA + RAP',
    y: IG_SAFE.top + 8,
  },
];

// Camera keyframes locked to SAFE_PIVOT (490, 680) within MOTION_LIMITS
const CAM = [
  { f: 0, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: CUE.hookEnd, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 6, z: 1.012 },
  { f: CUE.omniArrow, x: SAFE_PIVOT.x + 3, y: SAFE_PIVOT.y - 5, z: 1.018 },
  { f: CUE.rockStart, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.006 },
  { f: CUE.rockPress, x: SAFE_PIVOT.x - 3, y: SAFE_PIVOT.y - 10, z: MOTION_LIMITS.maxZoom },
  { f: CUE.layersStart, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.006 },
  { f: CUE.layerRap, x: SAFE_PIVOT.x + 3, y: SAFE_PIVOT.y - 8, z: 1.02 },
  { f: CUE.swellStart, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.008 },
  { f: CUE.swellLine2, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 9, z: MOTION_LIMITS.maxZoom },
  { f: CUE.swellEnd, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.006 },
  { f: CUE.closeReturnFull, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: TOTAL_FRAMES - 1, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
];

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox13ClintEastwood: React.FC = () => {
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
        {/* SCENE 1: HOOK — GORILLAZ 2001 VINYL + 8-STEP ROCK 1 SEQUENCER */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook globalFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: SUZUKI OMNICHORD 1981 CUTOUT + ARROW */}
        <Sequence from={CUE.omniStart} durationInFrames={CUE.omniEnd - CUE.omniStart}>
          <SceneOmnichord globalFrame={frame} opacity={sceneOpacity(CUE.omniStart, CUE.omniEnd)} />
        </Sequence>

        {/* SCENE 3: TACTILE ROCK 1 BUTTON PRESS + DRUM MACHINE DESK */}
        <Sequence from={CUE.rockStart} durationInFrames={CUE.rockEnd - CUE.rockStart}>
          <SceneRock1 globalFrame={frame} opacity={sceneOpacity(CUE.rockStart, CUE.rockEnd)} />
        </Sequence>

        {/* SCENE 4: 4-TRACK CONSOLE LAYERING (ROCK 1 + MELODICA + CHORDS + RAP) */}
        <Sequence from={CUE.layersStart} durationInFrames={CUE.layersEnd - CUE.layersStart}>
          <SceneLayers globalFrame={frame} opacity={sceneOpacity(CUE.layersStart, CUE.layersEnd)} />
        </Sequence>

        {/* SCENE 5: BILINGUAL CHORUS SWELL — ALIGNED TO SONG.MP3 */}
        <Sequence from={CUE.swellSceneStart} durationInFrames={CUE.swellSceneEnd - CUE.swellSceneStart}>
          <SceneSwell globalFrame={frame} opacity={sceneOpacity(CUE.swellSceneStart, CUE.swellSceneEnd)} />
        </Sequence>

        {/* SCENE 6: CLOSING + SEAMLESS LOOP RETURN TO FRAME 0 */}
        <Sequence from={CUE.closeStart} durationInFrames={TOTAL_FRAMES - CUE.closeStart}>
          <SceneClose globalFrame={frame} opacity={sceneOpacity(CUE.closeStart, TOTAL_FRAMES)} />
        </Sequence>
      </CollageBoard>

      {/* Safe-zone ig-reel On-Screen Cards */}
      <OnScreenTrack cards={ON_SCREEN_CARDS} />

      {/* Word-synced VO captions at y = 1280 (hidden during sung swell) */}
      {frame < CUE.swellStart || frame > CUE.swellEnd ? <Captions lines={VO} y={1280} /> : null}
    </AbsoluteFill>
  );
};

// =============================================================================
// BESPOKE HELPER: 8-STEP OMNICHORD "ROCK 1" RHYTHM SEQUENCER (zero %)
// =============================================================================
const Rock1Sequencer: React.FC<{ frame: number; active: boolean; label?: string }> = ({
  frame,
  active,
  label = 'PRESET: ROCK 1 · 84 BPM',
}) => {
  // Iconic Clint Eastwood boom-bap / Omnichord pattern (8 steps)
  const steps = [
    { hit: true, accent: true, tag: 'KICK' },
    { hit: false, accent: false, tag: 'HH' },
    { hit: true, accent: false, tag: 'SNARE' },
    { hit: false, accent: false, tag: 'HH' },
    { hit: true, accent: true, tag: 'KICK' },
    { hit: true, accent: false, tag: 'KICK' },
    { hit: true, accent: true, tag: 'SNARE' },
    { hit: false, accent: false, tag: 'HH' },
  ];
  const phase = Math.sin(frame * 0.24) * 0.5 + 0.5;
  const activeStep = Math.floor(Math.abs(Math.sin(frame * 0.065) * 7.99));

  return (
    <div
      style={{
        width: '100%',
        padding: '16px 20px',
        borderRadius: RADIUS.card,
        backgroundColor: 'rgba(17, 40, 48, 0.86)',
        border: `1px solid ${active ? COLORS.primary : COLORS.border}`,
        boxShadow: SHADOW.soft,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_MONO,
          fontSize: 14,
          letterSpacing: 1.6,
          color: active ? COLORS.primary : COLORS.textSecondary,
          marginBottom: 12,
        }}
      >
        <span>● {label}</span>
        <span style={{ color: COLORS.secondary }}>{active ? 'ACTIVE LOOP' : 'STANDBY'}</span>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {steps.map((st, idx) => {
          const isLit = active && (idx === activeStep || st.hit);
          const isPlayhead = active && idx === activeStep;
          const barH = isPlayhead ? 42 : st.hit ? 28 + Math.round(phase * 8) : 14;
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                height: 54,
                borderRadius: 8,
                backgroundColor: isPlayhead
                  ? COLORS.primary
                  : isLit
                    ? 'rgba(90, 194, 176, 0.28)'
                    : 'rgba(9, 25, 30, 0.72)',
                border: `1px solid ${isPlayhead ? COLORS.primary : isLit ? COLORS.secondary : COLORS.border}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingBottom: 6,
              }}
            >
              <div
                style={{
                  width: 8,
                  height: Math.min(28, barH - 12),
                  borderRadius: 4,
                  backgroundColor: isPlayhead ? COLORS.background : st.accent ? COLORS.primary : COLORS.secondary,
                  opacity: isLit ? 1 : 0.25,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 1: HOOK (0 -> 3.3s) — Frame-0 OnScreenCard + Gorillaz Vinyl + Sequencer
// =============================================================================
const SceneHook: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Reserve top 154px for Frame-0 OnScreenCard ("ERA UN PRESET DE FÁBRICA") */}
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
          cornerTag="GORILLAZ · 2001"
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
            Clint Eastwood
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
            GORILLAZ · SUZUKI OMNICHORD
          </div>
        </div>

        <Rock1Sequencer frame={globalFrame} active={true} />
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 2: SUZUKI OMNICHORD 1981 — Die-cut synth + hand-drawn arrow
// =============================================================================
const SceneOmnichord: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const landProg = interpolate(globalFrame, [CUE.omniStart + 6, CUE.omniLand], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const arrowProg = interpolate(globalFrame, [CUE.omniArrow - 12, CUE.omniArrow + 22], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  const arrowPath = 'M 640 82 C 618 142, 570 164, 520 144';
  const arrowDraw = evolvePath(arrowProg, arrowPath);

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Leave top 154px clear for beat card "SUZUKI OMNICHORD" */}
      <div style={{ marginTop: 158, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 510,
            borderRadius: RADIUS.card,
            backgroundColor: 'rgba(17, 40, 48, 0.78)',
            border: `1px solid ${COLORS.border}`,
            boxShadow: SHADOW.card,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <Img
            src={OMNICHORD}
            style={{
              width: 520,
              height: 'auto',
              transform: `translateY(${(1 - landProg) * 38 + driftY}px) scale(${0.92 + landProg * 0.08})`,
              filter: 'drop-shadow(0 24px 28px rgba(0,0,0,0.58))',
            }}
          />

          {/* Hand-drawn arrow pointing to the silver strumplate */}
          <svg
            width={IG_SAFE.width}
            height={220}
            viewBox={`0 0 ${IG_SAFE.width} 220`}
            style={{ position: 'absolute', top: 10, left: 0, pointerEvents: 'none' }}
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
                d="M 538 134 L 518 144 L 534 158"
                fill="none"
                stroke={COLORS.primary}
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={interpolate(arrowProg, [0.85, 1], [0, 1], CLAMP)}
              />
            ) : null}
          </svg>

          <div
            style={{
              position: 'absolute',
              top: 22,
              right: 24,
              padding: '8px 14px',
              borderRadius: RADIUS.pill,
              backgroundColor: 'rgba(9, 25, 30, 0.92)',
              border: `1px solid ${COLORS.primary}`,
              fontFamily: FONT_MONO,
              fontSize: 15,
              color: COLORS.primary,
              letterSpacing: 1.4,
            }}
          >
            ARPA ELECTRÓNICA · 1981
          </div>
        </div>

        {/* Spec strip */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '18px 24px',
            borderRadius: RADIUS.panel,
            backgroundColor: 'rgba(17, 40, 48, 0.9)',
            border: `1px solid ${COLORS.border}`,
            fontFamily: FONT_MONO,
            fontSize: 17,
            color: COLORS.textSecondary,
          }}
        >
          <span>MODELO: OM-300</span>
          <span style={{ color: COLORS.secondary }}>DAMON ALBARN · 2001</span>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 3: THE "ROCK 1" BUTTON PRESS — Physical preset switch ignites the beat
// =============================================================================
const SceneRock1: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const pressProg = interpolate(globalFrame, [CUE.rockPress - 8, CUE.rockPress + 10], [0, 1], {
    ...CLAMP,
    easing: EASINGS.easeOut,
  });
  const isPressed = pressProg > 0.45;
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Leave top 154px clear for beat card "PRESET: ROCK 1" */}
      <div style={{ marginTop: 158, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Archival nocturnal producer desk photo */}
        <div
          style={{
            borderRadius: RADIUS.card,
            padding: 12,
            backgroundColor: '#162F38',
            border: `1px solid ${isPressed ? COLORS.primary : COLORS.border}`,
            boxShadow: SHADOW.card,
            transform: `translateY(${driftY}px)`,
          }}
        >
          <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', height: 370 }}>
            <Img src={DRUMS} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(9,25,30,0.12) 0%, rgba(9,25,30,0.82) 100%)',
              }}
            />

            {/* Tactile physical ROCK 1 preset button */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: 28,
                transform: `translateX(-50%) translateY(${pressProg * 6}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '18px 34px',
                borderRadius: 14,
                backgroundColor: isPressed ? COLORS.primary : 'rgba(9, 25, 30, 0.94)',
                border: `2px solid ${COLORS.primary}`,
                boxShadow: isPressed
                  ? '0 0 36px rgba(243, 211, 122, 0.55)'
                  : '0 8px 0 rgba(243, 211, 122, 0.35)',
              }}
            >
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 99,
                  backgroundColor: isPressed ? COLORS.background : COLORS.danger,
                  boxShadow: isPressed ? 'none' : `0 0 12px ${COLORS.danger}`,
                }}
              />
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 30,
                  fontWeight: 700,
                  letterSpacing: 3,
                  color: isPressed ? COLORS.background : COLORS.textPrimary,
                }}
              >
                ROCK 1
              </span>
            </div>
          </div>
        </div>

        {/* Factory rhythm sequencer lights up the moment ROCK 1 is pressed */}
        <Rock1Sequencer
          frame={globalFrame}
          active={isPressed}
          label={isPressed ? 'PRESET DE FÁBRICA ACTIVADO' : 'PRESIONA ROCK 1'}
        />
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 4: 4-TRACK CONSOLE LAYERING — Preset + Melodica + Chords + Del Rap
// =============================================================================
const SceneLayers: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

  const tracks = [
    { id: '01', name: 'ROCK 1 · PRESET OMNICHORD', start: CUE.layersStart, color: COLORS.primary },
    { id: '02', name: 'MELÓDICA SOMBRÍA', start: CUE.layerMelodica, color: COLORS.secondary },
    { id: '03', name: 'ACORDES OSCUROS (Eb m)', start: CUE.layerChords, color: COLORS.secondary },
    { id: '04', name: 'DEL THE FUNKY HOMOSAPIEN (RAP)', start: CUE.layerRap, color: COLORS.danger },
  ];

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
      {/* Leave top 154px clear for beat card "PRESET + MELÓDICA + RAP" */}
      <div style={{ marginTop: 158, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Melodica studio photo */}
        <div
          style={{
            borderRadius: RADIUS.card,
            padding: 10,
            backgroundColor: '#162F38',
            border: `1px solid ${COLORS.border}`,
            boxShadow: SHADOW.card,
            transform: `translateY(${driftY}px)`,
          }}
        >
          <div style={{ borderRadius: 10, overflow: 'hidden', height: 290 }}>
            <Img src={MELODICA} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>

        {/* 4-track vertical mixer stack */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {tracks.map((tr) => {
            const prog = interpolate(globalFrame, [tr.start, tr.start + 14], [0, 1], {
              ...CLAMP,
              easing: EASINGS.easeOut,
            });
            const on = prog > 0.25;
            return (
              <div
                key={tr.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 20px',
                  borderRadius: RADIUS.panel,
                  backgroundColor: on ? 'rgba(17, 40, 48, 0.94)' : 'rgba(9, 25, 30, 0.65)',
                  border: `1.5px solid ${on ? tr.color : COLORS.border}`,
                  opacity: 0.35 + prog * 0.65,
                  transform: `translateX(${(1 - prog) * -14}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 16,
                      fontWeight: 700,
                      color: on ? tr.color : COLORS.textSecondary,
                    }}
                  >
                    {tr.id}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontSize: 22,
                      fontWeight: 700,
                      color: COLORS.textPrimary,
                    }}
                  >
                    {tr.name}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 14,
                    fontWeight: 700,
                    color: on ? tr.color : COLORS.textSecondary,
                  }}
                >
                  {on ? '● ON' : 'OFF'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 5: BILINGUAL CHORUS SWELL — Aligned word-for-word to lyrics.gen.ts
// =============================================================================
const SceneSwell: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const isLine2 = globalFrame >= CUE.swellLine2;
  const activeLineIdx = isLine2 ? 1 : 0;
  const lineWords = SWELL2_WORDS.filter((w: SongWord) => w.line === activeLineIdx);

  const spanishTop = isLine2 ? 'Traigo luz de sol en una bolsa.' : 'No estoy feliz, me siento bien.';
  const lineSwapOpacity = isLine2
    ? interpolate(globalFrame, [CUE.swellLine2, CUE.swellLine2 + 8], [0, 1], CLAMP)
    : interpolate(globalFrame, [CUE.swellStart, CUE.swellStart + 10], [0, 1], CLAMP);
  const swellProgress = interpolate(globalFrame, [CUE.swellStart, CUE.swellEnd], [0, 1], CLAMP);

  return (
    <div style={{ ...STAGE_STYLE, opacity }}>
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
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, letterSpacing: 2, color: COLORS.primary }}>
            ● AUDIO ORIGINAL · CORO (00:30)
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 40, color: COLORS.textPrimary, lineHeight: 1.05 }}>
            Clint Eastwood
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, color: COLORS.textSecondary }}>
            Gorillaz · 2001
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
          border: `1.5px solid ${COLORS.primary}`,
          boxShadow: SHADOW.card,
          opacity: lineSwapOpacity,
          display: 'flex',
          flexDirection: 'column',
          gap: 26,
        }}
      >
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 46,
            fontWeight: 700,
            fontStyle: 'italic',
            lineHeight: 1.18,
            color: COLORS.textPrimary,
          }}
        >
          “{spanishTop}”
        </div>

        <div style={{ height: 1, width: '100%', backgroundColor: COLORS.border }} />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px 14px',
            fontFamily: FONT_EDITORIAL,
            fontSize: 36,
            fontStyle: 'italic',
            lineHeight: 1.3,
          }}
        >
          {lineWords.map((w: SongWord, idx: number) => {
            const wordStartFrame = (SWELL_START_SEC + w.relStart) * FPS;
            const active = globalFrame >= wordStartFrame;
            const color = active ? (w.hl ? COLORS.primary : COLORS.secondary) : 'rgba(155, 178, 184, 0.36)';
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

      <div style={{ marginTop: 26 }}>
        <Rock1Sequencer frame={globalFrame} active={true} label="ROCK 1 + MELÓDICA + CORO" />
        <div
          style={{
            marginTop: 14,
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
              background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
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
  const driftY = Math.sin(globalFrame * 0.024) * MOTION_LIMITS.idleDriftY;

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
          cornerTag="GORILLAZ · 2001"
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
            Clint Eastwood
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
            GORILLAZ · SUZUKI OMNICHORD
          </div>
        </div>

        <Rock1Sequencer frame={globalFrame} active={true} />
      </div>
    </div>
  );
};

export default Vox13ClintEastwood;
