import { Mic2 } from 'lucide-react';
import { useState } from 'react';
import { useKaraoke, MAX_PITCH, MIN_PITCH, pitchLabel } from '@/playback/karaoke';
import {
  BackwardIcon,
  ForwardIcon,
  LyricsActiveIcon,
  LyricsIcon,
  PauseIcon,
  PlayIcon,
  RepeatIcon,
  RepeatOneIcon,
  ShuffleIcon,
  UpNextIcon,
} from '@/components/icons/Transport';
import { FavoriteButton } from '@/components/music/FavoriteButton';
import { TrackMenu } from '@/components/music/TrackMenu';
import { usePlayer } from '@/state/player';
import { useUi } from '@/state/ui';
import { Lcd } from './Lcd';
import { fadeForVolume, VolumeControl } from './VolumeControl';

const control = 'grid place-items-center rounded-[6px] disabled:opacity-40';
// Shuffle and repeat: secondary, and the key colour when on, as Apple's toggles.
const toggle = `${control} size-7 text-secondary aria-pressed:text-key`;
const transport = `${control} size-7 text-primary`;
const action = 'grid h-7 w-6 place-items-center rounded-[4px] text-primary aria-pressed:text-key';
// The actions the volume level slides in over: they fade out while it's open.
const fading = `${action} ${fadeForVolume}`;

/** The floating glass player pill (report §1). */
export function PlayerBar() {
  const sidePanel = useUi((s) => s.sidePanel);
  const toggleSidePanel = useUi((s) => s.toggleSidePanel);
  const hasTrack = usePlayer((s) => s.nowPlaying !== null);
  const videoId = usePlayer((s) => s.nowPlaying?.videoId ?? null);
  // The queue's entry for what's playing: the track menu needs the full track.
  const track = usePlayer((s) => {
    const entry = s.queue[s.index]?.track;
    return entry && entry.videoId === s.nowPlaying?.videoId ? entry : null;
  });
  const playing = usePlayer((s) => s.status === 'playing' || s.status === 'buffering');
  const hasNext = usePlayer((s) => s.index + 1 < s.queue.length || s.repeat !== 'off' || (s.autoplay && s.index >= 0));
  const shuffle = usePlayer((s) => s.shuffle);
  const repeat = usePlayer((s) => s.repeat);
  const { togglePlay, next, previous, toggleShuffle, cycleRepeat } = usePlayer.getState();
  const karaokeEnabled = useKaraoke((s) => s.enabled);
  const toggleKaraoke = useKaraoke((s) => s.toggle);
  const semitones = useKaraoke((s) => s.semitones);
  const setSemitones = useKaraoke((s) => s.setSemitones);
  const resetPitch = useKaraoke((s) => s.resetPitch);
  const [karaokeOpen, setKaraokeOpen] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);

  return (
    // The side panel overlays the page; the pill re-centres in what's left.
    <div
      className="pointer-events-none absolute right-0 bottom-(--player-bottom-offset) left-(--web-navigation-width) z-[calc(var(--z-web-chrome)-1)] flex justify-center px-5 transition-[padding-inline-end] duration-(--duration-panel) ease-panel data-[panel-open=true]:pe-[calc(var(--side-panel-width)+20px)] max-sm:hidden"
      data-panel-open={sidePanel !== null}
    >
      <div
        className="deepseek-prompt-card group/pill pointer-events-auto relative grid h-(--player-pill-height) w-[min(680px,100%)] grid-cols-[184px_minmax(180px,439px)_minmax(57px,auto)] items-center rounded-[24px] px-4"
        role="region"
        aria-label="Player"
      >
        <div className="flex items-center justify-between pr-2">
          <button className={toggle} aria-label="Shuffle" aria-pressed={shuffle} onClick={toggleShuffle}>
            <ShuffleIcon size={28} />
          </button>
          <div className="flex items-center gap-1.5">
            <button className={transport} disabled={!hasTrack} aria-label="Previous" onClick={previous}>
              <BackwardIcon size={26} />
            </button>
            <button className={transport} disabled={!hasTrack} aria-label={playing ? 'Pause' : 'Play'} onClick={togglePlay}>
              {playing ? <PauseIcon size={28} /> : <PlayIcon size={28} />}
            </button>
            <button className={transport} disabled={!hasTrack || !hasNext} aria-label="Next" onClick={next}>
              <ForwardIcon size={26} />
            </button>
          </div>
          <button
            className={toggle}
            aria-label={repeat === 'one' ? 'Repeat one' : repeat === 'all' ? 'Repeat all' : 'Repeat'}
            aria-pressed={repeat !== 'off'}
            onClick={cycleRepeat}
          >
            {repeat === 'one' ? <RepeatOneIcon size={28} /> : <RepeatIcon size={28} />}
          </button>
        </div>

        <div className="h-full min-w-0 px-4">
          <Lcd />
        </div>

        <div
          className="group/actions relative flex items-center justify-end gap-[9px]"
          data-volume-open={volumeOpen || undefined}
          onPointerLeave={() => setVolumeOpen(false)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setVolumeOpen(false);
          }}
        >
          <FavoriteButton videoId={videoId} className={fading} />
          {track && <TrackMenu track={track} className={fading} placement="above-end" />}
          {/* Karaoke & Pitch / Transpose popover */}
          <div className="relative">
            <button
              className={fading}
              aria-label="Karaoke & Pitch"
              title="Karaoke & Pitch (Transpose)"
              aria-pressed={karaokeEnabled || semitones !== 0}
              onClick={() => setKaraokeOpen((v) => !v)}
            >
              <Mic2 size={17} strokeWidth={1.9} />
            </button>
            {karaokeOpen && (
              <div
                className="liquid-glass liquid-rise absolute right-0 bottom-10 z-(--z-contextual-menus) flex w-[220px] flex-col gap-3 rounded-[16px] p-3 text-left"
                role="dialog"
                aria-label="Karaoke and Pitch controls"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-primary">Karaoke Mode</span>
                  <button
                    type="button"
                    onClick={toggleKaraoke}
                    className={`rounded-pill px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                      karaokeEnabled ? 'bg-key-bg text-white' : 'bg-quinary text-secondary hover:text-primary'
                    }`}
                  >
                    {karaokeEnabled ? 'On' : 'Off'}
                  </button>
                </div>
                <div className="flex flex-col gap-1.5 border-t border-divider pt-2.5">
                  <span className="text-[12px] font-medium text-primary">Pitch / Transpose</span>
                  <div className="flex items-center justify-between gap-1.5">
                    <button
                      type="button"
                      disabled={semitones <= MIN_PITCH}
                      onClick={() => setSemitones(semitones - 1)}
                      aria-label="Lower pitch"
                      className="grid size-7 place-items-center rounded-[8px] border border-divider text-primary hover:bg-quinary disabled:opacity-35"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={resetPitch}
                      className="flex-1 rounded-[8px] bg-quinary py-1 text-center font-mono text-[11px] text-primary tabular-nums hover:bg-quaternary"
                      title="Reset to original key"
                    >
                      {pitchLabel(semitones)}
                    </button>
                    <button
                      type="button"
                      disabled={semitones >= MAX_PITCH}
                      onClick={() => setSemitones(semitones + 1)}
                      aria-label="Raise pitch"
                      className="grid size-7 place-items-center rounded-[8px] border border-divider text-primary hover:bg-quinary disabled:opacity-35"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Always here: the panel itself says whether this track has lyrics, and from where. */}
          <button className={fading} aria-label="Lyrics" aria-pressed={sidePanel === 'lyrics'} onClick={() => toggleSidePanel('lyrics')}>
            {sidePanel === 'lyrics' ? <LyricsActiveIcon size={18} /> : <LyricsIcon size={18} />}
          </button>
          <button
            className={fading}
            aria-label="Up Next"
            aria-pressed={sidePanel === 'up-next'}
            onClick={() => toggleSidePanel('up-next')}
          >
            <UpNextIcon size={18} />
          </button>
          <VolumeControl open={volumeOpen} onOpen={() => setVolumeOpen(true)} className={action} />
        </div>
      </div>
    </div>
  );
}
