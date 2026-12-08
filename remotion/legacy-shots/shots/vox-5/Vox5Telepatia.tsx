import React from 'react';
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { COLORS, EASINGS, MOTION_LIMITS, RADIUS, SAFE_PIVOT, SHADOW } from '../../brand';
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
// COMPOSITION CONFIG (56.0s @30fps = 1680 frames)
// =============================================================================
export const compositionConfig = {
  id: 'Vox5Telepatia',
  durationInSeconds: 56.0,
  fps: 30,
  width: 1080,
  height: 1920,
};

const TOTAL_FRAMES = 1680;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const layer = (name: string) => staticFile(`projects/vox-5-telepatia/layers/${name}`);
const COVER = layer('cover.jpg');

// =============================================================================
// CUES (GLOBAL frames @30fps, synced to vo.gen.ts + song-cues.json)
// =============================================================================
const CUE = {
  // Scene 1: Hero Cover + Swell #1 (0.00s -> 7.45s)
  hookStart: 0,
  hookVerse: 69, // "mismo verso" (2.30s)
  swell1Start: 141, // 4.70s
  swell1End: 221, // 7.36s
  hookEnd: 224,

  // Scene 2: Sin Miedo Nocturnal Architecture (7.36s -> 20.20s)
  sinMiedoStart: 221,
  sinMiedoBadges: 285, // "lanzó telepatía" (9.50s)
  sinMiedoMadrugada: 403, // "madrugada" (13.42s)
  sinMiedoMezcle: 476, // "mezcle inglés y español" (15.86s)
  sinMiedoParaQue: 546, // "para qué usa cada idioma" (18.19s)
  sinMiedoEnd: 606,

  // Scene 3: Bilingual Lyric Anatomy (20.10s -> 34.05s)
  lyricStart: 603,
  lyricDistancia: 628, // "distancia física" (20.92s)
  lyricKilometros: 694, // "kilómetros" (23.14s)
  lyricYou: 761, // "You" (25.38s)
  lyricFlight: 794, // "flight away" (26.46s)
  lyricCruza: 874, // "cruza al español" (29.14s)
  lyricMente: 947, // "mente" (31.57s)
  lyricEnd: 1022,

  // Scene 4: Swell #2 — Live Bilingual Switch (33.93s -> 38.00s)
  switchStart: 1018,
  swell2Start: 1022, // 34.05s
  switchDrop: 1076, // 35.85s (+1.80s offset matching song-cues.json switch_ts 40.0)
  swell2End: 1136, // 37.85s
  switchEnd: 1140,

  // Scene 5: Intimacy at 84 BPM (37.90s -> 50.20s)
  bpmStart: 1137,
  bpmContraste: 1199, // "contraste" (39.95s)
  bpmDistancia: 1263, // "distancia real" (42.09s)
  bpmIntimidad: 1340, // "intimidad nocturna" (44.68s)
  bpm84: 1420, // "ochenta y cuatro" (47.35s)
  bpmEnd: 1506,

  // Scene 6: Closing / Clean Loop to Frame 0 (50.06s -> 56.00s)
  closeStart: 1502,
  closeLoopBlend: 1626, // 54.20s — smooth return to frame 0 state
} as const;

// Camera keyframes strictly locked to SAFE_PIVOT (490, 680) within MOTION_LIMITS
const CAM = [
  { f: 0, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: 141, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 6, z: 1.02 },
  { f: 221, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 476, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 8, z: 1.018 },
  { f: 603, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 874, x: SAFE_PIVOT.x + 2, y: SAFE_PIVOT.y - 6, z: 1.02 },
  { f: 1018, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 1076, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 8, z: MOTION_LIMITS.maxZoom },
  { f: 1137, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 1340, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 6, z: 1.018 },
  { f: 1502, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.01 },
  { f: 1679, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
];

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox5Telepatia: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, TOTAL_FRAMES - 1], [0, 1], CLAMP);

  const sceneOpacity = (start: number, end: number, fadeOut = 10) => {
    const enter = start === 0 ? 1 : interpolate(frame, [start, start + 10], [0, 1], CLAMP);
    const exit = end >= TOTAL_FRAMES ? 1 : interpolate(frame, [end - fadeOut, end], [1, 0], CLAMP);
    return Math.min(enter, exit);
  };

  const isHeroScene = frame < CUE.hookEnd - 4 || frame >= CUE.closeStart + 4;
  const headerProps =
    frame < CUE.sinMiedoStart
      ? { chapterLabel: '01 / 06 · GANCHO', accent: COLORS.primary }
      : frame < CUE.lyricStart
        ? { chapterLabel: '02 / 06 · SIN MIEDO', accent: COLORS.secondary }
        : frame < CUE.switchStart
          ? { chapterLabel: '03 / 06 · ANATOMÍA', accent: COLORS.primary }
          : frame < CUE.bpmStart
            ? {
                chapterLabel: frame >= CUE.switchDrop ? '04 / 06 · ESPAÑOL' : '04 / 06 · INGLÉS',
                accent: frame >= CUE.switchDrop ? COLORS.secondary : COLORS.primary,
              }
            : frame < CUE.closeStart
              ? { chapterLabel: '05 / 06 · 84 BPM', accent: COLORS.secondary }
              : { chapterLabel: '06 / 06 · CIERRE', accent: COLORS.primary };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <NocturnalBackdrop />

      {/* Band A: Top progress bar + persistent mini-cover header (outside CollageBoard) */}
      <NowPlayingHeader
        coverSrc={COVER}
        artist="Kali Uchis"
        title="telepatía"
        chapterLabel={headerProps.chapterLabel}
        progress={progress}
        accent={headerProps.accent}
        hideMiniCover={isHeroScene}
      />

      <CollageBoard cam={CAM} pivot={SAFE_PIVOT}>
        {/* SCENE 1: FRAME-0 ALBUM COVER HERO + SWELL #1 (0 -> 224) */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook localFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: SIN MIEDO NOCTURNAL ARCHITECTURE (221 -> 606) */}
        <Sequence from={CUE.sinMiedoStart} durationInFrames={CUE.sinMiedoEnd - CUE.sinMiedoStart}>
          <SceneSinMiedo
            localFrame={frame - CUE.sinMiedoStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.sinMiedoStart, CUE.sinMiedoEnd)}
          />
        </Sequence>

        {/* SCENE 3: BILINGUAL LYRIC ANATOMY (603 -> 1022) */}
        <Sequence from={CUE.lyricStart} durationInFrames={CUE.lyricEnd - CUE.lyricStart}>
          <SceneLyricAnatomy
            localFrame={frame - CUE.lyricStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.lyricStart, CUE.lyricEnd)}
          />
        </Sequence>

        {/* SCENE 4: SWELL #2 — LIVE BILINGUAL SWITCH (1018 -> 1140) */}
        <Sequence from={CUE.switchStart} durationInFrames={CUE.switchEnd - CUE.switchStart}>
          <SceneBilingualSwitch
            localFrame={frame - CUE.switchStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.switchStart, CUE.switchEnd)}
          />
        </Sequence>

        {/* SCENE 5: INTIMACY AT 84 BPM (1137 -> 1506) */}
        <Sequence from={CUE.bpmStart} durationInFrames={CUE.bpmEnd - CUE.bpmStart}>
          <SceneIntimacy84Bpm
            localFrame={frame - CUE.bpmStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.bpmStart, CUE.bpmEnd)}
          />
        </Sequence>

        {/* SCENE 6: CLOSING / CLEAN LOOP TO FRAME 0 (1502 -> 1680) */}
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
// SCENE 1: FRAME-0 COVER HERO + SWELL #1 (0 -> 224)
// =============================================================================
const SceneHook: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const isSwell = localFrame >= CUE.swell1Start && localFrame <= CUE.swell1End;
  const hookSwitched = localFrame >= CUE.hookVerse;
  const hookText = hookSwitched
    ? 'Español e inglés en el mismo verso'
    : 'Dos idiomas en el mismo verso';

  const swellSec = interpolate(localFrame, [CUE.swell1Start, CUE.swell1End], [11.8, 14.4], CLAMP);
  const timecode = isSwell ? `00:${swellSec.toFixed(1).padStart(4, '0')}` : '00:00.0';

  return (
    <div style={{ opacity }}>
      <HeroCoverCard
        coverSrc={COVER}
        artist="Kali Uchis"
        year="2020"
        album="Sin Miedo (del Amor y Otros Demonios) ∞"
        trackLabel="TRACK 08 · 02:40"
        bpmLabel="84 BPM"
        title="telepatía"
        hook={hookText}
        playerLabel={isSwell ? '♪ CORO EN ESPAÑOL' : '♪ ESCUCHA EL INICIO'}
        timecode={timecode}
        cornerTag="SIN MIEDO · LP"
        splitVinyl
        swellActive={isSwell}
        localFrame={localFrame}
      />
    </div>
  );
};

// =============================================================================
// SCENE 2: SIN MIEDO NOCTURNAL ARCHITECTURE (221 -> 606)
// =============================================================================
const SceneSinMiedo: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const showDual = globalFrame >= CUE.sinMiedoBadges;
  const isMadrugada = globalFrame >= CUE.sinMiedoMadrugada;
  const arrowLocalAt = CUE.sinMiedoMezcle - CUE.sinMiedoStart;
  const highlightUse = globalFrame >= CUE.sinMiedoParaQue;
  const deckHead = interpolate(localFrame, [0, 385], [0.08, 0.3], CLAMP);

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 20,
      }}
    >
      {/* Band B */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <MonoChip
            label={highlightUse ? 'BILINGÜISMO CON PROPÓSITO' : 'SIN MIEDO · 2020 · TRACK 08'}
            accent={highlightUse ? COLORS.primary : COLORS.secondary}
          />
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.textSecondary }}>
            84 BPM · Bm
          </span>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18 }}>
          <NocturnalPhoto
            src={layer('night_window.png')}
            caption={isMadrugada ? 'MADRUGADA · 03:00 AM' : 'DISCO NOCTURNO · 2020'}
            localFrame={localFrame}
            enterAt={0}
            width={490}
            height={330}
            rotate={-1.3}
          />

          <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 14, marginTop: 14 }}>
            <div
              style={{
                padding: 20,
                backgroundColor: COLORS.surface,
                border: `1px solid ${isMadrugada ? COLORS.primary : COLORS.border}`,
                borderRadius: RADIUS.window,
                boxShadow: SHADOW.card,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.primary, letterSpacing: 1.2 }}>
                ÁLBUM · 2020
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 40, color: COLORS.textPrimary, lineHeight: 1.04, margin: '4px 0' }}>
                Sin Miedo
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 19, color: COLORS.textSecondary }}>
                R&B y pop nocturno pensado para la madrugada
              </div>
            </div>

            <div
              style={{
                ...riseIn(globalFrame, CUE.sinMiedoBadges),
                padding: '15px 18px',
                borderRadius: RADIUS.window,
                backgroundColor: highlightUse ? 'rgba(90, 194, 176, 0.16)' : 'rgba(9, 25, 30, 0.86)',
                border: `1px solid ${showDual ? COLORS.secondary : COLORS.border}`,
                borderLeft: `4px solid ${COLORS.secondary}`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.secondary }}>
                CÓDIGO DUAL
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: COLORS.textPrimary }}>
                Inglés + Español
              </div>
            </div>
          </div>

          <SketchArrow
            id="sin-miedo-arrow"
            d="M 455 245 Q 495 280 532 252"
            vb={{ w: STAGE.innerWidth, h: 360 }}
            at={arrowLocalAt}
            dur={16}
            color={COLORS.primary}
            width={4}
            z={6}
          />
        </div>

        {/* Mid-band context strip */}
        <div style={riseIn(globalFrame, CUE.sinMiedoMadrugada - 10)}>
          <EditorialCard width={STAGE.innerWidth} padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT_MONO, fontSize: 16 }}>
              <span style={{ color: COLORS.primary, fontWeight: 700 }}>NO ES SOLO ESTÉTICA</span>
              <span style={{ color: COLORS.textSecondary }}>·</span>
              <span style={{ color: COLORS.secondary, fontWeight: 700 }}>CADA IDIOMA CUMPLE UN ROL</span>
            </div>
          </EditorialCard>
        </div>
      </div>

      {/* Band C */}
      <TrackTimelineDeck
        title="telepatía"
        subtitle="ARQUITECTURA"
        timecode="00:14.0"
        skin="oscilloscope"
        playheadPct={deckHead}
        active={highlightUse}
        localFrame={localFrame}
        sections={[
          { label: 'CORO ES', startPct: 0, endPct: 30, active: true, color: COLORS.secondary },
          { label: 'VERSO EN', startPct: 30, endPct: 58 },
          { label: '★ CRUCE', startPct: 58, endPct: 80 },
          { label: 'OUTRO', startPct: 80, endPct: 100 },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 3: BILINGUAL LYRIC ANATOMY (603 -> 1022)
// =============================================================================
const SceneLyricAnatomy: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const showKilometros = globalFrame >= CUE.lyricKilometros;
  const showBridge = globalFrame >= CUE.lyricMente - 12;
  const deckHead = interpolate(localFrame, [0, 419], [0.3, 0.52], CLAMP);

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
          <MonoChip label="ANATOMÍA DEL VERSO · CAMBIO DE IDIOMA" accent={COLORS.primary} />
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: showKilometros ? COLORS.primary : COLORS.textSecondary }}>
            00:38 · VERSO 1
          </span>
        </div>

        <AnnotatedLyricNotebook
          sectionLabel="VERSO 1 · DISTANCIA VS. PIEL"
          timestampLabel={showBridge ? 'SALTO EN VIVO' : 'EN INGLÉS'}
          localFrame={globalFrame}
          underlineAt={CUE.lyricFlight}
          words={[
            { t: '“You', at: CUE.lyricYou },
            { t: 'know', at: CUE.lyricYou + 6 },
            { t: "I'm", at: CUE.lyricYou + 16 },
            { t: 'just', at: CUE.lyricYou + 22 },
            { t: 'a', at: CUE.lyricYou + 29 },
            { t: 'flight', at: CUE.lyricFlight, hl: true },
            { t: 'away.”', at: CUE.lyricFlight + 9, hl: true },
          ]}
          annotations={[
            {
              label: '1 · INGLÉS (DISTANCIA FÍSICA)',
              text: 'Vuelos, avión privado y kilómetros que separan los cuerpos.',
              at: CUE.lyricDistancia,
              accent: COLORS.primary,
            },
            {
              label: '2 · ESPAÑOL (PIEL Y MENTE)',
              text: 'Cruza al español justo al hablar de deseo y conexión íntima.',
              at: CUE.lyricCruza,
              accent: COLORS.secondary,
            },
          ]}
        />

        {/* Bridge line showing the incoming Spanish punchline */}
        <div style={riseIn(globalFrame, CUE.lyricMente - 12)}>
          <EditorialCard width={STAGE.innerWidth} padding={18} borderColor={COLORS.secondary}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.secondary }}>
                LÍNEA SIGUIENTE
              </span>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 32, color: COLORS.textPrimary }}>
                “A kilómetros estamos conectando”
              </span>
            </div>
          </EditorialCard>
        </div>
      </div>

      {/* Band C */}
      <TrackTimelineDeck
        title="Cruce bilingüe"
        subtitle="VERSO → PRE-CORO"
        timecode="00:38.2"
        skin="oscilloscope"
        playheadPct={deckHead}
        active={globalFrame >= CUE.lyricFlight}
        localFrame={localFrame}
        sections={[
          { label: 'CORO ES', startPct: 0, endPct: 26 },
          { label: 'INGLÉS · VUELO', startPct: 26, endPct: 58, active: true, color: COLORS.primary },
          { label: '★ ESPAÑOL', startPct: 58, endPct: 82, color: COLORS.secondary },
          { label: 'OUTRO', startPct: 82, endPct: 100 },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 4: SWELL #2 — LIVE BILINGUAL SWITCH (1018 -> 1140)
// =============================================================================
const SceneBilingualSwitch: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const switched = globalFrame >= CUE.switchDrop;
  const songSec = interpolate(globalFrame, [CUE.swell2Start, CUE.swell2End], [38.2, 42.0], CLAMP);
  const deckHead = interpolate(globalFrame, [CUE.swell2Start, CUE.swell2End], [0.52, 0.72], CLAMP);
  const activeColor = switched ? COLORS.secondary : COLORS.primary;

  return (
    <div
      style={{
        ...SAFE_STAGE_BOX,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 20,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <MonoChip
            label={switched ? '▶ SALTO A ESPAÑOL · EN VIVO' : '♪ INGLÉS · EN VIVO'}
            accent={activeColor}
            pulse
          />
          <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: activeColor }}>
            00:{songSec.toFixed(1).padStart(4, '0')}
          </span>
        </div>

        {/* Photo + Live Dual Language Cards */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18 }}>
          <NocturnalPhoto
            src={layer('night_flight.png')}
            caption="A KILÓMETROS · NOCHE"
            localFrame={localFrame}
            enterAt={0}
            width={455}
            height={315}
            rotate={-1.1}
          />

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                padding: '18px 20px',
                borderRadius: RADIUS.window,
                backgroundColor: switched ? 'rgba(9, 25, 30, 0.65)' : 'rgba(243, 211, 122, 0.16)',
                border: `1.5px solid ${switched ? COLORS.border : COLORS.primary}`,
                opacity: switched ? 0.55 : 1,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.primary }}>
                00:38 · INGLÉS
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 34, color: COLORS.textPrimary, lineHeight: 1.06 }}>
                “Just a flight away”
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 18, color: COLORS.textSecondary, marginTop: 4 }}>
                Distancia física
              </div>
            </div>

            <div
              style={{
                padding: '18px 20px',
                borderRadius: RADIUS.window,
                backgroundColor: switched ? 'rgba(90, 194, 176, 0.22)' : 'rgba(9, 25, 30, 0.7)',
                border: `2px solid ${switched ? COLORS.secondary : COLORS.border}`,
                transform: `scale(${switched ? 1.03 : 0.98})`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.secondary }}>
                00:40 · ESPAÑOL
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 34, color: COLORS.textPrimary, lineHeight: 1.06 }}>
                “A kilómetros conectando”
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 18, color: COLORS.textSecondary, marginTop: 4 }}>
                Conexión mental
              </div>
            </div>
          </div>

          <SketchArrow
            id="switch-arrow"
            d="M 425 140 Q 470 190 500 220"
            vb={{ w: STAGE.innerWidth, h: 340 }}
            at={CUE.switchDrop - CUE.switchStart}
            dur={12}
            color={COLORS.secondary}
            width={4}
            z={6}
          />
        </div>

        {/* Live lyric bar */}
        <EditorialCard width={STAGE.innerWidth} padding={20} borderColor={activeColor}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 36, color: activeColor, lineHeight: 1.08 }}>
              {switched ? '“...A kilómetros estamos conectando”' : '“...You can take a private plane”'}
            </div>
            <MonoChip label={switched ? 'TEAL · INTIMIDAD' : 'ÁMBAR · VUELO'} accent={activeColor} fontSize={15} />
          </div>
        </EditorialCard>
      </div>

      {/* Band C: Oscilloscope flips Amber -> Teal at exact switchDrop */}
      <TrackTimelineDeck
        title={switched ? 'Conexión en español' : 'Distancia en inglés'}
        subtitle="CRUCE SIN PAUSA"
        timecode={`00:${songSec.toFixed(1).padStart(4, '0')}`}
        skin="oscilloscope"
        playheadPct={deckHead}
        active={!switched}
        localFrame={localFrame}
        sections={[
          { label: 'CORO ES', startPct: 0, endPct: 26 },
          { label: 'INGLÉS', startPct: 26, endPct: 54, active: !switched, color: COLORS.primary },
          { label: '★ ESPAÑOL', startPct: 54, endPct: 82, active: switched, color: COLORS.secondary },
          { label: 'OUTRO', startPct: 82, endPct: 100 },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 5: INTIMACY AT 84 BPM (1137 -> 1506)
// =============================================================================
const SceneIntimacy84Bpm: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const showContrast = globalFrame >= CUE.bpmContraste;
  const hiDistancia = globalFrame >= CUE.bpmDistancia;
  const hiIntimidad = globalFrame >= CUE.bpmIntimidad;
  const hi84 = globalFrame >= CUE.bpm84;

  // 84 BPM = 1.4 beats/sec -> subtle beat indicator pulse
  const beatPulse = 0.45 + 0.55 * Math.pow(Math.abs(Math.sin((globalFrame / 30) * Math.PI * 1.4)), 2);
  const deckHead = interpolate(localFrame, [0, 369], [0.72, 0.94], CLAMP);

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
          <MonoChip label="PULSO NOCTURNO · 84 BPM" accent={COLORS.secondary} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONT_MONO, fontSize: 16, color: COLORS.primary }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: COLORS.primary,
                opacity: beatPulse,
              }}
            />
            1.4 PULSOS / SEG
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18 }}>
          <NocturnalPhoto
            src={layer('moon_bedroom.png')}
            caption="LUNA LLENA · CAMA VACÍA"
            localFrame={localFrame}
            enterAt={0}
            width={490}
            height={325}
            rotate={1.2}
          />

          <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
            <div
              style={{
                padding: 20,
                backgroundColor: COLORS.surface,
                border: `1.5px solid ${hi84 ? COLORS.primary : COLORS.border}`,
                borderRadius: RADIUS.window,
                boxShadow: SHADOW.card,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: COLORS.primary }}>TEMPO Y TONO</div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 44, color: COLORS.textPrimary, lineHeight: 1.05, margin: '4px 0' }}>
                84 BPM · Bm
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 18, color: COLORS.textSecondary }}>
                Pulso lento que sostiene la cercanía
              </div>
            </div>

            <div
              style={{
                padding: '15px 18px',
                borderRadius: RADIUS.window,
                backgroundColor: 'rgba(9, 25, 30, 0.86)',
                border: `1px solid ${COLORS.border}`,
                borderLeft: `4px solid ${COLORS.secondary}`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.secondary }}>PRODUCCIÓN</div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, color: COLORS.textPrimary, marginTop: 2 }}>
                Tainy · Manuel Lara · Albert Hype
              </div>
            </div>
          </div>
        </div>

        {/* Contrast summary bar */}
        <div style={riseIn(globalFrame, CUE.bpmContraste - 8)}>
          <EditorialCard width={STAGE.innerWidth} padding={16}>
            <div style={{ display: 'flex', gap: 14 }}>
              <div
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: 8,
                  backgroundColor: hiDistancia ? 'rgba(243, 211, 122, 0.15)' : COLORS.background,
                  border: `1px solid ${hiDistancia ? COLORS.primary : COLORS.border}`,
                  opacity: showContrast ? 1 : 0.4,
                }}
              >
                <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.primary, fontWeight: 700 }}>
                  INGLÉS
                </span>
                <span style={{ fontFamily: FONT_BODY, fontSize: 19, color: COLORS.textPrimary, marginLeft: 10 }}>
                  Distancia real
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: 8,
                  backgroundColor: hiIntimidad ? 'rgba(90, 194, 176, 0.18)' : COLORS.background,
                  border: `1px solid ${hiIntimidad ? COLORS.secondary : COLORS.border}`,
                  opacity: showContrast ? 1 : 0.4,
                }}
              >
                <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.secondary, fontWeight: 700 }}>
                  ESPAÑOL
                </span>
                <span style={{ fontFamily: FONT_BODY, fontSize: 19, color: COLORS.textPrimary, marginLeft: 10 }}>
                  Intimidad nocturna
                </span>
              </div>
            </div>
          </EditorialCard>
        </div>
      </div>

      {/* Band C: Tape Reels skin */}
      <TrackTimelineDeck
        title="Sin Miedo · Pulso íntimo"
        subtitle="84 BPM"
        timecode="01:52.0"
        skin="tape-reels"
        speedLabel="84 BPM · Bm"
        playheadPct={deckHead}
        active={hi84}
        localFrame={localFrame}
        sections={[
          { label: 'CORO ES', startPct: 0, endPct: 26 },
          { label: 'INGLÉS', startPct: 26, endPct: 54 },
          { label: 'ESPAÑOL', startPct: 54, endPct: 82 },
          { label: '★ 84 BPM', startPct: 82, endPct: 100, active: true, color: COLORS.primary },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 6: CLOSING / CLEAN LOOP TO FRAME 0 (1502 -> 1680)
// =============================================================================
const SceneClosing: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const loopBack = globalFrame >= CUE.closeLoopBlend;
  return (
    <div style={{ opacity }}>
      <HeroCoverCard
        coverSrc={COVER}
        artist="Kali Uchis"
        year="2020"
        album="Sin Miedo (del Amor y Otros Demonios) ∞"
        trackLabel="TRACK 08 · 02:40"
        bpmLabel="84 BPM"
        title="telepatía"
        hook={loopBack ? 'Dos idiomas en el mismo verso' : 'Dos idiomas, una misma noche y cero distancia mental.'}
        playerLabel="♪ ESCUCHA EL INICIO"
        timecode={loopBack ? '00:00.0' : '02:36.0'}
        cornerTag="SIN MIEDO · LP"
        splitVinyl
        swellActive={false}
        localFrame={loopBack ? 0 : globalFrame}
      />
    </div>
  );
};

export default Vox5Telepatia;
