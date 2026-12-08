import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS, EASINGS, IG_SAFE, RADIUS, SHADOW } from '../brand';
import { FONT_DISPLAY, FONT_MONO } from '../fonts';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface OnScreenCardProps {
  /** Short punchy line (<= 6 words per ig-reel rule). Read before it is heard. */
  text: string;
  /** Optional tiny mono kicker above the card (e.g. "RADIOHEAD · 1992"). */
  kicker?: string;
  /** Global start frame. Use 0 for the Frame-0 hook card. */
  from?: number;
  /** Visibility duration in frames (default: 84 frames = 2.8s @ 30fps). */
  duration?: number;
  /** Visual weight: 'hook' (frame-0 statement, high contrast) or 'beat' (mid-video punch). */
  variant?: 'hook' | 'beat';
  /** Vertical anchor in px; automatically clamped inside IG_SAFE [230..1080]. */
  y?: number;
  /** Horizontal alignment inside the IG_SAFE box (x: 60..850). */
  align?: 'left' | 'center';
  /** Accent bar / border color (defaults to COLORS.primary for hook, COLORS.secondary for beat). */
  accent?: string;
}

/**
 * Safe-zone on-screen text card bridging `ig-reel` ("On-screen text is a separate script")
 * with Remotion (`brand.md §8–§9`).
 *
 * - Hook cards (`from === 0`) are immediately legible at frame 0 (opacity 1) so the very first
 *   frame of the Reel works muted in feed/grid previews.
 * - Strictly positioned inside `IG_SAFE` (x: 60..850, y: 230..1215) so it never collides with
 *   Instagram's top chrome, right action rail (230px), or burned-in VO captions (y = 1280).
 */
export const OnScreenCard: React.FC<OnScreenCardProps> = ({
  text,
  kicker,
  from = 0,
  duration = 84,
  variant = from === 0 ? 'hook' : 'beat',
  y,
  align = 'left',
  accent,
}) => {
  const frame = useCurrentFrame();
  const end = from + Math.max(18, duration);

  if (frame < from || frame >= end) {
    return null;
  }

  const local = frame - from;
  const fadeOutFrames = 8;
  const fadeInFrames = 8;

  // Frame-0 hook card MUST be legible on frame 0 (ig-reel rule: "hook card is up at frame 1").
  const enterOpacity =
    from === 0
      ? 1
      : interpolate(local, [0, fadeInFrames], [0, 1], { ...CLAMP, easing: EASINGS.easeOut });
  const exitOpacity = interpolate(local, [end - from - fadeOutFrames, end - from], [1, 0], {
    ...CLAMP,
    easing: EASINGS.easeIn,
  });
  const opacity = Math.min(enterOpacity, exitOpacity);

  const settleY =
    from === 0
      ? interpolate(local, [0, 10], [4, 0], { ...CLAMP, easing: EASINGS.easeOut })
      : interpolate(local, [0, fadeInFrames], [10, 0], { ...CLAMP, easing: EASINGS.easeOut });

  const defaultY = variant === 'hook' ? IG_SAFE.top + 12 : IG_SAFE.top + 32;
  const clampedY = Math.max(IG_SAFE.top, Math.min(IG_SAFE.bottom - 130, y ?? defaultY));
  const resolvedAccent = accent ?? (variant === 'hook' ? COLORS.primary : COLORS.secondary);
  const isHook = variant === 'hook';

  return (
    <div
      style={{
        position: 'absolute',
        left: IG_SAFE.left,
        width: IG_SAFE.width,
        top: clampedY,
        display: 'flex',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        pointerEvents: 'none',
        zIndex: 30,
        opacity,
        transform: `translateY(${settleY}px)`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          gap: kicker ? 6 : 0,
          maxWidth: IG_SAFE.width,
          padding: isHook ? '14px 22px' : '10px 18px',
          borderRadius: RADIUS.panel,
          backgroundColor: isHook ? 'rgba(9, 25, 30, 0.92)' : 'rgba(17, 40, 48, 0.90)',
          border: `1.5px solid ${resolvedAccent}`,
          borderLeft: `6px solid ${resolvedAccent}`,
          boxShadow: SHADOW.card,
          backdropFilter: 'blur(6px)',
        }}
      >
        {kicker ? (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: 1.8,
              textTransform: 'uppercase',
              color: resolvedAccent,
              lineHeight: 1.1,
            }}
          >
            {kicker}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: isHook ? 40 : 32,
            fontWeight: 700,
            letterSpacing: isHook ? -0.4 : -0.2,
            lineHeight: 1.12,
            color: COLORS.textPrimary,
            textTransform: 'uppercase',
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};

export type OnScreenCardItem = OnScreenCardProps;

/**
 * Declarative track of on-screen cards matching the `## On-Screen Cards` table in `script.md`.
 */
export const OnScreenTrack: React.FC<{ cards: readonly OnScreenCardItem[] }> = ({ cards }) => (
  <>
    {cards.map((card, idx) => (
      <OnScreenCard key={`${card.from ?? 0}-${idx}`} {...card} />
    ))}
  </>
);
