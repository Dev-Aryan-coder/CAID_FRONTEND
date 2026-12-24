import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search } from 'lucide-react';
import { NAV } from '../../navigation';
import { Severity } from '../ui/kit';

/** Ctrl K: jump to any page or incident from the keyboard. */
export default function CommandPalette({ incidents, onClose, onGo, onOpenIncident }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  const list = useRef(null);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = NAV.flatMap((g) => g.items).filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(q))
      .map((i) => ({ key: i.id, icon: i.icon, title: i.label, note: i.hint, run: () => onGo(i.id) }));
    const found = incidents.filter((i) => `${i.incident_id} ${i.title} ${i.primary_entity_id}`.toLowerCase().includes(q)).slice(0, 8)
      .map((i) => ({ key: i.incident_id, severity: i.severity, title: i.incident_id, note: i.title, run: () => onOpenIncident(i.incident_id) }));
    return q ? [...found, ...pages] : [...pages, ...found];
  }, [query, incidents, onGo, onOpenIncident]);

  const current = Math.min(index, results.length - 1);
  const choose = (item) => {
    onClose();
    item?.run();
  };
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Enter') return;
    e.preventDefault();
    if (e.key === 'Enter') {
      choose(results[current]);
      return;
    }
    const next = (current + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % (results.length || 1);
    setIndex(next);
    list.current?.children[next]?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-label="Search"
      className="mx-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] rounded-xl border border-strong bg-panel p-0 text-white backdrop:bg-black/70"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="size-4 text-dim" />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Find a page or incident"
          aria-label="Find a page or incident"
          className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-dim"
        />
      </div>
      <ul ref={list} className="max-h-80 overflow-y-auto p-2">
        {results.map((item, i) => (
          <li key={item.key}>
            <button
              type="button"
              onClick={() => choose(item)}
              onMouseMove={() => setIndex(i)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm ${i === current ? 'bg-raised' : ''}`}
            >
              {item.icon ? <item.icon className="size-4 shrink-0 text-dim" /> : <Severity level={item.severity} />}
              <span className="shrink-0 font-medium">{item.title}</span>
              <span className="truncate text-xs text-dim">{item.note}</span>
              {i === current && <CornerDownLeft className="ml-auto size-3.5 shrink-0 text-dim" />}
            </button>
          </li>
        ))}
        {!results.length && <li className="px-3 py-6 text-center text-sm text-dim">Nothing matches. Try an incident number or account.</li>}
      </ul>
    </dialog>
  );
}
