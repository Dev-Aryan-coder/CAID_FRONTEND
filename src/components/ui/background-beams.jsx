import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

const BEAM_PATHS = [
  'M-120 -40C180 80 340 240 620 260C900 280 1120 120 1480 210',
  'M-160 120C140 200 420 40 760 170C1060 290 1260 40 1560 120',
  'M-80 260C220 140 520 340 860 220C1140 120 1320 300 1600 180',
];

/**
 * Aceternity UI — BackgroundBeams
 * Subtle animated SVG beams + ambient radial mask for dark cyber dashboards.
 */
export function BackgroundBeams({ className }) {
  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-0 z-0 overflow-hidden bg-grid-soc',
        className
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(34,211,238,0.08),transparent_50%)]" />
      <svg
        className="absolute inset-0 h-full w-full opacity-40"
        viewBox="0 0 1440 520"
        fill="none"
        preserveAspectRatio="none"
      >
        {BEAM_PATHS.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            stroke={`url(#beam-grad-${i})`}
            strokeWidth="1.25"
            strokeLinecap="round"
            initial={{ pathLength: 0.25, pathOffset: 0, opacity: 0.2 }}
            animate={{ pathOffset: [0, 1], opacity: [0.15, 0.55, 0.15] }}
            transition={{
              duration: 9 + i * 2.5,
              repeat: Infinity,
              ease: 'linear',
              delay: i * 1.1,
            }}
          />
        ))}
        <defs>
          <linearGradient id="beam-grad-0" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
            <stop offset="50%" stopColor="#818cf8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beam-grad-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beam-grad-2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
            <stop offset="50%" stopColor="#f43f5e" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
