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

  return (
    <div className="flex flex-col gap-3">
      {/* Top Row: Search Input on Left, Action Controls (Filters, Sort, Map) on Right */}
      <div className="flex flex-col lg:items-center lg:flex-row gap-y-2 justify-between flex-wrap py-1">
        <div
          className="flex-1 max-w-[30rem] pr-[3%] gap-x-2 md:gap-x-0 h-12 md:bg-white rounded-xl md:border md:border-[#EDE8E4] md:pl-2 md:pr-2 
         flex items-center justify-between text-left transition-colors shrink-0"
        >
          <div className="flex items-center w-full bg-white h-full rounded-[6.25rem] px-2 gap-x-3 overflow-hidden">
            <Search className="md:w-5 md:h-5 h-4 w-4 text-gray-100 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search for real estate, builders, professionals..."
              className="md:text-[0.875rem] text-[0.750rem] h-full text-black tracking-[0.03em] py-3 truncate outline-none w-full placeholder:text-black/60"
            />
          </div>

          <div className="flex items-center bg-primary-brown text-white md:text-primary-brown md:bg-white rounded-[5.4348rem] p-[0.7065rem] gap-3 shrink-0">
            <div className="w-px h-4 hidden md:block bg-[#EDE8E4]" />
            <button
              type="button"
              onClick={() => {
                onAskAi?.();
                window.dispatchEvent(new CustomEvent("briksy:ai-ask", { detail: query.trim() }));
              }}
              className="flex items-center justify-center gap-2 px-0 md:px-2 h-full text-[0.875rem]"
            >
              <Sparkles className="w-4 h-4" />
              <p className="hidden md:flex"> Ask AI</p>
            </button>
          </div>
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
            className={`py-2 px-3 rounded-full hidden border md:flex items-center gap-2 transition-colors shrink-0 ${showMap
                ? "bg-[#342511] text-white border-[#342511]"
                : "bg-white text-[#342511] border-[#EDE8E4]"
              }`}
          >
            <MapIcon
              className={`w-5 h-5 ${showMap ? "invert brightness-0" : ""}`}
            />
            <span className="text-[0.875rem] mt-1">Show map</span>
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
