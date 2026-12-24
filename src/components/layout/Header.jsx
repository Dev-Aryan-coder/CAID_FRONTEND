import { Menu, Play, Search } from 'lucide-react';
import { Button } from '../ui/kit';

function replayLabel(replay) {
  if (!replay || replay.error) return 'Replay attack';
  if (!replay.total) return 'Loading...';
  return `Step ${replay.step} of ${replay.total}`;
}

export default function Header({ page, replay, onReplay, onSearch, onMenu }) {
  const running = Boolean(replay && !replay.error);
  return (
    <header className="relative flex h-16 shrink-0 items-center gap-3 border-b border-line bg-panel px-4 lg:px-6">
      <button type="button" aria-label="Open menu" onClick={onMenu} className="text-soft hover:text-white lg:hidden">
        <Menu className="size-5" />
      </button>
      <div className="min-w-0">
        <h1 className="truncate text-base font-semibold leading-tight">{page.label}</h1>
        <p className="truncate text-xs text-dim max-sm:hidden">{page.hint}</p>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <button type="button" onClick={onSearch} className="flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm text-dim hover:border-strong hover:text-white">
          <Search className="size-4" />
          <span className="max-md:sr-only">Search</span>
          <kbd className="rounded border border-line px-1.5 font-mono text-[10px] max-md:hidden">Ctrl K</kbd>
        </button>
        <Button look="main" icon={Play} onClick={onReplay} disabled={running}>
          <span className="tabular-nums">{replayLabel(replay)}</span>
        </Button>
      </div>
      {running && replay.total > 0 && (
        <div
          className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-white transition-transform duration-500"
          style={{ transform: `scaleX(${replay.step / replay.total})` }}
        />
      )}
    </header>
  );
}
