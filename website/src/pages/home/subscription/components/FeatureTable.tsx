// FeatureTable.tsx — "Compare Plan Features" table
import { useState } from 'react';
import {
  BadgeCheck,
  CheckCircle,
  ChevronDown,
  Layers,
  MapPin,
  Minus,
  PlayCircle,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { CellValue, FeatureSection, Plan } from '../types';
import SmoothCollapse from './SmoothCollapse';

const SECTION_ICONS: { match: string[]; icon: LucideIcon }[] = [
  { match: ['profile', 'verification', 'listing'], icon: BadgeCheck },
  { match: ['reach', 'discovery', 'visibility'], icon: MapPin },
  { match: ['portfolio', 'content', 'media'], icon: PlayCircle },
  { match: ['team', 'enquir', 'lead', 'support'], icon: Users },
  { match: ['analytic', 'growth'], icon: TrendingUp },
];

function getSectionIcon(title: string): LucideIcon {
  const lower = title.toLowerCase();
  const found = SECTION_ICONS.find((entry) =>
    entry.match.some((word) => lower.includes(word)),
  );
  return found?.icon ?? Layers;
}

function Cell({ value, align = 'center' }: { value: CellValue; align?: 'center' | 'right' }) {
  const alignClass = align === 'right' ? 'justify-end' : 'justify-center';

  if (value === true) {
    return (
      <span className={`flex ${alignClass}`}>
        <CheckCircle size={17} className="text-primary-brown/80" strokeWidth={1.6} />
      </span>
    );
  }

  if (value === '—' || value === false) {
    return (
      <span className={`flex ${alignClass}`}>
        <Minus size={15} className="text-primary-light-brown/70" />
      </span>
    );
  }

  return (
    <span className={`block text-[0.8125rem] text-primary-brown ${align === 'right' ? 'text-right' : 'text-center'}`}>
      {String(value)}
    </span>
  );
}

interface FeatureTableProps {
  plans: Plan[];
  sections: FeatureSection[];
}

export default function FeatureTable({ plans, sections }: FeatureTableProps) {
  const [activePlanIndex, setActivePlanIndex] = useState(0);
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const safePlanIndex = Math.min(activePlanIndex, Math.max(0, plans.length - 1));

  const visibleSections = sections
    .map((section) => ({
      ...section,
      rows: showDifferencesOnly
        ? section.rows.filter(
            (row) => new Set(plans.map((_, i) => String(row.values[i] ?? '—'))).size > 1,
          )
        : section.rows,
    }))
    .filter((section) => section.rows.length > 0);

  const isSectionOpen = (title: string, index: number) => {
    if (showDifferencesOnly) return true;
    if (title in openSections) return openSections[title];
    return visibleSections.length === 1 || index === 0;
  };

  const toggleSection = (title: string, currentlyOpen: boolean) => {
    setOpenSections((prev) => ({ ...prev, [title]: !currentlyOpen }));
  };

  const desktopColumns = {
    gridTemplateColumns: `34% repeat(${Math.max(plans.length, 1)}, minmax(0, 1fr))`,
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <h2 className="text-[1.375rem] md:text-[1.625rem] font-medium text-[#222222] tracking-tight">
          Compare Plan Features
        </h2>

        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <span className="text-[0.8125rem] text-[#8B6F54]">Show differences only</span>
          <button
            type="button"
            role="switch"
            aria-checked={showDifferencesOnly}
            onClick={() => setShowDifferencesOnly((prev) => !prev)}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              showDifferencesOnly ? 'bg-primary-brown' : 'bg-[#E5E2DC]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                showDifferencesOnly ? 'translate-x-4' : 'translate-x-0.5'
              }`}
            />
          </button>
        </label>
      </div>

      {/* Mobile View */}
      <div className="md:hidden space-y-4">
        <div className="flex gap-2 flex-wrap">
          {plans.map((plan, index) => (
            <button
              key={plan.id}
              type="button"
              onClick={() => setActivePlanIndex(index)}
              className={`px-4 py-1.5 rounded-full text-[0.8125rem] font-medium transition-all cursor-pointer ${
                safePlanIndex === index
                  ? 'bg-primary-brown text-white'
                  : 'border border-[#EDE8E4] text-primary-brown bg-white'
              }`}
            >
              {plan.name}
            </button>
          ))}
        </div>

        <div className="rounded-[16px] overflow-hidden border border-[#EDE8E4] bg-white divide-y divide-[#EDE8E4]">
          {visibleSections.map((section, index) => {
            const Icon = getSectionIcon(section.title);
            const open = isSectionOpen(section.title, index);
            const summaryValue = section.rows[0]?.values[safePlanIndex] ?? '—';

            return (
              <div key={section.title}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => toggleSection(section.title, open)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ChevronDown
                      size={16}
                      className={`text-primary-brown/70 shrink-0 transition-transform duration-300 ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                    <Icon size={17} className="text-primary-light-brown shrink-0" strokeWidth={1.7} />
                    <span className="text-[0.875rem] font-medium text-primary-brown truncate">
                      {section.title}
                    </span>
                  </div>
                  <div className={`transition-opacity duration-200 ${open ? 'opacity-0' : 'opacity-100'}`}>
                    <Cell value={summaryValue} align="right" />
                  </div>
                </button>

                <SmoothCollapse open={open}>
                  <div className="border-t border-[#F0ECE6] divide-y divide-[#F0ECE6]">
                    {section.rows.map((row, rowIndex) => (
                      <div
                        key={rowIndex}
                        className="flex items-center justify-between gap-3 pl-11 pr-4 py-3 text-[0.8125rem]"
                      >
                        <span className="text-primary-light-brown">{row.label}</span>
                        <Cell value={row.values[safePlanIndex] ?? '—'} align="right" />
                      </div>
                    ))}
                  </div>
                </SmoothCollapse>
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block w-full overflow-x-auto rounded-[16px] border border-[#EDE8E4] bg-white shadow-2xs">
        <div className="min-w-[680px]">
          {/* Header Row */}
          <div className="grid bg-[#E1CAB1]" style={desktopColumns}>
            <div className="px-6 py-4 flex items-center text-[1rem] font-medium text-primary-brown">
              Features
            </div>
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`px-3 py-4 text-center flex flex-col justify-center ${
                  plan.popular ? 'border-x border-t border-[#D2BCA3] bg-[#DEC4A7]' : ''
                }`}
              >
                <div className="text-[1rem] font-medium text-primary-brown leading-tight">
                  {plan.name}
                </div>
                <div className="text-[0.8125rem] font-normal text-primary-brown/75 mt-0.5">
                  {plan.price !== null ? `$${plan.price}/mo` : 'Custom'}
                </div>
              </div>
            ))}
          </div>

          {/* Section Accordions */}
          {visibleSections.map((section, index) => {
            const Icon = getSectionIcon(section.title);
            const open = isSectionOpen(section.title, index);

            return (
              <div key={section.title} className="border-t border-[#F0ECE6]">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => toggleSection(section.title, open)}
                  style={desktopColumns}
                  className="grid w-full items-center text-left hover:bg-[#FAF8F5]/60 transition-colors cursor-pointer"
                >
                  <div className="px-6 py-4 flex items-center gap-3">
                    <ChevronDown
                      size={16}
                      className={`text-primary-brown/75 shrink-0 transition-transform duration-300 ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                    <Icon size={18} className="text-primary-light-brown shrink-0" strokeWidth={1.6} />
                    <span className="text-[0.875rem] font-medium text-primary-brown">
                      {section.title}
                    </span>
                  </div>

                  {plans.map((plan, planIndex) => (
                    <div
                      key={plan.id}
                      className={`h-full px-3 py-4 flex items-center justify-center ${
                        plan.popular ? 'bg-[#F8F3ED] border-x border-[#E1D3C3]' : ''
                      }`}
                    >
                      <span className={`transition-opacity duration-200 ${open ? 'opacity-0' : 'opacity-100'}`}>
                        <Cell value={section.rows[0]?.values[planIndex] ?? '—'} />
                      </span>
                    </div>
                  ))}
                </button>

                <SmoothCollapse open={open}>
                  <div>
                    {section.rows.map((row, rowIndex) => (
                      <div
                        key={`${section.title}-${rowIndex}`}
                        style={desktopColumns}
                        className="grid items-center border-t border-[#F0ECE6] hover:bg-[#FAF8F5]/40 transition-colors"
                      >
                        <div className="py-3.5 pl-14 pr-4 text-[0.8125rem] font-normal text-primary-light-brown">
                          {row.label}
                        </div>
                        {plans.map((plan, planIndex) => (
                          <div
                            key={plan.id}
                            className={`h-full py-3.5 px-3 flex items-center justify-center ${
                              plan.popular ? 'bg-[#F8F3ED] border-x border-[#E1D3C3]' : ''
                            }`}
                          >
                            <Cell value={row.values[planIndex] ?? '—'} />
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </SmoothCollapse>
              </div>
            );
          })}

          {visibleSections.length === 0 && (
            <div className="py-8 text-center text-[0.875rem] text-primary-light-brown border-t border-[#F0ECE6]">
              All features are identical across the plans in this category.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
