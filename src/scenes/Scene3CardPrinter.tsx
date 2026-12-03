import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS, SAFE_WIDTH } from '../components/SafeStage';

interface ProductItem {
  name: string;
  price: string;
  tag: string;
  dropFrame: number;
  impactFrame: number;
  accent: string;
  softBg: string;
  icon: 'coffee' | 'tea' | 'toast';
}

const PRODUCTS: ProductItem[] = [
  {
    name: 'Kopi Gayo',
    price: 'Rp 28.000',
    tag: 'Arabika Aceh',
    dropFrame: 325,
    impactFrame: 344,
    accent: COLORS.emerald,
    softBg: COLORS.emeraldSoft,
    icon: 'coffee',
  },
  {
    name: 'Teh Tarik',
    price: 'Rp 18.000',
    tag: 'Krimer Spesial',
    dropFrame: 365,
    impactFrame: 384,
    accent: COLORS.amber,
    softBg: COLORS.amberSoft,
    icon: 'tea',
  },
  {
    name: 'Roti Bakar',
    price: 'Rp 22.000',
    tag: 'Cokelat Keju',
    dropFrame: 405,
    impactFrame: 424,
    accent: COLORS.violet,
    softBg: COLORS.violetSoft,
    icon: 'toast',
  },
];

const ProductGlyph: React.FC<{ type: ProductItem['icon']; color: string }> = ({
  type,
  color,
}) => {
  if (type === 'coffee') {
    return (
      <svg width={44} height={44} viewBox="0 0 44 44" fill="none">
        <path
          d="M10 16H28V27C28 31.4 24.4 35 20 35H18C13.6 35 10 31.4 10 27V16Z"
          stroke={color}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <path
          d="M28 19H31.5C33.9 19 35.5 20.6 35.5 23C35.5 25.4 33.9 27 31.5 27H28"
          stroke={color}
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <path
          d="M15 9C15 11 16.5 11.5 16.5 13M22 9C22 11 23.5 11.5 23.5 13"
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (type === 'tea') {
    return (
      <svg width={44} height={44} viewBox="0 0 44 44" fill="none">
        <path
          d="M12 13H32L29 35H15L12 13Z"
          stroke={color}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <path
          d="M14 21H30"
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle cx={22} cy={27} r={3} fill={color} />
      </svg>
    );
  }
  return (
    <svg width={44} height={44} viewBox="0 0 44 44" fill="none">
      <path
        d="M10 18C10 13 15 10 22 10C29 10 34 13 34 18C34 20.5 32.5 22 31 23V34H13V23C11.5 22 10 20.5 10 18Z"
        stroke={color}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <rect x={18} y={20} width={8} height={8} rx={2} fill={color} />
    </svg>
  );
};

export const Scene3CardPrinter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // --- PHASE 1 (Frames 0-285): Echo Morph -> Blade Code Frame ---
  const echoIn = spring({
    frame,
    fps,
    config: { stiffness: 170, damping: 14 },
  });

  // Morphs right on "bungkus variabel pakai kurung kurawal ganda" (~00:28.7)
  const morphProgress = spring({
    frame: Math.max(0, frame - 96),
    fps,
    config: { stiffness: 165, damping: 13 },
  });

  // Reveals @foreach frame right on "Terus, bungkus satu kartu desain pakai @foreach" (~00:32.3)
  const codeFrameIn = spring({
    frame: Math.max(0, frame - 205),
    fps,
    config: { stiffness: 165, damping: 14 },
  });

  // --- PHASE 2 (Frames 285-465): Code Frame rises into Blade Stamp Engine (~00:35.0) ---
  const stampModeProgress = spring({
    frame: Math.max(0, frame - 285),
    fps,
    config: { stiffness: 145, damping: 15 },
  });

  // Compute stamp elastic squash-and-stretch on each orb impact (344, 384, 424)
  let stampImpact = 0;
  let activeLoopIndex = 0;
  let lastImpactFrame = -999;

  for (let i = 0; i < PRODUCTS.length; i++) {
    const imp = PRODUCTS[i].impactFrame;
    if (frame >= imp) {
      activeLoopIndex = i + 1;
      lastImpactFrame = imp;
    }
    if (frame >= imp && frame <= imp + 22) {
      const env = Math.sin(((frame - imp) / 22) * Math.PI);
      stampImpact = Math.max(stampImpact, env);
    }
  }

  const stampScaleY = 1 - stampImpact * 0.15; // compresses down to 0.85
  const stampScaleX = 1 + stampImpact * 0.065;

  // Reaction badge pop on each stamp impact
  const autoBadgePop =
    lastImpactFrame > 0
      ? spring({
          frame: Math.max(0, frame - lastImpactFrame),
          fps,
          config: { stiffness: 210, damping: 11 },
        })
      : 0;

  // Code frame vertical position transitions from center (y: 440) to stamp position (y: 224)
  const codeFrameY = interpolate(stampModeProgress, [0, 1], [440, 224]);

  // Fade out morph hero pill once code frame takes over
  const morphStageOpacity = interpolate(frame, [196, 214], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Scene exit fade at end of 465-frame segment (00:41.0)
  const sceneOpacity = interpolate(frame, [450, 465], [1, 0], {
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
      {/* PHASE 1A (Frames 0-152): <?php echo $product->nama; ?> morphs into {{ $product->nama }} */}
      {morphStageOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 250,
            left: 0,
            width: SAFE_WIDTH,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: morphStageOpacity,
          }}
        >
          <div
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: COLORS.slateMuted,
              marginBottom: 34,
              opacity: echoIn,
            }}
          >
            {morphProgress < 0.5 ? 'Cara Lama (Panjang)' : 'Sintaks Blade ✨'}
          </div>

          {/* Bulky PHP Echo Slab shrinking out */}
          {morphProgress < 0.75 && (
            <div
              style={{
                backgroundColor: '#1E293B',
                color: '#F8FAFC',
                fontFamily: FONT_MONO,
                fontSize: 28,
                fontWeight: 700,
                padding: '32px 42px',
                borderRadius: 26,
                border: `4px solid ${COLORS.laravelRed}`,
                boxShadow: '0 22px 44px rgba(15, 23, 42, 0.22)',
                transform: `scale(${echoIn * interpolate(morphProgress, [0, 0.75], [1, 0.52])}) rotate(${interpolate(morphProgress, [0, 0.75], [-1.5, 4])}deg)`,
                opacity: interpolate(morphProgress, [0.35, 0.75], [1, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                position: 'absolute',
                top: 90,
              }}
            >
              <span style={{ color: '#FF6B6B' }}>&lt;?php echo</span>{' '}
              <span style={{ color: '#6EE7B7' }}>$product-&gt;nama</span>
              <span style={{ color: '#FF6B6B' }}>; ?&gt;</span>
            </div>
          )}

          {/* Sleek Glowing {{ $product->nama }} Pill */}
          {morphProgress > 0.25 && (
            <div
              style={{
                position: 'absolute',
                top: 86,
                backgroundColor: COLORS.deepInk,
                color: '#FFFFFF',
                fontFamily: FONT_MONO,
                fontSize: 40,
                fontWeight: 700,
                padding: '34px 56px',
                borderRadius: 999,
                border: `5px solid ${COLORS.amber}`,
                boxShadow:
                  '0 24px 56px rgba(245, 158, 11, 0.34), 0 0 0 12px rgba(245, 158, 11, 0.12)',
                transform: `scale(${interpolate(morphProgress, [0.25, 1], [0.5, 1])}) rotate(-1.5deg)`,
                opacity: interpolate(morphProgress, [0.25, 0.55], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
              }}
            >
              <span style={{ color: COLORS.amber }}>{'{{ '}</span>
              <span style={{ color: '#6EE7B7' }}>$product-&gt;nama</span>
              <span style={{ color: COLORS.amber }}>{' }}'}</span>
            </div>
          )}

          {/* Callout below pill */}
          <div
            style={{
              marginTop: 215,
              backgroundColor: COLORS.emeraldSoft,
              color: COLORS.emeraldDark,
              border: `2px solid ${COLORS.emerald}`,
              padding: '14px 30px',
              borderRadius: 999,
              fontSize: 28,
              fontWeight: 800,
              opacity: interpolate(morphProgress, [0.6, 1], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
              transform: `translateY(${interpolate(morphProgress, [0.6, 1], [20, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}px)`,
            }}
          >
            Cukup Kurung Kurawal Ganda!
          </div>
        </div>
      )}

      {/* PHASE 2: DROPPING EMERALD DATA ORBS ABOVE STAMP ENGINE */}
      {frame >= 285 && (
        <div
          style={{
            position: 'absolute',
            top: 82,
            left: 0,
            width: SAFE_WIDTH,
            height: 220,
            pointerEvents: 'none',
            zIndex: 12,
          }}
        >
          {/* Conveyor label */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: (SAFE_WIDTH - 770) / 2,
              fontSize: 22,
              fontWeight: 700,
              color: COLORS.emeraldDark,
              fontFamily: FONT_MONO,
              opacity: stampModeProgress,
            }}
          >
            INPUT: $products
          </div>

          {PRODUCTS.map((item, idx) => {
            // Waiting position in queue before dropFrame
            const queueX = centerX - 180 + idx * 180;
            const dropP = interpolate(
              frame,
              [item.dropFrame, item.impactFrame],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );

            // Hide orb right after it absorbs into the stamp
            const absorbOpacity = interpolate(
              frame,
              [item.impactFrame - 2, item.impactFrame + 5],
              [1, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );

            if (absorbOpacity <= 0.01) return null;

            const orbX = interpolate(dropP, [0, 0.55, 1], [queueX, centerX, centerX]);
            const orbY = interpolate(dropP, [0, 1], [56, 188]);
            const bob = dropP === 0 ? Math.sin(frame * 0.1 + idx * 2) * 7 : 0;
            const orbScale = interpolate(dropP, [0, 0.85, 1], [1, 1.08, 0.65]);

            return (
              <div
                key={item.name}
                style={{
                  position: 'absolute',
                  left: orbX - 74,
                  top: orbY + bob - 40,
                  width: 148,
                  height: 76,
                  borderRadius: 999,
                  background: `radial-gradient(circle at 28% 28%, #6EE7B7, ${COLORS.emerald} 62%, ${COLORS.emeraldDark})`,
                  boxShadow: '0 14px 32px rgba(16, 185, 129, 0.40)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  fontWeight: 800,
                  transform: `scale(${orbScale * stampModeProgress})`,
                  opacity: absorbOpacity * stampModeProgress,
                  border: '3px solid #FFFFFF',
                }}
              >
                {item.name}
              </div>
            );
          })}
        </div>
      )}

      {/* BLADE CODE FRAME -> TRANSFORMS INTO BLADE STAMP ENGINE */}
      {frame >= 204 && (
        <div
          style={{
            position: 'absolute',
            top: codeFrameY,
            left: (SAFE_WIDTH - 770) / 2,
            width: 770,
            zIndex: 20,
            transform: `scale(${codeFrameIn * stampScaleX}, ${codeFrameIn * stampScaleY})`,
            opacity: codeFrameIn,
          }}
        >
          {/* Mechanical Red Die-Cut Top Collar (appears in stamp mode) */}
          <div
            style={{
              height: 16,
              width: 240,
              margin: '0 auto',
              borderRadius: '14px 14px 0 0',
              backgroundColor: COLORS.laravelRed,
              opacity: stampModeProgress,
              transform: `scaleY(${stampModeProgress})`,
              transformOrigin: 'bottom',
            }}
          />

          <div
            style={{
              backgroundColor: COLORS.deepInk,
              borderRadius: 30,
              padding: '28px 34px',
              boxSizing: 'border-box',
              border: `4px solid ${
                stampImpact > 0.25 ? COLORS.emerald : COLORS.laravelRed
              }`,
              boxShadow:
                stampImpact > 0.25
                  ? '0 26px 60px rgba(16, 185, 129, 0.36)'
                  : '0 24px 52px rgba(15, 23, 42, 0.26)',
              position: 'relative',
            }}
          >
            {/* Header bar inside Code Frame */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 18,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: COLORS.laravelRed }} />
                <div style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: COLORS.amber }} />
                <div style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: COLORS.emerald }} />
                <span
                  style={{
                    marginLeft: 10,
                    fontFamily: FONT_MONO,
                    fontSize: 19,
                    fontWeight: 700,
                    color: '#94A3B8',
                  }}
                >
                  products.blade.php
                </span>
              </div>

              {activeLoopIndex > 0 && (
                <div
                  style={{
                    backgroundColor: COLORS.emerald,
                    color: '#FFFFFF',
                    fontFamily: FONT_MONO,
                    fontSize: 18,
                    fontWeight: 700,
                    padding: '6px 14px',
                    borderRadius: 999,
                  }}
                >
                  LOOP #{activeLoopIndex} / 3
                </div>
              )}
            </div>

            {/* Blade @foreach Code Snippet */}
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 25,
                fontWeight: 700,
                lineHeight: 1.65,
                color: '#F8FAFC',
              }}
            >
              <div>
                <span style={{ color: '#C4B5FD' }}>@foreach</span>{' '}
                <span style={{ color: '#94A3B8' }}>(</span>
                <span style={{ color: '#6EE7B7' }}>$products</span>{' '}
                <span style={{ color: '#C4B5FD' }}>as</span>{' '}
                <span style={{ color: '#FBBF24' }}>$item</span>
                <span style={{ color: '#94A3B8' }}>)</span>
              </div>
              <div
                style={{
                  paddingLeft: 26,
                  backgroundColor:
                    stampImpact > 0.15
                      ? 'rgba(16, 185, 129, 0.22)'
                      : 'rgba(255, 255, 255, 0.04)',
                  borderRadius: 12,
                  paddingTop: 4,
                  paddingBottom: 4,
                  margin: '4px 0',
                }}
              >
                <span style={{ color: '#94A3B8' }}>&lt;div class=&quot;card&quot;&gt;</span>
                <span style={{ color: '#FBBF24' }}>{'{{ '}</span>
                <span style={{ color: '#6EE7B7' }}>$item-&gt;nama</span>
                <span style={{ color: '#FBBF24' }}>{' }}'}</span>
                <span style={{ color: '#94A3B8' }}>&lt;/div&gt;</span>
              </div>
              <div>
                <span style={{ color: '#C4B5FD' }}>@endforeach</span>
              </div>
            </div>
          </div>

          {/* Ejection Slot Bar below Stamp */}
          <div
            style={{
              height: 14,
              width: 580,
              margin: '0 auto',
              borderRadius: '0 0 16px 16px',
              backgroundColor: COLORS.laravelRed,
              opacity: stampModeProgress,
              boxShadow: '0 8px 20px rgba(255, 45, 32, 0.35)',
            }}
          />

          {/* Floating Reaction Badge: "AUTO CETAK ✓" */}
          {activeLoopIndex > 0 && (
            <div
              style={{
                position: 'absolute',
                right: -12,
                bottom: -24,
                backgroundColor: COLORS.emerald,
                color: '#FFFFFF',
                padding: '12px 24px',
                borderRadius: 18,
                fontSize: 25,
                fontWeight: 800,
                boxShadow: '0 12px 26px rgba(16, 185, 129, 0.38)',
                border: '3px solid #FFFFFF',
                transform: `scale(${autoBadgePop}) rotate(-3deg)`,
              }}
            >
              AUTO CETAK ✓
            </div>
          )}
        </div>
      )}

      {/* VERTICAL CASCADE OF STAMPED PRODUCT CARDS (width: 720px) */}
      <div
        style={{
          position: 'absolute',
          top: 540,
          left: (SAFE_WIDTH - 720) / 2,
          width: 720,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          zIndex: 10,
        }}
      >
        {PRODUCTS.map((item, idx) => {
          const cardPop = spring({
            frame: Math.max(0, frame - item.impactFrame),
            fps,
            config: { stiffness: 175, damping: 12 },
          });

          if (frame < item.impactFrame) return null;

          return (
            <div
              key={item.name}
              style={{
                width: 720,
                height: 162,
                backgroundColor: '#FFFFFF',
                borderRadius: 28,
                border: `3px solid ${item.accent}`,
                boxShadow: '0 18px 38px rgba(15, 23, 42, 0.10)',
                padding: '22px 30px',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transform: `translateY(${interpolate(cardPop, [0, 1], [-130, 0])}px) scale(${interpolate(cardPop, [0, 1], [0.78, 1])})`,
                opacity: cardPop,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 22,
                    backgroundColor: item.softBg,
                    border: `2px solid ${item.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ProductGlyph type={item.icon} color={item.accent} />
                </div>

                <div>
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 17,
                      fontWeight: 700,
                      color: COLORS.slateLight,
                      marginBottom: 4,
                    }}
                  >
                    &lt;div class=&quot;card&quot;&gt; #{idx + 1}
                  </div>
                  <div
                    style={{
                      fontSize: 36,
                      fontWeight: 800,
                      color: COLORS.deepInk,
                      lineHeight: 1.1,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {item.name}
                  </div>
                  <div
                    style={{
                      fontSize: 21,
                      fontWeight: 600,
                      color: COLORS.slateMuted,
                      marginTop: 4,
                    }}
                  >
                    {item.tag}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  gap: 10,
                }}
              >
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 800,
                    color: COLORS.deepInk,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {item.price}
                </div>
                <div
                  style={{
                    backgroundColor: COLORS.emeraldSoft,
                    color: COLORS.emeraldDark,
                    padding: '6px 16px',
                    borderRadius: 999,
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  AUTO CETAK ✓
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
