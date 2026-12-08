import React from 'react';
import type { SafeZonePlatform } from '@/types/shorts';

/**
 * Centered cross-platform stage on 1080x1920.
 * Center X is strictly 540px (90..990) so visuals and typography feel centered
 * on TikTok, Instagram Reels, and YouTube Shorts instead of shifted left.
 */
export const STAGE_CENTERED = {
  top: 215,
  bottom: 1245,
  left: 90,
  right: 990,
  width: 900,
  height: 1030,
  centerX: 540,
  centerY: 730,
} as const;

export interface PlatformGuideSpec {
  label: string;
  topBarH: number;
  bottomBarH: number;
  rightRailW: number;
  rightRailTop: number;
  rightRailBottom: number;
  accent: string;
}

export const SAFE_ZONE_CONFIGS: Record<Exclude<SafeZonePlatform, 'none'>, PlatformGuideSpec> = {
  tiktok: {
    label: 'TIKTOK SAFE ZONE (1080×1920)',
    topBarH: 185,
    bottomBarH: 430,
    rightRailW: 155,
    rightRailTop: 860,
    rightRailBottom: 1490,
    accent: '#38BDF8',
  },
  reels: {
    label: 'IG REELS SAFE ZONE (1080×1920)',
    topBarH: 210,
    bottomBarH: 455,
    rightRailW: 175,
    rightRailTop: 940,
    rightRailBottom: 1510,
    accent: '#E8879F',
  },
  shorts: {
    label: 'YT SHORTS SAFE ZONE (1080×1920)',
    topBarH: 170,
    bottomBarH: 400,
    rightRailW: 150,
    rightRailTop: 900,
    rightRailBottom: 1520,
    accent: '#F3D37A',
  },
  universal: {
    label: 'ZONA SEGURA UNIVERSAL (TIKTOK + REELS + SHORTS)',
    topBarH: 210,
    bottomBarH: 455,
    rightRailW: 175,
    rightRailTop: 860,
    rightRailBottom: 1510,
    accent: '#5AC2B0',
  },
};

export const SafeZoneOverlay: React.FC<{
  platform?: SafeZonePlatform;
  captionY?: number;
}> = ({ platform = 'none', captionY = 1320 }) => {
  if (!platform || platform === 'none') return null;
  const spec = SAFE_ZONE_CONFIGS[platform];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 90,
        fontFamily: 'monospace',
      }}
    >
      {/* Top chrome danger zone */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: spec.topBarH,
          background: 'rgba(232, 135, 159, 0.14)',
          borderBottom: `2px dashed ${spec.accent}`,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          paddingBottom: 12,
        }}
      >
        <span
          style={{
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: 1.5,
            color: spec.accent,
            background: 'rgba(9, 25, 30, 0.85)',
            padding: '4px 14px',
            borderRadius: 999,
          }}
        >
          {spec.label}
        </span>
      </div>

      {/* Right action rail (Like / Comment / Save / Share) */}
      <div
        style={{
          position: 'absolute',
          right: 18,
          top: spec.rightRailTop,
          height: spec.rightRailBottom - spec.rightRailTop,
          width: spec.rightRailW - 18,
          borderRadius: 20,
          background: 'rgba(232, 135, 159, 0.14)',
          border: `2px dashed ${spec.accent}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-evenly',
          padding: '16px 0',
        }}
      >
        {['♥', '💬', '🔖', '↗'].map((icon, i) => (
          <div
            key={i}
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              background: 'rgba(9, 25, 30, 0.72)',
              border: `1.5px solid ${spec.accent}`,
              color: '#F2F6F7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
            }}
          >
            {icon}
          </div>
        ))}
      </div>

      {/* Bottom caption/description danger zone */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: spec.bottomBarH,
          background: 'rgba(232, 135, 159, 0.16)',
          borderTop: `2px dashed ${spec.accent}`,
          padding: '24px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          gap: 10,
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 700, color: '#F2F6F7', opacity: 0.7 }}>
          @stardustletras
        </div>
        <div style={{ fontSize: 20, color: '#9BB2B8', opacity: 0.7 }}>
          Descripción del video · Audio original · #musica
        </div>
      </div>

      {/* Centered safe stage frame */}
      <div
        style={{
          position: 'absolute',
          left: STAGE_CENTERED.left,
          top: STAGE_CENTERED.top,
          width: STAGE_CENTERED.width,
          height: STAGE_CENTERED.height,
          border: '2px dashed rgba(90, 194, 176, 0.65)',
          borderRadius: 18,
        }}
      />

      {/* Caption placement line */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          width: 940,
          top: captionY - 10,
          height: 110,
          border: '2px dashed rgba(243, 211, 122, 0.8)',
          borderRadius: 14,
          background: 'rgba(243, 211, 122, 0.08)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'flex-end',
          padding: '4px 10px',
        }}
      >
        <span style={{ fontSize: 18, fontWeight: 700, color: '#F3D37A' }}>
          SUBTÍTULOS Y={captionY}
        </span>
      </div>
    </div>
  );
};
