import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Search, Sparkles } from "lucide-react";
import DropdownPill from "../../components/custom/DropdownPill";
import Filter from "../../components/filter/Filter";
import { SelectedFilterChips } from "../../components/filter/SelectedFilterChips";
import { extractFilterChips, type FilterChip } from "../../components/filter/selectedFilterHelpers";
import type { SortType } from "../../types/search";
import type { FilterTab } from "../../components/filter/filterTypes";
import MapIcon from "../../assets/icons/search/map.svg?react";
import { SEARCH_CATEGORIES } from "../../constants/categories";

const SORT_OPTIONS = [
  { label: "Recommended", value: "featured" },
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
  { label: "Price ↑", value: "price-low" },
  { label: "Price ↓", value: "price-high" },
];

const SORT_LABELS = SORT_OPTIONS.reduce<Record<string, string>>(
  (acc, option) => {
    acc[option.value] = option.label;
    return acc;
  },
  {},
);

export default function SearchToolbar({
  activeCategoryId,
  activeTab,
  propTypes,
  onTabChange,
  sort,
  onSortChange,
  showMap,
  onToggleMap,
  query,
  onQueryChange,
  onAskAi,
}: {
  activeCategoryId: string;
  activeTab: FilterTab | null;
  propTypes?: { id: string; label: string }[];
  onTabChange: (tab: FilterTab | null) => void;
  sort: SortType;
  onSortChange: (sort: SortType) => void;
  showMap: boolean;
  onToggleMap: () => void;
  query: string;
  onQueryChange: (value: string) => void;
  onAskAi?: () => void;
}) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const filterChips = extractFilterChips(searchParams);

  const removeUrlFilter = (chip: FilterChip) => {
    const next = new URLSearchParams(searchParams);
    if (chip.key.endsWith("[]") && chip.value !== undefined) {
      const remaining = next.getAll(chip.key).filter((v) => v !== chip.value);
      next.delete(chip.key);
      remaining.forEach((v) => next.append(chip.key, v));
    } else {
      next.delete(chip.key);
    }
    next.set("page", "1");
    setSearchParams(next);
  };

  const activeCategory =
    SEARCH_CATEGORIES.find((c) => c.id === activeCategoryId) ||
    SEARCH_CATEGORIES[0];

  const tabs = propTypes ?? activeCategory.propTypes;

  const handleAskAi = () => {
    onAskAi?.();
    window.dispatchEvent(new CustomEvent("briksy:ai-ask", { detail: query.trim() }));
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Top Row: Search Input on Left (desktop), Action Controls (Filters, Sort, Map) on Right */}
      <div className="flex flex-col lg:items-center lg:flex-row gap-y-2 justify-between flex-wrap py-1">
        <div
          className="hidden md:flex flex-1 max-w-[30rem] pr-[3%] gap-x-0 h-12 bg-white rounded-xl border border-[#EDE8E4] pl-2 pr-2 
          items-center justify-between text-left transition-colors shrink-0"
        >
          <div className="flex items-center w-full bg-white h-full rounded-[6.25rem] px-2 gap-x-3 overflow-hidden">
            <Search className="w-5 h-5 text-gray-100 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search for real estate, builders, professionals..."
              className="text-[0.875rem] h-full text-black tracking-[0.03em] py-3 truncate outline-none w-full placeholder:text-black/60"
            />
          </div>

          <div className="flex items-center text-primary-brown bg-white rounded-[5.4348rem] p-[0.7065rem] gap-3 shrink-0">
            <div className="w-px h-4 bg-[#EDE8E4]" />
            <button
              type="button"
              onClick={handleAskAi}
              className="flex items-center justify-center gap-2 px-2 h-full text-[0.875rem]"
            >
              <Sparkles className="w-4 h-4" />
              <p> Ask AI</p>
            </button>
          </div>
        </div>

        <div className="flex md:hidden w-full items-center gap-2.5 pr-[3%]">
          <div className="flex h-11 flex-1 items-center gap-2.5 rounded-full bg-white px-4">
            <Search className="h-4 w-4 shrink-0 text-[#7C5F42]/70" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={activeCategory.placeholder || "Try '3-bedroom house..."}
              className="w-full truncate bg-transparent text-[0.8125rem] text-[#342511] outline-none placeholder:text-[#7C5F42]/70"
            />
          </div>
          <button
            type="button"
            onClick={handleAskAi}
            className="flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#F55620] bg-white px-4 text-[0.8125rem] font-medium text-[#F55620] shadow-[inset_0_0_20px_rgba(245,86,32,0.4)] transition hover:opacity-90"
          >
            <Sparkles size={15} fill="currentColor" />
            <span>Ask Ai</span>
          </button>
        </div>

        <div className="flex items-center gap-3 min-w-0 max-w-full overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setIsFilterOpen(true)}
            className="py-2 px-3 bg-white rounded-full border border-[#EDE8E4] flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 text-primary-brown" />
            <span className="text-[0.875rem] mt-1 text-primary-brown">Filters</span>
          </button>
          <DropdownPill
            label={SORT_LABELS[sort] || "Sort by"}
            value={sort}
            options={SORT_OPTIONS}
            onSelect={(v: string) => onSortChange(v as SortType)}
            className="py-2 !px-5"
          />
          <button
            onClick={onToggleMap}
            className={`py-2 px-3 rounded-full flex border items-center gap-2 transition-colors shrink-0 ${showMap
                ? "bg-[#342511] text-white border-[#342511]"
                : "bg-white text-[#342511] border-[#EDE8E4]"
              }`}
          >
            <MapIcon
              className={`w-5 h-5 ${showMap ? "invert brightness-0" : ""}`}
            />
            <span className="text-[0.875rem] mt-1 whitespace-nowrap">Show map</span>
          </button>
        </div>
      </div>

      {tabs.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-1 shrink-0">
          {tabs.map((propType) => {
            const tab = propType.label as FilterTab;
            const isSelected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() =>
                  onTabChange(isSelected ? null : tab)
                }
                className={`py-2 px-6 rounded-2xl border text-[0.875rem] transition-colors whitespace-nowrap shrink-0 ${isSelected
                    ? "bg-primary-brown text-white border-primary-brown"
                    : "bg-white text-primary-brown border-[#EDE8E4] hover:bg-[#F8F4EE]"
                  }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      )}

      <SelectedFilterChips chips={filterChips} onRemove={removeUrlFilter} variant="light" />

      {isFilterOpen && (
        <Filter
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          category={activeCategory.id}
          initialTab={activeTab || (activeCategory.propTypes[0]?.label as FilterTab) || "All"}
        />
      )}
    </div>
  );
}
