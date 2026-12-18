import { ArrowUp, Disc3, Headphones, Library, Music2, Puzzle, Search, Settings, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { PrefetchLink } from '@/components/PrefetchLink';
import { Shelves, TrackShelf } from '@/components/music/ShelfView';
import { LoadError, LoadMoreError } from '@/components/music/States';
import { useHome, useLibrary, useYouTubeReady } from '@/data/music/queries';
import { useExtension } from '@/extension/useExtension';
import type { Track } from '@/data/music/types';
import { HomeSkeleton } from '@/skeletons/PageSkeletons';
import { ShelfSkeleton } from '@/skeletons/ShelfSkeleton';

const RECENT_TITLE = 'Recently Played';
const RECENT_LIMIT = 20;
const RECENT_SOURCE = { title: RECENT_TITLE, type: 'home' as const };

type SearchMode = 'songs' | 'spotify' | 'lyrics';

const MODES: { id: SearchMode; label: string; placeholder: string }[] = [
  { id: 'songs', label: 'YouTube Music', placeholder: 'Search songs, artists, albums, or paste a link…' },
  { id: 'spotify', label: 'Spotify', placeholder: 'Search your Spotify playlists and tracks…' },
  { id: 'lyrics', label: 'Synced Lyrics', placeholder: 'Find a track to view word-synced lyrics…' },
];

const CAPABILITIES = [
  {
    title: 'Browser Extension Bridge',
    detail: 'Connects directly to YouTube Music and Spotify from your own browser session without third-party servers.',
    Icon: Puzzle,
  },
  {
    title: 'Word-Synced Lyrics',
    detail: 'Multi-source syllable-level lyrics with clean typography and full-screen dynamic artwork mesh.',
    Icon: Music2,
  },
  {
    title: 'Spotify & Discord Sync',
    detail: 'Import and play your Spotify playlists alongside live Discord Rich Presence from one place.',
    Icon: Headphones,
  },
  {
    title: 'Studio Audio Engine',
    detail: 'Gapless playback, adjustable crossfade, beat-matched Automix, and real-time codec telemetry.',
    Icon: Disc3,
  },
];

function useRecentlyPlayed(): Track[] {
  const history = useLibrary('recent');
  const first = history.data?.pages[0]?.data.tracks ?? [];
  const seen = new Set<string>();
  return first.filter((t) => !seen.has(t.videoId) && seen.add(t.videoId)).slice(0, RECENT_LIMIT);
}

function DeepSeekHero() {
  const navigate = useNavigate();
  const extension = useExtension();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('songs');
  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0]!;
  const extReady = extension.state === 'present';

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (mode === 'spotify') {
      navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/spotify');
      return;
    }
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <section className="deepseek-hero-bg border-b border-divider px-(--body-gutter) pt-12 pb-14 max-sm:pt-8 max-sm:pb-10">
      <div className="mx-auto flex max-w-[880px] flex-col items-center text-center">
        <PrefetchLink
          to="/extension"
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-divider bg-shelf px-3.5 py-1.5 type-callout text-secondary transition-colors hover:text-primary"
        >
          <Sparkles size={13} className="text-key" />
          <span>{extReady ? 'Cansic Extension connected · Inspired by BitChord' : 'Inspired by BitChord · Connect extension for full playback'}</span>
        </PrefetchLink>

        <h1 className="deepseek-headline text-[44px] leading-[1.2] font-normal tracking-[-0.02em] max-sm:text-[32px]">
          Listen without the noise
        </h1>
        <p className="mt-3 max-w-[540px] type-body-tall text-secondary">
          A quiet studio player for YouTube Music, Spotify playlists, and word-synced lyrics.
        </p>

        {/* DeepSeek Frosted Prompt Card */}
        <form
          onSubmit={onSubmit}
          className="deepseek-prompt-card mt-8 w-full rounded-[24px] p-3 text-left transition-shadow focus-within:ring-2 focus-within:ring-(--keyColor-focus-color)"
        >
          <div className="flex items-start gap-2 px-2 pt-1 pb-3">
            <Search size={18} className="mt-1 shrink-0 text-tertiary" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={activeMode.placeholder}
              aria-label="Search music"
              className="w-full bg-transparent text-[16px] leading-[24px] text-primary placeholder:text-tertiary"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-active={mode === m.id}
                  onClick={() => setMode(m.id)}
                  className="deepseek-chip inline-flex h-[34px] items-center rounded-[18px] px-3 text-[13px] font-medium transition-colors"
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              aria-label="Search"
              className="grid size-9 place-items-center rounded-full bg-key-bg text-white transition-transform hover:scale-[1.03] active:scale-[0.97]"
            >
              <ArrowUp size={18} strokeWidth={2.2} />
            </button>
          </div>
        </form>

        {/* Three DeepSeek Glass Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <PrefetchLink
            to="/library/recent"
            className="deepseek-glass-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-medium transition-colors"
          >
            <Library size={16} />
            <span>Library</span>
          </PrefetchLink>
          <PrefetchLink
            to="/extension"
            className="deepseek-glass-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-medium transition-colors"
          >
            <Puzzle size={16} />
            <span>{extReady ? 'Extension Ready' : 'Set Up Extension'}</span>
          </PrefetchLink>
          <PrefetchLink
            to="/settings"
            className="deepseek-glass-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-medium transition-colors"
          >
            <Settings size={16} />
            <span>Settings</span>
          </PrefetchLink>
        </div>
      </div>
    </section>
  );
}

function ExtensionSetupGrid() {
  return (
    <section className="mx-auto max-w-[1040px] px-(--body-gutter) py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-[Montserrat,DM_Sans,sans-serif] text-[24px] font-normal tracking-[-0.02em] text-primary">
            Ready in one minute
          </h2>
          <p className="mt-1 type-body text-secondary">
            Install the Cansic browser extension to unlock YouTube Music playback, Spotify playlists, and Discord status.
          </p>
        </div>
        <PrefetchLink
          to="/extension"
          className="inline-flex h-11 items-center rounded-[12px] bg-button-pill px-5 text-[14px] font-medium text-button-pill-text transition-opacity hover:opacity-90"
        >
          Install Extension
        </PrefetchLink>
      </div>

      <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
        {CAPABILITIES.map(({ title, detail, Icon }) => (
          <div
            key={title}
            className="rounded-[16px] border border-divider bg-opaque-shelf p-6 transition-colors"
          >
            <div className="mb-3 inline-flex size-9 items-center justify-center rounded-[10px] bg-nav-selected text-key">
              <Icon size={18} strokeWidth={1.8} />
            </div>
            <h3 className="text-[18px] font-medium tracking-[-0.01em] text-primary">{title}</h3>
            <p className="mt-1.5 type-body-tall text-secondary">{detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { missing } = useYouTubeReady();
  const home = useHome();
  const recent = useRecentlyPlayed();
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !home.hasNextPage || home.isFetchNextPageError) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !home.isFetchingNextPage) void home.fetchNextPage();
      },
      { root: document.getElementById('scrollable-page'), rootMargin: '600px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [home.hasNextPage, home.isFetchingNextPage, home.isFetchNextPageError, home.fetchNextPage]);

  if (missing) {
    return (
      <>
        <DeepSeekHero />
        <ExtensionSetupGrid />
      </>
    );
  }

  if (home.isError && !home.data) {
    return (
      <>
        <DeepSeekHero />
        <LoadError error={home.error} onRetry={() => void home.refetch()} />
      </>
    );
  }

  if (!home.data) {
    return (
      <>
        <DeepSeekHero />
        <HomeSkeleton />
      </>
    );
  }

  const shelves = home.data.pages
    .flatMap((page) => page.data)
    .filter((shelf) => !(recent.length > 0 && shelf.title.trim().toLowerCase() === RECENT_TITLE.toLowerCase()));

  return (
    <>
      <DeepSeekHero />
      <div className="pt-6">
        {recent.length > 0 && <TrackShelf title={RECENT_TITLE} to="/library/recent" tracks={recent} source={RECENT_SOURCE} />}
        <Shelves shelves={shelves} />
        <div ref={sentinel} />
        {home.isFetchingNextPage && <ShelfSkeleton kind="square" />}
        {home.isFetchNextPageError && <LoadMoreError onRetry={() => void home.fetchNextPage()} />}
      </div>
    </>
  );
}
