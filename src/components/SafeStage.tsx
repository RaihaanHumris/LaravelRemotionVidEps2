import React from 'react';
import { loadFont as loadPlusJakarta } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';

const { fontFamily: plusJakartaFamily } = loadPlusJakarta('normal', {
  weights: ['600', '800'],
  subsets: ['latin'],
});

const { fontFamily: jetBrainsMonoFamily } = loadJetBrainsMono('normal', {
  weights: ['700'],
  subsets: ['latin'],
});

export const FONT_SANS = plusJakartaFamily;
export const FONT_MONO = jetBrainsMonoFamily;

export const COLORS = {
  bg: '#FFFFFF',
  grid: '#E5E7EB',
  laravelRed: '#FF2D20',
  deepInk: '#0F172A',
  slateMuted: '#475569',
  slateLight: '#94A3B8',
  emerald: '#10B981',
  emeraldDark: '#047857',
  emeraldSoft: '#ECFDF5',
  violet: '#8B5CF6',
  violetSoft: '#F5F3FF',
  amber: '#F59E0B',
  amberSoft: '#FFFBEB',
  redSoft: '#FEF2F2',
  cardSurface: '#F8FAFC',
  borderSubtle: '#E2E8F0',
} as const;

export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 1920;

export const SAFE_TOP = 260;
export const SAFE_BOTTOM = 480;
export const SAFE_LEFT = 0;
export const SAFE_RIGHT = 0;
export const SAFE_WIDTH = CANVAS_WIDTH; // 1080 (no side safe margins)
export const SAFE_HEIGHT = CANVAS_HEIGHT - SAFE_TOP - SAFE_BOTTOM; // 1180

interface SafeStageProps {
  children: React.ReactNode;
  showGuides?: boolean;
}

export const SafeStage: React.FC<SafeStageProps> = ({
  children,
  showGuides = false,
}) => {
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: SAFE_TOP,
          left: SAFE_LEFT,
          width: SAFE_WIDTH,
          height: SAFE_HEIGHT,
          overflow: 'visible',
          fontFamily: FONT_SANS,
          color: COLORS.deepInk,
          boxSizing: 'border-box',
        }}
      >
        {children}
      </div>

      {showGuides && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 9999,
            fontFamily: FONT_MONO,
          }}
        >
          {/* Top Exclusion Zone (0 - 260px) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: CANVAS_WIDTH,
              height: SAFE_TOP,
              backgroundColor: 'rgba(255, 45, 32, 0.10)',
              borderBottom: '3px dashed #FF2D20',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FF2D20',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            TOP UNSAFE ZONE · 0–260px (Reels / TikTok Header)
          </div>

          {/* Bottom Exclusion Zone (1440 - 1920px) */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: CANVAS_WIDTH,
              height: SAFE_BOTTOM,
              backgroundColor: 'rgba(255, 45, 32, 0.10)',
              borderTop: '3px dashed #FF2D20',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '32px 48px',
              boxSizing: 'border-box',
              color: '#FF2D20',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.04em',
              gap: 12,
              textAlign: 'center',
            }}
          >
            <div>BOTTOM UNSAFE ZONE · 1440–1920px</div>
            <div style={{ fontSize: 18, opacity: 0.85 }}>
              Reserved for IG/TikTok captions, username &amp; audio ticker
            </div>
          </div>

          {/* Active Safe Stage Frame Label */}
          <div
            style={{
              position: 'absolute',
              top: SAFE_TOP,
              left: SAFE_LEFT,
              width: SAFE_WIDTH,
              height: SAFE_HEIGHT,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                position: 'absolute',
                bottom: 14,
                right: 24,
                backgroundColor: '#FF2D20',
                color: '#FFFFFF',
                padding: '6px 14px',
                borderRadius: 8,
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              SAFE STAGE: {SAFE_WIDTH}×{SAFE_HEIGHT} (TOP &amp; BOTTOM ONLY)
            </div>
          </div>
        </div>
      )}
    </>
  );
};
