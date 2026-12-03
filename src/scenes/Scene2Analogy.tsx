import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS, SAFE_WIDTH } from '../components/SafeStage';

const OUTPUT_CARDS = [
  {
    title: 'Kartu 1',
    subtitle: 'Data Produk #01',
    accent: COLORS.emerald,
    triggerFrame: 235,
  },
  {
    title: 'Kartu 2',
    subtitle: 'Data Produk #02',
    accent: COLORS.violet,
    triggerFrame: 278,
  },
  {
    title: 'Kartu 3',
    subtitle: 'Data Produk #03',
    accent: COLORS.amber,
    triggerFrame: 320,
  },
];

export const Scene2Analogy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Stage entrances
  const topIn = spring({
    frame,
    fps,
    config: { stiffness: 160, damping: 14 },
  });

  const stampIn = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { stiffness: 175, damping: 12 },
  });

  // Pops on "mesin cetak kartu otomatis" (~00:15.2)
  const callout1In = spring({
    frame: Math.max(0, frame - 64),
    fps,
    config: { stiffness: 190, damping: 12 },
  });

  // Pops on "satu cetakan desain HTML" (~00:18.2)
  const callout2In = spring({
    frame: Math.max(0, frame - 152),
    fps,
    config: { stiffness: 190, damping: 12 },
  });

  // Compute elastic stamp compression pulses right on "nyetak kartunya berulang kali"
  const pulseFrames = [220, 263, 305];
  let stampCompression = 0;
  for (const pf of pulseFrames) {
    if (frame >= pf && frame <= pf + 24) {
      const local = frame - pf;
      const env = Math.sin((local / 24) * Math.PI);
      stampCompression = Math.max(stampCompression, env);
    }
  }
  const stampScaleY = 1 - stampCompression * 0.14;
  const stampScaleX = 1 + stampCompression * 0.06;

  // Laser scanline sweeping inside Blade Stamp Frame
  const laserY = 26 + ((Math.sin(frame * 0.14) + 1) / 2) * 142;

  // Traveling orb pulse position down the central conduit
  const getPulseDotY = (startFrame: number) => {
    const p = interpolate(frame, [startFrame - 20, startFrame + 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return { p, y: interpolate(p, [0, 1], [268, 818]) };
  };

  // Exit fade at end of 375-frame segment (00:25.5)
  const sceneOpacity = interpolate(frame, [360, 375], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const centerX = SAFE_WIDTH / 2;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        opacity: sceneOpacity,
      }}
    >
      {/* VERTICAL ANIMATED SVG FLOW CONDUITS (Top -> Stamp -> Cards) */}
      <svg
        width={SAFE_WIDTH}
        height={1180}
        viewBox={`0 0 ${SAFE_WIDTH} 1180`}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        {/* Conduit 1: Orbs to Blade Stamp */}
        <path
          d={`M ${centerX} 265 L ${centerX} 455`}
          stroke={COLORS.emerald}
          strokeWidth={5}
          strokeDasharray="12 12"
          strokeDashoffset={-frame * 2.4}
          fill="none"
          opacity={topIn}
        />
        <polygon
          points={`${centerX - 13},442 ${centerX + 13},442 ${centerX},460`}
          fill={COLORS.emerald}
          opacity={stampIn}
        />

        {/* Side tributary lines from left & right orbs */}
        <path
          d={`M ${centerX - 140} 230 Q ${centerX - 140} 340 ${centerX} 360`}
          stroke={COLORS.emerald}
          strokeWidth={3}
          strokeDasharray="8 10"
          strokeDashoffset={-frame * 2.1}
          fill="none"
          opacity={topIn * 0.55}
        />
        <path
          d={`M ${centerX + 140} 230 Q ${centerX + 140} 340 ${centerX} 360`}
          stroke={COLORS.emerald}
          strokeWidth={3}
          strokeDasharray="8 10"
          strokeDashoffset={-frame * 2.1}
          fill="none"
          opacity={topIn * 0.55}
        />

        {/* Conduit 2: Blade Stamp to Output Cards */}
        <path
          d={`M ${centerX} 670 L ${centerX} 812`}
          stroke={COLORS.laravelRed}
          strokeWidth={5}
          strokeDasharray="12 12"
          strokeDashoffset={-frame * 2.8}
          fill="none"
          opacity={stampIn}
        />
        <polygon
          points={`${centerX - 13},798 ${centerX + 13},798 ${centerX},818`}
          fill={COLORS.laravelRed}
          opacity={stampIn}
        />

        {/* Traveling Energy Beads */}
        {pulseFrames.map((pf, idx) => {
          const { p, y } = getPulseDotY(pf);
          if (p <= 0.01 || p >= 0.99) return null;
          const isPastStamp = y > 560;
          return (
            <g key={idx}>
              <circle
                cx={centerX}
                cy={y}
                r={18}
                fill={isPastStamp ? COLORS.laravelRed : COLORS.emerald}
                opacity={0.25}
              />
              <circle
                cx={centerX}
                cy={y}
                r={10}
                fill={isPastStamp ? COLORS.laravelRed : COLORS.emerald}
              />
            </g>
          );
        })}
      </svg>

      {/* STAGE 1 — TOP (y: 110 of SafeStage): Cluster of Glowing Emerald Data Orbs */}
      <div
        style={{
          position: 'absolute',
          top: 110,
          left: (SAFE_WIDTH - 640) / 2,
          width: 640,
          height: 158,
          backgroundColor: COLORS.emeraldSoft,
          border: `3px solid ${COLORS.emerald}`,
          borderRadius: 34,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          boxShadow: '0 18px 40px rgba(16, 185, 129, 0.16)',
          transform: `translateY(${interpolate(topIn, [0, 1], [-45, 0])}px) scale(${interpolate(topIn, [0, 1], [0.9, 1])})`,
          opacity: topIn,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 38 }}>
          {[0, 1, 2].map((i) => {
            const bob = Math.sin(frame * 0.1 + i * 2.1) * 7;
            return (
              <div
                key={i}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 999,
                  background: `radial-gradient(circle at 30% 30%, #6EE7B7, ${COLORS.emerald} 60%, ${COLORS.emeraldDark})`,
                  boxShadow: '0 8px 20px rgba(16, 185, 129, 0.45)',
                  transform: `translateY(${bob}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontFamily: FONT_MONO,
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                #{i + 1}
              </div>
            );
          })}
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 800,
            color: COLORS.emeraldDark,
            letterSpacing: '-0.01em',
          }}
        >
          Data dari Database
        </div>
      </div>

      {/* FLOATING CALLOUT 1: "Mesin Cetak Otomatis" */}
      <div
        style={{
          position: 'absolute',
          top: 314,
          right: 72,
          backgroundColor: COLORS.amber,
          color: COLORS.deepInk,
          padding: '14px 26px',
          borderRadius: 20,
          fontSize: 26,
          fontWeight: 800,
          boxShadow: '0 12px 26px rgba(245, 158, 11, 0.30)',
          transform: `scale(${callout1In}) rotate(-2.5deg)`,
          opacity: callout1In,
          zIndex: 10,
        }}
      >
        Mesin Cetak Otomatis
      </div>

      {/* STAGE 2 — CENTER (y: 460 of SafeStage): Blade Stamp Frame */}
      <div
        style={{
          position: 'absolute',
          top: 460,
          left: (SAFE_WIDTH - 720) / 2,
          width: 720,
          height: 208,
          backgroundColor: COLORS.deepInk,
          borderRadius: 34,
          border: `5px solid ${COLORS.laravelRed}`,
          boxShadow: `0 26px 56px rgba(255, 45, 32, ${0.22 + stampCompression * 0.25})`,
          transform: `scale(${stampIn * stampScaleX}, ${stampIn * stampScaleY})`,
          opacity: stampIn,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 36px',
          boxSizing: 'border-box',
        }}
      >
        {/* Corner Registration Marks */}
        {[
          { top: 14, left: 16, borderTop: '4px solid #FF2D20', borderLeft: '4px solid #FF2D20' },
          { top: 14, right: 16, borderTop: '4px solid #FF2D20', borderRight: '4px solid #FF2D20' },
          { bottom: 14, left: 16, borderBottom: '4px solid #FF2D20', borderLeft: '4px solid #FF2D20' },
          { bottom: 14, right: 16, borderBottom: '4px solid #FF2D20', borderRight: '4px solid #FF2D20' },
        ].map((corner, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              width: 24,
              height: 24,
              ...corner,
            }}
          />
        ))}

        {/* Pulsing Horizontal Laser Guide */}
        <div
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            top: laserY,
            height: 3,
            background: `linear-gradient(90deg, transparent, ${COLORS.laravelRed}, #FCA5A5, ${COLORS.laravelRed}, transparent)`,
            opacity: 0.85,
          }}
        />

        {/* Die-cut Blueprint Inner Frame */}
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 700,
            color: '#FCA5A5',
            letterSpacing: '0.06em',
            marginBottom: 10,
          }}
        >
          BLADE STAMP ENGINE
        </div>
        <div
          style={{
            fontSize: 36,
            fontWeight: 800,
            color: '#FFFFFF',
            letterSpacing: '-0.02em',
            textAlign: 'center',
          }}
        >
          1 Cetakan Kartu{' '}
          <span style={{ color: '#FBBF24', fontFamily: FONT_MONO, fontSize: 30 }}>
            (.blade.php)
          </span>
        </div>
        <div
          style={{
            marginTop: 14,
            display: 'flex',
            gap: 10,
          }}
        >
          <div style={{ width: 92, height: 10, borderRadius: 99, backgroundColor: '#334155' }} />
          <div style={{ width: 140, height: 10, borderRadius: 99, backgroundColor: COLORS.laravelRed }} />
          <div style={{ width: 64, height: 10, borderRadius: 99, backgroundColor: '#334155' }} />
        </div>
      </div>

      {/* FLOATING CALLOUT 2: "1 Desain = Banyak Kartu" */}
      <div
        style={{
          position: 'absolute',
          top: 702,
          left: 72,
          backgroundColor: COLORS.violet,
          color: '#FFFFFF',
          padding: '14px 26px',
          borderRadius: 20,
          fontSize: 26,
          fontWeight: 800,
          boxShadow: '0 14px 30px rgba(139, 92, 246, 0.30)',
          transform: `scale(${callout2In}) rotate(2deg)`,
          opacity: callout2In,
          zIndex: 10,
        }}
      >
        1 Desain = Banyak Kartu
      </div>

      {/* STAGE 3 — BOTTOM (y: 820 of SafeStage): Three Stacked Clean UI Cards */}
      <div
        style={{
          position: 'absolute',
          top: 820,
          left: (SAFE_WIDTH - 700) / 2,
          width: 700,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {OUTPUT_CARDS.map((card, idx) => {
          const cardPop = spring({
            frame: Math.max(0, frame - card.triggerFrame),
            fps,
            config: { stiffness: 175, damping: 12 },
          });

          return (
            <div
              key={card.title}
              style={{
                width: '100%',
                height: 92,
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                border: `3px solid ${COLORS.borderSubtle}`,
                boxShadow: '0 14px 30px rgba(15, 23, 42, 0.08)',
                padding: '0 28px',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transform: `translateY(${interpolate(cardPop, [0, 1], [-85, 0])}px) scale(${interpolate(cardPop, [0, 1], [0.82, 1])})`,
                opacity: cardPop,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 16,
                    backgroundColor: card.accent,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  0{idx + 1}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 800,
                      color: COLORS.deepInk,
                      lineHeight: 1.15,
                    }}
                  >
                    {card.title}
                  </div>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 600,
                      color: COLORS.slateMuted,
                    }}
                  >
                    {card.subtitle}
                  </div>
                </div>
              </div>

              {/* Clean UI Skeleton Bars */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 84,
                    height: 14,
                    borderRadius: 99,
                    backgroundColor: '#E2E8F0',
                  }}
                />
                <div
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: COLORS.emeraldSoft,
                    color: COLORS.emeraldDark,
                    fontFamily: FONT_MONO,
                    fontSize: 18,
                    fontWeight: 700,
                  }}
                >
                  HTML ✓
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
