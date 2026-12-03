import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS, SAFE_WIDTH } from '../components/SafeStage';

const SUMMARY_PILLS = [
  {
    text: '🎨 HTML Tetap Bersih',
    sub: 'Bebas tag <?php echo ?> kusut',
    accent: COLORS.laravelRed,
    softBg: COLORS.redSoft,
    tilt: -1.6,
    delay: 58,
  },
  {
    text: '⚡ Sintaks Ringkas',
    sub: 'Cukup {{ }} dan @foreach',
    accent: COLORS.amber,
    softBg: COLORS.amberSoft,
    tilt: 1.6,
    delay: 92,
  },
  {
    text: '🛡️ Anti XSS Bawaan',
    sub: 'Auto escape input pengguna',
    accent: COLORS.emerald,
    softBg: COLORS.emeraldSoft,
    tilt: -1.4,
    delay: 124,
  },
];

export const Scene5Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleIn = spring({
    frame,
    fps,
    config: { stiffness: 170, damping: 14 },
  });

  // Pops right on "Cek eksplorasi kode lainnya di GitHub saya" (~00:56.3)
  const cardIn = spring({
    frame: Math.max(0, frame - 156),
    fps,
    config: { stiffness: 165, damping: 13 },
  });

  const ctaPulse = 1 + Math.sin(frame * 0.12) * 0.02;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
      }}
    >
      {/* UPPER-MIDDLE: KINETIC HEADLINE + 3 STACKED SUMMARY PILLS */}
      <div
        style={{
          position: 'absolute',
          top: 94,
          left: 0,
          width: SAFE_WIDTH,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontSize: 58,
            fontWeight: 800,
            color: COLORS.deepInk,
            letterSpacing: '-0.03em',
            textAlign: 'center',
            lineHeight: 1.08,
            marginBottom: 42,
            transform: `translateY(${interpolate(titleIn, [0, 1], [-30, 0])}px) scale(${interpolate(titleIn, [0, 1], [0.9, 1])})`,
            opacity: titleIn,
          }}
        >
          Kenapa Pakai{' '}
          <span style={{ color: COLORS.laravelRed }}>Blade</span>?
        </div>

        {/* Vertically Stacked Kinetic Pills */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28,
            width: '100%',
          }}
        >
          {SUMMARY_PILLS.map((pill, idx) => {
            const pop = spring({
              frame: Math.max(0, frame - pill.delay),
              fps,
              config: { stiffness: 185, damping: 12 },
            });
            const floatY = Math.sin(frame * 0.07 + idx * 1.8) * 4;

            return (
              <div
                key={pill.text}
                style={{
                  width: 720,
                  backgroundColor: '#FFFFFF',
                  borderRadius: 32,
                  border: `4px solid ${pill.accent}`,
                  padding: '24px 36px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: '0 18px 36px rgba(15, 23, 42, 0.08)',
                  transform: `translateY(${interpolate(pop, [0, 1], [65, 0]) + floatY}px) scale(${pop}) rotate(${pill.tilt}deg)`,
                  opacity: pop,
                }}
              >
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 800,
                    color: COLORS.deepInk,
                    letterSpacing: '-0.02em',
                  }}
                >
                  {pill.text}
                </div>
                <div
                  style={{
                    backgroundColor: pill.softBg,
                    color: COLORS.deepInk,
                    fontSize: 20,
                    fontWeight: 600,
                    padding: '10px 18px',
                    borderRadius: 999,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {pill.sub}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* LOWER-MIDDLE DEVELOPER OUTRO CARD (bottom: 40px inside SafeStage => y ≈ 1400px on 1920 canvas) */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          left: (SAFE_WIDTH - 760) / 2,
          width: 760,
          backgroundColor: COLORS.deepInk,
          borderRadius: 36,
          padding: '38px 44px',
          boxSizing: 'border-box',
          border: `4px solid ${COLORS.laravelRed}`,
          boxShadow: '0 28px 60px rgba(15, 23, 42, 0.24)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 14,
          transform: `translateY(${interpolate(cardIn, [0, 1], [90, 0])}px) scale(${cardIn})`,
          opacity: cardIn,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 21,
            fontWeight: 700,
            color: '#94A3B8',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          Created by
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 44,
            fontWeight: 800,
            color: '#FFFFFF',
            letterSpacing: '-0.02em',
            lineHeight: 1.15,
          }}
        >
          Muhammad Raihaan Humris
        </div>

        {/* GitHub Badge with Crisp Vector Octocat Mark */}
        <div
          style={{
            marginTop: 10,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            backgroundColor: '#1E293B',
            border: '2px solid #334155',
            padding: '16px 32px',
            borderRadius: 999,
            transform: `scale(${ctaPulse})`,
          }}
        >
          <svg
            width={34}
            height={34}
            viewBox="0 0 24 24"
            fill="#FFFFFF"
            aria-hidden="true"
          >
            <path d="M12 0.297C5.37 0.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 27,
              fontWeight: 700,
              color: '#F8FAFC',
            }}
          >
            github.com/RaihaanHumris
          </span>
        </div>

        <div
          style={{
            marginTop: 6,
            fontSize: 21,
            fontWeight: 600,
            color: '#FCA5A5',
          }}
        >
          Sampai ketemu di Episode 05!
        </div>
      </div>
    </div>
  );
};
