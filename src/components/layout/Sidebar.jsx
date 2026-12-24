import { useState } from 'react';
import { PanelLeftClose, PanelLeftOpen, Sparkles, X } from 'lucide-react';
import { NAV } from '../../navigation';
import Logo from '../ui/Logo';
import { motionOn, setMotion } from '../../motion';

function NavItem({ item, active, wide, badge, onGo }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => onGo(item.id)}
      aria-current={active ? 'page' : undefined}
      title={wide ? undefined : item.label}
      className={`relative flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
        active ? 'bg-white font-medium text-black' : 'text-soft hover:bg-raised hover:text-white'
      }`}
    >
      <Icon className="size-4 shrink-0" />
      <span className={wide ? 'truncate' : 'sr-only'}>{item.label}</span>
      {wide && badge > 0 && (
        <span className={`ml-auto rounded px-1.5 text-[11px] font-semibold tabular-nums ${active ? 'bg-black text-white' : 'bg-raised text-white'}`}>{badge}</span>
      )}
    </button>
  );
}

export default function Sidebar({ page, onGo, wide, onToggle, open, onClose, incidentId, badges, connected }) {
  const showText = wide || open;
  const [animated, setAnimated] = useState(motionOn);
  const toggleMotion = () => {
    setMotion(!animated);
    setAnimated(!animated);
  };
  return (
    <>
      {open && <button type="button" aria-label="Close menu" onClick={onClose} className="fixed inset-0 z-30 bg-black/70 lg:hidden" />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col border-r border-line bg-panel transition-[width,transform] duration-200 lg:static lg:translate-x-0 ${
          open ? 'w-60 translate-x-0' : '-translate-x-full max-lg:invisible'
        } ${wide ? 'lg:w-60' : 'lg:w-16'}`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-line px-4">
          <span className="grid w-8 shrink-0 place-items-center"><Logo className="h-9" /></span>
          {showText && (
            <div className="min-w-0 leading-tight">
              <p className="font-semibold">CAID</p>
              <p className="truncate text-[11px] text-dim">Cyber AI Defence</p>
            </div>
          )}
          {open && (
            <button type="button" aria-label="Close menu" onClick={onClose} className="ml-auto text-dim hover:text-white lg:hidden">
              <X className="size-5" />
            </button>
          )}
        </div>

        <nav aria-label="Main" className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden p-3">
          {NAV.map((group) => (
            <div key={group.group}>
              {showText ? (
                <p className="mb-1.5 flex items-center justify-between px-3 text-[11px] font-medium text-dim">
                  {group.group}
                  {group.incident && incidentId && <span className="font-mono text-white">{incidentId}</span>}
                </p>
              ) : (
                <div className="mx-3 mb-2 border-t border-line" />
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavItem key={item.id} item={item} wide={showText} active={page === item.id} badge={badges[item.id]} onGo={onGo} />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-line p-3">
          <p className="flex h-8 items-center gap-3 px-3 text-xs text-dim" title={connected ? 'Live updates on' : 'Not connected'}>
            <span className={`mx-1 size-2 shrink-0 rounded-full ${connected ? 'animate-blink bg-white' : 'border border-dim'}`} />
            {showText && (connected ? 'Live updates on' : 'Not connected')}
          </p>
          <button type="button" role="switch" aria-checked={animated} aria-label="Animations" title={showText ? undefined : `Animations ${animated ? 'on' : 'off'}`} onClick={toggleMotion} className="flex h-9 w-full items-center gap-3 rounded-lg px-3 text-xs text-dim hover:bg-raised hover:text-white">
            <Sparkles className="size-4 shrink-0" />
            {showText && (
              <>
                Animations
                <span className={`ml-auto h-4 w-7 rounded-full border p-px transition-colors ${animated ? 'border-white bg-white' : 'border-strong'}`}>
                  <span className={`block size-3 rounded-full transition-transform ${animated ? 'translate-x-3 bg-black' : 'bg-dim'}`} />
                </span>
              </>
            )}
          </button>
          <button type="button" onClick={onToggle} aria-label={wide ? 'Make menu narrow' : 'Make menu wide'} className="hidden h-9 w-full items-center gap-3 rounded-lg px-3 text-xs text-dim hover:bg-raised hover:text-white lg:flex">
            {wide ? <PanelLeftClose className="size-4 shrink-0" /> : <PanelLeftOpen className="size-4 shrink-0" />}
            {wide && 'Collapse'}
          </button>
        </div>
      </aside>
    </>
  );
}
