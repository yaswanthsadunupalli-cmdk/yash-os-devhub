import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  ExternalLink,
  FileCode2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Difficulty,
  DsaPlatform,
  DsaProblem,
  DsaTopic,
  ProblemStatus,
} from '../types/os';

interface ArenaAppProps {
  problems: DsaProblem[];
  onChangeProblems: React.Dispatch<React.SetStateAction<DsaProblem[]>>;
  onMarkSolvedToday: () => void;
}

const PLATFORMS: Array<'All' | DsaPlatform> = [
  'All',
  'LeetCode',
  'Striver A2Z',
  'CodeChef',
  'Apna College',
];

const DIFFICULTIES: Array<'All' | Difficulty> = ['All', 'Easy', 'Medium', 'Hard'];

const TOPICS: Array<'All' | DsaTopic> = [
  'All',
  'Arrays',
  'Two Pointers',
  'Sliding Window',
  'Strings',
  'Recursion',
  'Linked List',
  'Trees',
  'Graphs',
  'DP',
];

const PLATFORM_BADGE: Record<DsaPlatform, string> = {
  LeetCode: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
  'Striver A2Z': 'border-rose-400/30 bg-rose-500/15 text-rose-200',
  CodeChef: 'border-sky-400/30 bg-sky-500/15 text-sky-200',
  'Apna College': 'border-violet-400/30 bg-violet-500/15 text-violet-200',
};

const DIFFICULTY_PILL: Record<Difficulty, string> = {
  Easy: 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300',
  Medium: 'border-amber-400/25 bg-amber-500/15 text-amber-300',
  Hard: 'border-rose-400/25 bg-rose-500/15 text-rose-300',
};

const STATUS_STYLE: Record<ProblemStatus, string> = {
  Todo: 'border-white/15 bg-white/5 text-slate-300',
  Solved: 'border-emerald-400/35 bg-emerald-500/20 text-emerald-200',
  Revise: 'border-amber-400/35 bg-amber-500/20 text-amber-200',
};

const DEFAULT_JAVA_TEMPLATE = `import java.util.*;

class Solution {
    public void solve() {
        // Write your Java solution here
    }
}`;

export function ArenaApp({
  problems,
  onChangeProblems,
  onMarkSolvedToday,
}: ArenaAppProps) {
  const [platformFilter, setPlatformFilter] = useState<'All' | DsaPlatform>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [topicFilter, setTopicFilter] = useState<'All' | DsaTopic>('All');
  const [search, setSearch] = useState('');
  const [activeProblemId, setActiveProblemId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add Problem native <dialog> modal state
  const [modalOpen, setModalOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newPlatform, setNewPlatform] = useState<DsaPlatform>('LeetCode');
  const [newTopic, setNewTopic] = useState<DsaTopic>('Arrays');
  const [newPattern, setNewPattern] = useState('Two Pointers');
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>('Medium');
  const [newTime, setNewTime] = useState('O(n)');
  const [newSpace, setNewSpace] = useState('O(1)');
  const [newNotes, setNewNotes] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!modalOpen && dialog.open) {
      dialog.close();
    }
  }, [modalOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      dialog.returnValue = '';
      setModalOpen(false);
    };
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, []);

  // Fallback light-dismiss for browsers without native closedby="any"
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
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
      pressedOutside = false;
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const stats = useMemo(() => {
    const solved = problems.filter((p) => p.status === 'Solved').length;
    const revise = problems.filter((p) => p.status === 'Revise').length;
    return { total: problems.length, solved, revise };
  }, [problems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (platformFilter !== 'All' && p.platform !== platformFilter) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.pattern.toLowerCase().includes(q) &&
        !p.topic.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [difficultyFilter, platformFilter, problems, search, topicFilter]);

  const activeProblem = useMemo(
    () => problems.find((p) => p.id === activeProblemId) ?? null,
    [activeProblemId, problems]
  );

  const updateProblem = (id: string, patch: Partial<DsaProblem>) => {
    onChangeProblems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
    if (patch.status === 'Solved') {
      onMarkSolvedToday();
    }
  };

  const deleteProblem = (id: string) => {
    onChangeProblems((prev) => prev.filter((p) => p.id !== id));
    if (activeProblemId === id) setActiveProblemId(null);
  };

  const handleAddProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created: DsaProblem = {
      id: `dsa-${Date.now()}`,
      title: newTitle.trim(),
      platform: newPlatform,
      topic: newTopic,
      pattern: newPattern.trim() || newTopic,
      difficulty: newDifficulty,
      status: 'Todo',
      url: newUrl.trim() || 'https://leetcode.com/problemset/',
      timeComplexity: newTime.trim() || 'O(n)',
      spaceComplexity: newSpace.trim() || 'O(1)',
      notes:
        newNotes.trim() ||
        'Write approach intuition, invariants, and edge cases here.',
      javaCode: DEFAULT_JAVA_TEMPLATE,
    };
    onChangeProblems((prev) => [created, ...prev]);
    setNewTitle('');
    setNewUrl('');
    setNewNotes('');
    setModalOpen(false);
  };

  const handleCopyCode = async (problem: DsaProblem) => {
    try {
      await navigator.clipboard.writeText(problem.javaCode);
      setCopiedId(problem.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const handleEditorKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    problem: DsaProblem
  ) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue =
        problem.javaCode.substring(0, start) +
        '    ' +
        problem.javaCode.substring(end);
      updateProblem(problem.id, { javaCode: nextValue });
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  return (
    <div className="flex h-full flex-col gap-3.5 p-4 text-slate-100 sm:p-5">
      {activeProblem ? (
        /* Split-Pane Solve / Notes + Java Mini-IDE */
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          {/* Split-Pane Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveProblemId(null)}
                className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-white/15"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Problems</span>
              </button>
              <h2 className="truncate text-sm font-semibold text-white">
                {activeProblem.title}
              </h2>
              <span
                className={`hidden rounded-md border px-2 py-0.5 text-[10px] font-semibold sm:inline ${PLATFORM_BADGE[activeProblem.platform]}`}
              >
                {activeProblem.platform}
              </span>
              <span
                className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${DIFFICULTY_PILL[activeProblem.difficulty]}`}
              >
                {activeProblem.difficulty}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Problem status"
                value={activeProblem.status}
                onChange={(e) =>
                  updateProblem(activeProblem.id, {
                    status: e.target.value as ProblemStatus,
                  })
                }
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold focus:outline-none ${STATUS_STYLE[activeProblem.status]}`}
              >
                <option value="Todo" className="bg-slate-900 text-slate-200">
                  Todo
                </option>
                <option value="Solved" className="bg-slate-900 text-emerald-300">
                  Solved
                </option>
                <option value="Revise" className="bg-slate-900 text-amber-300">
                  Revise
                </option>
              </select>

              <a
                href={activeProblem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 text-xs font-medium text-sky-300 transition hover:bg-white/15"
              >
                <span>Open Problem</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Left: Approach & Complexity | Right: Java Code Editor */}
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Left Pane */}
            <div className="flex min-h-0 flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                  Approach & Complexity
                </span>
                <span className="rounded-md bg-white/8 px-2 py-0.5 text-[11px] text-slate-300">
                  {activeProblem.topic} · {activeProblem.pattern}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-[10px] font-medium text-slate-400 uppercase">
                    Time Complexity
                  </span>
                  <input
                    type="text"
                    value={activeProblem.timeComplexity}
                    onChange={(e) =>
                      updateProblem(activeProblem.id, {
                        timeComplexity: e.target.value,
                      })
                    }
                    className="font-mono-code w-full rounded-lg border border-white/10 bg-slate-950/60 px-2.5 py-1.5 text-xs text-sky-300 focus:border-amber-400/40 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] font-medium text-slate-400 uppercase">
                    Space Complexity
                  </span>
                  <input
                    type="text"
                    value={activeProblem.spaceComplexity}
                    onChange={(e) =>
                      updateProblem(activeProblem.id, {
                        spaceComplexity: e.target.value,
                      })
                    }
                    className="font-mono-code w-full rounded-lg border border-white/10 bg-slate-950/60 px-2.5 py-1.5 text-xs text-emerald-300 focus:border-amber-400/40 focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex min-h-0 flex-1 flex-col">
                <span className="mb-1.5 text-[10px] font-medium text-slate-400 uppercase">
                  Notes & Key Invariants (Auto-saved)
                </span>
                <textarea
                  value={activeProblem.notes}
                  onChange={(e) =>
                    updateProblem(activeProblem.id, { notes: e.target.value })
                  }
                  className="yash-scroll min-h-[160px] w-full flex-1 resize-none rounded-xl border border-white/10 bg-slate-950/55 p-3 text-xs leading-relaxed text-slate-200 focus:border-amber-400/40 focus:outline-none"
                />
              </label>
            </div>

            {/* Right Pane: Java Mini-IDE */}
            <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-white/15 bg-[#090d16]/90 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-3.5 py-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
                  <FileCode2 className="h-4 w-4 text-amber-400" />
                  <span className="font-mono-code">Solution.java</span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                    Saved locally
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(activeProblem)}
                    className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300 transition hover:bg-white/15 hover:text-white"
                  >
                    {copiedId === activeProblem.id ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateProblem(activeProblem.id, {
                        javaCode: DEFAULT_JAVA_TEMPLATE,
                      })
                    }
                    className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300 transition hover:bg-white/15 hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Template</span>
                  </button>
                </div>
              </div>

              <div className="yash-scroll relative flex min-h-0 flex-1 overflow-auto">
                {/* Line Numbers */}
                <div
                  aria-hidden="true"
                  className="font-mono-code select-none border-r border-white/8 bg-white/[0.02] px-3 py-3 text-right text-xs leading-6 text-slate-500"
                >
                  {activeProblem.javaCode.split('\n').map((_, idx) => (
                    <div key={idx}>{idx + 1}</div>
                  ))}
                </div>

                {/* Java Code Textarea */}
                <textarea
                  spellCheck={false}
                  value={activeProblem.javaCode}
                  onChange={(e) =>
                    updateProblem(activeProblem.id, { javaCode: e.target.value })
                  }
                  onKeyDown={(e) => handleEditorKeyDown(e, activeProblem)}
                  aria-label="Java solution editor"
                  className="font-mono-code min-h-[260px] w-full flex-1 resize-none bg-transparent p-3 text-xs leading-6 text-sky-100 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Unified DSA Tracker View */
        <>
          {/* Compact Top Summary & Search */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <div className="text-[11px] font-medium text-slate-400 uppercase">
                  Unified Sheet Progress
                </div>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="text-xl font-bold text-white tabular-nums">
                    {stats.solved}/{stats.total}
                  </span>
                  <span className="text-xs text-slate-400">solved</span>
                  {stats.revise > 0 && (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300 tabular-nums">
                      {stats.revise} to revise
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search problems or patterns…"
                  className="w-52 rounded-lg border border-white/15 bg-white/[0.06] py-1.5 pr-2.5 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-amber-400/50 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-sm transition hover:brightness-110"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Problem</span>
              </button>
            </div>
          </div>

          {/* Filter Bar: Platforms, Difficulty, Topic */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {PLATFORMS.map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setPlatformFilter(plat)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    platformFilter === plat
                      ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/40'
                      : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {plat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] p-0.5">
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficultyFilter(diff)}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                      difficultyFilter === diff
                        ? 'bg-white/15 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter by topic"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value as 'All' | DsaTopic)}
                className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 focus:border-amber-400/50 focus:outline-none"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    Topic: {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Problem Table */}
          <div className="yash-scroll min-h-0 flex-1 overflow-auto rounded-xl border border-white/10 bg-white/[0.03]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-white/10 bg-slate-950/90 text-[11px] font-semibold tracking-wide text-slate-400 uppercase backdrop-blur-md">
                <tr>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Problem</th>
                  <th className="px-3 py-2.5">Platform</th>
                  <th className="px-3 py-2.5">Pattern</th>
                  <th className="px-3 py-2.5">Difficulty</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filtered.map((problem) => (
                  <tr
                    key={problem.id}
                    className="group transition hover:bg-white/[0.05]"
                  >
                    <td className="px-3 py-2.5">
                      <select
                        aria-label={`Status for ${problem.title}`}
                        value={problem.status}
                        onChange={(e) =>
                          updateProblem(problem.id, {
                            status: e.target.value as ProblemStatus,
                          })
                        }
                        className={`rounded-md border px-2 py-1 text-[11px] font-medium focus:outline-none ${STATUS_STYLE[problem.status]}`}
                      >
                        <option value="Todo" className="bg-slate-900 text-slate-200">
                          Todo
                        </option>
                        <option value="Solved" className="bg-slate-900 text-emerald-300">
                          Solved
                        </option>
                        <option value="Revise" className="bg-slate-900 text-amber-300">
                          Revise
                        </option>
                      </select>
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-white">{problem.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {problem.topic} ·{' '}
                        <span className="font-mono-code text-slate-300">
                          {problem.timeComplexity}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-medium ${PLATFORM_BADGE[problem.platform]}`}
                      >
                        {problem.platform}
                      </span>
                    </td>

                    <td className="px-3 py-2.5 text-slate-300">{problem.pattern}</td>

                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${DIFFICULTY_PILL[problem.difficulty]}`}
                      >
                        {problem.difficulty}
                      </span>
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={problem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${problem.title} externally`}
                          className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:bg-white/15 hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setActiveProblemId(problem.id)}
                          className="flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/25"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          <span>Solve / Notes</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProblem(problem.id)}
                          aria-label={`Delete ${problem.title}`}
                          className="rounded-lg p-1.5 text-slate-500 opacity-0 transition group-hover:opacity-100 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      No problems match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* + Add Problem Modal (<dialog>) */}
      <dialog
        ref={dialogRef}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        {...({ closedby: 'any' } as any)}
        aria-labelledby="add-problem-title"
        className="m-auto w-[min(520px,92vw)] rounded-2xl border border-white/20 bg-slate-900/95 p-5 text-slate-100 shadow-2xl backdrop-blur-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h1 id="add-problem-title" className="text-sm font-bold text-white">
            Add DSA Problem to Arena
          </h1>
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleAddProblem} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-300">
              Problem Name
            </label>
            <input
              type="text"
              required
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Subarray Sum Equals K"
              className="w-full rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-white placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-300">
              Problem URL
            </label>
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://leetcode.com/problems/..."
              className="w-full rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-white placeholder:text-slate-500 focus:border-amber-400/50 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Platform
              </label>
              <select
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value as DsaPlatform)}
                className="w-full rounded-lg border border-white/15 bg-slate-950 px-2.5 py-2 text-white focus:outline-none"
              >
                <option value="LeetCode">LeetCode</option>
                <option value="Striver A2Z">Striver A2Z</option>
                <option value="CodeChef">CodeChef</option>
                <option value="Apna College">Apna College</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Topic
              </label>
              <select
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value as DsaTopic)}
                className="w-full rounded-lg border border-white/15 bg-slate-950 px-2.5 py-2 text-white focus:outline-none"
              >
                {TOPICS.filter((t) => t !== 'All').map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Difficulty
              </label>
              <select
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-lg border border-white/15 bg-slate-950 px-2.5 py-2 text-white focus:outline-none"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Pattern Tag
              </label>
              <input
                type="text"
                value={newPattern}
                onChange={(e) => setNewPattern(e.target.value)}
                placeholder="Two Pointers"
                className="w-full rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Time
              </label>
              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="font-mono-code w-full rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-2 text-sky-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-300">
                Space
              </label>
              <input
                type="text"
                value={newSpace}
                onChange={(e) => setNewSpace(e.target.value)}
                className="font-mono-code w-full rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-2 text-emerald-300 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-300">
              Approach Notes
            </label>
            <textarea
              rows={3}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Key intuition or Java edge cases…"
              className="w-full resize-none rounded-lg border border-white/15 bg-white/[0.06] p-2.5 text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-white/15 px-3.5 py-1.5 text-slate-300 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-1.5 font-semibold text-slate-950 hover:brightness-110"
            >
              Save Problem
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
