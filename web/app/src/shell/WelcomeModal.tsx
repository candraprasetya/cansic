import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { LogoMark } from '@/components/icons/LogoMark';

const WELCOME_KEY = 'cansic:welcomed';

/**
 * First-visit welcome & privacy notice explaining how Cansic handles
 * local preferences and browser extension sessions transparently.
 */
export function WelcomeModal() {
  const [open, setOpen] = useState(() => !localStorage.getItem(WELCOME_KEY));

  if (!open) return null;

  const accept = () => {
    localStorage.setItem(WELCOME_KEY, '1');
    setOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-(--z-modal) flex items-center justify-center bg-scrim p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cansic-welcome-title"
    >
      <div className="liquid-glass liquid-rise w-full max-w-[420px] rounded-[24px] p-6 text-left">
        <div className="mb-4 flex items-center gap-2.5">
          <LogoMark size={26} className="text-key" />
          <h2 id="cansic-welcome-title" className="font-[Montserrat,DM_Sans,sans-serif] text-[20px] font-medium text-primary">
            Welcome to Cansic
          </h2>
        </div>

        <p className="type-body-tall text-secondary">
          Cansic is a studio music player inspired by BitChord. All playback preferences and history stay locally in your browser.
        </p>

        <div className="mt-4 flex items-start gap-2.5 rounded-[14px] border border-divider bg-shelf p-3">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-key" />
          <p className="type-callout text-secondary">
            <strong className="font-medium text-primary">Privacy & Security:</strong> On desktop, the optional Cansic Extension uses your
            browser’s YouTube/Spotify session locally only to play music—no personal data is collected or sent to third-party servers.
          </p>
        </div>

        <button
          type="button"
          onClick={accept}
          className="liquid-press mt-5 flex h-11 w-full items-center justify-center rounded-pill bg-key-bg text-[15px] font-medium text-white hover:opacity-95"
        >
          Continue to Cansic
        </button>
      </div>
    </div>
  );
}
