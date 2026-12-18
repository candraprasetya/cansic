import { Video, VideoOff, X } from 'lucide-react';
import { useState } from 'react';
import { getBridge } from '@/extension/bridge';
import { usePlayer } from '@/state/player';

/**
 * Fallback YouTube IFrame Player for mobile / extensionless browsers.
 * Hidden visually by default (1x1 opacity-0, not display:none) so it feels
 * like a pure music player while keeping audio alive, with an optional toggle.
 */
export function YoutubeIframeFallback() {
  const nowPlaying = usePlayer((s) => s.nowPlaying);
  const status = usePlayer((s) => s.status);
  const [showVideo, setShowVideo] = useState(false);
  const bridge = getBridge();

  if (bridge || status !== 'error' || !nowPlaying?.videoId) return null;

  return (
    <div
      className={
        showVideo
          ? 'liquid-glass liquid-rise fixed right-3 bottom-[calc(140px+env(safe-area-inset-bottom))] left-3 z-(--z-web-chrome) mx-auto max-w-[420px] overflow-hidden rounded-[20px] p-2'
          : 'fixed right-3 bottom-[calc(140px+env(safe-area-inset-bottom))] z-(--z-web-chrome)'
      }
    >
      {showVideo ? (
        <div className="mb-1.5 flex items-center justify-between px-1.5">
          <span className="truncate text-[12px] font-medium text-primary">{nowPlaying.title}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowVideo(false)}
              aria-label="Hide video"
              className="liquid-press grid size-7 place-items-center rounded-full text-secondary hover:bg-quinary hover:text-primary"
            >
              <VideoOff size={14} />
            </button>
            <button
              type="button"
              onClick={() => usePlayer.setState({ status: 'idle', error: null, nowPlaying: null })}
              aria-label="Close embed player"
              className="liquid-press grid size-7 place-items-center rounded-full text-secondary hover:bg-quinary hover:text-primary"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowVideo(true)}
          aria-label="Show video"
          className="liquid-glass liquid-press inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-medium text-secondary hover:text-primary"
        >
          <Video size={13} className="text-key" />
          <span>Video</span>
        </button>
      )}

      <div
        className={
          showVideo
            ? 'aspect-video w-full overflow-hidden rounded-[14px] bg-black'
            : 'pointer-events-none fixed bottom-0 left-0 size-px overflow-hidden opacity-0'
        }
      >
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
