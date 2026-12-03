import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Main } from './Main';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  SAFE_BOTTOM,
  SAFE_HEIGHT,
  SAFE_TOP,
  SAFE_WIDTH,
} from './components/SafeStage';

import rootRaw from './Root.tsx?raw';
import mainRaw from './Main.tsx?raw';
import gridBgRaw from './components/GridBackground.tsx?raw';
import safeStageRaw from './components/SafeStage.tsx?raw';
import scene1Raw from './scenes/Scene1Hook.tsx?raw';
import scene2Raw from './scenes/Scene2Analogy.tsx?raw';
import scene3Raw from './scenes/Scene3CardPrinter.tsx?raw';
import scene4Raw from './scenes/Scene4XssShield.tsx?raw';
import scene5Raw from './scenes/Scene5Outro.tsx?raw';

const FPS = 30;
const DURATION_IN_FRAMES = 1860;
const VOICEOVER_SRC =
  '/assets/aistudio/ElevenLabs_2026-12-02T03_37_18_Professor_Concepcion_-_Deep_and_Full_pvc_s80_sim75_v4_61f889c2.mp3';

interface SceneMeta {
  index: string;
  title: string;
  summary: string;
  startFrame: number;
  duration: number;
  timeRange: string;
}

const SCENES: SceneMeta[] = [
  {
    index: '01',
    title: 'Hook — Eloquent & HTML Berantakan',
    summary:
      'Data orbs Product::all(), raw <?php echo ?> slabs flashing red, diagonal Blade slice reveal.',
    startFrame: 0,
    duration: 390,
    timeRange: '00:00 – 00:13',
  },
  {
    index: '02',
    title: 'Analogi Mesin Cetak Kartu',
    summary:
      '3-stage vertical metaphor: Database Orbs → Blade Stamp (.blade.php) → 3 stacked UI cards.',
    startFrame: 390,
    duration: 375,
    timeRange: '00:13 – 00:25',
  },
  {
    index: '03',
    title: 'Simulasi {{ }} & @foreach',
    summary:
      'Echo morphs to {{ $product->nama }}, stamp squashes on Kopi Gayo, Teh Tarik, Roti Bakar.',
    startFrame: 765,
    duration: 465,
    timeRange: '00:25 – 00:41',
  },
  {
    index: '04',
    title: 'Auto Escape & Anti XSS',
    summary:
      '<script> projectile slams into emerald {{ $userInput }} forcefield and shatters harmlessly.',
    startFrame: 1230,
    duration: 300,
    timeRange: '00:41 – 00:51',
  },
  {
    index: '05',
    title: 'Ringkasan & Developer Outro',
    summary:
      'Three kinetic takeaway pills synced to "bersih, singkat, aman" and developer GitHub outro.',
    startFrame: 1530,
    duration: 330,
    timeRange: '00:51 – 01:02',
  },
];

const SOURCE_FILES = [
  { path: 'src/Root.tsx', code: rootRaw },
  { path: 'src/Main.tsx', code: mainRaw },
  { path: 'src/components/GridBackground.tsx', code: gridBgRaw },
  { path: 'src/components/SafeStage.tsx', code: safeStageRaw },
  { path: 'src/scenes/Scene1Hook.tsx', code: scene1Raw },
  { path: 'src/scenes/Scene2Analogy.tsx', code: scene2Raw },
  { path: 'src/scenes/Scene3CardPrinter.tsx', code: scene3Raw },
  { path: 'src/scenes/Scene4XssShield.tsx', code: scene4Raw },
  { path: 'src/scenes/Scene5Outro.tsx', code: scene5Raw },
];

const SETUP_COMMANDS = `# 1. Scaffold a fresh Remotion starter project (Blank / TypeScript)
npx create-video@latest laravel-blade-reels

# 2. Enter the project and install Google Fonts support
cd laravel-blade-reels
npm install @remotion/google-fonts

# 3. Copy the 9 files from src/ and launch Remotion Studio
npm run dev

# 4. Render 1080x1920 30fps MP4 for Instagram Reels & TikTok
npx remotion render src/index.ts LaravelBladePortrait out/laravel-blade-reels.mp4`;

function formatTime(frame: number): string {
  const totalSeconds = frame / FPS;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const playerRef = useRef<PlayerRef>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioEnabledRef = useRef(true);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [showSafeGuides, setShowSafeGuides] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState<'scenes' | 'source' | 'setup'>('scenes');
  const [selectedFilePath, setSelectedFilePath] = useState(SOURCE_FILES[0].path);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    audioEnabledRef.current = audioEnabled;
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audioEnabled;
    if (audioEnabled && playerRef.current?.isPlaying()) {
      const targetTime = playerRef.current.getCurrentFrame() / FPS;
      if (!Number.isFinite(audio.duration) || targetTime < audio.duration - 0.05) {
        audio.currentTime = targetTime;
        void audio.play().catch(() => {});
      }
    }
  }, [audioEnabled]);

  const syncAndPlayAudio = (frame: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const targetTime = Math.max(0, frame / FPS);
    audio.muted = !audioEnabledRef.current;
    if (Number.isFinite(audio.duration) && targetTime >= audio.duration - 0.05) {
      audio.pause();
      return;
    }
    if (Math.abs(audio.currentTime - targetTime) > 0.2) {
      audio.currentTime = targetTime;
    }
    if (audioEnabledRef.current && audio.paused) {
      void audio.play().catch(() => {});
    }
  };

  // Sync local frame, playing state, and HTML5 voiceover audio with Remotion Player events
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const onFrameUpdate = () => {
      const f = player.getCurrentFrame();
      setCurrentFrame(f);

      const audio = audioRef.current;
      if (!audio || !player.isPlaying() || !audioEnabledRef.current) return;

      const targetTime = f / FPS;
      if (Number.isFinite(audio.duration) && targetTime >= audio.duration - 0.05) {
        if (!audio.paused) audio.pause();
        return;
      }

      if (Math.abs(audio.currentTime - targetTime) > 0.35) {
        audio.currentTime = targetTime;
      }
    };

    const onPlay = () => {
      setIsPlaying(true);
      syncAndPlayAudio(player.getCurrentFrame());
    };

    const onPause = () => {
      setIsPlaying(false);
      audioRef.current?.pause();
    };

    const onEnded = () => {
      setIsPlaying(false);
      audioRef.current?.pause();
    };

    player.addEventListener('frameupdate', onFrameUpdate);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);
    player.addEventListener('ended', onEnded);

    return () => {
      player.removeEventListener('frameupdate', onFrameUpdate);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('ended', onEnded);
    };
  }, []);

  const inputProps = useMemo(
    () => ({
      showSafeGuides,
      // Preview studio plays voiceover via synced HTML5 <audio> for reliable browser playback;
      // local Remotion CLI uses <Audio src={staticFile('vo-blade.mp3')} /> inside Main.tsx.
      audioSrc: null,
    }),
    [showSafeGuides]
  );

  const activeSceneIndex = useMemo(() => {
    for (let i = SCENES.length - 1; i >= 0; i--) {
      if (currentFrame >= SCENES[i].startFrame) return i;
    }
    return 0;
  }, [currentFrame]);

  const selectedFile = useMemo(
    () => SOURCE_FILES.find((f) => f.path === selectedFilePath) ?? SOURCE_FILES[0],
    [selectedFilePath]
  );

  const handleTogglePlay = (e?: React.MouseEvent) => {
    const player = playerRef.current;
    if (!player) return;
    if (player.isPlaying()) {
      player.pause();
      audioRef.current?.pause();
    } else {
      const startFrame =
        player.getCurrentFrame() >= DURATION_IN_FRAMES - 1
          ? 0
          : player.getCurrentFrame();
      syncAndPlayAudio(startFrame);
      player.play(e);
    }
  };

  const handleSeek = (frame: number) => {
    const clamped = Math.max(0, Math.min(DURATION_IN_FRAMES - 1, frame));
    playerRef.current?.seekTo(clamped);
    setCurrentFrame(clamped);

    const audio = audioRef.current;
    if (audio) {
      const targetTime = clamped / FPS;
      if (Number.isFinite(audio.duration) && targetTime >= audio.duration - 0.05) {
        audio.pause();
      } else {
        audio.currentTime = targetTime;
        if (playerRef.current?.isPlaying() && audioEnabledRef.current) {
          void audio.play().catch(() => {});
        }
      }
    }
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Synced Voiceover Audio Track */}
      <audio ref={audioRef} src={VOICEOVER_SRC} preload="auto" />

      {/* Top Bar Contract: 3 clean single-line zones */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-6 lg:px-10 py-4 flex items-center justify-between gap-8">
        <a
          href="#stage"
          className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Laravel Blade 101
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => setActiveTab('scenes')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
              activeTab === 'scenes'
                ? 'text-slate-950 border-b-2 border-[#FF2D20]'
                : 'hover:text-slate-950'
            }`}
          >
            Scene Chapters
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('source')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
              activeTab === 'source'
                ? 'text-slate-950 border-b-2 border-[#FF2D20]'
                : 'hover:text-slate-950'
            }`}
          >
            Remotion Source
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('setup')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
              activeTab === 'setup'
                ? 'text-slate-950 border-b-2 border-[#FF2D20]'
                : 'hover:text-slate-950'
            }`}
          >
            Setup &amp; Render
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={(e) => handleTogglePlay(e)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#FF2D20] hover:bg-[#DC2626] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause Video' : 'Play Video'}</span>
          </button>
        </div>
      </header>

      {/* Main Two-Zone Remotion Studio Workspace */}
      <main
        id="stage"
        className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* LEFT ZONE: 9:16 Vertical Portrait Stage & Playback Controls */}
        <section className="lg:col-span-6 xl:col-span-5 flex flex-col items-center gap-5">
          {/* Portrait Remotion Player Bezel */}
          <div className="w-full max-w-[390px] bg-slate-950 p-3 rounded-[28px] shadow-xl border border-slate-800">
            <div className="relative w-full aspect-[9/16] rounded-[18px] overflow-hidden bg-white">
              <Player
                ref={playerRef}
                component={Main}
                inputProps={inputProps}
                durationInFrames={DURATION_IN_FRAMES}
                compositionWidth={CANVAS_WIDTH}
                compositionHeight={CANVAS_HEIGHT}
                fps={FPS}
                style={{
                  width: '100%',
                  height: '100%',
                }}
                acknowledgeRemotionLicense
                clickToPlay
                loop={false}
              />
            </div>
          </div>

          {/* Player Transport & Safe Zone Control Bar */}
          <div className="w-full max-w-[460px] bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-4">
            {/* Scrubber & Frame Counter */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600">
                <span>
                  {formatTime(currentFrame)} / {formatTime(DURATION_IN_FRAMES)}
                </span>
                <span>
                  Frame {currentFrame} / {DURATION_IN_FRAMES}
                </span>
              </div>

              <div className="relative flex items-center">
                <input
                  type="range"
                  min={0}
                  max={DURATION_IN_FRAMES - 1}
                  value={currentFrame}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  aria-label="Timeline frame scrubber"
                  className="w-full accent-[#FF2D20] cursor-pointer"
                />
              </div>

              {/* Scene tick markers */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                {SCENES.map((scene) => (
                  <button
                    key={scene.index}
                    type="button"
                    onClick={() => handleSeek(scene.startFrame)}
                    className={`hover:text-slate-900 transition-colors cursor-pointer ${
                      SCENES[activeSceneIndex].index === scene.index
                        ? 'text-[#FF2D20] font-bold'
                        : ''
                    }`}
                  >
                    S{scene.index}
                  </button>
                ))}
              </div>
            </div>

            {/* Playback & Inspection Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSeek(0)}
                  title="Restart"
                  aria-label="Restart video"
                  className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSeek(currentFrame - FPS)}
                  title="Step back 1 second"
                  aria-label="Step back 1 second"
                  className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => handleTogglePlay(e)}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="px-4 py-2.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors inline-flex items-center gap-2 text-xs font-semibold cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSeek(currentFrame + FPS)}
                  title="Step forward 1 second"
                  aria-label="Step forward 1 second"
                  className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAudioEnabled((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    audioEnabled
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {audioEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span>{audioEnabled ? 'VO On' : 'VO Muted'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSafeGuides((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    showSafeGuides
                      ? 'bg-red-50 border-red-200 text-[#FF2D20]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {showSafeGuides ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                  <span>Safe Guides</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT ZONE: Scene Choreography Deck, Source Inspector & CLI Setup */}
        <section className="lg:col-span-6 xl:col-span-7 flex flex-col gap-6">
          {/* Editorial Header */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 font-mono tabular-nums">
              <span>LaravelBladePortrait</span>
              <span aria-hidden="true">·</span>
              <span>
                {CANVAS_WIDTH}×{CANVAS_HEIGHT} (9:16)
              </span>
              <span aria-hidden="true">·</span>
              <span>{FPS} fps</span>
              <span aria-hidden="true">·</span>
              <span>{DURATION_IN_FRAMES} frames (62s · VO Synced)</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 text-balance">
              Laravel Blade Templating — Kinetic Motion Graphics
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              Complete 5-scene Remotion portrait composition explaining{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">
                @foreach
              </code>{' '}
              and{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">
                {'{{ }}'}
              </code>{' '}
              in Bahasa Indonesia, locked strictly inside the {SAFE_WIDTH}×{SAFE_HEIGHT}px
              Instagram Reels &amp; TikTok safe stage.
            </p>
          </div>

          {/* Mobile/Workspace Segmented Tabs */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setActiveTab('scenes')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'scenes'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Scene Chapters (5)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('source')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'source'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Remotion Source (9)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('setup')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'setup'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Setup &amp; Safe Zone
            </button>
          </div>

          {/* TAB 1: SCENE CHAPTERS */}
          {activeTab === 'scenes' && (
            <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
              {SCENES.map((scene, idx) => {
                const isActive = idx === activeSceneIndex;
                return (
                  <button
                    key={scene.index}
                    type="button"
                    onClick={(e) => {
                      handleSeek(scene.startFrame);
                      syncAndPlayAudio(scene.startFrame);
                      if (!isPlaying) {
                        playerRef.current?.play(e);
                      }
                    }}
                    className={`w-full text-left px-5 py-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer first:rounded-t-2xl last:rounded-b-2xl ${
                      isActive ? 'bg-red-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-xs font-bold tabular-nums ${
                            isActive ? 'text-[#FF2D20]' : 'text-slate-400'
                          }`}
                        >
                          {scene.index}.
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {scene.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed pl-6">
                        {scene.summary}
                      </p>
                    </div>

                    <div className="flex items-center sm:flex-col sm:items-end gap-2 sm:gap-0.5 pl-6 sm:pl-0 shrink-0 font-mono text-xs tabular-nums text-slate-500">
                      <span className={isActive ? 'text-[#FF2D20] font-bold' : ''}>
                        {scene.timeRange}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {scene.duration}f · start {scene.startFrame}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* TAB 2: REMOTION SOURCE INSPECTOR */}
          {activeTab === 'source' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
              {/* File Selector Strip */}
              <div className="p-3 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-1.5">
                {SOURCE_FILES.map((file) => {
                  const shortName = file.path.split('/').pop();
                  const selected = file.path === selectedFile.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedFilePath(file.path)}
                      className={`px-2.5 py-1.5 rounded-lg font-mono text-xs transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-slate-900 text-white font-bold'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {shortName}
                    </button>
                  );
                })}
              </div>

              {/* Active File Header & Copy Button */}
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-4">
                <span className="font-mono text-xs font-bold text-slate-700 truncate">
                  {selectedFile.path}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedFile.code, selectedFile.path)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shrink-0"
                >
                  {copiedKey === selectedFile.path ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy File</span>
                    </>
                  )}
                </button>
              </div>

              {/* Code Preview */}
              <pre className="p-4 bg-slate-950 text-slate-100 text-xs leading-relaxed overflow-auto max-h-[520px] font-mono">
                <code>{selectedFile.code}</code>
              </pre>
            </div>
          )}

          {/* TAB 3: SETUP CLI & SAFE ZONE SPEC */}
          {activeTab === 'setup' && (
            <div className="flex flex-col gap-5">
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">
                    Quick Remotion CLI Setup
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleCopy(SETUP_COMMANDS, 'cli')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    {copiedKey === 'cli' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Commands</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-5 bg-slate-950 text-slate-100 text-xs leading-relaxed overflow-x-auto font-mono">
                  <code>{SETUP_COMMANDS}</code>
                </pre>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-slate-900 mb-3">
                  Instagram Reels &amp; TikTok Safe Zone Geometry (Top &amp; Bottom Only)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs tabular-nums">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-slate-500 mb-1">Top Margin</div>
                    <div className="text-base font-bold text-slate-900">{SAFE_TOP}px</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-slate-500 mb-1">Bottom Margin</div>
                    <div className="text-base font-bold text-slate-900">{SAFE_BOTTOM}px</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-slate-500 mb-1">Active SafeStage</div>
                    <div className="text-base font-bold text-[#FF2D20]">
                      {SAFE_WIDTH}px × {SAFE_HEIGHT}px
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
