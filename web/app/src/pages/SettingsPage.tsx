import { ChevronRight, Terminal, Users } from 'lucide-react';
import { lazy, Suspense, useState, type ComponentType, type ReactNode } from 'react';
import { MdOutlineExtension } from 'react-icons/md';
import { SiApplemusic, SiDiscord, SiSpotify, SiYoutubemusic } from 'react-icons/si';
import { PageHeader } from '@/components/PageHeader';
import { PrefetchLink } from '@/components/PrefetchLink';
import { useDiscord } from '@/extension/useDiscord';
import { useExtension } from '@/extension/useExtension';
import { useYtAuth } from '@/extension/useYtAuth';
import { useParty } from '@/party/useParty';
import { useHistorySettings } from '@/playback/historyReporting';
import { Select } from '@/components/Select';
import { AUTOMIX_BARS } from '@/playback/automix/choices';
import { CROSSFADE_CHOICES, usePlayer } from '@/state/player';
import { useUi, type ThemePreference } from '@/state/ui';
import { setVideoQuality, useVideo, type VideoQuality } from '@/state/video';
import { MAX_PITCH, MIN_PITCH, pitchLabel, useKaraoke } from '@/playback/karaoke';
import { AppleMusicIntegration, AppleMusicToggles, CanvasToggle, DiscordIntegration, LyricSourcesAccess, SpotifyIntegration, Toggle } from './IntegrationSettings';
import { settingsUi } from './settingsStyles';

const LyricsSettings = lazy(() => import('@/shell/LyricsSettings').then((m) => ({ default: m.LyricsSettings })));

/** An integration's coloured glyph, as on the Extension page. */
function Glyph({ Icon, color, ink }: { Icon: ComponentType<{ size?: number }>; color: string; ink?: string }) {
  return (
    <span className={settingsUi.integrationIcon} style={{ backgroundColor: color, ...(ink && { color: ink }) }}>
      <Icon size={15} />
    </span>
  );
}

/** A row that opens a page of its own. */
function LinkRow({ to, icon, title, value }: { to: string; icon?: ReactNode; title: string; value?: string | null }) {
  return (
    <PrefetchLink to={to} className={`${icon ? settingsUi.integration : settingsUi.integrationPlain} ${settingsUi.linkRow}`}>
      {icon}
      <span className={settingsUi.integrationName}>{title}</span>
      <span className={settingsUi.value}>
        {value}
        <ChevronRight size={16} />
      </span>
    </PrefetchLink>
  );
}

function youtubeText(auth: ReturnType<typeof useYtAuth>): string {
  if (auth.state === 'checking') return 'Checking…';
  if (auth.state === 'unavailable') return 'Needs the extension';
  const { browserSignedIn, connected, active } = auth.auth;
  if (!browserSignedIn) return 'Not signed in';
  if (!connected) return 'Disconnected';
  return active ? active.name : 'Signed in';
}

/**
 * Settings (SettingsSheet on the phone): the account and its integrations,
 * Listen Together, playback and lyrics, in the same grouped rows.
 */
export default function SettingsPage() {
  const extension = useExtension();
  const yt = useYtAuth();
  const discord = useDiscord();
  const party = useParty();
  const autoplay = usePlayer((s) => s.autoplay);
  const crossfadeSec = usePlayer((s) => s.crossfadeSec);
  const automix = usePlayer((s) => s.automix);
  const automixBars = usePlayer((s) => s.automixBars);
  const showNerdStats = usePlayer((s) => s.showNerdStats);
  const shareHistory = useHistorySettings((s) => s.share);
  const setShareHistory = useHistorySettings((s) => s.setShare);
  const { setAutoplay, setCrossfade, setAutomix, setAutomixBars, setShowNerdStats } = usePlayer.getState();
  const theme = useUi((s) => s.theme);
  const setTheme = useUi((s) => s.setTheme);
  const videoQuality = useVideo((s) => s.quality);
  const karaokeEnabled = useKaraoke((s) => s.enabled);
  const setKaraokeEnabled = useKaraoke((s) => s.setEnabled);
  const pitchSemitones = useKaraoke((s) => s.semitones);
  const setPitchSemitones = useKaraoke((s) => s.setSemitones);
  const resetPitch = useKaraoke((s) => s.resetPitch);
  const [confirmReset, setConfirmReset] = useState(false);
  const [lyrics, setLyrics] = useState(false);
  const present = extension.state === 'present';
  const discordText =
    discord.state === 'ready' && discord.discord.connected
      ? discord.discord.enabled
        ? 'On'
        : 'Off'
      : discord.state === 'ready' && discord.discord.available
        ? 'Not connected'
        : null;

  return (
    <div className={settingsUi.centered}>
      <PageHeader title="Settings" />
      <div className={settingsUi.body}>
        <h2 className={settingsUi.sectionHeader}>Account & Integrations</h2>
        <section className={settingsUi.group}>
          <div className={settingsUi.integration}>
            <Glyph Icon={SiYoutubemusic} color="#ffffff" ink="#ff0033" />
            <span className={settingsUi.integrationName}>YouTube Music</span>
            <span className={settingsUi.value}>{youtubeText(yt)}</span>
          </div>
          <div className={settingsUi.integration}>
            <Glyph Icon={SiSpotify} color="#1ed760" />
            <span className={settingsUi.integrationName}>Spotify</span>
            {present ? <SpotifyIntegration /> : <span className={settingsUi.value}>Needs the extension</span>}
          </div>
          {present && discord.state === 'ready' && discord.discord.available && (
            <LinkRow to="/settings/discord" icon={<Glyph Icon={SiDiscord} color="#5865f2" />} title="Discord" value={discordText} />
          )}
          <LinkRow
            to="/extension"
            icon={<Glyph Icon={MdOutlineExtension} color="#636366" />}
            title="Cansic Extension"
            value={present ? `v${extension.extension.info.version}` : 'Not installed'}
          />
        </section>
        <section className={`${settingsUi.group} mt-3 empty:hidden`}>
          <Toggle
            label="Share Listening Activity to YouTube"
            detail={
              present && !extension.extension.info.capabilities.includes('yt.stats')
                ? 'Update the Cansic extension to share: this version can’t send plays to YouTube.'
                : 'Songs you play here go to your YouTube Music history and shape its recommendations.'
            }
            checked={shareHistory}
            onChange={setShareHistory}
          />
          <CanvasToggle />
        </section>

        <h2 className={settingsUi.sectionHeader}>Apple Music</h2>
        <section className={settingsUi.group}>
          <div className={settingsUi.integration}>
            <Glyph Icon={SiApplemusic} color="#fa2d48" />
            <span className={settingsUi.integrationName}>Extension Access</span>
            {present ? <AppleMusicIntegration /> : <span className={settingsUi.value}>Needs the extension</span>}
          </div>
          <AppleMusicToggles />
        </section>
        <p className={settingsUi.footer}>From Apple Music’s public pages. No Apple Music account or sign-in needed.</p>

        <h2 className={settingsUi.sectionHeader}>Listen Together</h2>
        <section className={settingsUi.group}>
          <LinkRow
            to="/settings/listen-together"
            icon={<Glyph Icon={Users} color="#4176e6" />}
            title="Listen Together"
            value={party.code ? `In party ${party.code}` : 'Listen in sync with friends'}
          />
        </section>

        <h2 className={settingsUi.sectionHeader}>Playback</h2>
        <section className={settingsUi.group}>
          <Toggle
            label="AutoPlay"
            detail="When the queue ends, keep playing similar music."
            checked={autoplay}
            onChange={setAutoplay}
          />
          <label className={settingsUi.controlRow}>
            <span>Crossfade</span>
            <Select<number | 'automix'>
              label="Crossfade"
              value={automix ? 'automix' : crossfadeSec}
              options={[
                ...CROSSFADE_CHOICES.map((seconds) => ({ value: seconds, label: seconds === 0 ? 'Off' : `${seconds} seconds` })),
                { value: 'automix', label: 'Automix' },
              ]}
              onChange={(value) => (value === 'automix' ? setAutomix(true) : setCrossfade(value))}
            />
          </label>
          {automix && (
            <label className={settingsUi.controlRow}>
              <span>Blend Length</span>
              <Select
                label="Blend Length"
                value={automixBars}
                options={AUTOMIX_BARS.map((bars) => ({ value: bars, label: `Up to ${bars} bars` }))}
                onChange={setAutomixBars}
              />
            </label>
          )}
          <Toggle
            label="Show Stats for Nerds"
            detail="Codec, bitrate and sample rate under the artist in the full-screen player, and what Automix is doing."
            checked={showNerdStats}
            onChange={setShowNerdStats}
          />
        </section>
        {automix && (
          <p className={settingsUi.footer}>
            Automix finds each song’s tempo, key and phrases, then blends on the beat: the next song is time-stretched to match, and
            the bass swaps over halfway. Where it can, it loops a few instrumental bars of each song and ramps the tempo between
            them. Songs it can’t read in time play to the end and crossfade. Based on AutoMix by David Finnegan (AGPL-3.0).
          </p>
        )}

        <h2 className={settingsUi.sectionHeader}>Karaoke & Pitch (Tangga Nada)</h2>
        <section className={settingsUi.group}>
          <Toggle
            label="Karaoke Mode (Vocal Remover)"
            detail="Reduces center-panned vocals using real-time Mid/Side cancellation while keeping bass intact."
            checked={karaokeEnabled}
            onChange={setKaraokeEnabled}
          />
          <div className={settingsUi.controlRow}>
            <span>Pitch / Key Shift</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={pitchSemitones <= MIN_PITCH}
                onClick={() => setPitchSemitones(pitchSemitones - 1)}
                aria-label="Lower pitch by 1 semitone"
                className="grid size-7 place-items-center rounded-[8px] border border-divider text-primary transition-colors hover:bg-quinary disabled:opacity-35"
              >
                −
              </button>
              <button
                type="button"
                onClick={resetPitch}
                title="Reset pitch to original key"
                className="min-w-[84px] rounded-[8px] bg-quinary px-2.5 py-1 text-center font-mono text-[12px] text-primary tabular-nums hover:bg-quaternary"
              >
                {pitchLabel(pitchSemitones)}
              </button>
              <button
                type="button"
                disabled={pitchSemitones >= MAX_PITCH}
                onClick={() => setPitchSemitones(pitchSemitones + 1)}
                aria-label="Raise pitch by 1 semitone"
                className="grid size-7 place-items-center rounded-[8px] border border-divider text-primary transition-colors hover:bg-quinary disabled:opacity-35"
              >
                +
              </button>
            </div>
          </div>
        </section>
        <p className={settingsUi.footer}>
          Best experienced with direct audio playback (desktop extension). Pitch shift adjusts key from −6 to +6 semitones.
        </p>

        <h2 className={settingsUi.sectionHeader}>Lyrics</h2>
        <section className={settingsUi.group}>
          <button className={`${settingsUi.integrationPlain} ${settingsUi.linkRow}`} onClick={() => setLyrics(true)}>
            <span className={settingsUi.integrationName}>Lyric Sources</span>
            <span className={settingsUi.value}>
              Order, sources, syllable timing
              <ChevronRight size={16} />
            </span>
          </button>
          <div className={settingsUi.integrationPlain}>
            <span className={settingsUi.integrationName}>Lyric Sources Access</span>
            {present ? <LyricSourcesAccess /> : <span className={settingsUi.value}>Needs the extension</span>}
          </div>
        </section>

        <h2 className={settingsUi.sectionHeader}>Advanced</h2>
        <section className={settingsUi.group}>
          <label className={settingsUi.controlRow}>
            <span>Appearance</span>
            <Select<ThemePreference>
              label="Appearance"
              value={theme}
              options={[
                { value: 'system', label: 'System' },
                { value: 'light', label: 'Light (DeepSeek Sky)' },
                { value: 'dark', label: 'Dark (Harness)' },
              ]}
              onChange={setTheme}
            />
          </label>
          <label className={settingsUi.controlRow}>
            <span>Default Video Quality</span>
            <Select<VideoQuality>
              label="Default Video Quality"
              value={videoQuality}
              options={[
                { value: 'auto', label: 'Auto' },
                { value: 2160, label: '4K (2160p)' },
                { value: 1440, label: '2K (1440p)' },
                { value: 1080, label: '1080p' },
                { value: 720, label: '720p' },
                { value: 480, label: '480p' },
              ]}
              onChange={setVideoQuality}
            />
          </label>
          <LinkRow
            to="/debug"
            icon={<Glyph Icon={Terminal} color="#4176e6" />}
            title="Diagnostics & Playback Logs"
            value="Inspect player"
          />
          <div className={settingsUi.integrationPlain}>
            <span className={settingsUi.integrationName}>Reset Local Preferences</span>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  className="rounded-[8px] bg-key-bg px-3 py-1 type-callout-medium text-white hover:opacity-90"
                  onClick={() => {
                    localStorage.clear();
                    sessionStorage.clear();
                    location.reload();
                  }}
                >
                  Confirm Reset
                </button>
                <button
                  className="rounded-[8px] px-2 py-1 type-callout text-secondary hover:text-primary"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                className="rounded-[8px] border border-divider px-3 py-1 type-callout-medium text-secondary transition-colors hover:text-primary"
                onClick={() => setConfirmReset(true)}
              >
                Reset
              </button>
            )}
          </div>
        </section>
        <p className={settingsUi.footer}>
          Theme override applies immediately. Resetting local preferences clears cached playback settings without signing out of your browser accounts.
        </p>

        <h2 className={settingsUi.sectionHeader}>About Cansic</h2>
        <section className={settingsUi.group}>
          <div className={settingsUi.integrationPlain}>
            <span className={settingsUi.integrationName}>Inspired by BitChord</span>
            <a
              className="type-callout text-key hover:underline"
              href="https://github.com/kushagrasinghx/BitChord"
              target="_blank"
              rel="noreferrer"
            >
              github.com/kushagrasinghx/BitChord
            </a>
          </div>
          <div className={settingsUi.integrationPlain}>
            <span className={settingsUi.integrationName}>Cansic Source (GPLv3)</span>
            <a
              className="type-callout text-key hover:underline"
              href="https://github.com/candraprasetya/cansic/tree/candraprasetya"
              target="_blank"
              rel="noreferrer"
            >
              github.com/candraprasetya/cansic
            </a>
          </div>
          <div className={settingsUi.integrationPlain}>
            <span className={settingsUi.integrationName}>Privacy & User Protection</span>
            <span className={settingsUi.value}>Local-first · No tracking or data sale</span>
          </div>
        </section>
        <p className={settingsUi.footer}>
          Cansic is open-source software licensed under GNU GPLv3, rebranded and redesigned from BitChord. Your playback preferences stay
          locally in your browser; when using the browser extension, session tokens never leave your device except to communicate directly
          with YouTube Music, Spotify, or Discord. Cansic does not collect, track, or sell personal user data, and is not affiliated with
          YouTube, Google, Spotify, Apple, or Discord.
        </p>
      </div>
      {lyrics && (
        <Suspense fallback={null}>
          <LyricsSettings onClose={() => setLyrics(false)} />
        </Suspense>
      )}
    </div>
  );
}
