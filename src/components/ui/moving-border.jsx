import React from 'react';
import { cn } from '../../lib/utils';

/**
 * Aceternity UI — MovingBorder Button
 * Rotating conic-gradient border beam around high-priority SOC triggers.
 */
export function MovingBorderButton({
  children,
  className,
  containerClassName,
  borderClassName,
  disabled,
  ...props
}) {
  return (
    <button
      disabled={disabled}
      className={cn(
        'relative inline-flex h-9 overflow-hidden rounded-lg p-[1px] focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:opacity-50 cursor-pointer group',
        containerClassName
      )}
      {...props}
    >
      <span
        className={cn(
          'absolute inset-[-1000%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#6366f1_0%,#22d3ee_25%,#0f172a_50%,#a855f7_75%,#6366f1_100%)]',
          borderClassName
        )}
      />
      <span
        className={cn(
          'inline-flex h-full w-full items-center justify-center gap-1.5 rounded-[7px] bg-slate-950/95 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-3xl transition group-hover:bg-slate-900/90',
          className
        )}
      >
        {children}
      </span>
    </button>
  );
}
