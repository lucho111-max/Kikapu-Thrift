import { Heart, PlusCircle, ShoppingBag, Store } from 'lucide-react';
import { ActiveTab } from '../types';

interface BottomTabBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  bagCount: number;
  savedCount: number;
}

export function BottomTabBar({
  activeTab,
  onSelectTab,
  bagCount,
  savedCount,
}: BottomTabBarProps) {
  const tabs: Array<{
    id: ActiveTab;
    label: string;
    icon: typeof Store;
    count?: number;
  }> = [
    { id: 'shop', label: 'Shop', icon: Store },
    { id: 'saved', label: 'Saved', icon: Heart, count: savedCount },
    { id: 'sell', label: 'Sell', icon: PlusCircle },
    { id: 'bag', label: 'Bag', icon: ShoppingBag, count: bagCount },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E4DF] pb-safe"
    >
      <div className="grid grid-cols-4 h-16 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center relative transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#14532D] ${
                isActive ? 'text-[#14532D]' : 'text-[#6E6D68] hover:text-[#141413]'
              }`}
            >
              <div className="relative">
                <Icon
                  className="w-[22px] h-[22px]"
                  strokeWidth={isActive ? 2.25 : 1.75}
                />
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#14532D] text-white text-[10px] font-semibold tabular-nums flex items-center justify-center">
                    {tab.count}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium tracking-tight mt-1 whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
