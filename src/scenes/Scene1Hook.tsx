import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS, SAFE_WIDTH } from '../components/SafeStage';

const PHP_SLABS = [
  {
    prefix: '<div>',
    phpTag: '<?php echo',
    body: ' htmlspecialchars($p->nama); ',
    phpClose: '?>',
    suffix: '</div>',
    baseTilt: -2.2,
    delay: 142,
  },
  {
    prefix: '<span>',
    phpTag: '<?php echo',
    body: ' htmlspecialchars($p->harga); ',
    phpClose: '?>',
    suffix: '</span>',
    baseTilt: 1.9,
    delay: 168,
  },
  {
    prefix: '<p>',
    phpTag: '<?php echo',
    body: ' htmlspecialchars($p->stok); ',
    phpClose: '?>',
    suffix: '</p>',
    baseTilt: -1.6,
    delay: 194,
  },
];

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1: Eloquent Data Orbs from Eps. 03 (00:00 - 00:04)
  const orbsIntro = spring({
    frame,
    fps,
    config: { stiffness: 140, damping: 14 },
  });

  // Phase 2: Chaos & Flash on "tag PHP echo yang bikin HTML berantakan" (00:07 - 00:10.7)
  const chaosProgress = interpolate(frame, [210, 238], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const flashRed =
    frame >= 210 && frame < 322
      ? 0.5 + 0.5 * Math.sin((frame - 210) * 0.45)
      : 0;

  // Pops right on "bikin HTML berantakan" (~00:09.0)
  const badgePop = spring({
    frame: Math.max(0, frame - 266),
    fps,
    config: { stiffness: 215, damping: 11 },
  });

  // Phase 3: Laravel Red Blade Slice right on "Kenalin, Blade Templating" (~00:10.7)
  const sliceProgress = interpolate(frame, [316, 336], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const clearProgress = spring({
    frame: Math.max(0, frame - 324),
    fps,
    config: { stiffness: 145, damping: 15 },
  });

  const heroPop = spring({
    frame: Math.max(0, frame - 334),
    fps,
    config: { stiffness: 185, damping: 12 },
  });

  const subPillPop = spring({
    frame: Math.max(0, frame - 350),
    fps,
    config: { stiffness: 175, damping: 13 },
  });

  // Micro-shake on slab impacts & during chaos
  const slabShake =
    (frame >= 144 && frame <= 152) ||
    (frame >= 170 && frame <= 178) ||
    (frame >= 196 && frame <= 204)
      ? Math.sin(frame * 2.8) * 7
      : frame >= 215 && frame < 318
        ? Math.sin(frame * 1.1) * 3.5 * chaosProgress
        : 0;

  // Fade out messy section completely after slice splits it apart
  const messOpacity = interpolate(frame, [332, 348], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Scene exit fade
  const sceneOpacity = interpolate(frame, [378, 390], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        opacity: sceneOpacity,
      }}
    >
      {/* PHASE 1 & 2: ELOQUENT ORBS + TANGLED RAW PHP SLABS */}
      {messOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: messOpacity,
            transform: `translateX(${slabShake}px)`,
          }}
        >
          {/* Continuity Header: Eloquent Orbs from Episode 03 */}
          <div
            style={{
              position: 'absolute',
              top: 86,
              left: 0,
              width: SAFE_WIDTH,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `translateY(${interpolate(orbsIntro, [0, 1], [-40, 0]) - clearProgress * 220}px) scale(${interpolate(orbsIntro, [0, 1], [0.85, 1])})`,
              opacity: orbsIntro,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                backgroundColor: COLORS.emeraldSoft,
                border: `2px solid ${COLORS.emerald}`,
                borderRadius: 999,
                padding: '10px 24px',
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 700,
                color: COLORS.emeraldDark,
                marginBottom: 24,
              }}
            >
              <span>Eps. 03</span>
              <span style={{ opacity: 0.4 }}>•</span>
              <span>Product::all()</span>
            </div>

            {/* 3 Glowing Emerald Data Orbs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 52 }}>
              {['Kopi', 'Teh', 'Roti'].map((item, idx) => {
                const floatY = Math.sin(frame * 0.09 + idx * 1.9) * 10;
                const orbScale = spring({
                  frame: Math.max(0, frame - idx * 8),
                  fps,
                  config: { stiffness: 180, damping: 12 },
                });
                return (
                  <div
                    key={item}
                    style={{
                      position: 'relative',
                      width: 96,
                      height: 96,
                      borderRadius: 999,
                      background: `radial-gradient(circle at 32% 30%, #6EE7B7, ${COLORS.emerald} 58%, ${COLORS.emeraldDark})`,
                      boxShadow: `0 16px 36px rgba(16, 185, 129, 0.38), inset 0 4px 10px rgba(255,255,255,0.55)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                      fontFamily: FONT_MONO,
                      fontSize: 20,
                      fontWeight: 700,
                      transform: `translateY(${floatY}px) scale(${orbScale})`,
                    }}
                  >
                    {item}
                    <div
                      style={{
                        position: 'absolute',
                        inset: -10,
                        borderRadius: 999,
                        border: `2px dashed rgba(16, 185, 129, 0.45)`,
                        transform: `rotate(${frame * (idx % 2 === 0 ? 1.2 : -1.2)}deg)`,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Connecting Arrow Down */}
          <svg
            width={SAFE_WIDTH}
            height={140}
            viewBox={`0 0 ${SAFE_WIDTH} 140`}
            style={{
              position: 'absolute',
              top: 266,
              left: 0,
              opacity: interpolate(frame, [120, 142], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            <path
              d={`M ${SAFE_WIDTH / 2} 10 L ${SAFE_WIDTH / 2} 104`}
              stroke={chaosProgress > 0.3 ? COLORS.laravelRed : COLORS.slateLight}
              strokeWidth={4}
              strokeDasharray="10 10"
              strokeDashoffset={-frame * 1.8}
              fill="none"
            />
            <polygon
              points={`${SAFE_WIDTH / 2 - 12},98 ${SAFE_WIDTH / 2 + 12},98 ${SAFE_WIDTH / 2},118`}
              fill={chaosProgress > 0.3 ? COLORS.laravelRed : COLORS.slateLight}
            />
          </svg>

          {/* Tangled Squiggle Lines Behind Slabs during Chaos */}
          {chaosProgress > 0.05 && (
            <svg
              width={SAFE_WIDTH}
              height={540}
              viewBox={`0 0 ${SAFE_WIDTH} 540`}
              style={{
                position: 'absolute',
                top: 375,
                left: 0,
                opacity: chaosProgress * 0.65,
              }}
            >
              <path
                d="M 40 80 C 200 10, 290 220, 440 120 C 590 20, 680 260, 795 140"
                fill="none"
                stroke={COLORS.laravelRed}
                strokeWidth={5}
                strokeDasharray="16 12"
                strokeDashoffset={frame * 3}
              />
              <path
                d="M 60 360 C 220 470, 340 250, 520 390 C 660 490, 740 310, 800 370"
                fill="none"
                stroke={COLORS.amber}
                strokeWidth={4}
                strokeDasharray="12 14"
                strokeDashoffset={-frame * 2.5}
              />
            </svg>
          )}

          {/* Heavy Raw PHP + HTML Slabs */}
          <div
            style={{
              position: 'absolute',
              top: 396,
              left: 0,
              width: SAFE_WIDTH,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 28,
            }}
          >
            {PHP_SLABS.map((slab, idx) => {
              const slam = spring({
                frame: Math.max(0, frame - slab.delay),
                fps,
                config: { stiffness: 220, damping: 14, mass: 1.1 },
              });

              const twist =
                slab.baseTilt +
                Math.sin(frame * 0.22 + idx * 2.1) * 4.5 * chaosProgress;

              const splitX =
                idx % 2 === 0 ? -clearProgress * 540 : clearProgress * 540;
              const splitY =
                idx === 0
                  ? -clearProgress * 180
                  : idx === 2
                    ? clearProgress * 210
                    : 0;
              const splitRot =
                idx % 2 === 0 ? -clearProgress * 22 : clearProgress * 22;

              return (
                <div
                  key={idx}
                  style={{
                    width: 900,
                    backgroundColor: COLORS.deepInk,
                    borderRadius: 24,
                    padding: '26px 28px',
                    boxSizing: 'border-box',
                    border: `3px solid ${
                      flashRed > 0.45 ? COLORS.laravelRed : '#334155'
                    }`,
                    boxShadow:
                      flashRed > 0.45
                        ? '0 18px 40px rgba(255, 45, 32, 0.28)'
                        : '0 20px 36px rgba(15, 23, 42, 0.22)',
                    transform: `translate(${splitX}px, ${interpolate(slam, [0, 1], [-180, 0]) + splitY}px) rotate(${twist + splitRot}deg) scale(${interpolate(slam, [0, 1], [1.08, 1])})`,
                    opacity: slam,
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    fontWeight: 700,
                    color: '#E2E8F0',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    textAlign: 'center',
                  }}
                >
                  <span style={{ color: '#94A3B8' }}>{slab.prefix}</span>
                  <span
                    style={{
                      backgroundColor:
                        flashRed > 0.35
                          ? COLORS.laravelRed
                          : 'rgba(255, 45, 32, 0.25)',
                      color: '#FFFFFF',
                      padding: '4px 9px',
                      borderRadius: 8,
                      margin: '0 2px',
                    }}
                  >
                    {slab.phpTag}
                  </span>
                  <span style={{ color: '#CBD5E1' }}>{slab.body}</span>
                  <span
                    style={{
                      backgroundColor:
                        flashRed > 0.35
                          ? COLORS.laravelRed
                          : 'rgba(255, 45, 32, 0.25)',
                      color: '#FFFFFF',
                      padding: '4px 9px',
                      borderRadius: 8,
                      margin: '0 2px',
                    }}
                  >
                    {slab.phpClose}
                  </span>
                  <span style={{ color: '#94A3B8' }}>{slab.suffix}</span>
                </div>
              );
            })}
          </div>

          {/* Tilted Comic Reaction Badge: "HTML BERANTAKAN?!" */}
          <div
            style={{
              position: 'absolute',
              top: 845,
              left: 0,
              width: SAFE_WIDTH,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              transform: `scale(${badgePop}) rotate(-3deg) translateY(${clearProgress * 260}px)`,
              opacity: badgePop,
            }}
          >
            <div
              style={{
                backgroundColor: COLORS.laravelRed,
                color: '#FFFFFF',
                padding: '22px 44px',
                borderRadius: 24,
                fontSize: 48,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                boxShadow: '0 18px 0 #991B1B, 0 28px 46px rgba(255, 45, 32, 0.32)',
                border: '4px solid #FFFFFF',
              }}
            >
              HTML BERANTAKAN?!
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 600,
                color: COLORS.slateMuted,
                marginTop: 14,
              }}
            >
              Tag PHP panjang numpuk di dalam HTML
            </div>
          </div>
        </div>
      )}

      {/* LARAVEL RED BLADE BEAM SLICE (Frames 314-352) */}
      {frame >= 314 && frame <= 352 && (
        <svg
          width={SAFE_WIDTH + 120}
          height={1180}
          viewBox={`0 0 ${SAFE_WIDTH + 120} 1180`}
          style={{
            position: 'absolute',
            top: 0,
            left: -60,
            pointerEvents: 'none',
            zIndex: 50,
            opacity: interpolate(frame, [334, 352], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <defs>
            <linearGradient id="blade-beam-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.laravelRed} stopOpacity={0} />
              <stop offset="45%" stopColor={COLORS.laravelRed} stopOpacity={1} />
              <stop offset="70%" stopColor="#FFFFFF" stopOpacity={1} />
              <stop offset="100%" stopColor={COLORS.laravelRed} stopOpacity={0.9} />
            </linearGradient>
          </defs>
          <line
            x1={-40}
            y1={790}
            x2={interpolate(sliceProgress, [0, 1], [-40, SAFE_WIDTH + 160])}
            y2={interpolate(sliceProgress, [0, 1], [790, 310])}
            stroke="url(#blade-beam-grad)"
            strokeWidth={26}
            strokeLinecap="round"
          />
          <line
            x1={-40}
            y1={790}
            x2={interpolate(sliceProgress, [0, 1], [-40, SAFE_WIDTH + 160])}
            y2={interpolate(sliceProgress, [0, 1], [790, 310])}
            stroke="#FFFFFF"
            strokeWidth={7}
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* PHASE 3: HERO REVEAL — BLADE TEMPLATING */}
      {frame >= 332 && (
        <div
          style={{
            position: 'absolute',
            top: 190,
            left: 0,
            width: SAFE_WIDTH,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          {/* Geometric Blade Prism Mark */}
          <div
            style={{
              width: 176,
              height: 176,
              borderRadius: 42,
              backgroundColor: COLORS.laravelRed,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 26px 56px rgba(255, 45, 32, 0.34)',
              transform: `scale(${heroPop}) rotate(${interpolate(heroPop, [0, 1], [-18, -4])}deg)`,
              marginBottom: 48,
              position: 'relative',
            }}
          >
            <svg width={96} height={96} viewBox="0 0 96 96" fill="none">
              <path
                d="M22 28L38 48L22 68"
                stroke="#FFFFFF"
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M74 28L58 48L74 68"
                stroke="#FFFFFF"
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={48} cy={48} r={8} fill="#FBBF24" />
            </svg>
            <div
              style={{
                position: 'absolute',
                top: -16,
                right: -28,
                backgroundColor: COLORS.deepInk,
                color: '#FFFFFF',
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 700,
                padding: '8px 16px',
                borderRadius: 14,
                transform: 'rotate(8deg)',
              }}
            >
              .blade.php
            </div>
          </div>

          {/* Hero Kinetic Title */}
          <div
            style={{
              transform: `translateY(${interpolate(heroPop, [0, 1], [60, 0])}px) scale(${interpolate(heroPop, [0, 1], [0.85, 1])})`,
              opacity: heroPop,
            }}
          >
            <div
              style={{
                fontSize: 74,
                fontWeight: 800,
                lineHeight: 1.02,
                letterSpacing: '-0.03em',
                color: COLORS.deepInk,
              }}
            >
              BLADE
            </div>
            <div
              style={{
                fontSize: 74,
                fontWeight: 800,
                lineHeight: 1.04,
                letterSpacing: '-0.03em',
                color: COLORS.laravelRed,
                transform: 'rotate(-1.5deg)',
                marginTop: 6,
              }}
            >
              TEMPLATING
            </div>
          </div>

          {/* Sub-pill */}
          <div
            style={{
              marginTop: 46,
              backgroundColor: COLORS.deepInk,
              color: '#FFFFFF',
              padding: '22px 38px',
              borderRadius: 999,
              fontSize: 30,
              fontWeight: 600,
              boxShadow: '0 18px 36px rgba(15, 23, 42, 0.18)',
              transform: `translateY(${interpolate(subPillPop, [0, 1], [40, 0])}px) scale(${subPillPop}) rotate(1.2deg)`,
              opacity: subPillPop,
              maxWidth: 780,
            }}
          >
            Tampilan Rapi Tanpa Tag PHP Panjang
          </div>

          {/* Accent Decorative Dots */}
          <div
            style={{
              display: 'flex',
              gap: 16,
              marginTop: 40,
              opacity: subPillPop,
            }}
          >
            {[COLORS.emerald, COLORS.laravelRed, COLORS.violet, COLORS.amber].map(
              (c, i) => (
                <div
                  key={c}
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 999,
                    backgroundColor: c,
                    transform: `translateY(${Math.sin(frame * 0.15 + i * 1.3) * 6}px)`,
                  }}
                />
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
