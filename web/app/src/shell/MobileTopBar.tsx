import { Menu, Search } from 'lucide-react';
import { PrefetchLink } from '@/components/PrefetchLink';
import { LogoMark } from '@/components/icons/LogoMark';
import { useUi } from '@/state/ui';

/** Below 484px the sidebar folds into this floating Liquid Glass bar and drawer. */
export function MobileTopBar() {
  const setDrawerOpen = useUi((s) => s.setDrawerOpen);
  return (
    <header className="hidden max-sm:fixed max-sm:inset-x-3 max-sm:top-[calc(8px+env(safe-area-inset-top))] max-sm:z-[calc(var(--z-web-chrome)-2)] max-sm:grid max-sm:h-(--mobile-top-bar-height) max-sm:grid-cols-[44px_1fr_44px] max-sm:items-center max-sm:rounded-[20px] max-sm:px-1.5 max-sm:liquid-glass">
      <button
        className="liquid-press grid size-11 place-items-center rounded-full text-primary hover:bg-quinary"
        aria-label="Open menu"
        onClick={() => setDrawerOpen(true)}
      >
        <Menu size={20} strokeWidth={2} />
      </button>
      <PrefetchLink to="/home" className="liquid-press inline-flex items-center gap-2 justify-self-center font-[Montserrat,DM_Sans,sans-serif] text-[17px] leading-[22px] font-medium tracking-[-0.02em]" aria-label="Cansic, Home">
        <LogoMark size={20} className="text-key" />
        <span>Cansic</span>
      </PrefetchLink>
      <PrefetchLink
        to="/search"
        className="liquid-press grid size-11 place-items-center rounded-full text-primary hover:bg-quinary"
        aria-label="Search"
      >
        <Search size={19} strokeWidth={2} />
      </PrefetchLink>
    </header>
  );
}
