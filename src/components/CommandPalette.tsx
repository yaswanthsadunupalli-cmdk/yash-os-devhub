import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { APPS } from '../data/seedData';
import type {
  AppId,
  Course,
  DsaProblem,
  NoteItem,
  RadarItem,
  RoutineBlock,
} from '../types/os';
import { AppIcon } from './AppIcon';

interface SearchEntry {
  id: string;
  label: string;
  meta: string;
  group: string;
  appId?: AppId;
  action?: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenApp: (id: AppId) => void;
  onCycleWallpaper: () => void;
  onResetLayout: () => void;
  problems: DsaProblem[];
  routine: RoutineBlock[];
  courses: Course[];
  radar: RadarItem[];
  notes: NoteItem[];
}

export function CommandPalette({
  open,
  onClose,
  onOpenApp,
  onCycleWallpaper,
  onResetLayout,
  problems,
  routine,
  courses,
  radar,
  notes,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Sync open state with native top-layer <dialog>.showModal()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setQuery('');
      setSelectedIndex(0);
      dialog.showModal();
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Listen to native dialog close event (including Esc / light-dismiss)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  // Fallback light-dismiss for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const entries = useMemo<SearchEntry[]>(() => {
    const appEntries: SearchEntry[] = APPS.map((app) => ({
      id: `app-${app.id}`,
      label: `Open ${app.name}`,
      meta: app.subtitle,
      group: 'Apps',
      appId: app.id,
      action: () => onOpenApp(app.id),
    }));

    const problemEntries: SearchEntry[] = problems.map((p) => ({
      id: `dsa-${p.id}`,
      label: p.title,
      meta: `${p.platform} · ${p.topic} (${p.pattern}) · ${p.difficulty} · ${p.status}`,
      group: 'Arena (DSA)',
      appId: 'arena',
      action: () => onOpenApp('arena'),
    }));

    const courseEntries: SearchEntry[] = courses.map((c) => ({
      id: `course-${c.id}`,
      label: `${c.code}: ${c.name}`,
      meta: `${c.attendance}% attendance · ${c.nextDeadline}`,
      group: 'Courses',
      appId: 'courses',
      action: () => onOpenApp('courses'),
    }));

    const scheduleEntries: SearchEntry[] = routine.map((r) => ({
      id: `rt-${r.id}`,
      label: `${r.time} — ${r.title}`,
      meta: `${r.category} · ${r.completed ? 'Done' : 'Pending'}`,
      group: 'Schedule',
      appId: 'schedule',
      action: () => onOpenApp('schedule'),
    }));

    const radarEntries: SearchEntry[] = radar.map((item) => ({
      id: `rad-${item.id}`,
      label: item.title,
      meta: `${item.source} · ${item.tag}`,
      group: 'AI Radar (Saved)',
      appId: 'radar',
      action: () => onOpenApp('radar'),
    }));

    const noteEntries: SearchEntry[] = notes.map((n) => ({
      id: `note-${n.id}`,
      label: n.title,
      meta: n.tags.map((t) => `#${t}`).join(' ') || 'Scratchpad note',
      group: 'Notes',
      appId: 'notes',
      action: () => onOpenApp('notes'),
    }));

    const systemEntries: SearchEntry[] = [
      {
        id: 'sys-wallpaper',
        label: 'Cycle Sequoia Wallpaper Preset',
        meta: 'Switch between Sequoia, Aurora & Obsidian',
        group: 'System',
        action: onCycleWallpaper,
      },
      {
        id: 'sys-reset',
        label: 'Reset Window Positions & Sizes',
        meta: 'Restore default desktop window arrangement',
        group: 'System',
        action: onResetLayout,
      },
    ];

    return [
      ...appEntries,
      ...problemEntries,
      ...courseEntries,
      ...scheduleEntries,
      ...radarEntries,
      ...noteEntries,
      ...systemEntries,
    ];
  }, [
    courses,
    notes,
    onCycleWallpaper,
    onOpenApp,
    onResetLayout,
    problems,
    radar,
    routine,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 10);
    return entries
      .filter(
        (entry) =>
          entry.label.toLowerCase().includes(q) ||
          entry.meta.toLowerCase().includes(q) ||
          entry.group.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [entries, query]);

  const safeIndex = Math.min(selectedIndex, Math.max(0, filtered.length - 1));

  const executeEntry = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    entry.action?.();
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeEntry(filtered[safeIndex]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      {...({ closedby: 'any' } as any)}
      aria-labelledby="spotlight-title"
      className="m-auto mt-[12vh] w-[min(640px,92vw)] overflow-hidden rounded-2xl border border-white/20 bg-slate-900/85 p-0 text-slate-100 shadow-[0_32px_90px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
        <Search className="h-4.5 w-4.5 shrink-0 text-sky-400" />
        <h1 id="spotlight-title" className="sr-only">
          YashOS Spotlight Search
        </h1>
        <input
          ref={inputRef}
          type="search"
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search apps, DSA problems, CSE courses, notes, or commands…"
          className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close search"
          className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="yash-scroll max-h-[54vh] overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center text-xs text-slate-400">
            <Sparkles className="mb-2 h-5 w-5 text-slate-500" />
            <p>No matches for “{query}”.</p>
          </div>
        ) : (
          <ul className="space-y-1">
            {filtered.map((entry, idx) => {
              const active = idx === safeIndex;
              const appMeta = entry.appId
                ? APPS.find((a) => a.id === entry.appId)
                : undefined;

              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => executeEntry(entry)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                      active
                        ? 'bg-sky-500/22 text-white ring-1 ring-sky-400/35'
                        : 'text-slate-200 hover:bg-white/8'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {appMeta ? (
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${appMeta.accentGradient} text-white shadow-sm`}
                        >
                          <AppIcon id={appMeta.id} className="h-3.5 w-3.5" />
                        </span>
                      ) : entry.id === 'sys-wallpaper' ? (
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300">
                          <Palette className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-300">
                          <RotateCcw className="h-3.5 w-3.5" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-white">
                          {entry.label}
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {entry.meta}
                        </div>
                      </div>
                    </div>

                    <div className="ml-3 flex shrink-0 items-center gap-2">
                      <span className="rounded-md bg-white/8 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                        {entry.group}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] text-slate-400">
        <span>Use ↑ ↓ to navigate · Enter to launch</span>
        <span>Esc or click outside to dismiss</span>
      </div>
    </dialog>
  );
}
