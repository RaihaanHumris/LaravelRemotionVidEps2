import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { GridBackground } from './components/GridBackground';
import {
  COLORS,
  FONT_MONO,
  SAFE_LEFT,
  SAFE_TOP,
  SAFE_WIDTH,
  SafeStage,
} from './components/SafeStage';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Analogy } from './scenes/Scene2Analogy';
import { Scene3CardPrinter } from './scenes/Scene3CardPrinter';
import { Scene4XssShield } from './scenes/Scene4XssShield';
import { Scene5Outro } from './scenes/Scene5Outro';

// Toggle true in Remotion Studio to inspect IG Reels / TikTok exclusion margins
export const SHOW_SAFE_GUIDES = false;

export interface MainProps {
  showSafeGuides?: boolean;
  audioSrc?: string | null;
}

export const Main: React.FC<MainProps> = ({
  showSafeGuides = SHOW_SAFE_GUIDES,
  audioSrc = null,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progressPct = Math.min(100, Math.max(0, (frame / durationInFrames) * 100));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        overflow: 'hidden',
      }}
    >
      {/* Persistent Drifting Architectural Grid */}
      <GridBackground />

      {/* Uncomment in your local Remotion project once vo-blade.mp3 is in public/ */}
      {/* <Audio src={staticFile('vo-blade.mp3')} /> */}
      {audioSrc ? <Audio src={audioSrc} /> : null}

      {/* Slim Top Progress Bar anchored cleanly at the top edge of SafeStage */}
      <div
        style={{
          position: 'absolute',
          top: SAFE_TOP,
          left: SAFE_LEFT,
          width: SAFE_WIDTH,
          height: 4,
          backgroundColor: 'rgba(15, 23, 42, 0.08)',
          borderRadius: 999,
          overflow: 'hidden',
          zIndex: 60,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            backgroundColor: COLORS.laravelRed,
            borderRadius: 999,
          }}
        />
      </div>

      {/* Persistent Episode Pill strictly inside Safe Zone at top: 265px */}
      <div
        style={{
          position: 'absolute',
          top: 265,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 70,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          backgroundColor: COLORS.deepInk,
          color: '#FFFFFF',
          padding: '12px 26px',
          borderRadius: 999,
          fontFamily: FONT_MONO,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '0.06em',
          boxShadow: '0 10px 24px rgba(15, 23, 42, 0.14)',
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 999,
            backgroundColor: COLORS.laravelRed,
            display: 'inline-block',
          }}
        />
        <span>LARAVEL 101 • EPS. 04</span>
      </div>

      {/* Active Safe Stage (top: 260, bottom: 480, full width: 1080 x 1180) */}
      <SafeStage showGuides={showSafeGuides}>
        <Series>
          <Series.Sequence durationInFrames={390}>
            <Scene1Hook />
          </Series.Sequence>
          <Series.Sequence durationInFrames={375}>
            <Scene2Analogy />
          </Series.Sequence>
          <Series.Sequence durationInFrames={465}>
            <Scene3CardPrinter />
          </Series.Sequence>
          <Series.Sequence durationInFrames={300}>
            <Scene4XssShield />
          </Series.Sequence>
          <Series.Sequence durationInFrames={330}>
            <Scene5Outro />
          </Series.Sequence>
        </Series>
      </SafeStage>
    </AbsoluteFill>
  );
};
