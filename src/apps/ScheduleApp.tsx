import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
} from 'lucide-react';
import type { RoutineBlock, RoutineCategory } from '../types/os';

interface ScheduleAppProps {
  routine: RoutineBlock[];
  onChangeRoutine: React.Dispatch<React.SetStateAction<RoutineBlock[]>>;
}

const CATEGORY_COLORS: Record<RoutineCategory, string> = {
  DSA: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
  CSE: 'border-teal-400/30 bg-teal-500/15 text-teal-200',
  Build: 'border-sky-400/30 bg-sky-500/15 text-sky-200',
  Health: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
};

function getIstMinutesNow(): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const hh = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const mm = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return hh * 60 + mm;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function format12h(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map(Number);
  const h = hRaw || 0;
  const m = mRaw || 0;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function ScheduleApp({ routine, onChangeRoutine }: ScheduleAppProps) {
  const [nowMinutes, setNowMinutes] = useState(getIstMinutesNow);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('15:15');
  const [endTime, setEndTime] = useState('16:00');
  const [category, setCategory] = useState<RoutineCategory>('Build');
  const [notes, setNotes] = useState('');

  // Built-in Pomodoro Focus Timer (25m / 50m)
  const [pomodoroMinutes, setPomodoroMinutes] = useState<25 | 50>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNowMinutes(getIstMinutesNow()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const selectPomodoroMode = (mins: 25 | 50) => {
    setTimerRunning(false);
    setPomodoroMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const sorted = useMemo(
    () => [...routine].sort((a, b) => toMinutes(a.time) - toMinutes(b.time)),
    [routine]
  );

  const completedCount = routine.filter((r) => r.completed).length;
  const pct = routine.length ? Math.round((completedCount / routine.length) * 100) : 0;

  const toggleBlock = (id: string) => {
    onChangeRoutine((prev) =>
      prev.map((block) =>
        block.id === id ? { ...block, completed: !block.completed } : block
      )
    );
  };

  const resetDay = () => {
    onChangeRoutine((prev) => prev.map((b) => ({ ...b, completed: false })));
  };

  const deleteBlock = (id: string) => {
    onChangeRoutine((prev) => prev.filter((b) => b.id !== id));
  };

  const addBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: RoutineBlock = {
      id: `rt-${Date.now()}`,
      time,
      endTime,
      title: title.trim(),
      category,
      completed: false,
      notes: notes.trim() || 'Focused execution block.',
    };
    onChangeRoutine((prev) => [...prev, item]);
    setTitle('');
    setNotes('');
    setShowAdd(false);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const timerProgress = Math.round(
    ((pomodoroMinutes * 60 - secondsLeft) / (pomodoroMinutes * 60)) * 100
  );

  return (
    <div className="flex h-full flex-col gap-4 p-5 text-slate-100">
      {/* Top Progress + Built-in Pomodoro Focus Timer */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 lg:col-span-7">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-300">
              <Clock className="h-3.5 w-3.5" />
              <span>RVR CSE Daily Routine · Auto-highlighted in IST</span>
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <h2 className="text-lg font-bold tracking-tight text-white tabular-nums">
                {completedCount}/{routine.length} blocks completed
              </h2>
              <span className="text-xs font-medium text-slate-400 tabular-nums">
                {pct}%
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetDay}
              className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAdd((prev) => !prev)}
              className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-sky-400 to-indigo-500 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-sm transition hover:brightness-110"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Pomodoro Focus Timer */}
        <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
              <Timer className="h-3.5 w-3.5" />
              <span>Pomodoro Focus</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-950/50 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => selectPomodoroMode(25)}
                className={`rounded-md px-2 py-0.5 font-semibold transition ${
                  pomodoroMinutes === 25
                    ? 'bg-sky-500/25 text-sky-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                25m
              </button>
              <button
                type="button"
                onClick={() => selectPomodoroMode(50)}
                className={`rounded-md px-2 py-0.5 font-semibold transition ${
                  pomodoroMinutes === 50
                    ? 'bg-sky-500/25 text-sky-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                50m
              </button>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="font-mono-code text-2xl font-bold text-white tabular-nums">
              {mm}:{ss}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="flex items-center gap-1 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-300"
              >
                {timerRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Focus</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => selectPomodoroMode(pomodoroMinutes)}
                aria-label="Reset Pomodoro timer"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-sky-400 transition-all duration-300"
              style={{ width: `${timerProgress}%` }}
            />
          </div>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={addBlock}
          className="grid grid-cols-1 gap-2 rounded-xl border border-sky-400/25 bg-slate-950/60 p-3 sm:grid-cols-6"
        >
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs text-white focus:outline-none"
          />
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs text-white focus:outline-none"
          />
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Block title…"
            className="sm:col-span-2 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as RoutineCategory)}
            className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="DSA">DSA</option>
            <option value="CSE">CSE</option>
            <option value="Build">Build</option>
            <option value="Health">Health</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-300"
          >
            Add Block
          </button>
        </form>
      )}

      {/* Vertical Daily Timeline */}
      <div className="yash-scroll relative flex-1 space-y-3 overflow-y-auto pr-1 pl-6">
        {/* Vertical timeline rail */}
        <div
          aria-hidden="true"
          className="absolute top-3 bottom-3 left-2.5 w-px bg-gradient-to-b from-sky-400/50 via-white/15 to-transparent"
        />

        {sorted.map((block) => {
          const startMin = toMinutes(block.time);
          const endMin = toMinutes(block.endTime);
          const isCurrent = nowMinutes >= startMin && nowMinutes < endMin;

          return (
            <div key={block.id} className="relative">
              {/* Timeline dot */}
              <span
                aria-hidden="true"
                className={`absolute top-5 -left-[21px] h-3 w-3 rounded-full border-2 ${
                  isCurrent
                    ? 'border-sky-200 bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.9)]'
                    : block.completed
                      ? 'border-emerald-300 bg-emerald-400'
                      : 'border-slate-500 bg-slate-900'
                }`}
              />

              <div
                onClick={() => toggleBlock(block.id)}
                className={`group flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 transition ${
                  isCurrent
                    ? 'border-sky-400/50 bg-sky-500/14 ring-1 ring-sky-400/30 shadow-lg shadow-sky-950/30'
                    : block.completed
                      ? 'border-white/8 bg-white/[0.025] opacity-75'
                      : 'border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBlock(block.id);
                    }}
                    aria-label={`Mark ${block.title} as ${block.completed ? 'pending' : 'completed'}`}
                    className="mt-0.5 shrink-0 transition hover:scale-110"
                  >
                    {block.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-sky-400" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-500" />
                    )}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code text-xs font-semibold text-slate-200 tabular-nums">
                        {format12h(block.time)} – {format12h(block.endTime)}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${CATEGORY_COLORS[block.category]}`}
                      >
                        {block.category}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-sky-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                          ACTIVE NOW
                        </span>
                      )}
                    </div>
                    <div
                      className={`mt-1 text-sm font-semibold ${
                        block.completed ? 'text-slate-400 line-through' : 'text-white'
                      }`}
                    >
                      {block.title}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">{block.notes}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteBlock(block.id);
                  }}
                  aria-label={`Delete ${block.title}`}
                  className="rounded-md p-1 text-slate-500 opacity-0 transition group-hover:opacity-100 hover:bg-rose-500/20 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
