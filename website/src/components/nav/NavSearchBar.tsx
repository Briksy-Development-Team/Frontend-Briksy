import { useState, useRef, useEffect, useCallback } from "react";
import { Search, SlidersHorizontal, Sparkles, ArrowUp } from "lucide-react";
import Filter from "../filter/Filter";
import { SelectedFilterChips } from "../filter/SelectedFilterChips";
import {
  buildFilterQueryParams,
  extractFilterChips,
  PROPERTY_TAB_PARAMS,
  removeFilterChipFromRecord,
} from "../filter/selectedFilterHelpers";
import { useNavigate } from "react-router-dom";
import BriksyMark from "../../assets/comunity/shieldtick.svg";

export const NavSearchButton = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} className="flex items-center justify-center rounded-[0.9375rem]" aria-label="Open search">
    <Search size={24} color="white" />
  </button>
);

export const SearchOverlay = ({ open, onClose, onAskAi }: { open: boolean; onClose: () => void; onAskAi?: () => void }) => {
  const [query, setQuery] = useState("");
  const [activeMode, setActiveMode] = useState<"search" | "ai">("search");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, unknown>>({});
  const filterChips = extractFilterChips(selectedFilters);
  const navigate = useNavigate();

  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const closeOverlay = useCallback(() => {
    setQuery("");
    setActiveMode("search");
    setFilterCategory(null);
    setSelectedFilters({});
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 180);
  }, [open]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (open && !filterOpen && !panelRef.current?.contains(e.target as Node)) closeOverlay();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, filterOpen, closeOverlay]);

  const submitSearch = () => {
    const q = query.trim();
    if (!q && filterChips.length === 0) return;
    if (activeMode === "ai") {
      closeOverlay();
      onAskAi?.();
      window.dispatchEvent(new CustomEvent("briksy:ai-ask", { detail: q }));
      return;
    }
    const params = new URLSearchParams();
    if (filterCategory) {
      const propParam = PROPERTY_TAB_PARAMS[filterCategory];
      params.set("type", propParam ? "real-estate" : filterCategory);
      if (propParam) {
        params.set("tab", filterCategory);
        params.set(...propParam);
      }
    }
    if (q) params.set("q", q);
    buildFilterQueryParams(selectedFilters, params);
    closeOverlay();
    navigate(`/result?${params.toString()}`);
  };

  return (
    <div className={`fixed inset-0 z-[999] flex items-center justify-center px-4 transition-colors duration-300 ease-out ${open ? "bg-black/40 pointer-events-auto" : "bg-transparent pointer-events-none"}`}>
      <div
        ref={panelRef}
        className="w-full max-w-[900px] rounded-[20px] bg-white p-4 sm:pt-6 sm:pr-3 sm:pb-3 sm:pl-6 shadow-xl origin-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: open ? "scale(1) translateY(0)" : "scale(0.94) translateY(8px)",
          opacity: open ? 1 : 0,
        }}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submitSearch()}
          placeholder="Electricians in Footscray VIC 3011"
          className="w-full bg-transparent text-[16px] leading-[28px] text-black placeholder:text-black/60 outline-none"
        />

        <SelectedFilterChips
          chips={filterChips}
          onRemove={(chip) => setSelectedFilters((prev) => removeFilterChipFromRecord(prev, chip))}
          className="pt-3"
        />

        <div className="mt-2 flex items-center justify-between gap-4">
          <img src={BriksyMark} alt="Briksy" className="h-[42px] w-auto shrink-0" />

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              tabIndex={activeMode === "search" ? 0 : -1}
              aria-hidden={activeMode !== "search"}
              className={`flex h-10 items-center justify-center overflow-hidden rounded-[4px] text-primary-brown transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                activeMode === "search"
                  ? "w-12 p-2 opacity-100 scale-100 shadow-[0_1px_2px_0_rgba(31,41,55,0.08)] hover:opacity-75"
                  : "w-0 p-0 -mr-3 opacity-0 scale-75 shadow-none pointer-events-none"
              }`}
              aria-label="Open filters"
            >
              <SlidersHorizontal size={22} className="shrink-0 rotate-90" />
            </button>

            <div className="relative grid grid-cols-2 items-center gap-1.5 rounded-full border border-stone-border p-1.5">
              <span
                aria-hidden="true"
                style={
                  activeMode === "ai"
                    ? {
                        background:
                          "linear-gradient(-45deg, rgba(198, 57, 12, 1) 0%, rgba(255, 144, 0, 1) 13%, rgba(198, 57, 12, 1) 92%)",
                      }
                    : undefined
                }
                className={`pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc(50%-9px)] rounded-[30px] border transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  activeMode === "ai"
                    ? "translate-x-0 border-stone-border"
                    : "translate-x-[calc(100%+6px)] border-transparent bg-primary-brown"
                }`}
              />
              <button
                type="button"
                onClick={() => setActiveMode("ai")}
                className={`relative z-10 flex items-center justify-center gap-1.5 rounded-[30px] px-3 py-2 text-[16px] leading-[24px] font-normal whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                  activeMode === "ai"
                    ? "text-white"
                    : "text-black/60 hover:text-primary-brown"
                }`}
              >
                <Sparkles size={20} />
                <span>Ask AI</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode("search")}
                className={`relative z-10 flex items-center justify-center gap-1.5 rounded-[30px] px-3 py-2 text-[16px] leading-[24px] font-normal whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                  activeMode === "search"
                    ? "text-cream"
                    : "text-black/60 hover:text-primary-brown"
                }`}
              >
                <Search size={20} />
                <span>Search</span>
              </button>
            </div>

            <button
              type="button"
              onClick={submitSearch}
              className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-primary-brown text-white transition-opacity hover:opacity-90 cursor-pointer"
              aria-label={activeMode === "ai" ? "Ask AI" : "Search"}
            >
              <ArrowUp size={24} />
            </button>
          </div>
        </div>
      </div>

      <Filter
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        category={filterCategory ?? "buy"}
        initialTab="Buy"
        initialValues={selectedFilters}
        onApply={(values, tab) => {
          setSelectedFilters(values);
          if (tab) setFilterCategory(tab);
        }}
      />
    </div>
  );
};
