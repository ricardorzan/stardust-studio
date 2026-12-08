import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import {
  BigTitle,
  Captions,
  Kicker,
  ProgressBar,
  ShortsBackdrop,
  prog,
} from '../../lib/shorts';
import { COLORS, EASINGS, RADIUS, SHADOW } from '../../brand';
import { FONT_BODY, FONT_DISPLAY, FONT_MONO } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short13Float',
  durationInSeconds: 20,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// CONSTANTS & HELPERS
// =============================================================================
const BG_BASE = '#11121f';
const BG_GLOW = '#23254a';

const TERMINAL_CARD: React.CSSProperties = {
  backgroundColor: COLORS.d900,
  border: `1px solid ${COLORS.d600}`,
  borderRadius: RADIUS.window,
  boxShadow: SHADOW.soft,
  overflow: 'hidden',
};

const FadeIn: React.FC<{ children: React.ReactNode; dur?: number }> = ({ children, dur = 8 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, dur], [0, 1], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const TerminalHeader: React.FC<{ title: string }> = ({ title }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '16px 22px',
      backgroundColor: COLORS.d800,
      borderBottom: `1px solid ${COLORS.d600}`,
    }}
  >
    <div style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: '#ff5f56' }} />
    <div style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: '#ffbd2e' }} />
    <div style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: '#27c93f' }} />
    <span
      style={{
        marginLeft: 12,
        fontFamily: FONT_MONO,
        fontSize: 22,
        color: COLORS.d400,
      }}
    >
      {title}
    </span>
  </div>
);

// =============================================================================
// SCENES
// =============================================================================

/**
 * Shared hook & loop-end scene so frame 599 lands seamlessly on frame 0.
 */
const ChallengeScene: React.FC<{ mode: 'settle' | 'grow'; chip: string; chipColor: string }> = ({
  mode,
  chip,
  chipColor,
}) => {
  const frame = useCurrentFrame();
  const scale =
    mode === 'settle'
      ? interpolate(frame, [0, 28], [1.06, 1.0], {
          easing: EASINGS.easeInOut,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(frame, [0, 95], [1.0, 1.06], {
          easing: EASINGS.easeInOut,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  return (
    <AbsoluteFill style={{ transform: `scale(${scale})` }}>
      <BigTitle
        lines={[
          { text: '0.1 + 0.2', color: '#ffffff' },
          { text: '≠ 0.3', color: COLORS.danger },
        ]}
        subtitle="in JavaScript, Python & C"
        warm={mode === 'settle'}
      />

      <div
        style={{
          position: 'absolute',
          top: 690,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 820,
          ...TERMINAL_CARD,
        }}
      >
        <TerminalHeader title="node — floating-point.js" />
        <div style={{ padding: '34px 36px', fontFamily: FONT_MONO, fontSize: 40, lineHeight: 1.65 }}>
          <div style={{ color: COLORS.d300 }}>
            <span style={{ color: COLORS.accent }}>{'> '}</span>
            <span>0.1 + 0.2 === 0.3</span>
          </div>
          <div style={{ color: COLORS.danger, fontWeight: 700, marginTop: 8 }}>false</div>
          <div style={{ color: COLORS.d400, fontSize: 30, marginTop: 18 }}>
            <span style={{ color: COLORS.accent }}>{'> '}</span>
            <span>0.1 + 0.2</span>
          </div>
          <div style={{ color: COLORS.warn, fontWeight: 600, fontSize: 36 }}>
            0.30000000000000004
          </div>
        </div>
      </div>

      <Kicker text={chip} color={chipColor} y={1145} at={mode === 'settle' ? -8 : 8} />
    </AbsoluteFill>
  );
};

/**
 * Beat 2 (3.0s - 8.0s): Base 10 vs Base 2 comparison cards.
 */
const SetupScene: React.FC = () => {
  const frame = useCurrentFrame();

  const card1Y = interpolate(frame, [6, 22], [24, 0], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const card1Op = prog(frame, 6, 18);

  const card2Y = interpolate(frame, [54, 72], [24, 0], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const card2Op = prog(frame, 54, 68);

  return (
    <FadeIn>
      <Kicker text="TWO NUMBER SYSTEMS" color={COLORS.accent} at={4} until={142} />

      <div
        style={{
          position: 'absolute',
          top: 320,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 820,
          display: 'flex',
          flexDirection: 'column',
          gap: 36,
        }}
      >
        {/* Human Base 10 */}
        <div
          style={{
            opacity: card1Op,
            transform: `translateY(${card1Y}px)`,
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.14)',
            borderRadius: RADIUS.card,
            padding: '38px 42px',
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              color: COLORS.signal,
              letterSpacing: 2,
              fontWeight: 700,
              marginBottom: 12,
            }}
          >
            HUMANS · BASE 10
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 54,
              fontWeight: 700,
              color: '#ffffff',
            }}
          >
            1 / 10 = <span style={{ color: COLORS.signal }}>0.1</span>
          </div>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 30,
              color: COLORS.d300,
              marginTop: 10,
            }}
          >
            Clean, exact, finite.
          </div>
        </div>

        {/* Computer Base 2 */}
        <div
          style={{
            opacity: card2Op,
            transform: `translateY(${card2Y}px)`,
            backgroundColor: 'rgba(99, 102, 241, 0.12)',
            border: `1px solid ${COLORS.accent}`,
            borderRadius: RADIUS.card,
            padding: '38px 42px',
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              color: COLORS.warn,
              letterSpacing: 2,
              fontWeight: 700,
              marginBottom: 12,
            }}
          >
            COMPUTERS · BASE 2
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 54,
              fontWeight: 700,
              color: '#ffffff',
            }}
          >
            0s &amp; 1s <span style={{ color: COLORS.warn }}>only</span>
          </div>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 30,
              color: COLORS.d300,
              marginTop: 10,
            }}
          >
            Powers of 2: ½, ¼, ⅛, 1/16…
          </div>
        </div>
      </div>
    </FadeIn>
  );
};

/**
 * Beat 3 (8.0s - 14.5s): Binary expansion of 0.1 repeating forever + 64-bit rounding.
 */
const RevealScene: React.FC = () => {
  const frame = useCurrentFrame();

  const binaryDigits = '0.00011001100110011001100110011...';
  const visibleCount = Math.floor(
    interpolate(frame, [10, 62], [4, binaryDigits.length], {
      easing: EASINGS.easeOut,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  const analogyOp = prog(frame, 68, 82);
  const analogyY = interpolate(frame, [68, 84], [20, 0], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const roundOp = prog(frame, 120, 134);
  const roundY = interpolate(frame, [120, 136], [20, 0], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <FadeIn>
      <Kicker text="INFINITE IN BINARY" color={COLORS.warn} at={4} until={188} />

      <div
        style={{
          position: 'absolute',
          top: 300,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 820,
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
        }}
      >
        {/* Binary expansion card */}
        <div style={{ ...TERMINAL_CARD, padding: '34px 36px' }}>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              color: COLORS.d400,
              marginBottom: 14,
            }}
          >
            0.1 IN BASE 2
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 38,
              fontWeight: 700,
              color: COLORS.warn,
              wordBreak: 'break-all',
              lineHeight: 1.4,
            }}
          >
            {binaryDigits.slice(0, visibleCount)}
          </div>
        </div>

        {/* Decimal 1/3 analogy */}
        <div
          style={{
            opacity: analogyOp,
            transform: `translateY(${analogyY}px)`,
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.14)',
            borderRadius: RADIUS.card,
            padding: '28px 36px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 26, color: COLORS.d400 }}>
              Just like in decimal:
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 42, fontWeight: 700, color: '#ffffff', marginTop: 6 }}>
              1 / 3 = <span style={{ color: COLORS.accent2 }}>0.33333…</span>
            </div>
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              color: COLORS.accent2,
              backgroundColor: 'rgba(155, 124, 196, 0.16)',
              padding: '10px 18px',
              borderRadius: RADIUS.pill,
            }}
          >
            ∞ REPEATS
          </div>
        </div>

        {/* IEEE-754 64-bit truncation */}
        <div
          style={{
            opacity: roundOp,
            transform: `translateY(${roundY}px)`,
            backgroundColor: 'rgba(232, 135, 159, 0.12)',
            border: `1px solid ${COLORS.danger}`,
            borderRadius: RADIUS.card,
            padding: '28px 36px',
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              color: COLORS.danger,
              fontWeight: 700,
              letterSpacing: 1.5,
            }}
          >
            IEEE-754 · 64-BIT LIMIT
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 32, color: '#ffffff', marginTop: 8 }}>
            Your CPU chops &amp; rounds at <span style={{ fontFamily: FONT_MONO, color: COLORS.warn }}>53 bits</span>.
          </div>
        </div>
      </div>
    </FadeIn>
  );
};

/**
 * Beat 4 (14.5s - 20.0s): Payoff error card, then smooth cross-fade into ChallengeScene(grow) for loop.
 */
const LoopScene: React.FC = () => {
  const frame = useCurrentFrame();
  // Local frames 0..165 (14.5s -> 20.0s)
  const payoffOp = interpolate(frame, [0, 10, 58, 72], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const loopOp = interpolate(frame, [62, 78], [0, 1], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      {/* Payoff */}
      <AbsoluteFill style={{ opacity: payoffOp }}>
        <Kicker text="THE TINY LEFTOVER" color={COLORS.signal} at={2} until={66} />
        <div
          style={{
            position: 'absolute',
            top: 470,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 820,
            ...TERMINAL_CARD,
            padding: '44px 40px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 38, color: COLORS.d400 }}>
            0.1 + 0.2
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 54,
              fontWeight: 700,
              color: COLORS.warn,
              marginTop: 20,
            }}
          >
            0.3000000000000000
            <span style={{ color: COLORS.danger, textDecoration: 'underline' }}>4</span>
          </div>
        </div>
      </AbsoluteFill>

      {/* Seamless loop back to Frame 0 */}
      <AbsoluteFill style={{ opacity: loopOp }}>
        <Sequence from={62} durationInFrames={103}>
          <ChallengeScene mode="grow" chip="NOT A BUG" chipColor={COLORS.warn} />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const Short13Float: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: BG_BASE }}>
      <ShortsBackdrop base={BG_BASE} glow={BG_GLOW} />

      <Sequence from={0} durationInFrames={90}>
        <ChallengeScene mode="settle" chip="NOT A BUG" chipColor={COLORS.warn} />
      </Sequence>

      <Sequence from={90} durationInFrames={150}>
        <SetupScene />
      </Sequence>

      <Sequence from={240} durationInFrames={195}>
        <RevealScene />
      </Sequence>

      <Sequence from={435} durationInFrames={165}>
        <LoopScene />
      </Sequence>

      <Captions lines={VO} y={1340} accent={COLORS.warn} />
      <ProgressBar color={COLORS.accent} />
    </AbsoluteFill>
  );
};

export default Short13Float;
