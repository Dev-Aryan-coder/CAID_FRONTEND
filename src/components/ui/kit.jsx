import { useEffect, useRef, useState } from 'react';
import { motionOn } from '../../motion';

const join = (...parts) => parts.filter(Boolean).join(' ');

export function Card({ title, note, action, className, children }) {
  return (
    <section className={join('reveal min-w-0 rounded-xl border border-line bg-panel p-5', className)}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">{title}</h2>
            {note && <p className="mt-0.5 text-xs text-dim">{note}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const TAGS = {
  solid: 'bg-white text-black border-white',
  outline: 'text-white border-white/70',
  grey: 'bg-raised text-soft border-line',
  faint: 'text-dim border-line',
};

export function Tag({ tone = 'grey', children, className }) {
  return (
    <span className={join('inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium', TAGS[tone], className)}>
      {children}
    </span>
  );
}

/** Without colour, urgency is shown by brightness and by filled bars. */
const LEVELS = { CRITICAL: [4, 'solid'], HIGH: [3, 'outline'], MEDIUM: [2, 'grey'], LOW: [1, 'faint'] };

export function Severity({ level }) {
  const [filled, tone] = LEVELS[level] || LEVELS.LOW;
  return (
    <Tag tone={tone}>
      <span className="flex items-end gap-px" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={join('w-0.5 bg-current', n > filled && 'opacity-25')} style={{ height: 3 + n * 1.5 }} />
        ))}
      </span>
      {level.charAt(0) + level.slice(1).toLowerCase()}
    </Tag>
  );
}

const BUTTONS = {
  main: 'bg-white text-black hover:bg-soft border-white',
  plain: 'bg-raised text-white border-line hover:border-strong',
  ghost: 'border-transparent text-soft hover:bg-raised hover:text-white',
};

export function Button({ look = 'plain', icon: Icon, className, children, ...rest }) {
  return (
    <button
      type="button"
      className={join('inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 text-sm font-medium transition-colors disabled:opacity-50', BUTTONS[look], className)}
      {...rest}
    >
      {Icon && <Icon className="size-4 shrink-0" />}
      {children}
    </button>
  );
}

/** Counts to a new value. Skipped when the person prefers less motion. */
export function CountUp({ value }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return undefined;
    const calm = !motionOn();
    const began = performance.now();
    let frame;
    const tick = (now) => {
      const t = calm ? 1 : Math.min(1, (now - began) / 500);
      from.current = Math.round(start + (value - start) * (1 - (1 - t) ** 3));
      setShown(from.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown.toLocaleString('en');
}

export function Meter({ value, max = 100, label }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-raised" role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className="h-full origin-left rounded-full bg-white transition-transform duration-500" style={{ transform: `scaleX(${Math.min(1, value / max)})` }} />
    </div>
  );
}

export function Empty({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-6 py-16 text-center">
      {Icon && <Icon className="mb-3 size-6 text-dim" />}
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mb-4 mt-1 max-w-sm text-sm text-dim">{children}</p>
      {action}
    </div>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-line bg-panel p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={join('h-8 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors', o.value === value ? 'bg-white text-black' : 'text-dim hover:text-white')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
