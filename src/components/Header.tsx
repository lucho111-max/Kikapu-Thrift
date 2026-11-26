import { ShoppingBag } from 'lucide-react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  showNewDropOnly: boolean;
  onNavigate: (tab: ActiveTab, newDropOnly?: boolean) => void;
  bagCount: number;
  savedCount: number;
}

export function Header({
  activeTab,
  showNewDropOnly,
  onNavigate,
  bagCount,
  savedCount,
}: HeaderProps) {
  return (
    <header className="border-b border-[#E5E4DF] bg-[#F7F7F5]/95 md:sticky md:top-0 md:z-30 md:backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('shop', false)}
          className="font-display text-xl font-bold tracking-tight text-[#141413] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
        >
          Kikapu
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#575651]"
        >
          <button
            type="button"
            onClick={() => onNavigate('shop', false)}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeTab === 'shop' && !showNewDropOnly
                ? 'text-[#141413] underline underline-offset-8 decoration-2 decoration-[#14532D]'
                : ''
            }`}
          >
            Shop All
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shop', true)}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeTab === 'shop' && showNewDropOnly
                ? 'text-[#141413] underline underline-offset-8 decoration-2 decoration-[#14532D]'
                : ''
            }`}
          >
            New Bale
          </button>
          <button
            type="button"
            onClick={() => onNavigate('saved', false)}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeTab === 'saved'
                ? 'text-[#141413] underline underline-offset-8 decoration-2 decoration-[#14532D]'
                : ''
            }`}
          >
            Saved{savedCount > 0 ? ` (${savedCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sell', false)}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141413] ${
              activeTab === 'sell'
                ? 'text-[#141413] underline underline-offset-8 decoration-2 decoration-[#14532D]'
                : ''
            }`}
          >
            Sell Item
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('bag', false)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#14532D] text-white text-sm font-medium flex items-center gap-2 hover:bg-[#114425] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={2} />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
