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
// COMPOSITION CONFIG (53.0s @30fps = 1590 frames)
// =============================================================================
export const compositionConfig = {
  id: 'Vox7TheLessIKnow',
  durationInSeconds: 53.0,
  fps: 30,
  width: 1080,
  height: 1920,
};

const TOTAL_FRAMES = 1590;
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const layer = (name: string) => staticFile(`projects/vox-7-the-less-i-know/layers/${name}`);
const COVER = layer('cover.jpg');

// =============================================================================
// CUES (GLOBAL frames @30fps, synced to vo.gen.ts + song-cues.json)
// =============================================================================
const CUE = {
  // Scene 1: Frame-0 Hero + Swell #1 (0.00s -> 10.40s)
  hookVerguenza: 196, // "vergüenza." (6.54s)
  swell1Start: 231, // 7.70s (song 0.68s..3.28s)
  swell1End: 309, // 10.30s
  hookEnd: 313,

  // Scene 2: Octave Guitar Trick & "Too Disco" (10.30s -> 24.00s)
  octaveStart: 309,
  octaveCurrents: 397, // "Currents" (13.23s)
  octaveDisco: 488, // "disco" (16.28s)
  octaveGuitar: 601, // "guitarra" (20.04s)
  octavePedal: 621, // "pedal" (20.71s)
  octaveDescarta: 669, // "descarta" (22.30s)
  octaveEnd: 720,

  // Scene 3: Trevor Dossier (23.86s -> 35.66s)
  trevorStart: 716,
  trevorCelos: 777, // "celos" (25.89s)
  trevorSarcasmo: 828, // "sarcástico," (27.59s)
  trevorVillano: 881, // "Trevor" (29.36s)
  trevorDespecho: 1003, // "despecho" (33.43s)
  trevorEnd: 1070,

  // Scene 4: Swell #2 — "She was holding hands with Trevor" (35.53s -> 39.76s)
  lyricStart: 1066,
  swell2Start: 1068, // 35.60s
  trevorHit: 1130, // 37.65s (+2.05s from trevor_verse start 34.10 -> trevor_ts 36.15)
  swell2End: 1188, // 39.60s
  lyricEnd: 1193,

  // Scene 5: Accidental Anthem (39.60s -> 47.06s)
  anthemStart: 1188,
  anthemPop: 1261, // "pop" (42.05s)
  anthemMayor: 1322, // "mayor" (44.08s)
  anthemEnd: 1412,

  // Scene 6: Closing / Clean Loop to Frame 0 (46.93s -> 53.00s)
  closeStart: 1408,
  closeLoopBlend: 1536, // 51.20s — smooth return to frame 0 visual state
} as const;

// Camera keyframes strictly anchored to SAFE_PIVOT (490, 680) within MOTION_LIMITS
const CAM = [
  { f: 0, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
  { f: 231, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 6, z: 1.02 },
  { f: 309, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 601, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 8, z: 1.018 },
  { f: 716, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 881, x: SAFE_PIVOT.x + 2, y: SAFE_PIVOT.y - 6, z: 1.02 },
  { f: 1066, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.005 },
  { f: 1130, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y - 8, z: MOTION_LIMITS.maxZoom },
  { f: 1188, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.008 },
  { f: 1322, x: SAFE_PIVOT.x - 2, y: SAFE_PIVOT.y - 5, z: 1.018 },
  { f: 1408, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1.01 },
  { f: 1589, x: SAFE_PIVOT.x, y: SAFE_PIVOT.y, z: 1 },
];

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const Vox7TheLessIKnow: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, TOTAL_FRAMES - 1], [0, 1], CLAMP);

  const sceneOpacity = (start: number, end: number, fadeOut = 10) => {
    const enter = start === 0 ? 1 : interpolate(frame, [start, start + 10], [0, 1], CLAMP);
    const exit = end >= TOTAL_FRAMES ? 1 : interpolate(frame, [end - fadeOut, end], [1, 0], CLAMP);
    return Math.min(enter, exit);
  };

  const isHeroScene = frame < CUE.hookEnd - 4 || frame >= CUE.closeStart + 4;
  const headerProps =
    frame < CUE.octaveStart
      ? { chapterLabel: '01 / 06 · GANCHO', accent: COLORS.primary }
      : frame < CUE.trevorStart
        ? { chapterLabel: '02 / 06 · CURRENTS 2015', accent: COLORS.primary }
        : frame < CUE.lyricStart
          ? { chapterLabel: '03 / 06 · TREVOR', accent: COLORS.secondary }
          : frame < CUE.anthemStart
            ? {
                chapterLabel: frame >= CUE.trevorHit ? '04 / 06 · TREVOR' : '04 / 06 · LA LETRA',
                accent: COLORS.primary,
              }
            : frame < CUE.closeStart
              ? { chapterLabel: '05 / 06 · HIMNO POP', accent: COLORS.secondary }
              : { chapterLabel: '06 / 06 · CIERRE', accent: COLORS.primary };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <NocturnalBackdrop />

      {/* Band A: Top progress bar + persistent mini-cover header (outside CollageBoard) */}
      <NowPlayingHeader
        coverSrc={COVER}
        artist="Tame Impala"
        title="The Less I Know the Better"
        chapterLabel={headerProps.chapterLabel}
        progress={progress}
        accent={headerProps.accent}
        hideMiniCover={isHeroScene}
      />

      <CollageBoard cam={CAM} pivot={SAFE_PIVOT}>
        {/* SCENE 1: FRAME-0 ALBUM COVER HERO + SWELL #1 (0 -> 313) */}
        <Sequence from={0} durationInFrames={CUE.hookEnd}>
          <SceneHook localFrame={frame} opacity={sceneOpacity(0, CUE.hookEnd)} />
        </Sequence>

        {/* SCENE 2: OCTAVE PEDAL TRICK & TOO DISCO (309 -> 720) */}
        <Sequence from={CUE.octaveStart} durationInFrames={CUE.octaveEnd - CUE.octaveStart}>
          <SceneOctaveRiff
            localFrame={frame - CUE.octaveStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.octaveStart, CUE.octaveEnd)}
          />
        </Sequence>

        {/* SCENE 3: TREVOR DOSSIER — DISCO GROOVE VS SARCASM (716 -> 1070) */}
        <Sequence from={CUE.trevorStart} durationInFrames={CUE.trevorEnd - CUE.trevorStart}>
          <SceneTrevorDossier
            localFrame={frame - CUE.trevorStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.trevorStart, CUE.trevorEnd)}
          />
        </Sequence>

        {/* SCENE 4: SWELL #2 — TREVOR VERSE (1066 -> 1193) */}
        <Sequence from={CUE.lyricStart} durationInFrames={CUE.lyricEnd - CUE.lyricStart}>
          <SceneTrevorLyric
            localFrame={frame - CUE.lyricStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.lyricStart, CUE.lyricEnd)}
          />
        </Sequence>

        {/* SCENE 5: ACCIDENTAL ANTHEM (1188 -> 1412) */}
        <Sequence from={CUE.anthemStart} durationInFrames={CUE.anthemEnd - CUE.anthemStart}>
          <SceneAccidentalAnthem
            localFrame={frame - CUE.anthemStart}
            globalFrame={frame}
            opacity={sceneOpacity(CUE.anthemStart, CUE.anthemEnd)}
          />
        </Sequence>

        {/* SCENE 6: CLOSING / CLEAN LOOP TO FRAME 0 (1408 -> 1590) */}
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
// SCENE 1: FRAME-0 COVER HERO + SWELL #1 (0 -> 313)
// =============================================================================
const SceneHook: React.FC<{ localFrame: number; opacity: number }> = ({ localFrame, opacity }) => {
  const isSwell = localFrame >= CUE.swell1Start && localFrame <= CUE.swell1End;
  const hookUpdated = localFrame >= CUE.hookVerguenza;
  const hookText = hookUpdated
    ? 'Un riff que Kevin Parker casi descarta'
    : 'Casi queda fuera por sonar demasiado disco';

  const swellSec = interpolate(localFrame, [CUE.swell1Start, CUE.swell1End], [0.0, 2.6], CLAMP);
  const timecode = isSwell ? `00:0${swellSec.toFixed(1)}` : '00:00.0';

  return (
    <div style={{ opacity }}>
      <HeroCoverCard
        coverSrc={COVER}
        artist="Tame Impala"
        year="2015"
        album="Currents"
        trackLabel="TRACK 07 · 03:36"
        bpmLabel="117 BPM"
        title="The Less I Know the Better"
        titleFontSize={52}
        hook={hookText}
        playerLabel={isSwell ? '♪ RIFF DE BAJO · 2015' : '♪ ESCUCHA EL INICIO'}
        timecode={timecode}
        cornerTag="TRACK 07 · LP"
        splitVinyl
        swellActive={isSwell}
        localFrame={localFrame}
      />
    </div>
  );
};

// =============================================================================
// SCENE 2: OCTAVE PEDAL TRICK & FEAR OF "TOO DISCO" (309 -> 720)
// =============================================================================
const SceneOctaveRiff: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const isCurrents = globalFrame >= CUE.octaveCurrents;
  const isDisco = globalFrame >= CUE.octaveDisco;
  const isGuitar = globalFrame >= CUE.octaveGuitar;
  const isPedal = globalFrame >= CUE.octavePedal;
  const isDescarta = globalFrame >= CUE.octaveDescarta;
  const arrowLocalAt = CUE.octaveGuitar - CUE.octaveStart;
  const deckHead = interpolate(localFrame, [0, 411], [0.08, 0.36], CLAMP);

  const activeStage = isDescarta ? 2 : isPedal ? 1 : isGuitar ? 0 : -1;
  const steps = [
    { label: '01 · GUITARRA', sub: 'Cuerda aguda grabada directo' },
    { label: '02 · PEDAL OCTAVA', sub: 'Baja el tono -12 semitonos' },
    { label: '03 · FALSO BAJO', sub: 'Casi descartada del disco' },
  ];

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
            label={isDisco ? 'DEMASIADO DISCO · CASI DESCARTADA' : 'ÁLBUM CURRENTS · 2015'}
            accent={isDisco ? COLORS.primary : COLORS.secondary}
            pulse={isDisco && !isGuitar}
          />
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.textSecondary }}>
            C#m / E
          </span>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18 }}>
          <NocturnalPhoto
            src={layer('octave_guitar.png')}
            caption={isPedal ? 'PEDAL DE OCTAVA (-12 ST)' : 'SEÑAL ANALÓGICA · 2015'}
            localFrame={localFrame}
            enterAt={0}
            width={480}
            height={320}
            rotate={-1.3}
          />

          <div style={{ width: 330, display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
            {/* Editorial Stamp Card */}
            <div
              style={{
                padding: '16px 18px',
                backgroundColor: COLORS.surface,
                border: `1px solid ${isCurrents ? COLORS.primary : COLORS.border}`,
                borderRadius: RADIUS.window,
                boxShadow: SHADOW.card,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.primary, letterSpacing: 1.2 }}>
                DUDA DE KEVIN PARKER
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 34, color: COLORS.textPrimary, lineHeight: 1.05, margin: '4px 0' }}>
                {isDisco ? 'Demasiado pop' : 'Currents (2015)'}
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 17, color: COLORS.textSecondary }}>
                {isDescarta ? 'Estuvo a punto de quedar fuera' : 'Sonaba demasiado comercial'}
              </div>
            </div>

            {/* 3-Step Animated Signal Chain */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: RADIUS.window,
                backgroundColor: 'rgba(9, 25, 30, 0.88)',
                border: `1px solid ${isGuitar ? COLORS.secondary : COLORS.border}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: COLORS.secondary }}>
                CADENA DEL RIFF
              </div>
              {steps.map((st, idx) => {
                const on = activeStage === idx || (activeStage === -1 && idx === 0);
                const passed = activeStage >= idx;
                return (
                  <div
                    key={st.label}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 7,
                      backgroundColor: on ? 'rgba(243, 211, 122, 0.16)' : COLORS.surface,
                      border: `1px solid ${on ? COLORS.primary : passed ? COLORS.secondary : COLORS.border}`,
                    }}
                  >
                    <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 700, color: on ? COLORS.primary : COLORS.textPrimary }}>
                      {st.label}
                    </div>
                    <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.textSecondary }}>
                      {st.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <SketchArrow
            id="octave-chain-arrow"
            d="M 450 242 Q 486 270 518 248"
            vb={{ w: STAGE.innerWidth, h: 350 }}
            at={arrowLocalAt}
            dur={14}
            color={COLORS.primary}
            width={4}
            z={6}
          />
        </div>

        {/* Mid-band lineage strip */}
        <div style={riseIn(globalFrame, CUE.octaveDisco - 8)}>
          <EditorialCard width={STAGE.innerWidth} padding={16}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT_MONO, fontSize: 16 }}>
              <span style={{ color: COLORS.primary, fontWeight: 700 }}>2015 · CURRENTS · TRACK 07</span>
              <span style={{ color: COLORS.textSecondary }}>→</span>
              <span style={{ color: COLORS.secondary, fontWeight: 700 }}>NO ERA UN BAJO REAL</span>
            </div>
          </EditorialCard>
        </div>
      </div>

      {/* Band C: Oscilloscope */}
      <TrackTimelineDeck
        title="Riff de octava"
        subtitle="GUITARRA CON OCTAVADOR"
        timecode="00:14.0"
        skin="oscilloscope"
        playheadPct={deckHead}
        active={isGuitar}
        localFrame={localFrame}
        sections={[
          { label: '★ RIFF', startPct: 0, endPct: 26, active: true, color: COLORS.primary },
          { label: 'GROOVE', startPct: 26, endPct: 54 },
          { label: 'TREVOR', startPct: 54, endPct: 78 },
          { label: 'HIMNO', startPct: 78, endPct: 100 },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 3: TREVOR DOSSIER — DISCO GROOVE VS SARCASM (716 -> 1070)
// =============================================================================
const SceneTrevorDossier: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const isCelos = globalFrame >= CUE.trevorCelos;
  const isSarcasmo = globalFrame >= CUE.trevorSarcasmo;
  const isTrevor = globalFrame >= CUE.trevorVillano;
  const isDespecho = globalFrame >= CUE.trevorDespecho;
  const arrowLocalAt = CUE.trevorVillano - CUE.trevorStart;
  const deckHead = interpolate(localFrame, [0, 354], [0.36, 0.62], CLAMP);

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
            label={isDespecho ? 'DESPECHO EN PISTA DE BAILE' : 'TREVOR · VILLANO DEL INDIE'}
            accent={isTrevor ? COLORS.primary : COLORS.secondary}
            pulse={isTrevor}
          />
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: isSarcasmo ? COLORS.primary : COLORS.textSecondary }}>
            117 BPM
          </span>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18 }}>
          <NocturnalPhoto
            src={layer('disco_floor.png')}
            caption="PISTA DE BAILE · CONTRASTE"
            localFrame={localFrame}
            enterAt={0}
            width={480}
            height={320}
            rotate={1.2}
          />

          <div style={{ width: 330, display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
            {/* Dossier Card */}
            <div
              style={{
                ...riseIn(globalFrame, CUE.trevorCelos - 6),
                padding: '16px 18px',
                backgroundColor: COLORS.surface,
                border: `1.5px dashed ${isTrevor ? COLORS.primary : COLORS.border}`,
                borderRadius: RADIUS.window,
                boxShadow: SHADOW.card,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.primary, letterSpacing: 1.2 }}>
                EXPEDIENTE · TREVOR
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 40, color: COLORS.textPrimary, lineHeight: 1.0, margin: '4px 0' }}>
                {isTrevor ? 'Villano #1' : 'Rival en escena'}
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 17, color: COLORS.textSecondary }}>
                El nombre más odiado del indie
              </div>
            </div>

            {/* Parallel Contrast Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: RADIUS.window,
                  backgroundColor: isCelos ? 'rgba(90, 194, 176, 0.14)' : COLORS.surface,
                  border: `1.5px solid ${isCelos ? COLORS.secondary : COLORS.border}`,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: COLORS.secondary }}>
                  MÚSICA
                </div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 21, fontWeight: 700, color: COLORS.textPrimary }}>
                  Groove disco bailable
                </div>
              </div>

              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: RADIUS.window,
                  backgroundColor: isSarcasmo ? 'rgba(243, 211, 122, 0.16)' : COLORS.surface,
                  border: `1.5px solid ${isSarcasmo ? COLORS.primary : COLORS.border}`,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: COLORS.primary }}>
                  LETRA
                </div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 21, fontWeight: 700, color: COLORS.textPrimary }}>
                  Celos reales + Sarcasmo
                </div>
              </div>
            </div>
          </div>

          <SketchArrow
            id="trevor-dossier-arrow"
            d="M 450 155 Q 486 125 518 148"
            vb={{ w: STAGE.innerWidth, h: 350 }}
            at={arrowLocalAt}
            dur={14}
            color={COLORS.primary}
            width={4}
            z={6}
          />
        </div>

        {/* Mid-band irony strip */}
        <div style={riseIn(globalFrame, CUE.trevorSarcasmo - 6)}>
          <EditorialCard width={STAGE.innerWidth} padding={16} borderColor={isDespecho ? COLORS.primary : COLORS.border}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT_MONO, fontSize: 16 }}>
              <span style={{ color: COLORS.secondary }}>TRASFONDO SARCÁSTICO</span>
              <span style={{ color: COLORS.primary, fontWeight: 700 }}>
                {isDespecho ? 'DESPECHO SOBRE PISTA DE BAILE' : 'BAILAR CON EL CORAZÓN ROTO'}
              </span>
            </div>
          </EditorialCard>
        </div>
      </div>

      {/* Band C: Waveform */}
      <TrackTimelineDeck
        title="Contraste emocional"
        subtitle="GROOVE VS DESPECHO"
        timecode="00:34.1"
        skin="waveform"
        playheadPct={deckHead}
        active={isTrevor}
        localFrame={localFrame}
        sections={[
          { label: 'RIFF', startPct: 0, endPct: 24 },
          { label: 'GROOVE', startPct: 24, endPct: 50 },
          { label: '★ TREVOR', startPct: 50, endPct: 76, active: true, color: COLORS.secondary },
          { label: 'HIMNO', startPct: 76, endPct: 100 },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 4: SWELL #2 — TREVOR VERSE (1066 -> 1193)
// =============================================================================
const SceneTrevorLyric: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const hitTrevor = globalFrame >= CUE.trevorHit;
  const songSec = interpolate(globalFrame, [CUE.swell2Start, CUE.swell2End], [34.1, 38.1], CLAMP);
  const deckHead = interpolate(globalFrame, [CUE.swell2Start, CUE.swell2End], [0.62, 0.80], CLAMP);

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
            label={hitTrevor ? '▶ APARECE TREVOR EN EL VERSO' : '♪ ESCUCHA EL VERSO EXACTO'}
            accent={hitTrevor ? COLORS.primary : COLORS.secondary}
            pulse
          />
          <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, color: COLORS.primary }}>
            00:{songSec.toFixed(1)}
          </span>
        </div>

        <AnnotatedLyricNotebook
          sectionLabel="VERSO 01 · CELOS Y SARCASMO"
          timestampLabel={hitTrevor ? 'NOMBRA A TREVOR' : '00:34 · ENTRADA VOCAL'}
          localFrame={globalFrame}
          underlineAt={CUE.trevorHit}
          words={[
            { t: '“She', at: CUE.lyricStart },
            { t: 'was', at: CUE.lyricStart + 12 },
            { t: 'holding', at: CUE.lyricStart + 24 },
            { t: 'hands', at: CUE.lyricStart + 36 },
            { t: 'with', at: CUE.lyricStart + 48 },
            { t: 'Trevor.”', at: CUE.trevorHit, hl: true },
          ]}
          annotations={[
            {
              label: 'GROOVE BAILABLE',
              text: 'El bajo falso con octavador empuja un pulso disco luminoso.',
              at: CUE.lyricStart,
              accent: COLORS.secondary,
            },
            {
              label: 'GIRO SARCÁSTICO',
              text: 'La letra mete despecho real e ironía justo en medio de la fiesta.',
              at: CUE.trevorHit,
              accent: COLORS.primary,
            },
          ]}
        />
      </div>

      {/* Band C: Active Waveform */}
      <TrackTimelineDeck
        title="El verso de Trevor"
        subtitle="GROOVE + DESPECHO"
        timecode={`00:${songSec.toFixed(1)}`}
        skin="waveform"
        playheadPct={deckHead}
        active
        localFrame={localFrame}
        sections={[
          { label: 'RIFF', startPct: 0, endPct: 24 },
          { label: 'GROOVE', startPct: 24, endPct: 50 },
          { label: '★ TREVOR', startPct: 50, endPct: 76, active: true, color: COLORS.primary },
          { label: 'HIMNO', startPct: 76, endPct: 100 },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 5: ACCIDENTAL ANTHEM (1188 -> 1412)
// =============================================================================
const SceneAccidentalAnthem: React.FC<{ localFrame: number; globalFrame: number; opacity: number }> = ({
  localFrame,
  globalFrame,
  opacity,
}) => {
  const hiPop = globalFrame >= CUE.anthemPop;
  const hiMayor = globalFrame >= CUE.anthemMayor;
  const deckHead = interpolate(localFrame, [0, 224], [0.80, 0.96], CLAMP);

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
          <MonoChip label="HIMNO ACCIDENTAL · TRACK 07" accent={COLORS.primary} />
          <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: COLORS.secondary }}>
            CURRENTS · 2015
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18 }}>
          <NocturnalPhoto
            src={layer('vinyl_currents.png')}
            caption="VINILO · MAYOR ÉXITO"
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
                backgroundColor: hiPop ? 'rgba(90, 194, 176, 0.14)' : COLORS.surface,
                border: `1.5px solid ${hiPop ? COLORS.secondary : COLORS.border}`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.secondary }}>
                2015 · EN EL ESTUDIO
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 34, color: COLORS.textPrimary, lineHeight: 1.05 }}>
                Vergüenza por sonar pop
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 17, color: COLORS.textSecondary, marginTop: 2 }}>
                Dudó en incluirla en Currents
              </div>
            </div>

            <div
              style={{
                padding: '16px 18px',
                borderRadius: RADIUS.window,
                backgroundColor: hiMayor ? 'rgba(243, 211, 122, 0.18)' : COLORS.surface,
                border: `1.5px solid ${hiMayor ? COLORS.primary : COLORS.border}`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: COLORS.primary }}>
                HOY · LEGADO
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: COLORS.textPrimary }}>
                Mayor éxito de su carrera
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 17, color: COLORS.textSecondary, marginTop: 2 }}>
                Clásico absoluto del indie moderno
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Band C: Tape Reels */}
      <TrackTimelineDeck
        title="Currents · Track 07"
        subtitle="DE DESCARTE A HIMNO"
        timecode="03:12.0"
        skin="tape-reels"
        speedLabel="117 BPM · LP"
        playheadPct={deckHead}
        active
        localFrame={localFrame}
        sections={[
          { label: 'RIFF', startPct: 0, endPct: 24 },
          { label: 'GROOVE', startPct: 24, endPct: 50 },
          { label: 'TREVOR', startPct: 50, endPct: 74 },
          { label: '★ ÉXITO', startPct: 74, endPct: 100, active: true, color: COLORS.primary },
        ]}
      />
    </div>
  );
};

// =============================================================================
// SCENE 6: CLOSING / CLEAN LOOP TO FRAME 0 (1408 -> 1590)
// =============================================================================
const SceneClosing: React.FC<{ globalFrame: number; opacity: number }> = ({ globalFrame, opacity }) => {
  const loopBack = globalFrame >= CUE.closeLoopBlend;
  return (
    <div style={{ opacity }}>
      <HeroCoverCard
        coverSrc={COVER}
        artist="Tame Impala"
        year="2015"
        album="Currents"
        trackLabel="TRACK 07 · 03:36"
        bpmLabel="117 BPM"
        title="The Less I Know the Better"
        titleFontSize={52}
        hook={loopBack ? 'Casi queda fuera por sonar demasiado disco' : 'Un riff prohibido, un tal Trevor y un himno accidental.'}
        playerLabel="♪ ESCUCHA EL INICIO"
        timecode={loopBack ? '00:00.0' : '03:32.0'}
        cornerTag="TRACK 07 · LP"
        splitVinyl
        swellActive={false}
        localFrame={loopBack ? 0 : globalFrame}
      />
    </div>
  );
};

export default Vox7TheLessIKnow;
