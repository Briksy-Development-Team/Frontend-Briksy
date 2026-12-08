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
    <div className="flex items-center justify-center gap-1 sm:gap-2 flex-wrap">
      {tabs.map((tab) => {
        const Icon = TAB_ICONS[tab.id];
        const isActive = activeId === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-2 px-2 md:px-5 py-2.5 rounded-t-xl text-[0.75rem] md:text-[0.875rem] font-medium transition-colors cursor-pointer ${
              isActive
                ? 'bg-primary-brown text-white'
                : 'bg-transparent text-primary-brown/80 hover:text-primary-brown'
            }`}
          >
            {Icon && <Icon size={16} strokeWidth={1.7} />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
