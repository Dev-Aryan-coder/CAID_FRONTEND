import React from 'react';
import { cn } from '../../lib/utils';

/**
 * Aceternity UI — HoverBorderGradient
 * Subtle animated gradient-rimmed pill button for Falsifier / secondary actions.
 */
export function HoverBorderGradient({
  children,
  className,
  containerClassName,
  ...props
}) {
  return (
    <button
      className={cn(
        'relative inline-flex rounded-full p-[1px] overflow-hidden cursor-pointer group focus:outline-none focus:ring-2 focus:ring-rose-500/40',
        containerClassName
      )}
      {...props}
    >
      <span className="absolute inset-0 bg-gradient-to-r from-rose-500/60 via-amber-500/50 to-indigo-500/60 opacity-60 transition duration-300 group-hover:opacity-100" />
      <span
        className={cn(
          'relative inline-flex items-center gap-1.5 rounded-full bg-slate-950/95 px-2.5 py-1 text-[11px] font-medium text-rose-200 transition group-hover:bg-slate-900',
          className
        )}
      >
        {children}
      </span>
    </button>
  );
}
