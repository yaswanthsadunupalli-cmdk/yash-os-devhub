import { useEffect, useRef, useState } from 'react';
import {
  Command,
  Flame,
  LayoutGrid,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { APPS } from '../data/seedData';
import type { AppId, StreakData, WallpaperId } from '../types/os';
import { AppIcon } from './AppIcon';

interface MenuBarProps {
  activeAppId: AppId;
  streak: StreakData;
  wallpaper: WallpaperId;
  onSelectApp: (id: AppId) => void;
  onOpenSearch: () => void;
  onCycleWallpaper: () => void;
  onResetLayout: () => void;
  onToggleTodayStreak: () => void;
}

function formatIstClock(now: Date) {
  const datePart = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(now);

  const timePart = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now);

  return `${datePart} · ${timePart.toUpperCase()} IST`;
}

export function MenuBar({
  activeAppId,
  streak,
  wallpaper,
  onSelectApp,
  onOpenSearch,
  onCycleWallpaper,
  onResetLayout,
  onToggleTodayStreak,
}: MenuBarProps) {
  const [clockText, setClockText] = useState(() => formatIstClock(new Date()));
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeApp = APPS.find((app) => app.id === activeAppId) ?? APPS[0];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockText(formatIstClock(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  return (
    <header className="relative z-40 flex h-9 w-full select-none items-center justify-between border-b border-white/15 bg-slate-950/55 px-3.5 text-xs text-slate-100 backdrop-blur-xl">
      {/* Left: Brand + Active Window Name */}
      <div className="flex items-center gap-3">
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex items-center gap-1.5 rounded-md px-2 py-1 font-semibold tracking-tight text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-[5px] bg-gradient-to-br from-sky-400 to-indigo-500 shadow-sm shadow-sky-500/40">
              <Command className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
            </span>
            <span>YashOS</span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute top-8 left-0 z-50 w-56 rounded-xl border border-white/15 bg-slate-900/90 p-1.5 text-xs text-slate-200 shadow-2xl backdrop-blur-2xl"
            >
              <div className="px-2.5 py-1.5 text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                Switch Workspace
              </div>
              {APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelectApp(app.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition hover:bg-white/10"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded bg-gradient-to-br ${app.accentGradient} text-white`}
                    >
                      <AppIcon id={app.id} className="h-2.5 w-2.5" />
                    </span>
                    <span className="font-medium text-white">{app.name}</span>
                  </span>
                  <span className="text-[11px] text-slate-400">{app.subtitle}</span>
                </button>
              ))}

              <div className="my-1.5 border-t border-white/10" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onCycleWallpaper();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <Palette className="h-3.5 w-3.5 text-sky-400" />
                  <span>Wallpaper</span>
                </span>
                <span className="capitalize text-[11px] text-slate-400">{wallpaper}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onResetLayout();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
                <span>Reset Window Layout</span>
              </button>
            </div>
          )}
        </div>

        <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

        <div className="flex items-center gap-2">
          <span
            className={`flex h-4 w-4 items-center justify-center rounded bg-gradient-to-br ${activeApp.accentGradient} text-white shadow-xs`}
          >
            <AppIcon id={activeApp.id} className="h-2.5 w-2.5" />
          </span>
          <span className="font-semibold text-white">{activeApp.name}</span>
          <span className="hidden text-slate-400 sm:inline">— {activeApp.subtitle}</span>
        </div>

        <div className="hidden items-center gap-1 text-[11px] text-slate-400 md:flex">
          <LayoutGrid className="ml-2 h-3 w-3 text-slate-500" />
          <span>Sequoia 15.2</span>
        </div>
      </div>

      {/* Right: Streak Badge, Search Button, Live IST Clock */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleTodayStreak}
          title={
            streak.todayCompleted
              ? 'Today’s coding goal logged! Click to toggle.'
              : 'Click to log today’s streak check-in'
          }
          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums transition ${
            streak.todayCompleted
              ? 'border-amber-400/35 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
              : 'border-white/15 bg-white/8 text-slate-300 hover:bg-white/15'
          }`}
        >
          <Flame
            className={`h-3.5 w-3.5 ${
              streak.todayCompleted ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
            }`}
          />
          <span>{streak.count}d Streak</span>
          {streak.todayCompleted && (
            <Sparkles className="hidden h-3 w-3 text-amber-300 sm:inline" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Search className="h-3 w-3 text-slate-300" />
          <span>⌘K Search</span>
        </button>

        <time
          dateTime={new Date().toISOString()}
          className="hidden items-center rounded-md px-1.5 py-0.5 font-medium text-slate-200 tabular-nums sm:inline-flex"
        >
          {clockText}
        </time>
      </div>
    </header>
  );
}
