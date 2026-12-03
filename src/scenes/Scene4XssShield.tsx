import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONT_MONO, FONT_SANS, SAFE_WIDTH } from '../components/SafeStage';

const SHATTER_DOTS = [
  { angle: -150, dist: 210, size: 16, color: COLORS.emerald, text: '&lt;' },
  { angle: -125, dist: 255, size: 12, color: '#6EE7B7', text: '' },
  { angle: -95, dist: 230, size: 18, color: COLORS.amber, text: 'txt' },
  { angle: -65, dist: 265, size: 13, color: COLORS.emerald, text: '' },
  { angle: -35, dist: 220, size: 16, color: COLORS.violet, text: '&gt;' },
  { angle: -15, dist: 260, size: 11, color: '#94A3B8', text: '' },
  { angle: -165, dist: 245, size: 12, color: '#94A3B8', text: '' },
  { angle: -110, dist: 175, size: 14, color: COLORS.emerald, text: '' },
  { angle: -78, dist: 185, size: 14, color: COLORS.amber, text: '' },
  { angle: -48, dist: 170, size: 12, color: '#6EE7B7', text: '' },
  { angle: -140, dist: 155, size: 10, color: COLORS.violet, text: '' },
  { angle: -25, dist: 165, size: 10, color: COLORS.emerald, text: '' },
];

export const Scene4XssShield: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Collides right on "nge-filter script berbahaya" (~00:44.4)
  const IMPACT_FRAME = 102;

  const shieldIn = spring({
    frame,
    fps,
    config: { stiffness: 165, damping: 13 },
  });

  // Top badge: "Auto Escape HTML"
  const topBadgePop = spring({
    frame: Math.max(0, frame - 118),
    fps,
    config: { stiffness: 195, damping: 12 },
  });

  // Bottom badge: "Anti XSS Otomatis! 🛡️" right on "aman dari serangan XSS" (~00:46.1)
  const bottomBadgePop = spring({
    frame: Math.max(0, frame - 152),
    fps,
    config: { stiffness: 195, damping: 12 },
  });

  // Escaped safe output box
  const safeTextPop = spring({
    frame: Math.max(0, frame - 178),
    fps,
    config: { stiffness: 170, damping: 14 },
  });

  // Menacing <script> projectile flight (Frames 32 -> 102)
  const attackIn = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { stiffness: 160, damping: 14 },
  });

  const chargeProgress = interpolate(frame, [58, IMPACT_FRAME], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Ease-in acceleration toward the shield
  const easedCharge = chargeProgress * chargeProgress * (2.2 - 1.2 * chargeProgress);
  const projectileY = interpolate(easedCharge, [0, 1], [125, 368]);

  const hasImpacted = frame >= IMPACT_FRAME;
  const framesSinceImpact = Math.max(0, frame - IMPACT_FRAME);

  // Impact shockwave & shield recoil
  const impactBounce = hasImpacted
    ? spring({
        frame: framesSinceImpact,
        fps,
        config: { stiffness: 240, damping: 10 },
      })
    : 0;

  const impactImpulse =
    frame >= IMPACT_FRAME && frame <= IMPACT_FRAME + 20
      ? Math.sin(((frame - IMPACT_FRAME) / 20) * Math.PI)
      : 0;

  const cameraShake =
    frame >= IMPACT_FRAME && frame <= IMPACT_FRAME + 16
      ? Math.sin(frame * 3.1) * 9 * (1 - framesSinceImpact / 16)
      : 0;

  const shockwaveRadius = interpolate(framesSinceImpact, [0, 32], [150, 390], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shockwaveOpacity = interpolate(framesSinceImpact, [0, 32], [0.9, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const shatterProgress = spring({
    frame: framesSinceImpact,
    fps,
    config: { stiffness: 120, damping: 14 },
  });

  // Scene exit fade at end of 300-frame segment (00:51.0)
  const sceneOpacity = interpolate(frame, [285, 300], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const centerX = SAFE_WIDTH / 2;
  const shieldCenterY = 560;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        opacity: sceneOpacity,
        transform: `translate(${cameraShake}px, ${cameraShake * 0.5}px)`,
      }}
    >
      {/* EMERALD FORCEFIELD RINGS & SHOCKWAVE SVG */}
      <svg
        width={SAFE_WIDTH}
        height={1180}
        viewBox={`0 0 ${SAFE_WIDTH} ${1180}`}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <radialGradient id="emerald-forcefield" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={COLORS.emerald} stopOpacity={0.04} />
            <stop offset="72%" stopColor={COLORS.emerald} stopOpacity={0.14} />
            <stop offset="100%" stopColor={COLORS.emerald} stopOpacity={0.34} />
          </radialGradient>
        </defs>

        {/* Main Emerald Forcefield Dome */}
        <g
          transform={`translate(${centerX}, ${shieldCenterY}) scale(${shieldIn * (1 + impactImpulse * 0.08)})`}
        >
          <circle
            cx={0}
            cy={0}
            r={235}
            fill="url(#emerald-forcefield)"
            stroke={COLORS.emerald}
            strokeWidth={5}
            strokeOpacity={0.75 + impactImpulse * 0.25}
          />
          {/* Rotating Outer Geometric Shield Ring */}
          <circle
            cx={0}
            cy={0}
            r={262}
            fill="none"
            stroke={COLORS.emerald}
            strokeWidth={3.5}
            strokeDasharray="24 18"
            transform={`rotate(${frame * 0.9})`}
            opacity={0.55}
          />
          {/* Counter-rotating Inner Technical Arc */}
          <circle
            cx={0}
            cy={0}
            r={206}
            fill="none"
            stroke={COLORS.amber}
            strokeWidth={2.5}
            strokeDasharray="12 16"
            transform={`rotate(${-frame * 1.2})`}
            opacity={0.5}
          />
        </g>

        {/* Shockwave Ring on XSS Collision */}
        {hasImpacted && shockwaveOpacity > 0.01 && (
          <circle
            cx={centerX}
            cy={shieldCenterY - 110}
            r={shockwaveRadius}
            fill="none"
            stroke={COLORS.emerald}
            strokeWidth={8 * shockwaveOpacity}
            opacity={shockwaveOpacity}
          />
        )}

        {/* Shattered Harmless Plain-Text Dots After Impact */}
        {hasImpacted &&
          SHATTER_DOTS.map((dot, idx) => {
            const rad = (dot.angle * Math.PI) / 180;
            const d = shatterProgress * dot.dist;
            const driftY = Math.sin(frame * 0.08 + idx) * 8;
            const px = centerX + Math.cos(rad) * d;
            const py = 365 + Math.sin(rad) * d + driftY;
            const fade = interpolate(framesSinceImpact, [0, 12, 190, 240], [0, 1, 1, 0.45], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            return (
              <g key={idx} transform={`translate(${px}, ${py})`} opacity={fade}>
                {dot.text ? (
                  <g>
                    <rect
                      x={-34}
                      y={-18}
                      width={68}
                      height={36}
                      rx={18}
                      fill="#FFFFFF"
                      stroke={dot.color}
                      strokeWidth={2.5}
                    />
                    <text
                      x={0}
                      y={6}
                      textAnchor="middle"
                      fill={COLORS.deepInk}
                      fontFamily={FONT_MONO}
                      fontSize={18}
                      fontWeight={700}
                    >
                      {dot.text}
                    </text>
                  </g>
                ) : (
                  <circle cx={0} cy={0} r={dot.size * 0.65} fill={dot.color} />
                )}
              </g>
            );
          })}
      </svg>

      {/* MENACING SPIKY XSS PROJECTILE (Disappears & shatters at IMPACT_FRAME) */}
      {!hasImpacted && frame >= 28 && (
        <div
          style={{
            position: 'absolute',
            top: projectileY,
            left: (SAFE_WIDTH - 560) / 2,
            width: 560,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `scale(${attackIn})`,
            opacity: attackIn,
            zIndex: 25,
          }}
        >
          {/* Warning Tag */}
          <div
            style={{
              backgroundColor: '#7F1D1D',
              color: '#FECACA',
              fontFamily: FONT_MONO,
              fontSize: 23,
              fontWeight: 700,
              padding: '14px 26px',
              borderRadius: 18,
              border: `3px solid ${COLORS.laravelRed}`,
              boxShadow: '0 16px 36px rgba(185, 28, 28, 0.42)',
              whiteSpace: 'nowrap',
            }}
          >
            &lt;script&gt;alert(&apos;hack&apos;)&lt;/script&gt;
          </div>

          {/* Spiky Menacing Dark-Red Triangle Head */}
          <svg
            width={110}
            height={88}
            viewBox="0 0 110 88"
            style={{ marginTop: -4 }}
          >
            <polygon
              points="55,84 102,12 72,22 55,0 38,22 8,12"
              fill="#991B1B"
              stroke={COLORS.laravelRed}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <polygon points="55,66 76,22 34,22" fill={COLORS.laravelRed} />
          </svg>
        </div>
      )}

      {/* TOP KINETIC BADGE: "Auto Escape HTML" (Pops after shatter) */}
      {hasImpacted && (
        <div
          style={{
            position: 'absolute',
            top: 122,
            left: 0,
            width: SAFE_WIDTH,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${topBadgePop}) rotate(-2deg)`,
            opacity: topBadgePop,
            zIndex: 30,
          }}
        >
          <div
            style={{
              backgroundColor: COLORS.amber,
              color: COLORS.deepInk,
              padding: '18px 40px',
              borderRadius: 24,
              fontSize: 38,
              fontWeight: 800,
              boxShadow: '0 16px 34px rgba(245, 158, 11, 0.34)',
              border: '4px solid #FFFFFF',
            }}
          >
            Auto Escape HTML
          </div>
        </div>
      )}

      {/* CENTER GOLDEN-RED CURLY-BRACE SHIELD: {{ $userInput }} */}
      <div
        style={{
          position: 'absolute',
          top: shieldCenterY - 92,
          left: (SAFE_WIDTH - 570) / 2,
          width: 570,
          height: 184,
          borderRadius: 38,
          background: `linear-gradient(135deg, ${COLORS.deepInk} 0%, #1E293B 100%)`,
          border: `5px solid ${hasImpacted ? COLORS.emerald : COLORS.amber}`,
          boxShadow: hasImpacted
            ? '0 26px 60px rgba(16, 185, 129, 0.36)'
            : '0 24px 56px rgba(255, 45, 32, 0.30)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          transform: `scale(${shieldIn * (1 + impactImpulse * 0.08 - (1 - impactBounce) * 0.04 * (hasImpacted ? 1 : 0))})`,
          opacity: shieldIn,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 18,
            fontWeight: 700,
            color: hasImpacted ? '#6EE7B7' : '#FCA5A5',
            letterSpacing: '0.1em',
          }}
        >
          {hasImpacted ? 'BLADE SHIELD ACTIVE ✓' : 'BLADE ESCAPE SHIELD'}
        </div>

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 44,
            fontWeight: 700,
            letterSpacing: '-0.02em',
          }}
        >
          <span style={{ color: COLORS.laravelRed }}>{'{{ '}</span>
          <span style={{ color: '#FBBF24' }}>$userInput</span>
          <span style={{ color: COLORS.laravelRed }}>{' }}'}</span>
        </div>
      </div>

      {/* BOTTOM KINETIC BADGE & ESCAPED PLAIN-TEXT PROOF */}
      <div
        style={{
          position: 'absolute',
          top: 845,
          left: 0,
          width: SAFE_WIDTH,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        {/* Tilted Reaction Badge: "Anti XSS Otomatis! 🛡️" */}
        <div
          style={{
            backgroundColor: COLORS.emerald,
            color: '#FFFFFF',
            padding: '20px 44px',
            borderRadius: 26,
            fontSize: 42,
            fontWeight: 800,
            boxShadow: '0 18px 0 #047857, 0 26px 46px rgba(16, 185, 129, 0.34)',
            border: '4px solid #FFFFFF',
            transform: `scale(${bottomBadgePop}) rotate(2deg)`,
            opacity: bottomBadgePop,
          }}
        >
          Anti XSS Otomatis! 🛡️
        </div>

        {/* Sanitized Plain-Text Result Box */}
        <div
          style={{
            width: 720,
            backgroundColor: '#FFFFFF',
            borderRadius: 24,
            border: `3px solid ${COLORS.borderSubtle}`,
            padding: '20px 28px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 14px 30px rgba(15, 23, 42, 0.08)',
            transform: `translateY(${interpolate(safeTextPop, [0, 1], [35, 0])}px)`,
            opacity: safeTextPop,
            marginTop: 8,
          }}
        >
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: COLORS.emeraldDark,
            }}
          >
            Output HTML Aman (Teks Biasa):
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 21,
              fontWeight: 700,
              color: COLORS.slateMuted,
              backgroundColor: COLORS.cardSurface,
              padding: '10px 20px',
              borderRadius: 12,
            }}
          >
            &amp;lt;script&amp;gt;alert(&apos;hack&apos;)&amp;lt;/script&amp;gt;
          </div>
        </div>
      </div>
    </div>
  );
};
