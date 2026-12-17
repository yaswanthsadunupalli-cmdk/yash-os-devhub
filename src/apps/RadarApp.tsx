import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  FilePlus2,
  Newspaper,
  Radio,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { FALLBACK_RADAR_ITEMS } from '../data/seedData';
import type { RadarItem } from '../types/os';

interface RadarAppProps {
  savedItems: RadarItem[];
  onToggleBookmark: (item: RadarItem) => void;
  onSaveToNotes: (title: string, summary: string) => void;
}

type RadarTab = 'news' | 'papers' | 'saved';

const HN_AI_REGEX =
  /\b(ai|llm|llms|gpt|claude|gemini|openai|anthropic|ml|machine learning|deep learning|neural|python|java|open[- ]?source|transformer|agent|pytorch|cuda|rust|compiler)\b/i;

function reconstructAbstract(
  invertedIndex?: Record<string, number[]> | null
): string {
  if (!invertedIndex) return '';
  const words: string[] = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  const text = words.filter(Boolean).join(' ');
  return text.length > 220 ? `${text.slice(0, 217)}…` : text;
}

async function fetchHackerNewsAi(): Promise<RadarItem[]> {
  const res = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
  if (!res.ok) throw new Error('HN fetch failed');
  const ids = (await res.json()) as number[];
  const topSlice = ids.slice(0, 55);

  const stories = await Promise.all(
    topSlice.map(async (id) => {
      try {
        const r = await fetch(
          `https://hacker-news.firebaseio.com/v0/item/${id}.json`
        );
        if (!r.ok) return null;
        return (await r.json()) as {
          id: number;
          title?: string;
          url?: string;
          by?: string;
          score?: number;
          time?: number;
          descendants?: number;
        };
      } catch {
        return null;
      }
    })
  );

  const matching = stories.filter(
    (s): s is NonNullable<typeof s> =>
      Boolean(s && s.title && HN_AI_REGEX.test(s.title))
  );

  return matching.slice(0, 16).map((s) => {
    const match = s.title?.match(HN_AI_REGEX);
    const tag = match ? match[0].toUpperCase() : 'TECH';
    const timeStr = s.time
      ? new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(s.time * 1000))
      : 'Recent';

    return {
      id: `hn-${s.id}`,
      title: s.title ?? 'Untitled HN Story',
      url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
      source: 'Hacker News',
      publishedAt: `${timeStr} IST`,
      summary: `${s.score ?? 0} points · ${s.descendants ?? 0} comments · by ${s.by ?? 'hn'}`,
      kind: 'news',
      tag,
    };
  });
}

async function fetchArxivPapers(): Promise<RadarItem[]> {
  // Attempt direct arXiv Atom API first; fall back to CORS-enabled OpenAlex arXiv index
  try {
    const directRes = await fetch(
      'https://export.arxiv.org/api/query?search_query=cat:cs.LG+OR+cat:cs.AI&sortBy=submittedDate&sortOrder=descending&max_results=12',
      { signal: AbortSignal.timeout(3500) }
    );
    if (directRes.ok) {
      const xmlText = await directRes.text();
      const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
      const entries = Array.from(doc.querySelectorAll('entry'));
      if (entries.length > 0) {
        return entries.map((entry, idx) => {
          const rawTitle =
            entry.querySelector('title')?.textContent?.replace(/\s+/g, ' ').trim() ??
            'Untitled Paper';
          const rawSummary =
            entry.querySelector('summary')?.textContent?.replace(/\s+/g, ' ').trim() ??
            '';
          const idUrl =
            entry.querySelector('id')?.textContent?.trim() ??
            'https://arxiv.org/list/cs.AI/recent';
          const published =
            entry.querySelector('published')?.textContent?.slice(0, 10) ?? 'Recent';
          const authors = Array.from(entry.querySelectorAll('author > name'))
            .slice(0, 3)
            .map((el) => el.textContent?.trim())
            .filter(Boolean)
            .join(', ');
          const cat =
            entry.querySelector('category')?.getAttribute('term') ?? 'cs.AI';

          return {
            id: `arxiv-${idUrl.split('/').pop() ?? idx}`,
            title: rawTitle,
            url: idUrl,
            source: 'arXiv',
            publishedAt: published,
            summary:
              rawSummary.length > 220
                ? `${rawSummary.slice(0, 217)}…`
                : rawSummary,
            kind: 'paper',
            tag: cat,
            authors,
          };
        });
      }
    }
  } catch {
    // Expected when browser blocks export.arxiv.org CORS; continue to OpenAlex arXiv API
  }

  const oaUrl =
    'https://api.openalex.org/works?filter=locations.source.id:S4306400194,title_and_abstract.search:(%22machine+learning%22+OR+%22artificial+intelligence%22+OR+%22large+language+model%22)&select=id,title,publication_date,primary_location,authorships,abstract_inverted_index&sort=publication_date:desc&per-page=12';
  const oaRes = await fetch(oaUrl);
  if (!oaRes.ok) throw new Error('OpenAlex arXiv fetch failed');

  const data = (await oaRes.json()) as {
    results?: Array<{
      id: string;
      title?: string;
      publication_date?: string;
      primary_location?: { landing_page_url?: string };
      authorships?: Array<{ author?: { display_name?: string } }>;
      abstract_inverted_index?: Record<string, number[]> | null;
    }>;
  };

  return (data.results ?? []).map((work, idx) => {
    const authors = (work.authorships ?? [])
      .slice(0, 3)
      .map((a) => a.author?.display_name)
      .filter(Boolean)
      .join(', ');
    const abstract =
      reconstructAbstract(work.abstract_inverted_index) ||
      'Latest cs.LG / cs.AI research preprint indexed from arXiv.';
    return {
      id: `oa-${work.id.split('/').pop() ?? idx}`,
      title: work.title ?? 'Untitled arXiv Preprint',
      url: work.primary_location?.landing_page_url || work.id,
      source: 'arXiv · OpenAlex',
      publishedAt: work.publication_date ?? 'Recent',
      summary: abstract,
      kind: 'paper',
      tag: 'cs.LG / cs.AI',
      authors,
    };
  });
}

export function RadarApp({
  savedItems,
  onToggleBookmark,
  onSaveToNotes,
}: RadarAppProps) {
  const [tab, setTab] = useState<RadarTab>('news');
  const [search, setSearch] = useState('');
  const [newsItems, setNewsItems] = useState<RadarItem[]>(() =>
    FALLBACK_RADAR_ITEMS.filter((i) => i.kind === 'news')
  );
  const [paperItems, setPaperItems] = useState<RadarItem[]>(() =>
    FALLBACK_RADAR_ITEMS.filter((i) => i.kind === 'paper')
  );
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Connecting to HN & arXiv…');
  const [sentNoteId, setSentNoteId] = useState<string | null>(null);

  const loadFeeds = useCallback(async () => {
    setLoading(true);
    setStatusMsg('Syncing live feeds…');

    const [hnResult, arxivResult] = await Promise.allSettled([
      fetchHackerNewsAi(),
      fetchArxivPapers(),
    ]);

    let okCount = 0;
    if (hnResult.status === 'fulfilled' && hnResult.value.length > 0) {
      setNewsItems(hnResult.value);
      okCount++;
    }
    if (arxivResult.status === 'fulfilled' && arxivResult.value.length > 0) {
      setPaperItems(arxivResult.value);
      okCount++;
    }

    if (okCount === 2) {
      setStatusMsg('Live: Hacker News + arXiv cs.LG/cs.AI');
    } else if (okCount === 1) {
      setStatusMsg('Partial live sync completed');
    } else {
      setStatusMsg('Offline / rate-limited · showing cached feed');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadFeeds();
  }, [loadFeeds]);

  const savedIds = useMemo(
    () => new Set(savedItems.map((item) => item.id)),
    [savedItems]
  );

  const activeList = useMemo(() => {
    const source =
      tab === 'news' ? newsItems : tab === 'papers' ? paperItems : savedItems;
    const q = search.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        (item.authors?.toLowerCase().includes(q) ?? false)
    );
  }, [newsItems, paperItems, savedItems, search, tab]);

  const handleSendToNotes = (item: RadarItem) => {
    onSaveToNotes(
      item.title,
      `${item.summary}\n\nLink: ${item.url}\nSource: ${item.source} (${item.tag})`
    );
    setSentNoteId(item.id);
    window.setTimeout(() => setSentNoteId(null), 1600);
  };

  return (
    <div className="flex h-full flex-col gap-3.5 p-5 text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-purple-300">
            <Radio className="h-3.5 w-3.5" />
            <span>{statusMsg}</span>
          </div>
          <h2 className="mt-0.5 text-lg font-bold text-white">
            AI & CSE Daily Radar
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter AI, LLM, Java, ML…"
              className="w-48 rounded-lg border border-white/15 bg-white/[0.06] py-1.5 pr-2.5 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-purple-400/50 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => void loadFeeds()}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-400 to-fuchsia-500 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-sm transition hover:brightness-110 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Syncing…' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setTab('news')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            tab === 'news'
              ? 'bg-purple-500/25 text-purple-200 ring-1 ring-purple-400/40'
              : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'
          }`}
        >
          <Newspaper className="h-3.5 w-3.5" />
          <span>Top AI News ({newsItems.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('papers')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            tab === 'papers'
              ? 'bg-purple-500/25 text-purple-200 ring-1 ring-purple-400/40'
              : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>New Papers ({paperItems.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('saved')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            tab === 'saved'
              ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/40'
              : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>Saved ({savedItems.length})</span>
        </button>
      </div>

      {/* Notification Cards */}
      <div className="yash-scroll flex-1 space-y-2.5 overflow-y-auto pr-1">
        {activeList.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-white/10 bg-white/[0.02] text-center text-xs text-slate-400">
            <p>
              {tab === 'saved'
                ? 'No bookmarked updates yet. Click Bookmark on any news or paper.'
                : 'No stories matched your filter.'}
            </p>
          </div>
        ) : (
          activeList.map((item) => {
            const isBookmarked = savedIds.has(item.id);
            return (
              <article
                key={item.id}
                className="rounded-xl border border-white/12 bg-white/[0.04] p-4 transition hover:border-purple-400/35 hover:bg-white/[0.06]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-purple-300">
                      {item.source}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-400">{item.publishedAt}</span>
                    {item.authors && (
                      <>
                        <span className="text-slate-500">·</span>
                        <span className="truncate text-slate-400">
                          {item.authors}
                        </span>
                      </>
                    )}
                  </div>
                  <span className="rounded-md border border-purple-400/25 bg-purple-500/15 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                    {item.tag}
                  </span>
                </div>

                <h3 className="mt-2 text-sm font-semibold text-white">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-sky-300"
                  >
                    {item.title}
                  </a>
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {item.summary}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-sky-300 transition hover:bg-white/10"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleSendToNotes(item)}
                    className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200 transition hover:bg-white/10"
                  >
                    <FilePlus2 className="h-3 w-3 text-amber-300" />
                    <span>
                      {sentNoteId === item.id ? 'Saved to Notes!' : 'To Notes'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(item)}
                    className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                      isBookmarked
                        ? 'border-amber-400/35 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Bookmark
                      className={`h-3 w-3 ${isBookmarked ? 'fill-amber-300' : ''}`}
                    />
                    <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
