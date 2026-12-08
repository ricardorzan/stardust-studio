import React from 'react';
import { Img, useCurrentFrame } from 'remotion';
import { COLORS, MOTION_LIMITS } from '../brand';
import { FONT_MONO } from '../fonts';

export const AlbumVinylCover: React.FC<{
  src: string;
  size?: number;
  vinylPeek?: number;
  cornerTag?: string;
  splitVinyl?: boolean;
  spinSpeed?: number;
  idleFloat?: boolean;
  localFrame?: number;
  style?: React.CSSProperties;
}> = ({
  src,
  size = 420,
  vinylPeek = 128,
  cornerTag,
  splitVinyl = false,
  spinSpeed = 0.75,
  idleFloat = true,
  localFrame,
  style,
}) => {
  const frame = useCurrentFrame();
  const f = localFrame ?? frame;
  const spin = f * spinSpeed;
  const floatY = idleFloat ? Math.sin(f * 0.024) * MOTION_LIMITS.idleDriftY : 0;
  const discSize = Math.round(size * 0.875);
  const discTop = Math.round((size - discSize) / 2);
  const discLeft = size - discSize + vinylPeek;

  return (
    <div
      style={{
        position: 'relative',
        width: size + vinylPeek,
        height: size,
        transform: floatY ? `translateY(${floatY}px)` : undefined,
        ...style,
      }}
    >
      {/* Spinning peeking vinyl behind right edge of cover */}
      <svg
        width={discSize}
        height={discSize}
        viewBox="0 0 180 180"
        style={{
          position: 'absolute',
          left: discLeft,
          top: discTop,
          transform: `rotate(${spin}deg)`,
          filter: 'drop-shadow(0 16px 32px rgba(0, 0, 0, 0.55))',
        }}
      >
        {splitVinyl ? (
          <defs>
            <clipPath id="avc-left">
              <rect x="0" y="0" width="90" height="180" />
            </clipPath>
            <clipPath id="avc-right">
              <rect x="90" y="0" width="90" height="180" />
            </clipPath>
          </defs>
        ) : null}
        <circle cx="90" cy="90" r="87" fill="#071216" stroke={COLORS.border} strokeWidth="2.5" />
        <circle cx="90" cy="90" r="76" fill="none" stroke="rgba(155,178,184,0.16)" strokeWidth="1" />
        <circle cx="90" cy="90" r="64" fill="none" stroke="rgba(155,178,184,0.14)" strokeWidth="1" />
        <circle cx="90" cy="90" r="52" fill="none" stroke="rgba(155,178,184,0.12)" strokeWidth="1" />
        {splitVinyl ? (
          <>
            <circle cx="90" cy="90" r="31" fill={COLORS.primary} clipPath="url(#avc-left)" />
            <circle cx="90" cy="90" r="31" fill={COLORS.secondary} clipPath="url(#avc-right)" />
            <line x1="90" y1="59" x2="90" y2="121" stroke={COLORS.background} strokeWidth="3" />
          </>
        ) : (
          <circle cx="90" cy="90" r="31" fill={COLORS.primary} />
        )}
        <circle cx="90" cy="90" r="7" fill={COLORS.background} />
        <rect x="88" y="14" width="4" height="14" rx="2" fill={COLORS.secondary} />
      </svg>

      {/* Real square album sleeve */}
      <div
        style={{
          position: 'relative',
          width: size,
          height: size,
          borderRadius: 14,
          overflow: 'hidden',
          backgroundColor: COLORS.surface,
          border: `2px solid ${COLORS.border}`,
          boxShadow: '0 22px 54px rgba(4, 14, 18, 0.78), 0 0 0 1px rgba(242, 246, 247, 0.08)',
          zIndex: 2,
        }}
      >
        <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(9,25,30,0) 65%, rgba(9,25,30,0.48) 100%)',
          }}
        />
        {cornerTag ? (
          <div
            style={{
              position: 'absolute',
              left: 14,
              bottom: 14,
              padding: '5px 12px',
              borderRadius: 8,
              backgroundColor: 'rgba(9, 25, 30, 0.88)',
              border: `1px solid ${COLORS.primary}`,
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: 1.1,
              color: COLORS.primary,
            }}
          >
            {cornerTag}
          </div>
        ) : null}
      </div>
    </div>
  );
};
