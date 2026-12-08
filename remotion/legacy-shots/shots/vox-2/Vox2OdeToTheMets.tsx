import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { evolvePath, getLength, getPointAtLength } from '@remotion/paths';
import { COLORS, EASINGS, RADIUS, SHADOW } from '../../brand';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO, FONT_SERIF } from '../../fonts';
import { CollageBoard, SketchArrow } from '../../lib/collage';
import { Captions, NocturnalBackdrop, SAFE } from '../../lib/shorts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Vox2OdeToTheMets',
  durationInSeconds: 58.5,
  fps: 30,
  width: 1080,
  height: 1920,
};

const layer = (name: string) => staticFile(`projects/vox-2-ode-to-the-mets/layers/${name}`);

// =============================================================================
// CUES (GLOBAL frames @30, synced to vo.gen.ts word timestamps)
// =============================================================================
const CUE = {
  // Scene 1: Hook (0.0s -> 4.33s) + Drum Swell #1 (4.40s -> 6.85s)
  hookStart: 0,
  drumSwellStart: 132, // 4.40s
  drumSwellEnd: 206, // 6.85s
  hookEnd: 208,

  // Scene 2: Mets 2016 Playoffs (6.85s -> 16.86s)
  metsStart: 205,
  mets2016: 229, // "2016" 7.64s
  metsEliminated: 312, // "eliminados" 10.40s
  julianIn: 404, // "Julian" 13.48s
  metsEnd: 508,

  // Scene 3: Night Train & Notebook (16.86s -> 27.74s)
  trainStart: 505,
  trainRoute: 535, // "tren" 17.82s
  trainVerses: 620, // "escribió" 20.68s
  trainTime: 758, // "tiempo" 25.26s
  trainEnd: 836,

  // Scene 4: Lyric Anatomy (27.74s -> 38.05s)
  lyricStart: 833,
  lyricQuote: 892, // "Gone" 29.73s
  lyricHighlight: 925, // "old times" 30.84s
  lyricEstadio: 948, // slightly early so box + arrow land as "estadio" hits
  lyricJuventud: 1030,
  lyricEnd: 1145,

  // Scene 5: Studio + "Drums please, Fab" 3.4s Feature (38.05s -> 53.74s)
  studioStart: 1142,
  featureStart: 1233, // 41.10s
  featureEnd: 1335, // 44.50s
  studioNotPlanned: 1372, // "no estaba planeado" 45.74s
  studioFabrizio: 1445, // "en el estudio al baterista Fabrizio Moretti"
  studioEnd: 1612,

  // Scene 6: Closing / Loop (53.74s -> 58.50s)
  closeStart: 1608,
} as const;

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Smooth camera pan/zoom across the board (center-top safe zone)
const CAM = [
  { f: 0, x: 540, y: 960, z: 1 },
  { f: 132, x: 535, y: 950, z: 1.03 },
  { f: 205, x: 540, y: 955, z: 1.01 },
  { f: 340, x: 525, y: 925, z: 1.05 },
  { f: 505, x: 540, y: 955, z: 1.01 },
  { f: 670, x: 555, y: 935, z: 1.05 },
  { f: 833, x: 540, y: 955, z: 1.0 },
  { f: 1010, x: 530, y: 935, z: 1.05 },
  { f: 1142, x: 540, y: 955, z: 1.01 },
  { f: 1290, x: 540, y: 930, z: 1.06 },
  { f: 1490, x: 530, y: 940, z: 1.03 },
  { f: 1608, x: 540, y: 955, z: 1.02 },
  { f: 1754, x: 540, y: 960, z: 1 },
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
  glow?: boolean;
}> = ({ children, width = 840, padding = 32, glow = false }) => (
  <div
    style={{
      width,
      padding,
      backgroundColor: COLORS.surface,
      border: `1px solid ${glow ? COLORS.primary : COLORS.border}`,
      borderRadius: RADIUS.card,
      boxShadow: glow
        ? `${SHADOW.card}, 0 0 36px rgba(243, 211, 122, 0.22)`
        : `${SHADOW.card}, ${SHADOW.glow}`,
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
        backgroundColor: 'rgba(9, 25, 30, 0.82)',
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

// Dark-editorial archival photo print with translucent tape & slow Ken Burns drift
const NocturnalPhoto: React.FC<{
  src: string;
  caption: string;
  localFrame: number;
  enterAt?: number;
  width?: number;
  height?: number;
  rotate?: number;
}> = ({ src, caption, localFrame, enterAt = 0, width = 540, height = 360, rotate = -1.8 }) => {
  const p = interpolate(localFrame, [enterAt, enterAt + 14], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const driftX = Math.sin(localFrame * 0.028) * 4;
  const driftY = Math.cos(localFrame * 0.022) * 3;
  const imgScale = interpolate(localFrame, [enterAt, enterAt + 280], [1.02, 1.1], CLAMP);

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

// Fade + short organic slide (10-18px)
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
export const Vox2OdeToTheMets: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 1754], [0, 1], CLAMP);

  const sceneOpacity = (start: number, end: number, fadeOut = 10) => {
    const enter = start === 0 ? 1 : interpolate(frame, [start, start + 10], [0, 1], CLAMP);
    const exit = end >= 1755 ? 1 : interpolate(frame, [end - fadeOut, end], [1, 0], CLAMP);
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
        {/* SCENE 1: HOOK + DRUM SWELL #1 (0 -> 208) */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook localFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: METS 2016 PLAYOFFS + STADIUM PHOTO + SKETCH ARROW (205 -> 508) */}
        <Sequence from={CUE.metsStart} durationInFrames={CUE.metsEnd - CUE.metsStart}>
          <SceneMets
            localFrame={frame - CUE.metsStart}
            opacity={sceneOpacity(CUE.metsStart, CUE.metsEnd)}
          />
        </Sequence>

        {/* SCENE 3: NIGHT TRAIN PHOTO + ANIMATED 7-TRAIN ROUTE + NOTEBOOK (505 -> 836) */}
        <Sequence from={CUE.trainStart} durationInFrames={CUE.trainEnd - CUE.trainStart}>
          <SceneTrain
            localFrame={frame - CUE.trainStart}
            opacity={sceneOpacity(CUE.trainStart, CUE.trainEnd)}
          />
        </Sequence>

        {/* SCENE 4: LYRIC ANATOMY + WORD-SYNCED QUOTE + SKETCH ARROW (833 -> 1145) */}
        <Sequence from={CUE.lyricStart} durationInFrames={CUE.lyricEnd - CUE.lyricStart}>
          <SceneLyric
            localFrame={frame - CUE.lyricStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.lyricStart, CUE.lyricEnd)}
          />
        </Sequence>

        {/* SCENE 5: STUDIO PHOTO + "DRUMS PLEASE, FAB" 3.4s FEATURE + STAMP (1142 -> 1612) */}
        <Sequence from={CUE.studioStart} durationInFrames={CUE.studioEnd - CUE.studioStart}>
          <SceneStudio
            localFrame={frame - CUE.studioStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.studioStart, CUE.studioEnd)}
          />
        </Sequence>

        {/* SCENE 6: CLOSING / LOOP (1608 -> 1755) */}
        <Sequence from={CUE.closeStart} durationInFrames={1755 - CUE.closeStart}>
          <SceneClosing
            localFrame={frame - CUE.closeStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.closeStart, 1755)}
          />
        </Sequence>
      </CollageBoard>

      {/* Center-top Safe Zone Captions (y = 1280, left = 60, right = 160) */}
      <Captions lines={VO} y={1280} size={48} accent={COLORS.primary} maxWords={4} plate />
    </AbsoluteFill>
  );
};

// =============================================================================
// SCENE 1: HOOK + DRUM SWELL #1 (0 -> 208)
// =============================================================================
const EQ_BARS = [0.45, 0.85, 0.62, 1.0, 0.72, 0.92, 0.54, 0.88, 0.65, 0.96, 0.58, 0.78];

const SceneHook: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const vinylSpin = interpolate(localFrame, [0, 208], [0, 145], CLAMP);
  const swellIn = interpolate(localFrame, [CUE.drumSwellStart - 4, CUE.drumSwellStart + 10], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });
  const isSwell = localFrame >= CUE.drumSwellStart;

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
      <MonoChip label="THE STROKES · 2020" accent={COLORS.secondary} />

      <EditorialCard width={840} padding={38}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, color: COLORS.textSecondary, letterSpacing: 1.4, marginBottom: 12 }}>
              TRACK 09 · THE NEW ABNORMAL
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 92, lineHeight: 0.96, color: COLORS.textPrimary, marginBottom: 18 }}>
              Ode to the Mets
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: COLORS.primary }}>
              Nostalgia nacida de una derrota
            </div>
          </div>

          {/* Spinning dark vinyl record */}
          <svg
            width="180"
            height="180"
            viewBox="0 0 180 180"
            style={{ flexShrink: 0, transform: `rotate(${vinylSpin}deg)` }}
          >
            <circle cx="90" cy="90" r="86" fill="#071216" stroke={COLORS.border} strokeWidth="3" />
            <circle cx="90" cy="90" r="70" fill="none" stroke="rgba(155,178,184,0.16)" strokeWidth="1.5" />
            <circle cx="90" cy="90" r="54" fill="none" stroke="rgba(155,178,184,0.14)" strokeWidth="1.5" />
            <circle cx="90" cy="90" r="32" fill={COLORS.primary} />
            <circle cx="90" cy="90" r="7" fill={COLORS.background} />
            <rect x="87" y="18" width="6" height="16" rx="3" fill={COLORS.secondary} />
          </svg>
        </div>
      </EditorialCard>

      {/* Musical Drum Swell #1 Indicator (4.40s -> 6.85s) */}
      <div
        style={{
          opacity: swellIn,
          transform: `translateY(${(1 - swellIn) * 16}px)`,
        }}
      >
        <EditorialCard width={840} padding={24} glow={isSwell}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
            <MonoChip label="♪ ESCUCHA LA BATERÍA" accent={COLORS.primary} pulse={isSwell} />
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
// SCENE 2: METS 2016 PLAYOFFS + ARCHIVAL STADIUM PHOTO
// =============================================================================
const SceneMets: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const lineProg = interpolate(localFrame, [15, 95], [0, 1], {
    easing: EASINGS.easeInOut,
    ...CLAMP,
  });
  const julianAt = CUE.julianIn - CUE.metsStart;

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip label="OCTUBRE 2016 · CITI FIELD, NY" accent={COLORS.primary} />
      </div>

      {/* Top row: Archival Stadium Photo + Tilted Ticket Stub */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, marginTop: 8 }}>
        <NocturnalPhoto
          src={layer('stadium.png')}
          caption="CITI FIELD · NOCHE"
          localFrame={localFrame}
          enterAt={4}
          width={500}
          height={310}
          rotate={-1.8}
        />

        {/* Vintage dark ticket stub */}
        <div
          style={{
            ...riseIn(localFrame, CUE.metsEliminated - CUE.metsStart),
            width: 310,
            padding: 22,
            backgroundColor: COLORS.surface,
            border: `1px dashed ${COLORS.primary}`,
            borderRadius: RADIUS.window,
            boxShadow: SHADOW.card,
            transform: `${riseIn(localFrame, CUE.metsEliminated - CUE.metsStart).transform} rotate(2.4deg)`,
            marginTop: 32,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.primary, letterSpacing: 1.4 }}>
            NL WILD CARD · 2016
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 44, color: COLORS.textPrimary, margin: '6px 0' }}>
            SF 3 · NYM 0
          </div>
          <div style={{ height: 1, backgroundColor: COLORS.border, margin: '10px 0' }} />
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, color: COLORS.textSecondary }}>
            Eliminados en casa
          </div>
        </div>

        {/* Hand-drawn arrow connecting stadium to Julian's card */}
        <SketchArrow
          id="mets-arrow"
          d="M 280 350 Q 340 435 450 455"
          vb={{ w: 840, h: 520 }}
          at={julianAt - 6}
          dur={18}
          color={COLORS.primary}
          width={5}
          z={6}
        />
      </div>

      {/* Timeline 2016 -> 2020 */}
      <div style={riseIn(localFrame, 12)}>
        <EditorialCard width={840} padding={24}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 20, color: COLORS.textSecondary, marginBottom: 10 }}>
            <span style={{ color: COLORS.primary, fontWeight: 700 }}>2016 · EL PARTIDO</span>
            <span style={{ color: COLORS.secondary }}>2020 · ODE TO THE METS</span>
          </div>
          <div style={{ position: 'relative', height: 6, backgroundColor: COLORS.border, borderRadius: 999 }}>
            <div
              style={{
                width: `${lineProg * 100}%`,
                height: '100%',
                borderRadius: 999,
                background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.secondary})`,
              }}
            />
          </div>
        </EditorialCard>
      </div>

      {/* Julian Casablancas card */}
      <div style={riseIn(localFrame, julianAt)}>
        <EditorialCard width={840} padding={26}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: COLORS.secondary, marginBottom: 4 }}>
                ENTRE EL PÚBLICO
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 34, fontWeight: 700, color: COLORS.textPrimary }}>
                Julian Casablancas
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 22, color: COLORS.textSecondary, marginTop: 2 }}>
                Vocalista de The Strokes viendo caer a su equipo
              </div>
            </div>
            <MonoChip label="TESTIGO" accent={COLORS.primary} />
          </div>
        </EditorialCard>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 3: NIGHT TRAIN PHOTO + ANIMATED ROUTE DOT + NOTEBOOK
// =============================================================================
const ROUTE_D = 'M 36 115 C 190 115, 250 28, 410 38 C 560 48, 630 100, 754 45';

const SceneTrain: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const routeDraw = interpolate(localFrame, [22, 165], [0, 1], {
    easing: EASINGS.easeInOut,
    ...CLAMP,
  });
  const pathState = evolvePath(routeDraw, ROUTE_D);
  const trainPos = getPointAtLength(ROUTE_D, getLength(ROUTE_D) * routeDraw);
  const timeAt = CUE.trainTime - CUE.trainStart;
  const wipe = interpolate(localFrame, [timeAt, timeAt + 24], [0, 100], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip label="TREN NOCTURNO · QUEENS → MANHATTAN" accent={COLORS.secondary} />
      </div>

      {/* Archival Night Subway Photo */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <NocturnalPhoto
          src={layer('subway.png')}
          caption="METRO DE NUEVA YORK · MADRUGADA"
          localFrame={localFrame}
          enterAt={4}
          width={620}
          height={330}
          rotate={1.2}
        />
      </div>

      {/* Moving train dot along NYC subway curve */}
      <div style={riseIn(localFrame, 16)}>
        <EditorialCard width={840} padding={24}>
          <svg width="790" height="145" viewBox="0 0 790 145" style={{ display: 'block' }}>
            <path d={ROUTE_D} fill="none" stroke={COLORS.border} strokeWidth="6" strokeLinecap="round" />
            <path
              d={ROUTE_D}
              fill="none"
              stroke={COLORS.secondary}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={pathState.strokeDasharray}
              strokeDashoffset={pathState.strokeDashoffset}
            />
            <circle cx="36" cy="115" r="8" fill={COLORS.primary} />
            <circle cx="754" cy="45" r="8" fill={COLORS.secondary} />
            {/* Glowing moving train marker */}
            <circle cx={trainPos.x} cy={trainPos.y} r="15" fill={COLORS.primary} opacity={0.28} />
            <circle cx={trainPos.x} cy={trainPos.y} r="8" fill={COLORS.primary} />
          </svg>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 18, color: COLORS.textSecondary }}>
            <span>CITI FIELD</span>
            <span>MEDIANOCHE</span>
            <span>CASA</span>
          </div>
        </EditorialCard>
      </div>

      {/* Notebook card with underline wipe */}
      <div style={riseIn(localFrame, CUE.trainVerses - CUE.trainStart)}>
        <EditorialCard width={840} padding={28}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: COLORS.primary, marginBottom: 8 }}>
            PRIMEROS VERSOS EN EL ANDÉN
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 46, lineHeight: 1.12, color: COLORS.textPrimary }}>
            No hablaba de un partido,
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, color: COLORS.textSecondary, marginTop: 8 }}>
            sino de cómo{' '}
            <span
              style={{
                color: COLORS.textPrimary,
                fontWeight: 600,
                backgroundImage: `linear-gradient(to right, rgba(243, 211, 122, 0.35) ${wipe}%, transparent ${wipe}%)`,
                padding: '2px 6px',
                borderRadius: 6,
              }}
            >
              el tiempo se escapa
            </span>.
          </div>
        </EditorialCard>
      </div>
    </div>
  );
};

// =============================================================================
// SCENE 4: LYRIC ANATOMY + WORD-SYNCED QUOTE + SKETCH ARROW
// =============================================================================
const QUOTE_WORDS: { t: string; atGlobal: number; hl?: boolean }[] = [
  { t: '“Gone', atGlobal: 892 },
  { t: 'now', atGlobal: 902 },
  { t: 'are', atGlobal: 915 },
  { t: 'the', atGlobal: 920 },
  { t: 'old', atGlobal: 925, hl: true },
  { t: 'times.”', atGlobal: 934, hl: true },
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
  const estadioAt = CUE.lyricEstadio - CUE.lyricStart;
  const juventudAt = CUE.lyricJuventud - CUE.lyricStart;

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip label="ANATOMÍA DE LA LETRA" accent={COLORS.primary} />
      </div>

      <EditorialCard width={840} padding={44}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 19, color: COLORS.textSecondary, marginBottom: 18 }}>
          OUTRO · VERSO CENTRAL
        </div>

        <div style={{ fontFamily: FONT_SERIF, fontSize: 82, lineHeight: 1.08, color: COLORS.textPrimary }}>
          {QUOTE_WORDS.map((wd, i) => {
            const p = interpolate(globalFrame, [wd.atGlobal - 4, wd.atGlobal + 8], [0, 1], {
              easing: EASINGS.easeOut,
              ...CLAMP,
            });
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  marginRight: 18,
                  opacity: Math.max(0.18, p),
                  transform: `translateY(${(1 - p) * 14}px)`,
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

        {/* Visual metaphor equation with SketchArrow */}
        <div style={{ position: 'relative', marginTop: 40, paddingTop: 28, borderTop: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={riseIn(localFrame, estadioAt)}>
            <div style={{ padding: '14px 22px', borderRadius: RADIUS.window, backgroundColor: COLORS.background, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.secondary }}>SÍMBOLO</div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 600, color: COLORS.textPrimary }}>
                Estadio vacío
              </div>
            </div>
          </div>

          <SketchArrow
            id="lyric-arrow"
            d="M 255 58 Q 300 22 350 56"
            vb={{ w: 750, h: 120 }}
            at={estadioAt + 14}
            dur={22}
            color={COLORS.primary}
            width={5}
            z={5}
          />

          <div style={riseIn(localFrame, juventudAt)}>
            <div style={{ padding: '14px 22px', borderRadius: RADIUS.window, backgroundColor: COLORS.background, border: `1px solid ${COLORS.primary}` }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.primary }}>SIGNIFICADO</div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 600, color: COLORS.textPrimary }}>
                Juventud que no vuelve
              </div>
            </div>
          </div>
        </div>
      </EditorialCard>
    </div>
  );
};

// =============================================================================
// SCENE 5: STUDIO PHOTO + "DRUMS PLEASE, FAB" 3.4s FEATURE + STAMP
// =============================================================================
const WAVE_BARS = Array.from({ length: 30 }, (_, i) => 22 + Math.abs(Math.sin(i * 0.72)) * 70);

const SceneStudio: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const isFeature = globalFrame >= CUE.featureStart && globalFrame <= CUE.featureEnd;
  const featureSec = interpolate(
    globalFrame,
    [CUE.featureStart, CUE.featureEnd],
    [0, 3.4],
    CLAMP
  );
  const stampAt = CUE.studioNotPlanned - CUE.studioStart;
  const stampP = interpolate(localFrame, [stampAt, stampAt + 10], [0, 1], {
    easing: EASINGS.easeOut,
    ...CLAMP,
  });

  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={riseIn(localFrame, 0)}>
        <MonoChip
          label={isFeature ? '▶ "DRUMS PLEASE, FAB." · TOMA ORIGINAL' : 'DETALLE DE ESTUDIO · 01:41'}
          accent={isFeature ? COLORS.primary : COLORS.secondary}
          pulse={isFeature}
        />
      </div>

      {/* Archival Studio Photo + Angled Stamp */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
        <NocturnalPhoto
          src={layer('studio.png')}
          caption="ESTUDIO ANALÓGICO · TOMA EN VIVO"
          localFrame={localFrame}
          enterAt={4}
          width={620}
          height={340}
          rotate={-1.4}
        />

        {/* Editorial stamp snapping cleanly in upper-right without covering caption */}
        <div
          style={{
            position: 'absolute',
            right: 28,
            top: 18,
            opacity: stampP,
            transform: `rotate(6deg) scale(${interpolate(stampP, [0, 1], [1.22, 1])})`,
            padding: '10px 20px',
            border: `3px solid ${COLORS.primary}`,
            borderRadius: 8,
            backgroundColor: 'rgba(9, 25, 30, 0.92)',
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: 1.5,
            color: COLORS.primary,
            boxShadow: SHADOW.card,
            zIndex: 4,
          }}
        >
          SIN CORTES · MEZCLA FINAL
        </div>
      </div>

      {/* Studio waveform deck card */}
      <EditorialCard width={840} padding={30} glow={isFeature}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 42, color: isFeature ? COLORS.primary : COLORS.textPrimary }}>
            “Drums please, Fab.”
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 22, color: isFeature ? COLORS.primary : COLORS.textSecondary }}>
            {isFeature ? `00:0${featureSec.toFixed(1)}` : '01:41.6'}
          </span>
        </div>

        <div
          style={{
            height: 92,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            backgroundColor: COLORS.background,
            borderRadius: RADIUS.window,
            border: `1px solid ${isFeature ? COLORS.primary : COLORS.border}`,
          }}
        >
          {WAVE_BARS.map((h, i) => {
            const amp = isFeature
              ? 0.45 + 0.55 * Math.abs(Math.sin(globalFrame * 0.48 + i * 0.65))
              : 0.25 + 0.14 * Math.sin(globalFrame * 0.08 + i * 0.5);
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h * amp}%`,
                  borderRadius: 999,
                  backgroundColor: isFeature ? (i % 4 === 0 ? COLORS.secondary : COLORS.primary) : COLORS.muted,
                }}
              />
            );
          })}
        </div>

        <div
          style={{
            ...riseIn(localFrame, CUE.studioFabrizio - CUE.studioStart),
            marginTop: 18,
            fontFamily: FONT_BODY,
            fontSize: 24,
            lineHeight: 1.38,
            color: COLORS.textSecondary,
          }}
        >
          Indicación real al baterista{' '}
          <span style={{ color: COLORS.primary, fontWeight: 600 }}>Fabrizio Moretti</span> que
          decidieron dejar intacta en la mezcla final.
        </div>
      </EditorialCard>
    </div>
  );
};

// =============================================================================
// SCENE 6: CLOSING / LOOP
// =============================================================================
const SceneClosing: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const spin = interpolate(globalFrame, [CUE.closeStart, 1755], [0, 90], CLAMP);
  return (
    <div style={{ ...SAFE_BOX, opacity, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
      <MonoChip label="THE STROKES · ODE TO THE METS" accent={COLORS.secondary} />
      <EditorialCard width={840} padding={40}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
          <div style={{ ...riseIn(localFrame, 0), fontFamily: FONT_SERIF, fontSize: 66, lineHeight: 1.08, color: COLORS.textPrimary, flex: 1 }}>
            Una derrota cualquiera convertida en{' '}
            <span style={{ color: COLORS.primary }}>canción perfecta</span>.
          </div>
          <svg width="130" height="130" viewBox="0 0 180 180" style={{ flexShrink: 0, transform: `rotate(${spin}deg)` }}>
            <circle cx="90" cy="90" r="86" fill="#071216" stroke={COLORS.border} strokeWidth="3" />
            <circle cx="90" cy="90" r="64" fill="none" stroke="rgba(155,178,184,0.16)" strokeWidth="1.5" />
            <circle cx="90" cy="90" r="32" fill={COLORS.primary} />
            <circle cx="90" cy="90" r="7" fill={COLORS.background} />
          </svg>
        </div>
      </EditorialCard>
    </div>
  );
};

export default Vox2OdeToTheMets;
