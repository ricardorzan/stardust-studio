import React from 'react';
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { COLORS, MOTION_LIMITS, RADIUS, SAFE_PIVOT, SHADOW } from '../../brand';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO, FONT_SERIF } from '../../fonts';
import { CollageBoard, SketchArrow } from '../../lib/collage';
import {
  AnnotatedLyricNotebook,
  EditorialCard,
  HeroCoverCard,
  MonoChip,
  NocturnalPhoto,
  NowPlayingHeader,
  SAFE_STAGE_BOX,
  STAGE,
  TrackTimelineDeck,
  riseIn,
} from '../_archived_templates/music';
import { Captions, NocturnalBackdrop } from '../../lib/shorts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG (57.5s @30fps = 1725 frames)
// =============================================================================
export const compositionConfig = {
  id: 'Vox6FiveOhFive',
  durationInSeconds: 57.5,
  fps: 30,
  width: 1080,
  height: 1920,
};

const TOTAL_FRAMES = 1725;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const layer = (name: string) => staticFile(`projects/vox-6-505/layers/${name}`);
const COVER = layer('cover.jpg');

// =============================================================================
// CUES (GLOBAL frames @30fps, synced to vo.gen.ts + song-cues.json)
// =============================================================================
const CUE = {
  // Scene 1: Hero Cover + Swell #1 (0.00s -> 10.35s)
  hookStart: 0,
  hookOrgan: 145, // "órgano" (4.83s)
  swell1Start: 230, // 7.65s
  swell1End: 308, // 10.25s
  hookEnd: 311,

  // Scene 2: 1966 Organ Sample & Dm <-> Em Loop (10.26s -> 27.00s)
  organStart: 308,
  organFwn: 383, // "Favourite" (12.78s)
  organOscuro: 472, // "oscuro" (15.73s)
  organSample: 532, // "sample" (17.75s)
  organMorricone: 597, // "El bueno" (19.91s)
  organChords: 747, // "Re menor y Mi menor" (24.93s)
  organEnd: 810,

  // Scene 3: Room 505 & Contained Tension (26.90s -> 43.05s)
  roomStart: 807,
  roomAlex: 863, // "Alex Turner" (28.78s)
  roomUrgencia: 912, // "urgencia" (30.40s)
  roomHotel: 992, // "505" (33.07s)
  roomPareja: 1056, // "pareja" (35.22s)
  roomMinutos: 1114, // "dos minutos" (37.14s)
  roomSilencio: 1175, // "silencio" (39.18s)
  roomDesesperacion: 1220, // "desesperación" (40.68s)
  roomEnd: 1291,

  // Scene 4: Swell #2 — Climax Explosion (42.93s -> 46.96s)
  climaxStart: 1288,
  swell2Start: 1292, // 43.05s
  climaxDrop: 1349, // 44.95s (+1.90s matching song-cues.json drop_ts 149.3)
  swell2End: 1406, // 46.85s
  climaxEnd: 1409,

  // Scene 5: Pure Dynamics on Dm <-> Em (46.86s -> 51.80s)
  dynStart: 1406,
  dynAcordes: 1443, // "acordes" (48.12s)
  dynVolumen: 1473, // "volumen y la guitarra" (49.12s)
  dynEnd: 1554,

  // Scene 6: Closing / Clean Loop to Frame 0 (51.66s -> 57.50s)
  closeStart: 1550,
  closeLoopBlend: 1674, // 55.80s — smooth return to frame 0 visual state
} as const;

// Camera keyframes strictly locked to SAFE_PIVOT (490, 680) within MOTION_LIMITS
const CAM = [
  { f: 0, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: 230, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 6, z: 1.02 },
  { f: 308, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 597, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 8, z: 1.018 },
  { f: 807, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 1056, x: SAFE_PIVOT.x + 2, y: SAFE_PIVOT.y - 6, z: 1.02 },
  { f: 1288, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 1349, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 8, z: MOTION_LIMITS.maxZoom },
  { f: 1406, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.008 },
  { f: 1473, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 5, z: 1.018 },
  { f: 1550, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.01 },
  { f: 1724, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
];

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox6FiveOhFive: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, TOTAL_FRAMES - 1], [0, 1], CLAMP);

  const sceneOpacity = (start: number, end: number, fadeOut = 10) => {
    const enter = start === 0 ? 1 : interpolate(frame, [start, start + 10], [0, 1], CLAMP);
    const exit = end >= TOTAL_FRAMES ? 1 : interpolate(frame, [end - fadeOut, end], [1, 0], CLAMP);
    return Math.min(enter, exit);
  };

  const isHeroScene = frame < CUE.hookEnd - 4 || frame >= CUE.closeStart + 4;
  const headerProps =
    frame < CUE.organStart
      ? { chapterLabel: '01 / 06 · GANCHO', accent: COLORS.primary }
      : frame < CUE.roomStart
        ? { chapterLabel: '02 / 06 · 1966 → 2007', accent: COLORS.primary }
        : frame < CUE.climaxStart
          ? { chapterLabel: '03 / 06 · ROOM 505', accent: COLORS.secondary }
          : frame < CUE.dynStart
            ? {
                chapterLabel: frame >= CUE.climaxDrop ? '04 / 06 · ESTALLIDO' : '04 / 06 · TENSIÓN',
                accent: COLORS.primary,
              }
            : frame < CUE.closeStart
              ? { chapterLabel: '05 / 06 · DINÁMICA', accent: COLORS.secondary }
              : { chapterLabel: '06 / 06 · CIERRE', accent: COLORS.primary };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <NocturnalBackdrop />

      {/* Band A: Top progress bar + persistent mini-cover header (outside CollageBoard) */}
      <NowPlayingHeader
        coverSrc={COVER}
        artist="Arctic Monkeys"
        title="505"
        chapterLabel={headerProps.chapterLabel}
        progress={progress}
        accent={headerProps.accent}
        hideMiniCover={isHeroScene}
      />

      <CollageBoard cam={CAM} pivot={SAFE_PIVOT}>
        {/* SCENE 1: FRAME-0 ALBUM COVER HERO + SWELL #1 (0 -> 311) */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook localFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: 1966 ENNIO MORRICONE SAMPLE & Dm <-> Em LOOP (308 -> 810) */}
        <Sequence from={CUE.organStart} durationInFrames={CUE.organEnd - CUE.organStart}>
          <SceneOrganSample
            localFrame={frame - CUE.organStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.organStart, CUE.organEnd)}
          />
        </Sequence>

        {/* SCENE 3: HOTEL ROOM 505 & CONTAINED TENSION (807 -> 1291) */}
        <Sequence from={CUE.roomStart} durationInFrames={CUE.roomEnd - CUE.roomStart}>
          <SceneRoom505
            localFrame={frame - CUE.roomStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.roomStart, CUE.roomEnd)}
          />
        </Sequence>

        {/* SCENE 4: SWELL #2 — EXPLOSIVE CLIMAX (1288 -> 1409) */}
        <Sequence from={CUE.climaxStart} durationInFrames={CUE.climaxEnd - CUE.climaxStart}>
          <SceneClimax
            localFrame={frame - CUE.climaxStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.climaxStart, CUE.climaxEnd)}
          />
        </Sequence>

        {/* SCENE 5: PURE DYNAMICS ON Dm <-> Em (1406 -> 1554) */}
        <Sequence from={CUE.dynStart} durationInFrames={CUE.dynEnd - CUE.dynStart}>
          <SceneDynamics
            localFrame={frame - CUE.dynStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.dynStart, CUE.dynEnd)}
          />
        </Sequence>

        {/* SCENE 6: CLOSING / CLEAN LOOP TO FRAME 0 (1550 -> 1725) */}
        <Sequence from={CUE.closeStart} durationInFrames={TOTAL_FRAMES - CUE.closeStart}>
          <SceneClosing
            globalFrame={frame}
            opacity={sceneOpacity(CUE.closeStart, TOTAL_FRAMES)}
          />
        </Sequence>
      </CollageBoard>

      {/* Safe-Zone Captions at y = 1280 */}
      <Captions lines={VO} y={STAGE.captionsY} size={46} accent={COLORS.primary} maxWords={4} plate />
    </AbsoluteFill>
  );
};

// =============================================================================
// SCENE 1: FRAME-0 COVER HERO + SWELL #1 (0 -> 311)
// =============================================================================
const SceneHook: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const isSwell = localFrame >= CUE.swell1Start && localFrame <= CUE.swell1End;
  const hookUpdated = localFrame >= CUE.hookOrgan;
  const hookText = hookUpdated
    ? 'Sample de Ennio Morricone · 1966'
    : 'Solo 2 acordes y un órgano de 1966';

  const swellSec = interpolate(localFrame, [CUE.swell1Start, CUE.swell1End], [0.0, 2.6], CLAMP);
  const timecode = isSwell ? `00:0${swellSec.toFixed(1)}` : '00:00.0';

  return (
    <div style={{ opacity }}>
      <HeroCoverCard
        coverSrc={COVER}
        artist="Arctic Monkeys"
        year="2007"
        album="Favourite Worst Nightmare"
        trackLabel="TRACK 12 · 04:13"
        bpmLabel="140 BPM"
        title="505"
        hook={hookText}
        playerLabel={isSwell ? '♪ ÓRGANO DE 1966' : '♪ ESCUCHA EL INICIO'}
        timecode={timecode}
        cornerTag="TRACK 12 · LP"
        splitVinyl
        swellActive={isSwell}
        localFrame={localFrame}
      />
    </div>
  );
};

// =============================================================================
// SCENE 2: 1966 ORGAN SAMPLE & Dm <-> Em OSCILLATION (308 -> 810)
// =============================================================================
const SceneOrganSample: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const isFwn = globalFrame >= CUE.organFwn;
  const isOscuro = globalFrame >= CUE.organOscuro;
  const isSample = globalFrame >= CUE.organSample;
  const isMorricone = globalFrame >= CUE.organMorricone;
  const arrowLocalAt = CUE.organChords - CUE.organStart;
  const chordPhase = Math.floor(localFrame / 36) % 2 === 0;
  const deckHead = interpolate(localFrame, [0, 502], [0.06, 0.34], CLAMP);

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <MonoChip
            label={isMorricone ? 'EL BUENO, EL MALO Y EL FEO · 1966' : 'CIERRE DEL ÁLBUM · 2007'}
            accent={isSample ? COLORS.primary : COLORS.secondary}
          />
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.textSecondary }}>
            Dm ⇄ Em
          </span>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18 }}>
          <NocturnalPhoto
            src={layer('western_organ.png')}
            caption={isOscuro ? 'ÓRGANO ANALÓGICO · 1966' : 'FARFISA · TONO OSCURO'}
            localFrame={localFrame}
            enterAt={0}
            width={490}
            height={325}
            rotate={-1.3}
          />

          <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
            {/* 1966 Ennio Morricone origin card */}
            <div
              style={{
                padding: 20,
                backgroundColor: COLORS.surface,
                border: `1px solid ${isFwn ? COLORS.primary : COLORS.border}`,
                borderRadius: RADIUS.window,
                boxShadow: SHADOW.card,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.primary, letterSpacing: 1.2 }}>
                SAMPLE OCULTO · 1966
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 38, color: COLORS.textPrimary, lineHeight: 1.05, margin: '4px 0' }}>
                Ennio Morricone
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 18, color: COLORS.textSecondary }}>
                Motivo de órgano de cine western
              </div>
            </div>

            {/* Oscillating 2-chord module Dm <-> Em */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: RADIUS.window,
                backgroundColor: 'rgba(9, 25, 30, 0.88)',
                border: `1px solid ${globalFrame >= CUE.organChords ? COLORS.primary : COLORS.border}`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.secondary, marginBottom: 8 }}>
                BUCLE COMPLETO (2 ACORDES)
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 8,
                    textAlign: 'center',
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    fontWeight: 700,
                    backgroundColor: chordPhase ? 'rgba(243, 211, 122, 0.2)' : COLORS.surface,
                    border: `1.5px solid ${chordPhase ? COLORS.primary : COLORS.border}`,
                    color: chordPhase ? COLORS.primary : COLORS.textSecondary,
                  }}
                >
                  Dm
                </div>
                <div
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 8,
                    textAlign: 'center',
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    fontWeight: 700,
                    backgroundColor: !chordPhase ? 'rgba(90, 194, 176, 0.2)' : COLORS.surface,
                    border: `1.5px solid ${!chordPhase ? COLORS.secondary : COLORS.border}`,
                    color: !chordPhase ? COLORS.secondary : COLORS.textSecondary,
                  }}
                >
                  Em
                </div>
              </div>
            </div>
          </div>

          <SketchArrow
            id="organ-chord-arrow"
            d="M 455 245 Q 492 275 524 252"
            vb={{ w: STAGE.innerWidth, h: 350 }}
            at={arrowLocalAt}
            dur={14}
            color={COLORS.primary}
            width={4}
            z={6}
          />
        </div>

        {/* Mid-band lineage strip */}
        <div style={riseIn(globalFrame, CUE.organSample - 8)}>
          <EditorialCard width={STAGE.innerWidth} padding={16}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT_MONO, fontSize: 16 }}>
              <span style={{ color: COLORS.primary, fontWeight: 700 }}>1966 · SENTENCIA DE MORRICONE</span>
              <span style={{ color: COLORS.textSecondary }}>→</span>
              <span style={{ color: COLORS.secondary, fontWeight: 700 }}>2007 · ARCTIC MONKEYS 505</span>
            </div>
          </EditorialCard>
        </div>
      </div>

      {/* Band C: Tape Reels */}
      <TrackTimelineDeck
        title="505 · Bucle hipnótico"
        subtitle="SIN PROGRESIÓN EXTRA"
        timecode="00:18.0"
        skin="tape-reels"
        speedLabel="Dm ⇄ Em · 1966"
        playheadPct={deckHead}
        active={globalFrame >= CUE.organChords}
        localFrame={localFrame}
        sections={[
          { label: '★ ÓRGANO 66', startPct: 0, endPct: 28, active: true, color: COLORS.primary },
          { label: 'VERSO 1', startPct: 28, endPct: 56 },
          { label: 'TENSIÓN', startPct: 56, endPct: 78 },
          { label: 'CLÍMAX', startPct: 78, endPct: 100 },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 3: HOTEL ROOM 505 & CONTAINED TENSION (807 -> 1291)
// =============================================================================
const SceneRoom505: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const showTag = globalFrame >= CUE.roomAlex;
  const hiUrgencia = globalFrame >= CUE.roomUrgencia;
  const arrowLocalAt = CUE.roomHotel - CUE.roomStart;
  const showPareja = globalFrame >= CUE.roomPareja;
  const isSilencio = globalFrame >= CUE.roomSilencio;
  const isDesesperacion = globalFrame >= CUE.roomDesesperacion;

  const tensionPct = interpolate(
    globalFrame,
    [CUE.roomMinutos, CUE.roomEnd],
    [28, 96],
    CLAMP
  );
  const deckHead = interpolate(localFrame, [0, 484], [0.34, 0.64], CLAMP);

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <MonoChip
            label={isDesesperacion ? 'AL BORDE DEL ESTALLIDO' : 'HISTORIA REAL · HABITACIÓN 505'}
            accent={isDesesperacion ? COLORS.primary : COLORS.secondary}
            pulse={isDesesperacion}
          />
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: hiUrgencia ? COLORS.primary : COLORS.textSecondary }}>
            00:00 → 02:29
          </span>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18 }}>
          <NocturnalPhoto
            src={layer('hotel_corridor.png')}
            caption="PASILLO DE HOTEL · MADRUGADA"
            localFrame={localFrame}
            enterAt={0}
            width={490}
            height={325}
            rotate={1.2}
          />

          <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
            {/* Vintage Hotel Key Tag */}
            <div
              style={{
                ...riseIn(globalFrame, CUE.roomAlex - 4),
                padding: 20,
                backgroundColor: COLORS.surface,
                border: `1.5px dashed ${globalFrame >= CUE.roomHotel ? COLORS.primary : COLORS.border}`,
                borderRadius: RADIUS.window,
                boxShadow: SHADOW.card,
                transform: `${riseIn(globalFrame, CUE.roomAlex - 4).transform} rotate(-1.5deg)`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.primary, letterSpacing: 1.3 }}>
                  LLAVE DE HOTEL
                </span>
                <span style={{ width: 12, height: 12, borderRadius: 999, border: `2px solid ${COLORS.primary}` }} />
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 56, color: COLORS.textPrimary, lineHeight: 0.95 }}>
                505
              </div>
              <div style={{ height: 1, backgroundColor: COLORS.border, margin: '8px 0' }} />
              <div style={{ fontFamily: FONT_BODY, fontSize: 18, color: COLORS.textSecondary }}>
                {showPareja ? 'Donde esperaba su pareja' : 'Urgencia real de Alex Turner'}
              </div>
            </div>

            {/* Contained tension meter */}
            <div
              style={{
                padding: '14px 18px',
                borderRadius: RADIUS.window,
                backgroundColor: 'rgba(9, 25, 30, 0.88)',
                border: `1px solid ${isSilencio ? COLORS.primary : COLORS.border}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 14, marginBottom: 8 }}>
                <span style={{ color: COLORS.textSecondary }}>TENSIÓN CONTENIDA</span>
                <span style={{ color: isDesesperacion ? COLORS.primary : COLORS.secondary, fontWeight: 700 }}>
                  {Math.round(tensionPct)}%
                </span>
              </div>
              <div style={{ height: 8, backgroundColor: COLORS.background, borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${tensionPct}%`,
                    height: '100%',
                    background: `linear-gradient(90deg, ${COLORS.secondary}, ${COLORS.primary})`,
                  }}
                />
              </div>
            </div>
          </div>

          {showTag ? (
            <SketchArrow
              id="room-505-arrow"
              d="M 455 155 Q 492 125 524 148"
              vb={{ w: STAGE.innerWidth, h: 350 }}
              at={arrowLocalAt}
              dur={14}
              color={COLORS.primary}
              width={4}
              z={6}
            />
          ) : null}
        </div>

        {/* Mid-band anticipation bar */}
        <div style={riseIn(globalFrame, CUE.roomMinutos - 10)}>
          <EditorialCard width={STAGE.innerWidth} padding={16} borderColor={isDesesperacion ? COLORS.primary : COLORS.border}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT_MONO, fontSize: 16 }}>
              <span style={{ color: COLORS.secondary }}>2+ MINUTOS EN CONTENCIÓN</span>
              <span style={{ color: isDesesperacion ? COLORS.primary : COLORS.textSecondary, fontWeight: 700 }}>
                {isDesesperacion ? '⚡ A PUNTO DE ESTALLAR' : 'AGUANTANDO EL PULSO...'}
              </span>
            </div>
          </EditorialCard>
        </div>
      </div>

      {/* Band C: Waveform restrained before the explosion */}
      <TrackTimelineDeck
        title="Construcción contenida"
        subtitle="SIN EXPLOTAR TODAVÍA"
        timecode="02:27.4"
        skin="waveform"
        playheadPct={deckHead}
        active={false}
        localFrame={localFrame}
        sections={[
          { label: 'ÓRGANO', startPct: 0, endPct: 24 },
          { label: 'VERSO', startPct: 24, endPct: 50 },
          { label: '★ TENSIÓN', startPct: 50, endPct: 76, active: true, color: COLORS.secondary },
          { label: 'CLÍMAX', startPct: 76, endPct: 100 },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 4: SWELL #2 — EXPLOSIVE CLIMAX (1288 -> 1409)
// =============================================================================
const SceneClimax: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const exploded = globalFrame >= CUE.climaxDrop;
  const songSec = interpolate(globalFrame, [CUE.swell2Start, CUE.swell2End], [147.4, 151.2], CLAMP);
  const mm = Math.floor(songSec / 60);
  const ss = (songSec % 60).toFixed(1).padStart(4, '0');
  const deckHead = interpolate(globalFrame, [CUE.swell2Start, CUE.swell2End], [0.64, 0.84], CLAMP);

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <MonoChip
            label={exploded ? '▶ ESTALLIDO · DESESPERACIÓN' : '⚡ A PUNTO DE ROMPER...'}
            accent={exploded ? COLORS.primary : COLORS.secondary}
            pulse
          />
          <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, color: COLORS.primary }}>
            0{mm}:{ss}
          </span>
        </div>

        <AnnotatedLyricNotebook
          sectionLabel="CLÍMAX · CAMBIO DE INTENSIDAD"
          timestampLabel={exploded ? 'EXPLOSIÓN EN VIVO' : '02:29 · SILENCIO PREVIO'}
          localFrame={globalFrame}
          underlineAt={CUE.climaxDrop}
          words={[
            { t: '“But', at: CUE.climaxStart },
            { t: 'I', at: CUE.climaxStart + 4 },
            { t: 'crumble', at: CUE.climaxDrop, hl: true },
            { t: 'completely', at: CUE.climaxDrop + 8, hl: true },
            { t: 'when', at: CUE.climaxDrop + 16 },
            { t: 'you', at: CUE.climaxDrop + 20 },
            { t: 'cry.”', at: CUE.climaxDrop + 24, hl: true },
          ]}
          annotations={[
            {
              label: 'ARMÓNICAMENTE',
              text: 'Sigue exactamente en el mismo bucle Dm ⇄ Em del inicio.',
              at: CUE.climaxStart,
              accent: COLORS.secondary,
            },
            {
              label: 'EN LA MEZCLA',
              text: 'La voz rompe en desesperación y entra la guitarra saturada.',
              at: CUE.climaxDrop,
              accent: COLORS.primary,
            },
          ]}
        />
      </div>

      {/* Band C: Waveform explodes at exact climaxDrop */}
      <TrackTimelineDeck
        title={exploded ? 'Estallido final' : 'Silencio antes del golpe'}
        subtitle="MISMO Dm ⇄ Em"
        timecode={`0${mm}:${ss}`}
        skin="waveform"
        playheadPct={deckHead}
        active={exploded}
        localFrame={localFrame}
        sections={[
          { label: 'ÓRGANO', startPct: 0, endPct: 24 },
          { label: 'VERSO', startPct: 24, endPct: 50 },
          { label: 'TENSIÓN', startPct: 50, endPct: 72 },
          { label: '★ CLÍMAX', startPct: 72, endPct: 100, active: exploded, color: COLORS.primary },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 5: PURE DYNAMICS ON Dm <-> Em (1406 -> 1554)
// =============================================================================
const SceneDynamics: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const hiAcordes = globalFrame >= CUE.dynAcordes;
  const hiVolumen = globalFrame >= CUE.dynVolumen;
  const deckHead = interpolate(localFrame, [0, 148], [0.84, 0.96], CLAMP);

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <MonoChip label="DINÁMICA PURA · SIN CAMBIAR ACORDES" accent={COLORS.primary} />
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.secondary }}>
            140 BPM
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18 }}>
          <NocturnalPhoto
            src={layer('stage_climax.png')}
            caption="GUITARRA Y AMPLIFICADOR"
            localFrame={localFrame}
            enterAt={0}
            width={480}
            height={310}
            rotate={-1.2}
          />

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10 }}>
            <div
              style={{
                padding: '16px 18px',
                borderRadius: RADIUS.window,
                backgroundColor: hiAcordes ? 'rgba(90, 194, 176, 0.14)' : COLORS.surface,
                border: `1.5px solid ${hiAcordes ? COLORS.secondary : COLORS.border}`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.secondary }}>
                ARMONÍA FIJA
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 38, color: COLORS.textPrimary, lineHeight: 1.05 }}>
                Dm ⇄ Em
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 17, color: COLORS.textSecondary, marginTop: 2 }}>
                Cero acordes nuevos
              </div>
            </div>

            <div
              style={{
                padding: '16px 18px',
                borderRadius: RADIUS.window,
                backgroundColor: hiVolumen ? 'rgba(243, 211, 122, 0.18)' : COLORS.surface,
                border: `1.5px solid ${hiVolumen ? COLORS.primary : COLORS.border}`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.primary }}>
                EL SECRETO
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: COLORS.textPrimary }}>
                Volumen + Guitarra
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 17, color: COLORS.textSecondary, marginTop: 2 }}>
                Contraste dinámico extremo
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Band C */}
      <TrackTimelineDeck
        title="505 · Clímax dinámico"
        subtitle="VOLUMEN MÁXIMO"
        timecode="03:45.0"
        skin="waveform"
        playheadPct={deckHead}
        active
        localFrame={localFrame}
        sections={[
          { label: 'ÓRGANO', startPct: 0, endPct: 24 },
          { label: 'VERSO', startPct: 24, endPct: 50 },
          { label: 'TENSIÓN', startPct: 50, endPct: 72 },
          { label: '★ OUTRO', startPct: 72, endPct: 100, active: true, color: COLORS.primary },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 6: CLOSING / CLEAN LOOP TO FRAME 0 (1550 -> 1725)
// =============================================================================
const SceneClosing: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const loopBack = globalFrame >= CUE.closeLoopBlend;
  return (
    <div style={{ opacity }}>
      <HeroCoverCard
        coverSrc={COVER}
        artist="Arctic Monkeys"
        year="2007"
        album="Favourite Worst Nightmare"
        trackLabel="TRACK 12 · 04:13"
        bpmLabel="140 BPM"
        title="505"
        hook={loopBack ? 'Solo 2 acordes y un órgano de 1966' : 'Dos acordes, una puerta de hotel y el clímax perfecto.'}
        playerLabel="♪ ESCUCHA EL INICIO"
        timecode={loopBack ? '00:00.0' : '04:09.0'}
        cornerTag="TRACK 12 · LP"
        splitVinyl
        swellActive={false}
        localFrame={loopBack ? 0 : globalFrame}
      />
    </div>
  );
};

export default Vox6FiveOhFive;
