import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES, incidentPath, shopOrderPath } from '../config';
import { listIncidents, listRailUnits, listWorkOrders } from '../utils/serverProvider';

interface PaletteItem {
  id: string;
  label: string;
  hint: string;
  to: string;
}

const MAX_RESULTS = 8;

const PAGE_ITEMS: PaletteItem[] = [
  { id: 'page-overview', label: 'Overview', hint: 'Command Centre', to: ROUTES.dashboard },
  { id: 'page-shop', label: 'Apex Shop', hint: 'Work orders', to: ROUTES.shop },
  { id: 'page-rail', label: 'Apex Rail', hint: 'Reefer units', to: ROUTES.rail },
  { id: 'page-otr', label: 'Apex OTR', hint: 'Breakdown incidents', to: ROUTES.otr },
  { id: 'page-ai', label: 'Apex AI', hint: 'Assistant', to: ROUTES.ai },
];

// Pages plus every record the user can open. Reloaded each time the palette opens, so new records appear.
async function loadItems(): Promise<PaletteItem[]> {
  const [incidents, workOrders, railUnits] = await Promise.all([
    listIncidents(),
    listWorkOrders(),
    listRailUnits(),
  ]);
  return [
    ...PAGE_ITEMS,
    ...incidents.map((i) => ({
      id: i.id,
      label: `${i.id} · ${i.unitNumber}`,
      hint: `OTR incident · ${i.description}`,
      to: incidentPath(i.id),
    })),
    ...workOrders.map((o) => ({
      id: o.id,
      label: `${o.id} · ${o.unitNumber}`,
      hint: `Shop work order · ${o.description}`,
      to: shopOrderPath(o.id),
    })),
    ...railUnits.map((u) => ({
      id: u.id,
      label: u.id,
      hint: `Rail unit · ${u.location}`,
      to: ROUTES.rail,
    })),
  ];
}

// Ctrl+K (Cmd+K on Mac) opens a search over pages and records. Escape closes it.
export default function CommandPalette() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [items, setItems] = useState<PaletteItem[]>(PAGE_ITEMS);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    loadItems()
      .then((all) => {
        if (alive) setItems(all);
      })
      .catch(() => {
        // Pages still work if the records cannot be loaded.
      });
    return () => {
      alive = false;
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = q ? items.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(q)) : items;
    return matches.slice(0, MAX_RESULTS);
  }, [items, query]);

  const close = () => {
    setOpen(false);
    setQuery('');
    setActive(0);
  };

  const choose = (item: PaletteItem) => {
    close();
    navigate(item.to);
  };

  const handleQueryChange = (e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setActive(0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      choose(results[active]);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-24"
      onMouseDown={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search pages and records"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-line bg-surface shadow-2xl"
      >
        <input
          autoFocus
          value={query}
          onChange={handleQueryChange}
          onKeyDown={handleKeyDown}
          placeholder="Search pages, incidents, work orders, units…"
          aria-controls="palette-results"
          aria-activedescendant={results[active] ? `palette-${results[active].id}` : undefined}
          className="w-full border-b border-line bg-transparent px-4 py-3 text-sm text-ink outline-none placeholder:text-muted"
        />
        <ul id="palette-results" role="listbox" className="max-h-80 overflow-y-auto py-2">
          {results.length === 0 && <li className="px-4 py-2 text-sm text-muted">No matches.</li>}
          {results.map((item, index) => (
            <li
              key={item.id}
              id={`palette-${item.id}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(item)}
              className={`cursor-pointer px-4 py-2 ${index === active ? 'bg-white/5' : ''}`}
            >
              <p className="text-sm font-medium text-ink">{item.label}</p>
              <p className="text-xs text-muted">{item.hint}</p>
            </li>
          ))}
        </ul>
        <p className="border-t border-line px-4 py-2 text-xs text-muted">
          ↑↓ to move · Enter to open · Esc to close
        </p>
      </div>
    </div>
  );
}
