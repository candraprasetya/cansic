import { Home, Library, Pause, Play, Search, Settings, SkipForward } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PrefetchNavLink } from '@/components/PrefetchLink';
import { LogoMark } from '@/components/icons/LogoMark';
import { sizedArtwork } from '@/lib/artwork';
import { getAudio, getPlayhead, usePlayer } from '@/state/player';
import { useUi } from '@/state/ui';

const TABS = [
  { to: '/home', label: 'Home', Icon: Home },
  { to: '/search', label: 'Search', Icon: Search },
  { to: '/library/recent', label: 'Library', Icon: Library },
  { to: '/settings', label: 'Settings', Icon: Settings },
] as const;

/**
 * Floating Apple Liquid Glass dock for mobile viewports (< 484px):
 * stacks a tactile mini-player pill above a 4-tab navigation pill.
 */
export function MobileDock() {
  const nowPlaying = usePlayer((s) => s.nowPlaying);
  const status = usePlayer((s) => s.status);
  const [progress, setProgress] = useState(0);
  const hasNext = usePlayer((s) => s.index + 1 < s.queue.length || s.repeat !== 'off' || (s.autoplay && s.index >= 0));
  const { togglePlay, next } = usePlayer.getState();
  const setFullScreen = useUi((s) => s.setFullScreen);

  const playing = status === 'playing' || status === 'buffering';

  useEffect(() => {
    if (!nowPlaying) {
      setProgress(0);
      return;
    }
    const update = () => {
      const sec = getPlayhead()?.sec ?? 0;
      const dur = getAudio()?.duration ?? 0;
      setProgress(Number.isFinite(dur) && dur > 0 ? Math.min(100, Math.max(0, (sec / dur) * 100)) : 0);
    };
    update();
    if (!playing) return;
    const id = window.setInterval(update, 500);
    return () => window.clearInterval(id);
  }, [nowPlaying, playing]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-(--z-web-chrome) hidden flex-col gap-2 px-3 pb-[calc(10px+env(safe-area-inset-bottom))] max-sm:flex">
      {nowPlaying && (
        <div
          className="liquid-glass liquid-rise pointer-events-auto relative flex h-[58px] items-center gap-2.5 overflow-hidden rounded-[20px] pr-1.5 pl-2.5"
          role="region"
          aria-label="Mini player"
        >
          <button
            type="button"
            onClick={() => setFullScreen(true)}
            aria-label={`Open full screen player for ${nowPlaying.title}`}
            className="liquid-press flex min-w-0 flex-1 items-center gap-2.5 text-left"
          >
            <div className="size-10 shrink-0 overflow-hidden rounded-[10px] bg-joe">
              {nowPlaying.artworkUrl ? (
                <img
                  src={sizedArtwork(nowPlaying.artworkUrl, 80)}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              ) : (
                <div className="grid size-full place-items-center text-key">
                  <LogoMark size={18} />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] leading-[18px] font-medium text-primary">{nowPlaying.title}</p>
              <p className="truncate text-[12px] leading-[16px] text-secondary">{nowPlaying.artist}</p>
            </div>
          </button>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause' : 'Play'}
              className="liquid-press grid size-11 place-items-center rounded-full text-primary hover:bg-quinary"
            >
              {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
            </button>
            <button
              type="button"
              onClick={next}
              disabled={!hasNext}
              aria-label="Next track"
              className="liquid-press grid size-11 place-items-center rounded-full text-primary hover:bg-quinary disabled:opacity-35"
            >
              <SkipForward size={19} fill="currentColor" />
            </button>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-0 left-3 h-[2px] overflow-hidden rounded-full bg-quinary"
          >
            <div
              className="h-full bg-key-bg transition-[width] duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile navigation"
        className="liquid-glass liquid-rise pointer-events-auto grid h-[58px] grid-cols-4 items-center gap-1 rounded-[24px] p-1.5"
      >
        {TABS.map(({ to, label, Icon }) => (
          <PrefetchNavLink
            key={to}
            to={to}
            className="liquid-press flex h-full flex-col items-center justify-center gap-0.5 rounded-[18px] text-secondary transition-colors aria-[current=page]:bg-nav-selected aria-[current=page]:text-key"
          >
            <Icon size={19} strokeWidth={1.9} />
            <span className="text-[11px] leading-[13px] font-medium">{label}</span>
          </PrefetchNavLink>
        ))}
      </nav>
    </div>
  );
}
