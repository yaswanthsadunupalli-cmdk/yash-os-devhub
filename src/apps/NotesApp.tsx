import { useMemo, useState } from 'react';
import {
  FileText,
  Hash,
  Pin,
  Plus,
  Search,
  Trash2,
  Type,
} from 'lucide-react';
import type { NoteItem } from '../types/os';

interface NotesAppProps {
  notes: NoteItem[];
  onChangeNotes: React.Dispatch<React.SetStateAction<NoteItem[]>>;
}

export function NotesApp({ notes, onChangeNotes }: NotesAppProps) {
  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [monoMode, setMonoMode] = useState(false);

  const sortedNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .filter(
        (n) =>
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
      )
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, search]);

  const activeNote =
    notes.find((n) => n.id === selectedId) ?? sortedNotes[0] ?? null;

  const createNote = () => {
    const created: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'Untitled Scratchpad',
      content: '# Quick Note\n\n',
      tags: ['scratch'],
      pinned: false,
      updatedAt: 'Just now',
    };
    onChangeNotes((prev) => [created, ...prev]);
    setSelectedId(created.id);
  };

  const updateNote = (patch: Partial<NoteItem>) => {
    if (!activeNote) return;
    const stamp = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());

    onChangeNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id
          ? { ...n, ...patch, updatedAt: `Today, ${stamp.toUpperCase()}` }
          : n
      )
    );
  };

  const deleteNote = (id: string) => {
    onChangeNotes((prev) => prev.filter((n) => n.id !== id));
    if (selectedId === id) {
      setSelectedId('');
    }
  };

  const wordCount = activeNote
    ? activeNote.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="grid h-full grid-cols-1 divide-y divide-white/10 text-slate-100 md:grid-cols-12 md:divide-x md:divide-y-0">
      {/* Sidebar Note List */}
      <aside className="flex flex-col gap-3 p-3.5 md:col-span-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes…"
              className="w-full rounded-lg border border-white/15 bg-white/[0.06] py-1.5 pr-2.5 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-amber-400/50 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={createNote}
            aria-label="Create new note"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-yellow-300 to-amber-500 text-slate-950 shadow-sm transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="yash-scroll flex-1 space-y-1.5 overflow-y-auto pr-0.5">
          {sortedNotes.map((note) => {
            const isSelected = activeNote?.id === note.id;
            return (
              <div
                key={note.id}
                onClick={() => setSelectedId(note.id)}
                className={`group cursor-pointer rounded-xl border p-2.5 transition ${
                  isSelected
                    ? 'border-amber-400/40 bg-amber-500/12'
                    : 'border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {note.pinned && (
                      <Pin className="h-3 w-3 shrink-0 fill-amber-300 text-amber-300" />
                    )}
                    <span className="truncate text-xs font-semibold text-white">
                      {note.title || 'Untitled'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNote(note.id);
                    }}
                    aria-label={`Delete ${note.title}`}
                    className="rounded p-0.5 text-slate-500 opacity-0 transition group-hover:opacity-100 hover:bg-rose-500/20 hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                  {note.content.replace(/[#>*`]/g, '').trim() || 'Empty note'}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                  <span>{note.updatedAt}</span>
                  {note.tags[0] && (
                    <span className="text-amber-300/80">#{note.tags[0]}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Editor */}
      <div className="flex flex-col p-4 md:col-span-8">
        {activeNote ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateNote({ title: e.target.value })}
                placeholder="Note title…"
                className="min-w-0 flex-1 bg-transparent text-base font-bold text-white placeholder:text-slate-500 focus:outline-none"
              />

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateNote({ pinned: !activeNote.pinned })}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                    activeNote.pinned
                      ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Pin className="h-3 w-3" />
                  <span>{activeNote.pinned ? 'Pinned' : 'Pin'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMonoMode((m) => !m)}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                    monoMode
                      ? 'border-sky-400/35 bg-sky-500/15 text-sky-200'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Type className="h-3 w-3" />
                  <span>{monoMode ? 'Mono' : 'Sans'}</span>
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-400">
              <Hash className="h-3 w-3 text-amber-300" />
              <input
                type="text"
                value={activeNote.tags.join(', ')}
                onChange={(e) =>
                  updateNote({
                    tags: e.target.value
                      .split(',')
                      .map((t) => t.trim().replace(/^#/, ''))
                      .filter(Boolean),
                  })
                }
                placeholder="Comma-separated tags (e.g. dsa, cse)"
                className="w-full bg-transparent text-xs text-slate-300 placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            <textarea
              value={activeNote.content}
              onChange={(e) => updateNote({ content: e.target.value })}
              placeholder="Write ideas, algorithms, lecture takeaways, or quick snippets…"
              className={`yash-scroll mt-3 flex-1 resize-none rounded-xl border border-white/10 bg-slate-950/45 p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-amber-400/35 focus:outline-none ${
                monoMode ? 'font-mono-code text-[13px]' : ''
              }`}
            />

            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
              <span>
                {wordCount} words · {activeNote.content.length} chars
              </span>
              <span className="text-emerald-300/90">
                Persisted locally · {activeNote.updatedAt}
              </span>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-xs text-slate-400">
            <FileText className="h-7 w-7 text-slate-500" />
            <p>No note selected. Create one to start writing.</p>
          </div>
        )}
      </div>
    </div>
  );
}
