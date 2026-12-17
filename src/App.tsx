import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ArenaApp } from './apps/ArenaApp';
import { CoursesApp } from './apps/CoursesApp';
import { NotesApp } from './apps/NotesApp';
import { RadarApp } from './apps/RadarApp';
import { ScheduleApp } from './apps/ScheduleApp';
import { CommandPalette } from './components/CommandPalette';
import { Dock } from './components/Dock';
import { MenuBar } from './components/MenuBar';
import { Wallpaper } from './components/Wallpaper';
import { WindowFrame } from './components/WindowFrame';
import {
  APPS,
  DEFAULT_WINDOWS,
  INITIAL_COURSES,
  INITIAL_DSA_PROBLEMS,
  INITIAL_NOTES,
  INITIAL_ROUTINE,
} from './data/seedData';
import { getIstDateKey, useLocalStorage } from './hooks/useLocalStorage';
import type {
  AppId,
  Course,
  DsaProblem,
  NoteItem,
  RadarItem,
  RoutineBlock,
  StreakData,
  WallpaperId,
  WindowGeometry,
  WindowState,
} from './types/os';

const WALLPAPER_ORDER: WallpaperId[] = ['sequoia', 'aurora', 'obsidian'];

export default function App() {
  const [windows, setWindows] = useLocalStorage<Record<AppId, WindowState>>(
    'yashos:windows:v2',
    DEFAULT_WINDOWS
  );
  const [activeAppId, setActiveAppId] = useLocalStorage<AppId>(
    'yashos:active-app:v2',
    'arena'
  );
  const [wallpaper, setWallpaper] = useLocalStorage<WallpaperId>(
    'yashos:wallpaper:v2',
    'sequoia'
  );
  const [streak, setStreak] = useLocalStorage<StreakData>('yashos:streak:v2', () => ({
    count: 14,
    lastActiveDate: getIstDateKey(),
    todayCompleted: true,
  }));

  useEffect(() => {
    const today = getIstDateKey();
    setStreak((prev) => {
      if (prev.lastActiveDate === today) return prev;
      return {
        count: prev.count,
        lastActiveDate: today,
        todayCompleted: false,
      };
    });
  }, [setStreak]);

  const [problems, setProblems] = useLocalStorage<DsaProblem[]>(
    'yashos:dsa:v2',
    INITIAL_DSA_PROBLEMS
  );
  const [routine, setRoutine] = useLocalStorage<RoutineBlock[]>(
    'yashos:routine:v2',
    INITIAL_ROUTINE
  );
  const [courses, setCourses] = useLocalStorage<Course[]>(
    'yashos:courses:v2',
    INITIAL_COURSES
  );
  const [savedRadar, setSavedRadar] = useLocalStorage<RadarItem[]>(
    'yashos:radar-saved:v2',
    []
  );
  const [notes, setNotes] = useLocalStorage<NoteItem[]>(
    'yashos:notes:v2',
    INITIAL_NOTES
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const desktopRef = useRef<HTMLDivElement>(null);
  const [desktopBounds, setDesktopBounds] = useState({ width: 1200, height: 720 });

  useEffect(() => {
    const el = desktopRef.current;
    if (!el) return;

    const update = () => {
      setDesktopBounds({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const topZIndex = useMemo(
    () => Math.max(...Object.values(windows).map((w) => w.zIndex), 10),
    [windows]
  );

  const focusOrOpenApp = useCallback(
    (id: AppId) => {
      setWindows((prev) => {
        const nextZ = Math.max(...Object.values(prev).map((w) => w.zIndex), 10) + 1;
        const current = prev[id];

        if (
          id === activeAppId &&
          current.isOpen &&
          !current.isMinimized &&
          current.zIndex === nextZ - 1
        ) {
          return {
            ...prev,
            [id]: { ...current, isMinimized: true },
          };
        }

        return {
          ...prev,
          [id]: {
            ...current,
            isOpen: true,
            isMinimized: false,
            zIndex: nextZ,
          },
        };
      });
      setActiveAppId(id);
    },
    [activeAppId, setActiveAppId, setWindows]
  );

  const focusWindow = useCallback(
    (id: AppId) => {
      setWindows((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          isOpen: true,
          isMinimized: false,
          zIndex: topZIndex + 1,
        },
      }));
      setActiveAppId(id);
    },
    [setActiveAppId, setWindows, topZIndex]
  );

  const closeWindow = useCallback(
    (id: AppId) => {
      setWindows((prev) => {
        const updated = {
          ...prev,
          [id]: { ...prev[id], isOpen: false, isMinimized: false },
        };
        const remaining = Object.values(updated)
          .filter((w) => w.isOpen && !w.isMinimized)
          .sort((a, b) => b.zIndex - a.zIndex);
        if (remaining[0]) {
          setActiveAppId(remaining[0].id);
        }
        return updated;
      });
    },
    [setActiveAppId, setWindows]
  );

  const minimizeWindow = useCallback(
    (id: AppId) => {
      setWindows((prev) => {
        const updated = {
          ...prev,
          [id]: { ...prev[id], isMinimized: true },
        };
        const remaining = Object.values(updated)
          .filter((w) => w.isOpen && !w.isMinimized)
          .sort((a, b) => b.zIndex - a.zIndex);
        if (remaining[0]) {
          setActiveAppId(remaining[0].id);
        }
        return updated;
      });
    },
    [setActiveAppId, setWindows]
  );

  const toggleMaximize = useCallback(
    (id: AppId) => {
      setWindows((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          isMaximized: !prev[id].isMaximized,
          zIndex: topZIndex + 1,
        },
      }));
      setActiveAppId(id);
    },
    [setActiveAppId, setWindows, topZIndex]
  );

  const updateGeometry = useCallback(
    (id: AppId, geometry: WindowGeometry) => {
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], geometry },
      }));
    },
    [setWindows]
  );

  const cycleWallpaper = useCallback(() => {
    setWallpaper((prev) => {
      const idx = WALLPAPER_ORDER.indexOf(prev);
      return WALLPAPER_ORDER[(idx + 1) % WALLPAPER_ORDER.length];
    });
  }, [setWallpaper]);

  const resetLayout = useCallback(() => {
    setWindows(DEFAULT_WINDOWS);
    setActiveAppId('arena');
  }, [setActiveAppId, setWindows]);

  const markSolvedToday = useCallback(() => {
    const today = getIstDateKey();
    setStreak((prev) => {
      if (prev.todayCompleted && prev.lastActiveDate === today) return prev;
      return {
        count: prev.count + 1,
        lastActiveDate: today,
        todayCompleted: true,
      };
    });
  }, [setStreak]);

  const toggleTodayStreak = useCallback(() => {
    const today = getIstDateKey();
    setStreak((prev) => {
      const nextCompleted = !prev.todayCompleted;
      return {
        count: nextCompleted ? prev.count + 1 : Math.max(0, prev.count - 1),
        lastActiveDate: today,
        todayCompleted: nextCompleted,
      };
    });
  }, [setStreak]);

  const toggleRadarBookmark = useCallback(
    (item: RadarItem) => {
      setSavedRadar((prev) => {
        const exists = prev.some((r) => r.id === item.id);
        if (exists) return prev.filter((r) => r.id !== item.id);
        return [item, ...prev];
      });
    },
    [setSavedRadar]
  );

  const saveRadarToNotes = useCallback(
    (title: string, summary: string) => {
      const created: NoteItem = {
        id: `note-${Date.now()}`,
        title,
        content: `# ${title}\n\n${summary}`,
        tags: ['ai-radar'],
        pinned: false,
        updatedAt: 'Just now',
      };
      setNotes((prev) => [created, ...prev]);
    },
    [setNotes]
  );

  const visibleWindows = useMemo(
    () =>
      APPS.map((a) => windows[a.id])
        .filter((w) => w.isOpen && !w.isMinimized)
        .sort((a, b) => a.zIndex - b.zIndex),
    [windows]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex h-screen w-screen flex-col overflow-hidden">
        <Wallpaper preset={wallpaper} />

        <MenuBar
          activeAppId={activeAppId}
          streak={streak}
          wallpaper={wallpaper}
          onSelectApp={focusWindow}
          onOpenSearch={() => setSearchOpen(true)}
          onCycleWallpaper={cycleWallpaper}
          onResetLayout={resetLayout}
          onToggleTodayStreak={toggleTodayStreak}
        />

        <main
          ref={desktopRef}
          className="relative min-h-0 flex-1 overflow-hidden pb-24"
        >
          {visibleWindows.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="rounded-2xl border border-white/15 bg-slate-900/50 px-7 py-6 backdrop-blur-xl">
                <h1 className="text-lg font-semibold tracking-tight text-white">
                  YashOS Desktop
                </h1>
                <p className="mt-1 text-xs text-slate-400">
                  Pick an app from the Dock below or press{' '}
                  <kbd className="font-mono-code rounded border border-white/20 bg-white/10 px-1.5 py-0.5 text-[11px] text-slate-200">
                    ⌘K
                  </kbd>{' '}
                  to jump anywhere.
                </p>
              </div>
            </div>
          )}

          <AnimatePresence>
            {visibleWindows.map((win) => (
              <WindowFrame
                key={win.id}
                windowState={win}
                isActive={activeAppId === win.id}
                desktopBounds={desktopBounds}
                onFocus={focusWindow}
                onClose={closeWindow}
                onMinimize={minimizeWindow}
                onToggleMaximize={toggleMaximize}
                onUpdateGeometry={updateGeometry}
              >
                {win.id === 'arena' && (
                  <ArenaApp
                    problems={problems}
                    onChangeProblems={setProblems}
                    onMarkSolvedToday={markSolvedToday}
                  />
                )}
                {win.id === 'schedule' && (
                  <ScheduleApp routine={routine} onChangeRoutine={setRoutine} />
                )}
                {win.id === 'courses' && (
                  <CoursesApp courses={courses} onChangeCourses={setCourses} />
                )}
                {win.id === 'radar' && (
                  <RadarApp
                    savedItems={savedRadar}
                    onToggleBookmark={toggleRadarBookmark}
                    onSaveToNotes={saveRadarToNotes}
                  />
                )}
                {win.id === 'notes' && (
                  <NotesApp notes={notes} onChangeNotes={setNotes} />
                )}
              </WindowFrame>
            ))}
          </AnimatePresence>
        </main>

        <Dock
          windows={windows}
          activeAppId={activeAppId}
          onSelectApp={focusOrOpenApp}
        />

        <CommandPalette
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onOpenApp={focusWindow}
          onCycleWallpaper={cycleWallpaper}
          onResetLayout={resetLayout}
          problems={problems}
          routine={routine}
          courses={courses}
          radar={savedRadar}
          notes={notes}
        />
      </div>
    </MotionConfig>
  );
}
