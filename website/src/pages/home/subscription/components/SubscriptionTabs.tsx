// SubscriptionTabs.tsx
import { Building2, HardHat, Home, Users, Wrench, type LucideIcon } from 'lucide-react';
import type { TabData } from '../types';

const TAB_ICONS: Record<string, LucideIcon> = {
  properties: Home,
  builder: HardHat,
  agents: Users,
  traders: Wrench,
  commercial: Building2,
};

interface SubscriptionTabsProps {
  tabs: TabData[];
  activeId: string;
  onChange: (id: string) => void;
}

export default function SubscriptionTabs({ tabs, activeId, onChange }: SubscriptionTabsProps) {
  return (
    <div className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto scrollbar-hide flex-nowrap md:flex-wrap pb-2 md:pb-0">
      {tabs.map((tab) => {
        const Icon = TAB_ICONS[tab.id];
        const isActive = activeId === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-2 px-3.5 md:px-5 py-2 md:py-2.5 rounded-full md:rounded-b-none md:rounded-t-xl text-[0.75rem] md:text-[0.875rem] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isActive
                ? 'bg-primary-brown text-white'
                : 'bg-white border border-[#EDE8E4] md:border-0 md:bg-transparent text-primary-brown/80 hover:text-primary-brown'
            }`}
          >
            {Icon && <Icon size={15} strokeWidth={1.7} />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
