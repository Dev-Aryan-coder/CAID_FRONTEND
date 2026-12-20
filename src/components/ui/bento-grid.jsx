import React from 'react';
import { cn } from '../../lib/utils';

/**
 * Aceternity UI — BentoGrid & BentoGridItem
 * Clean bento telemetry cards with subtle hover lift and border glow.
 */
export function BentoGrid({ className, children }) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3',
        className
      )}
    >
      {children}
    </div>
  );
}

export function BentoGridItem({
  className,
  title,
  value,
  subtext,
  icon,
  accentClass = 'from-indigo-500/20 via-transparent to-transparent',
  children,
}) {
  return (
    <div
      className={cn(
        'group/bento relative overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950/75 p-3.5 backdrop-blur-md transition duration-200 hover:border-indigo-500/40 hover:shadow-[0_0_24px_-8px_rgba(99,102,241,0.45)]',
        className
      )}
    >
      <div
        className={cn(
          'pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition duration-300 group-hover/bento:opacity-100',
          accentClass
        )}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">
        {children ? (
          children
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {title}
              </span>
              {icon && (
                <span className="text-slate-500 group-hover/bento:text-indigo-300 transition">
                  {icon}
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight font-mono">
                {value}
              </span>
            </div>
            {subtext && (
              <div className="text-[10px] text-slate-500 mt-0.5">{subtext}</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
