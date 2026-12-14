import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, Award, CheckCircle2 } from 'lucide-react';

const REEL_CHAPTERS = [
  {
    id: 'roundabout',
    shortTitle: 'Roundabouts',
    title: 'Multi-Lane Roundabouts',
    subtitle: 'Mirror • Signal • Position • Speed',
    coachNote: 'DVSA Grade A Instructor: Sarah M.',
    speedMph: 24,
    gear: '2nd',
    accent: '#CD9E3B',
  },
  {
    id: 'parking',
    shortTitle: 'Manoeuvres',
    title: 'Parallel & Bay Manoeuvres',
    subtitle: '3-Point Reference & Blindspot Check',
    coachNote: 'DVSA Grade A Instructor: James T.',
    speedMph: 6,
    gear: 'Rev',
    accent: '#74BFBA',
  },
  {
    id: 'mocktest',
    shortTitle: 'Mock Test',
    title: 'Independent Sat-Nav Mock Test',
    subtitle: '40-Minute Real Test Route Simulation',
    coachNote: '92% PassDrive First-Time Pass Rate',
    speedMph: 30,
    gear: '3rd',
    accent: '#EAD59F',
  },
];

export function HeroVideoReel() {
  const canvasRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const chapter = REEL_CHAPTERS[activeIndex];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return undefined;

    let rafId = 0;
    let startTime = performance.now();
    let offset = 0;

    const renderFrame = (now) => {
      const dt = Math.min((now - startTime) / 1000, 0.05);
      startTime = now;
      if (isPlaying) {
        offset += dt * (activeIndex === 1 ? 18 : 55);
      }

      const w = canvas.width;
      const h = canvas.height;

      // Sky & horizon backdrop in British Racing Green tones
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.56);
      skyGrad.addColorStop(0, '#041C19');
      skyGrad.addColorStop(0.65, '#0E4D47');
      skyGrad.addColorStop(1, '#1A6860');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h * 0.56);

      // Subtle golden sunrise glow
      const sunGrad = ctx.createRadialGradient(w * 0.72, h * 0.36, 8, w * 0.72, h * 0.36, 170);
      sunGrad.addColorStop(0, 'rgba(221, 185, 104, 0.42)');
      sunGrad.addColorStop(1, 'rgba(221, 185, 104, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h * 0.56);

      // Stylized London skyline silhouettes
      ctx.fillStyle = 'rgba(6, 40, 37, 0.72)';
      const buildings = [
        [0.05, 0.14, 0.07],
        [0.13, 0.22, 0.06],
        [0.21, 0.12, 0.08],
        [0.32, 0.18, 0.05],
        [0.64, 0.16, 0.07],
        [0.74, 0.25, 0.05],
        [0.82, 0.14, 0.08],
        [0.91, 0.19, 0.06],
      ];
      buildings.forEach(([bx, bh, bw]) => {
        ctx.fillRect(w * bx, h * (0.56 - bh), w * bw, h * bh);
      });

      // Road surface with perspective trapezoid
      ctx.fillStyle = '#111E1D';
      ctx.fillRect(0, h * 0.56, w, h * 0.44);

      // Road shoulders
      ctx.fillStyle = '#0A3B36';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.56);
      ctx.lineTo(w * 0.38, h * 0.56);
      ctx.lineTo(w * 0.05, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, h * 0.56);
      ctx.lineTo(w * 0.62, h * 0.56);
      ctx.lineTo(w * 0.95, h);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Gold edge lines
      ctx.strokeStyle = 'rgba(221, 185, 104, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.39, h * 0.56);
      ctx.lineTo(w * 0.07, h);
      ctx.moveTo(w * 0.61, h * 0.56);
      ctx.lineTo(w * 0.93, h);
      ctx.stroke();

      // Moving centre dashed lines (60fps perspective)
      ctx.fillStyle = '#FAF8F3';
      for (let i = 0; i < 6; i += 1) {
        const progress = ((i / 6) + (offset * 0.008)) % 1;
        const y = h * 0.56 + progress * progress * (h * 0.44);
        const dashH = 6 + progress * 24;
        const dashW = 2 + progress * 7;
        ctx.globalAlpha = 0.25 + progress * 0.75;
        ctx.fillRect(w * 0.5 - dashW / 2, y, dashW, dashH);
      }
      ctx.globalAlpha = 1;

      // Subtle steering wheel & dashboard arc at bottom
      ctx.strokeStyle = 'rgba(205, 158, 59, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 1.14, h * 0.34, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [activeIndex, isPlaying]);

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-gold/30 bg-racing-green-950 shadow-elevated">
      {/* Fixed aspect ratio container guarantees zero CLS on mobile and desktop */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-racing-green-950">
        <canvas
          ref={canvasRef}
          width={720}
          height={450}
          aria-label={`PassDrive tuition video reel: ${chapter.title}`}
          className="h-full w-full object-cover animate-reel-motion"
        />

        {/* Gradient scrim for readable HUD */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-racing-green-950/95 via-racing-green-950/20 to-racing-green-950/40"
        />

        {/* Top HUD bar */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-racing-green-950/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md border border-white/10">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
            <span>Tuition Reel • HD</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-gold-600/90 px-3 py-1 text-xs font-bold text-white shadow-sm">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>DVSA Grade A</span>
          </div>
        </div>

        {/* Telemetry pill */}
        <div className="hidden sm:flex absolute right-4 top-16 flex-col gap-1.5 rounded-2xl bg-racing-green-950/80 p-3 text-right backdrop-blur-md border border-gold/25">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-200">
            Live Cockpit HUD
          </span>
          <div className="flex items-baseline justify-end gap-3 text-white">
            <span className="text-xl font-extrabold tabular-nums">{chapter.speedMph}</span>
            <span className="text-xs text-racing-green-200">MPH</span>
            <span className="rounded bg-racing-green-800 px-1.5 py-0.5 text-xs font-bold text-gold-200">
              {chapter.gear}
            </span>
          </div>
        </div>

        {/* Bottom caption & playback controls */}
        <div className="absolute inset-x-4 bottom-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {chapter.coachNote}
            </p>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-white leading-tight">
              {chapter.title}
            </h2>
            <p className="text-xs sm:text-sm text-racing-green-200">{chapter.subtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Pause tuition reel' : 'Play tuition reel'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 backdrop-blur-md transition-colors border border-white/15"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-medium text-racing-green-100 backdrop-blur-md border border-white/10">
              <Volume2 className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
              Dual-Control
            </span>
          </div>
        </div>
      </div>

      {/* Chapter selector strip (fixed height to prevent shift) */}
      <div className="grid grid-cols-3 divide-x divide-racing-green-800 border-t border-racing-green-800 bg-racing-green-900/90">
        {REEL_CHAPTERS.map((item, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`px-3 py-2.5 text-left transition-colors ${
                active
                  ? 'bg-racing-green-800/90 text-white border-b-2 border-gold-400'
                  : 'text-racing-green-200 hover:bg-racing-green-800/50 hover:text-white'
              }`}
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gold-300">
                Scene 0{idx + 1}
              </span>
              <span className="mt-0.5 block text-xs font-semibold">
                {item.shortTitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default HeroVideoReel;
