import { X } from 'lucide-react';
import { getBridge } from '@/extension/bridge';
import { usePlayer } from '@/state/player';

/**
 * Fallback YouTube IFrame Player for mobile / extensionless browsers when
 * direct stream resolution is blocked by YouTube's datacenter bot check.
 */
export function YoutubeIframeFallback() {
  const nowPlaying = usePlayer((s) => s.nowPlaying);
  const status = usePlayer((s) => s.status);
  const bridge = getBridge();

  if (bridge || status !== 'error' || !nowPlaying?.videoId) return null;

  return (
    <div className="liquid-glass liquid-rise fixed right-3 bottom-[calc(140px+env(safe-area-inset-bottom))] left-3 z-(--z-web-chrome) mx-auto max-w-[420px] overflow-hidden rounded-[20px] p-2 max-sm:right-3 max-sm:left-3">
      <div className="mb-1.5 flex items-center justify-between px-1.5">
        <span className="truncate text-[12px] font-medium text-primary">
          Playing via YouTube Embed · {nowPlaying.title}
        </span>
        <button
          type="button"
          onClick={() => usePlayer.setState({ status: 'idle', error: null, nowPlaying: null })}
          aria-label="Close embed player"
          className="liquid-press grid size-7 place-items-center rounded-full text-secondary hover:bg-quinary hover:text-primary"
        >
          <X size={15} />
        </button>
      </div>
      <div className="aspect-video w-full overflow-hidden rounded-[14px] bg-black">
        <iframe
          key={nowPlaying.videoId}
          src={`https://www.youtube.com/embed/${encodeURIComponent(nowPlaying.videoId)}?autoplay=1&playsinline=1&rel=0`}
          title={nowPlaying.title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="size-full border-0"
        />
      </div>
    </div>
  );
}
