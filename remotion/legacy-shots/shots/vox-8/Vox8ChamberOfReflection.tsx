import React from 'react';
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { COLORS, EASINGS } from '../../brand';
import { FONT_BODY, FONT_EDITORIAL, FONT_MONO } from '../../fonts';
import {
  ArchivalPhoto,
  CamKey,
  CollageBoard,
  Grain,
  LabelChip,
  Layer,
  RubberStamp,
  SerifStatement,
  SketchArrow,
  VOX,
} from '../../lib/collage';
import { Captions, NocturnalBackdrop } from '../../lib/shorts';
import { AlbumVinylCover } from '../../lib/vinyl';
import { SWELL2_META, SWELL2_WORDS } from './lyrics.gen';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG (64.0s @30fps = 1920 frames)
// Refactored Vox layered-collage short (make-vox + brand.md §9)
// =============================================================================
export const compositionConfig = {
  id: 'Vox8ChamberOfReflection',
  durationInSeconds: 64.0,
  fps: 30,
  width: 1080,
  height: 1920,
};

const W = 1080;
const H = 1920;
const FPS = 30;
const TOTAL_FRAMES = 1920;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const layer = (name: string) => staticFile(`projects/vox-8-chamber-of-reflection/layers/${name}`);

const formatTimecode = (sec: number): string => {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
};

// =============================================================================
// CUES (GLOBAL frames @30fps, synced to vo.gen.ts + lyrics.gen.ts + song-cues.json)
// =============================================================================
const SWELL2_START_SEC = 50.75; // maps to SWELL2_META.songStart (41.18s)
const SWELL2_END_SEC = 55.75; // maps to SWELL2_META.songEnd (46.18s)

const CUE = {
  // Scene 1: Hook + Swell #1 (0.00s -> 9.13s)
  hookMac: 67, // "Mac DeMarco" (2.24s)
  hookCuarto: 121, // "cuarto oscuro" (4.04s)
  hookMasoneria: 154, // "masonería." (5.12s)
  swell1Start: 192, // 6.40s (song 6.80s..9.30s)
  swell1End: 267, // 8.90s
  hookEnd: 274,

  // Scene 2: Masonic Chamber of Reflection (9.00s -> 21.53s)
  chamberStart: 270,
  chamberCandle: 314, // "Cámara de Reflexión" (10.46s)
  chamberSinLuz: 405, // "sin luz" (13.52s)
  chamberSolas: 465, // "se encierra a solas" (15.50s)
  chamberMeditar: 503, // "meditar" (16.78s)
  chamberRenacer: 574, // "renacer" (19.12s)
  chamberEnd: 646,

  // Scene 3: 1975 Japanese Organ Origin (21.40s -> 39.73s)
  japanStart: 642,
  japanSalad: 806, // "Salad Days" (26.88s)
  japanWord: 937, // "The Word II" (31.23s)
  japan1975: 1043, // "1975" (34.76s)
  japanSekito: 1126, // "Shigeo Sekito" (37.54s)
  japanEnd: 1192,

  // Scene 4: Detuned Lo-Fi Tape Trance (39.60s -> 50.77s)
  tranceStart: 1188,
  tranceRalentizo: 1207, // "ralentizó" (40.24s)
  tranceSinte: 1232, // "sintetizador" (41.06s)
  tranceCinta: 1278, // "cinta" (42.61s)
  tranceTrance: 1324, // "trance" (44.13s)
  tranceEncierro: 1440, // "encierro" (48.01s)
  tranceEscucha: 1476, // "Escucha el verso." (49.22s)
  tranceEnd: 1525,

  // Scene 5: Swell #2 — Scribe-aligned Born Again Verse (50.73s -> 55.80s)
  lyricStart: 1522,
  swell2Start: Math.round(SWELL2_START_SEC * FPS), // 1523
  bornAgainHit: Math.round((SWELL2_START_SEC + 3.7) * FPS), // 1634 ("born" relStart=3.70s)
  swell2End: Math.round(SWELL2_END_SEC * FPS), // 1673
  lyricEnd: 1676,

  // Scene 6: Closing Triad + Kinetic Loop to Frame 0 (55.67s -> 64.00s)
  closeStart: 1670,
  closeCuarto: 1679, // "cuarto masónico" (55.96s)
  closeOrgano: 1718, // "órgano japonés" (57.28s)
  closeHimno: 1806, // "himno definitivo" (60.20s)
  closeLoopStart: 1876, // 62.53s — kinetic clear back to Frame 0
} as const;

// =============================================================================
// CAMERA CHOREOGRAPHY — natural canvas center pivot (540, 960), real travel
// =============================================================================
const CAM: CamKey[] = [
  { f: 0, x: 540, y: 960, z: 1.0 },
  { f: 150, x: 525, y: 910, z: 1.08 },
  { f: 255, x: 500, y: 860, z: 1.18 },
  { f: 292, x: 560, y: 900, z: 1.04 },
  { f: 503, x: 495, y: 840, z: 1.24 },
  { f: 625, x: 525, y: 880, z: 1.12 },
  { f: 672, x: 600, y: 910, z: 1.04 },
  { f: 830, x: 430, y: 830, z: 1.2 },
  { f: 985, x: 605, y: 845, z: 1.22 },
  { f: 1140, x: 520, y: 895, z: 1.06 },
  { f: 1210, x: 515, y: 885, z: 1.05 },
  { f: 1320, x: 575, y: 835, z: 1.25 },
  { f: 1485, x: 505, y: 895, z: 1.1 },
  { f: 1532, x: 525, y: 900, z: 1.06 },
  { f: 1645, x: 505, y: 865, z: 1.22 },
  { f: 1690, x: 540, y: 920, z: 1.04 },
  { f: 1840, x: 530, y: 905, z: 1.12 },
  { f: 1919, x: 540, y: 960, z: 1.0 },
];

// Fades a whole scene's layers in/out smoothly
const SceneFade: React.FC<{
  out: number;
  fadeIn?: number;
  fadeOut?: number;
  children: React.ReactNode;
}> = ({ out, fadeIn = 10, fadeOut = 12, children }) => {
  const frame = useCurrentFrame();
  const enter = fadeIn > 0 ? interpolate(frame, [0, fadeIn], [0, 1], CLAMP) : 1;
  const exit = fadeOut > 0 ? interpolate(frame, [out - fadeOut, out], [1, 0], CLAMP) : 1;
  return <div style={{ opacity: Math.min(enter, exit) }}>{children}</div>;
};

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox8ChamberOfReflection: React.FC = () => {
  const frame = useCurrentFrame();
  // Suppress VO captions during Swell #2 so Scribe-synced sung lyrics own the screen
  const showCaptions = frame < CUE.lyricStart || frame >= CUE.closeStart;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <NocturnalBackdrop />

      <CollageBoard cam={CAM}>
        {/* SCENE 1: FRAME-0 COLLAGE HERO + SWELL #1 (0 -> 274) */}
        <Sequence from={0} durationInFrames={CUE.hookEnd} layout="none">
          <SceneFade out={CUE.hookEnd} fadeIn={0} fadeOut={12}>
            {/* Archival Masonic tracing board behind upper right (visible from frame 0) */}
            <ArchivalPhoto
              src={layer('masonic_engraving.jpg')}
              x={735}
              y={455}
              w={370}
              at={0}
              enter="none"
              rotate={5.2}
              depth={0.01}
              treatment="sepia"
              caption="Tablero masónico · s. XIX"
              z={1}
            />

            {/* Primary Frame-0 visual anchor: tilted Salad Days vinyl sleeve */}
            <Layer x={455} y={725} w={540} at={0} enter="none" rotate={-2.8} depth={0.08} z={3}>
              <AlbumVinylCover
                src={layer('cover.jpg')}
                size={410}
                vinylPeek={128}
                cornerTag="SALAD DAYS · 2014"
                spinSpeed={0.8}
              />
            </Layer>

            {/* Bold editorial title at top (fully composed from frame 0) */}
            <SerifStatement
              x={485}
              y={265}
              w={820}
              at={0}
              size={68}
              backing
              hlColor={COLORS.primary}
              words={[{ t: 'Chamber' }, { t: 'of' }, { t: 'Reflection', hl: true }]}
              depth={0.04}
              z={6}
            />

            {/* "Mac DeMarco" -> real Wikimedia live portrait enters from left */}
            <ArchivalPhoto
              src={layer('mac_demarco.jpg')}
              x={255}
              y={995}
              w={295}
              at={CUE.hookMac}
              enter="slide-l"
              rotate={-6.5}
              depth={0.12}
              treatment="none"
              caption="Mac DeMarco"
              z={4}
            />

            {/* "cuarto oscuro" -> candlelit dark chamber lands lower right */}
            <ArchivalPhoto
              src={layer('dark_chamber.png')}
              x={715}
              y={985}
              w={340}
              at={CUE.hookCuarto}
              enter="place"
              rotate={4.2}
              depth={0.11}
              treatment="none"
              caption="Cuarto oscuro"
              z={4}
            />

            {/* "masonería." -> red editorial stamp + hand-drawn connector arrow */}
            <SketchArrow
              id="hook-arrow"
              d="M 555 565 Q 635 510 685 480"
              vb={{ w: W, h: H }}
              at={CUE.hookMasoneria - 6}
              dur={18}
              color={COLORS.primary}
              width={6}
              z={7}
            />
            <RubberStamp
              text="MASONERÍA"
              x={555}
              y={540}
              at={CUE.hookMasoneria}
              size={52}
              rotate={-10}
              color={VOX.red}
              depth={0.06}
              z={8}
            />

            {/* Swell #1 indicator chip */}
            <LabelChip
              x={490}
              y={1140}
              at={CUE.swell1Start}
              text="Escucha el sintetizador inicial"
              kicker="♪ SWELL #1 · 00:06"
              accent={COLORS.primary}
              kickerColor={VOX.inkSoft}
              size={28}
              rotate={-1.2}
              depth={0.05}
              z={9}
            />
          </SceneFade>
        </Sequence>

        {/* SCENE 2: MASONIC CHAMBER OF REFLECTION (270 -> 646) */}
        <Sequence from={CUE.chamberStart} durationInFrames={CUE.chamberEnd - CUE.chamberStart} layout="none">
          <SceneFade out={CUE.chamberEnd - CUE.chamberStart} fadeIn={12} fadeOut={14}>
            {/* Real 19th-century Masonic tracing board engraving */}
            <ArchivalPhoto
              src={layer('masonic_engraving.jpg')}
              x={510}
              y={540}
              w={760}
              at={0}
              enter="place"
              rotate={-2.0}
              depth={-0.02}
              treatment="sepia"
              caption="Grabado masónico · Archivo s. XIX"
              z={1}
            />

            {/* Solitary candlelit chamber print */}
            <ArchivalPhoto
              src={layer('dark_chamber.png')}
              x={560}
              y={915}
              w={540}
              at={CUE.chamberCandle - CUE.chamberStart}
              enter="slide-r"
              rotate={3.2}
              depth={0.11}
              treatment="none"
              caption="Cámara de Reflexión · a solas"
              z={3}
            />

            {/* "sin luz" */}
            <LabelChip
              x={385}
              y={340}
              at={CUE.chamberSinLuz - CUE.chamberStart}
              text="Habitación pequeña y sin luz"
              kicker="RITUAL MASÓNICO"
              accent={COLORS.primary}
              kickerColor={VOX.inkSoft}
              size={28}
              rotate={-2.2}
              depth={0.05}
              z={5}
            />

            {/* Hand-drawn arrow linking tracing board to solitary candle */}
            <SketchArrow
              id="chamber-arrow"
              d="M 410 645 Q 345 775 435 865"
              vb={{ w: W, h: H }}
              at={CUE.chamberSolas - CUE.chamberStart}
              dur={22}
              color={COLORS.primary}
              width={6}
              z={6}
            />

            {/* "meditar" */}
            <LabelChip
              x={515}
              y={1145}
              at={CUE.chamberMeditar - CUE.chamberStart}
              text="Meditar sobre su propia vida"
              kicker="SILENCIO ABSOLUTO"
              accent={COLORS.secondary}
              kickerColor={VOX.teal}
              size={28}
              rotate={1.6}
              depth={0.06}
              z={6}
            />

            {/* "renacer" */}
            <SerifStatement
              x={490}
              y={705}
              w={780}
              at={CUE.chamberRenacer - CUE.chamberStart}
              size={62}
              backing
              hlColor={COLORS.primary}
              words={[{ t: 'Antes' }, { t: 'de' }, { t: 'renacer', hl: true }]}
              depth={0.08}
              z={8}
            />
          </SceneFade>
        </Sequence>

        {/* SCENE 3: 1975 JAPANESE ORGAN ORIGIN (642 -> 1192) */}
        <Sequence from={CUE.japanStart} durationInFrames={CUE.japanEnd - CUE.japanStart} layout="none">
          <SceneFade out={CUE.japanEnd - CUE.japanStart} fadeIn={12} fadeOut={14}>
            {/* Vintage double-manual organ base layer */}
            <ArchivalPhoto
              src={layer('japanese_organ.png')}
              x={535}
              y={815}
              w={740}
              at={0}
              enter="place"
              rotate={1.4}
              depth={0.01}
              treatment="none"
              caption="Órgano electrónico japonés · 1975"
              z={1}
            />

            <LabelChip
              x={385}
              y={325}
              at={12}
              text="El secreto viene de otro mundo"
              kicker="ORIGEN MUSICAL"
              accent={COLORS.secondary}
              kickerColor={VOX.teal}
              size={28}
              rotate={-1.8}
              depth={0.04}
              z={4}
            />

            {/* "Salad Days en 2014" */}
            <ArchivalPhoto
              src={layer('cover.jpg')}
              x={305}
              y={570}
              w={335}
              at={CUE.japanSalad - CUE.japanStart}
              enter="slide-l"
              rotate={-4.5}
              depth={0.08}
              treatment="none"
              caption="Salad Days · 2014"
              z={3}
            />

            {/* "The Word II" -> real 1975 Shigeo Sekito vinyl cover */}
            <ArchivalPhoto
              src={layer('sekito_cover.jpg')}
              x={695}
              y={615}
              w={395}
              at={CUE.japanWord - CUE.japanStart}
              enter="place"
              rotate={4.2}
              depth={0.12}
              treatment="none"
              caption="Shigeo Sekito · Vol. 2 (1975)"
              z={5}
            />

            {/* Dashed route arrow: 1975 Sekito -> 2014 Salad Days */}
            <SketchArrow
              id="japan-route"
              d="M 555 565 Q 495 450 420 515"
              vb={{ w: W, h: H }}
              at={CUE.japanWord - CUE.japanStart + 14}
              dur={26}
              dashed
              color={COLORS.primary}
              width={6}
              z={7}
            />

            {/* "1975" -> red archival stamp */}
            <RubberStamp
              text="1975"
              x={675}
              y={375}
              at={CUE.japan1975 - CUE.japanStart}
              size={68}
              rotate={-11}
              color={VOX.red}
              depth={0.07}
              z={8}
            />

            {/* "Shigeo Sekito" -> backed editorial headline */}
            <SerifStatement
              x={490}
              y={1095}
              w={820}
              at={CUE.japanSekito - CUE.japanStart}
              size={50}
              backing
              hlColor={COLORS.primary}
              words={[{ t: 'The' }, { t: 'Word' }, { t: 'II', hl: true }, { t: '·' }, { t: 'Shigeo' }, { t: 'Sekito' }]}
              depth={0.06}
              z={9}
            />
          </SceneFade>
        </Sequence>

        {/* SCENE 4: LO-FI DETUNED TAPE TRANCE (1188 -> 1525) */}
        <Sequence from={CUE.tranceStart} durationInFrames={CUE.tranceEnd - CUE.tranceStart} layout="none">
          <SceneFade out={CUE.tranceEnd - CUE.tranceStart} fadeIn={12} fadeOut={12}>
            {/* Reel-to-reel analog tape recorder */}
            <ArchivalPhoto
              src={layer('lofi_synth_tape.png')}
              x={535}
              y={685}
              w={760}
              at={0}
              enter="place"
              rotate={-1.8}
              depth={0.02}
              treatment="none"
              caption="Cinta analógica desafinada · 131 BPM"
              z={1}
            />

            {/* "ralentizó" */}
            <LabelChip
              x={380}
              y={330}
              at={CUE.tranceRalentizo - CUE.tranceStart}
              text="01 · Ralentizó la melodía"
              kicker="1975 → CINTA LENTA"
              accent={COLORS.secondary}
              kickerColor={VOX.teal}
              size={28}
              rotate={-2}
              depth={0.05}
              z={5}
            />

            {/* "sintetizador" -> Mac DeMarco real archival portrait */}
            <ArchivalPhoto
              src={layer('mac_demarco.jpg')}
              x={275}
              y={990}
              w={305}
              at={CUE.tranceSinte - CUE.tranceStart}
              enter="slide-l"
              rotate={-5.2}
              depth={0.11}
              treatment="sepia"
              caption="Mac DeMarco"
              z={4}
            />

            {/* "cinta" */}
            <LabelChip
              x={625}
              y={990}
              at={CUE.tranceCinta - CUE.tranceStart}
              text="02 · Sinte desafinado"
              kicker="MODULACIÓN LO-FI"
              accent={COLORS.primary}
              kickerColor={VOX.inkSoft}
              size={28}
              rotate={2.2}
              depth={0.07}
              z={6}
            />

            {/* "trance" -> connector arrow */}
            <SketchArrow
              id="tape-arrow"
              d="M 385 910 Q 455 835 520 795"
              vb={{ w: W, h: H }}
              at={CUE.tranceTrance - CUE.tranceStart}
              dur={20}
              color={COLORS.secondary}
              width={6}
              z={7}
            />

            {/* "encierro" */}
            <SerifStatement
              x={490}
              y={1145}
              w={780}
              at={CUE.tranceEncierro - CUE.tranceStart}
              size={54}
              backing
              hlColor={COLORS.primary}
              words={[{ t: 'Un' }, { t: 'trance' }, { t: 'solitario', hl: true }]}
              depth={0.06}
              z={8}
            />

            {/* "Escucha el verso." */}
            <LabelChip
              x={510}
              y={440}
              at={CUE.tranceEscucha - CUE.tranceStart}
              text="Escucha el verso →"
              kicker="♪ SWELL #2"
              accent={COLORS.primary}
              kickerColor={VOX.inkSoft}
              size={30}
              rotate={1.2}
              depth={0.09}
              z={9}
            />
          </SceneFade>
        </Sequence>

        {/* SCENE 5: SWELL #2 — REAL-AUDIO-DRIVEN KINETIC SUNG LYRICS (1522 -> 1676) */}
        <Sequence from={CUE.lyricStart} durationInFrames={CUE.lyricEnd - CUE.lyricStart} layout="none">
          <SceneFade out={CUE.lyricEnd - CUE.lyricStart} fadeIn={10} fadeOut={10}>
            <SceneBornAgainLyrics globalFrame={frame} />
          </SceneFade>
        </Sequence>

        {/* SCENE 6: CLOSING TRIAD + KINETIC LOOP TO FRAME 0 (1670 -> 1920) */}
        <Sequence from={CUE.closeStart} durationInFrames={TOTAL_FRAMES - CUE.closeStart} layout="none">
          <SceneClosingTriad globalFrame={frame} />
        </Sequence>
      </CollageBoard>

      {/* Safe-Zone VO Captions (suppressed during Swell #2 sung lyrics) */}
      {showCaptions ? (
        <Captions lines={VO} y={1280} size={46} accent={COLORS.primary} maxWords={4} plate />
      ) : null}

      {/* Subtle nocturnal film grain over everything */}
      <Grain opacity={0.045} />
    </AbsoluteFill>
  );
};

// =============================================================================
// SCENE 5: SWELL #2 — SCRIBE-SYNCED KINETIC SUNG LYRICS
// Every word activates at exact global frame: (SWELL2_START_SEC + relStart) * fps
// =============================================================================
const SceneBornAgainLyrics: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const songSec = interpolate(
    globalFrame,
    [CUE.swell2Start, CUE.swell2End],
    [SWELL2_META.songStart, SWELL2_META.songEnd],
    CLAMP,
  );
  const progressRatio = interpolate(globalFrame, [CUE.swell2Start, CUE.swell2End], [0, 1], CLAMP);

  const line0 = SWELL2_WORDS.filter((w) => w.line === 0);
  const line1 = SWELL2_WORDS.filter((w) => w.line === 1);
  const underlineProg = interpolate(
    globalFrame,
    [CUE.bornAgainHit, CUE.bornAgainHit + 18],
    [0, 1],
    { easing: EASINGS.easeOut, ...CLAMP },
  );

  const renderLine = (words: typeof SWELL2_WORDS, fontSize: number) => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        columnGap: 18,
        rowGap: 12,
      }}
    >
      {words.map((word, idx) => {
        const startF = Math.round((SWELL2_START_SEC + word.relStart) * FPS);
        const endF = Math.round((SWELL2_START_SEC + word.relEnd) * FPS);
        const p = interpolate(globalFrame, [startF, startF + 8], [0, 1], { easing: EASINGS.easeOut, ...CLAMP });
        const isActive = globalFrame >= startF && globalFrame <= endF + 4;
        const isPast = globalFrame > endF + 4;
        const color = word.hl
          ? p > 0.05
            ? COLORS.primary
            : 'rgba(242, 246, 247, 0.22)'
          : isActive
            ? COLORS.primary
            : isPast
              ? COLORS.textPrimary
              : 'rgba(242, 246, 247, 0.25)';

        return (
          <span
            key={`${word.text}-${idx}`}
            style={{
              fontFamily: FONT_EDITORIAL,
              fontWeight: word.hl ? 900 : 700,
              fontSize: word.hl ? fontSize + 10 : fontSize,
              lineHeight: 1.18,
              color,
              opacity: 0.28 + 0.72 * p,
              transform: `translateY(${(1 - p) * 16}px) scale(${isActive ? 1.06 : 1})`,
              textShadow: word.hl
                ? '0 6px 28px rgba(243, 211, 122, 0.45), 0 2px 10px rgba(9, 25, 30, 0.9)'
                : '0 4px 20px rgba(9, 25, 30, 0.85)',
              display: 'inline-block',
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Dim nocturnal candle backdrop for atmosphere */}
      <Layer x={540} y={820} w={860} at={0} enter="fade" dur={14} depth={-0.04} drift={0.4} z={1}>
        <div style={{ opacity: 0.34, filter: 'contrast(1.08) brightness(0.85)' }}>
          <Img src={layer('dark_chamber.png')} style={{ width: '100%', display: 'block', borderRadius: 12 }} />
        </div>
      </Layer>

      {/* Small tilted Masonic engraving reference in upper-right */}
      <ArchivalPhoto
        src={layer('masonic_engraving.jpg')}
        x={755}
        y={420}
        w={290}
        at={4}
        enter="place"
        rotate={6.5}
        depth={0.05}
        treatment="sepia"
        z={2}
      />

      {/* Top-left honest timecode + track readout */}
      <Layer x={315} y={365} w={420} at={0} enter="fade" dur={10} depth={0.03} drift={0.3} z={5}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 18px',
            background: 'rgba(17, 40, 48, 0.86)',
            borderLeft: `4px solid ${COLORS.primary}`,
            boxShadow: '0 8px 24px rgba(4, 14, 18, 0.45)',
          }}
        >
          <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: COLORS.primary }}>
            ♪ {formatTimecode(songSec)}
          </span>
          <span style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 600, letterSpacing: 1.4, color: COLORS.textSecondary }}>
            SALAD DAYS · TRACK 09
          </span>
        </div>
      </Layer>

      {/* Scribe-synced sung lyric centerpiece */}
      <Layer x={490} y={795} w={820} at={0} enter="none" depth={0.08} drift={0.35} z={8}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            padding: '34px 28px',
            background: 'rgba(9, 25, 30, 0.62)',
            borderTop: `2px solid rgba(243, 211, 122, 0.35)`,
            borderBottom: `2px solid rgba(90, 194, 176, 0.3)`,
            boxShadow: '0 20px 50px rgba(4, 12, 16, 0.6)',
          }}
        >
          {renderLine(line0, 62)}
          {renderLine(line1, 68)}

          {/* Organic hand-drawn amber underline beneath "born again" */}
          <svg width="420" height="20" viewBox="0 0 420 20" style={{ marginTop: -10, overflow: 'visible' }}>
            <path
              d="M 16 12 Q 210 3 404 11"
              fill="none"
              stroke={COLORS.primary}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray="400"
              strokeDashoffset={400 * (1 - underlineProg)}
            />
          </svg>

          {/* Honest monotonic audio progress line */}
          <div style={{ width: '78%', height: 4, background: 'rgba(155, 178, 184, 0.22)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ width: `${progressRatio * 100}%`, height: '100%', background: COLORS.primary }} />
          </div>
        </div>
      </Layer>

      {/* Context chip below lyric */}
      <LabelChip
        x={490}
        y={1120}
        at={CUE.bornAgainHit - CUE.lyricStart}
        text="El ritual masónico hecho canción"
        kicker="VOLVER A NACER"
        accent={COLORS.secondary}
        kickerColor={VOX.teal}
        size={26}
        rotate={-1.2}
        depth={0.06}
        z={9}
      />
    </>
  );
};

// =============================================================================
// SCENE 6: CLOSING TRIAD + KINETIC LOOP BACK TO FRAME 0 (no Scene 1 clone)
// =============================================================================
const SceneClosingTriad: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const localFrame = globalFrame - CUE.closeStart;
  const enterOp = interpolate(localFrame, [0, 12], [0, 1], CLAMP);

  // Last 43 frames (f1876..1919): clear the side prints & headline smoothly while
  // the Salad Days vinyl glides to its exact Frame-0 anchor (455, 725) and
  // the Masonic engraving settles into upper-right (735, 455) for a kinetic loop!
  const loopT = interpolate(
    globalFrame,
    [CUE.closeLoopStart, TOTAL_FRAMES - 1],
    [0, 1],
    { easing: Easing.bezier(0.37, 0, 0.63, 1), ...CLAMP },
  );
  const sideOutOp = interpolate(loopT, [0, 0.65], [1, 0], CLAMP);
  const frame0TitleOp = interpolate(loopT, [0.45, 1], [0, 1], CLAMP);

  const vinylX = interpolate(loopT, [0, 1], [470, 455], CLAMP);
  const vinylY = interpolate(loopT, [0, 1], [865, 725], CLAMP);
  const vinylScale = interpolate(loopT, [0, 1], [0.92, 1.0], CLAMP);

  return (
    <div style={{ opacity: enterOp }}>
      {/* Masonic engraving glides back in during the final loop bridge */}
      <div style={{ opacity: frame0TitleOp }}>
        <ArchivalPhoto
          src={layer('masonic_engraving.jpg')}
          x={735}
          y={455}
          w={370}
          at={0}
          enter="none"
          rotate={5.2}
          depth={0.01}
          treatment="sepia"
          caption="Tablero masónico · s. XIX"
          z={1}
        />
      </div>

      {/* Triad left: Masonic dark chamber ("Un cuarto masónico") */}
      <div style={{ opacity: sideOutOp }}>
        <ArchivalPhoto
          src={layer('dark_chamber.png')}
          x={285}
          y={545}
          w={345}
          at={CUE.closeCuarto - CUE.closeStart}
          enter="slide-l"
          rotate={-5.2}
          depth={0.07}
          treatment="none"
          caption="Cuarto masónico"
          z={2}
        />

        {/* Triad right: 1975 Shigeo Sekito cover ("un órgano japonés de 1975") */}
        <ArchivalPhoto
          src={layer('sekito_cover.jpg')}
          x={710}
          y={570}
          w={345}
          at={CUE.closeOrgano - CUE.closeStart}
          enter="slide-r"
          rotate={4.8}
          depth={0.09}
          treatment="none"
          caption="Shigeo Sekito · 1975"
          z={2}
        />

        {/* Closing editorial statement */}
        <SerifStatement
          x={490}
          y={285}
          w={820}
          at={CUE.closeHimno - CUE.closeStart}
          size={56}
          backing
          hlColor={COLORS.primary}
          words={[{ t: 'El' }, { t: 'himno' }, { t: 'de' }, { t: 'la' }, { t: 'soledad', hl: true }]}
          depth={0.04}
          z={6}
        />
      </div>

      {/* Match-cut vinyl anchor ("himno definitivo") -> glides seamlessly to Frame 0 */}
      <Layer x={vinylX} y={vinylY} w={540} at={CUE.closeHimno - CUE.closeStart} enter="place" rotate={-2.8} depth={0.08} z={4}>
        <div style={{ transform: `scale(${vinylScale})`, transformOrigin: 'center center' }}>
          <AlbumVinylCover
            src={layer('cover.jpg')}
            size={410}
            vinylPeek={128}
            cornerTag="SALAD DAYS · 2014"
            spinSpeed={0.8}
          />
        </div>
      </Layer>

      {/* Frame-0 title fades back in on the final bridge so f1919 == f0 */}
      <div style={{ opacity: frame0TitleOp }}>
        <SerifStatement
          x={485}
          y={265}
          w={820}
          at={0}
          size={68}
          backing
          hlColor={COLORS.primary}
          words={[{ t: 'Chamber' }, { t: 'of' }, { t: 'Reflection', hl: true }]}
          depth={0.04}
          z={7}
        />
      </div>
    </div>
  );
};

export default Vox8ChamberOfReflection;
