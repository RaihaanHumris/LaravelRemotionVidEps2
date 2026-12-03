import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from './SafeStage';

export const GridBackground: React.FC = () => {
  const frame = useCurrentFrame();

  // Gentle architectural drift across the 9:16 canvas
  const gridSpacing = 64;
  const driftX = (frame * 0.45) % gridSpacing;
  const driftY = (frame * 0.72) % gridSpacing;

  // Slow ambient geometric floaters in the far background (very faint)
  const floatA = Math.sin(frame * 0.018) * 18;
  const floatB = Math.cos(frame * 0.014) * 22;
  const spinSlow = frame * 0.14;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural line + dot grid */}
      <svg
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
        style={{
          position: 'absolute',
          inset: 0,
        }}
      >
        <defs>
          <pattern
            id="arch-grid-pattern"
            width={gridSpacing}
            height={gridSpacing}
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${driftX}, ${driftY})`}
          >
            <path
              d={`M ${gridSpacing} 0 L 0 0 0 ${gridSpacing}`}
              fill="none"
              stroke={COLORS.grid}
              strokeWidth={1.25}
              strokeOpacity={0.62}
            />
            <circle
              cx={0}
              cy={0}
              r={2.2}
              fill="#CBD5E1"
              fillOpacity={0.75}
            />
          </pattern>

          <radialGradient id="soft-center-vignette" cx="46%" cy="44%" r="62%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="78%" stopColor="#F8FAFC" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#E2E8F0" stopOpacity={0.5} />
          </radialGradient>
        </defs>

        <rect
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          fill="url(#arch-grid-pattern)"
        />
        <rect
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          fill="url(#soft-center-vignette)"
        />

        {/* Faint floating wireframe geometry for kinetic depth */}
        <g
          transform={`translate(${140 + floatA}, ${360 + floatB}) rotate(${spinSlow})`}
          opacity={0.14}
        >
          <rect
            x={-48}
            y={-48}
            width={96}
            height={96}
            rx={18}
            fill="none"
            stroke={COLORS.laravelRed}
            strokeWidth={3}
            strokeDasharray="10 10"
          />
        </g>

        <g
          transform={`translate(${810 - floatB}, ${1260 + floatA}) rotate(${-spinSlow * 0.8})`}
          opacity={0.16}
        >
          <polygon
            points="0,-54 48,36 -48,36"
            fill="none"
            stroke={COLORS.emerald}
            strokeWidth={3}
          />
        </g>

        <g
          transform={`translate(${760 + floatA * 0.7}, ${440 - floatB * 0.6})`}
          opacity={0.12}
        >
          <circle
            cx={0}
            cy={0}
            r={62}
            fill="none"
            stroke={COLORS.violet}
            strokeWidth={2.5}
            strokeDasharray="8 12"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
