import { useState, useRef, useEffect } from "react";
import { Search, SlidersHorizontal, Sparkles, ArrowUp } from "lucide-react";
import Filter from "../filter/Filter";
import { SelectedFilterChips } from "../filter/SelectedFilterChips";
import {
  buildFilterQueryParams,
  extractFilterChips,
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
  const [selectedFilters, setSelectedFilters] = useState<Record<string, unknown>>({});
  const filterChips = extractFilterChips(selectedFilters);
  const navigate = useNavigate();

  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const closeOverlay = () => {
    setQuery("");
    setActiveMode("search");
    setSelectedFilters({});
    onClose();
  };

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 180);
  }, [open]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (open && !filterOpen && !panelRef.current?.contains(e.target as Node)) closeOverlay();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, filterOpen]);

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
    if (q) params.set("q", q);
    buildFilterQueryParams(selectedFilters, params);
    closeOverlay();
    navigate(`/result?${params.toString()}`);
  };

  return (
    <div className={`fixed inset-0 z-[999] flex items-center justify-center px-4 transition-colors duration-300 ${open ? "bg-black/40 pointer-events-auto" : "bg-transparent pointer-events-none"}`}>
      <div
        ref={panelRef}
        className="w-full max-w-[980px] rounded-[24px] border border-[#EDE8E4] bg-white p-5 sm:p-6 shadow-xl origin-center transition-all duration-300"
        style={{ transform: open ? "scale(1)" : "scale(0.88)", opacity: open ? 1 : 0 }}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submitSearch()}
          placeholder="Electricians in Footscray VIC 3011"
          className="w-full bg-transparent text-[15px] text-[#342511] placeholder:text-[#8B6F54] outline-none"
        />

        <SelectedFilterChips
          chips={filterChips}
          onRemove={(chip) => setSelectedFilters((prev) => removeFilterChipFromRecord(prev, chip))}
          variant="tint"
          className="mt-3"
        />

        <div className="mt-6 flex items-center justify-between gap-3">
          <img src={BriksyMark} alt="Briksy" className="h-8 w-auto shrink-0" />

          <div className="flex items-center gap-3">
            {activeMode === "search" && (
              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                className="p-1.5 text-[#342511] rotate-90 hover:opacity-70 transition-opacity"
                aria-label="Open filters"
              >
                <SlidersHorizontal size={20} />
              </button>
            )}

            <div className="flex items-center rounded-full border border-[#EDE8E4] bg-white p-1">
              <button
                type="button"
                onClick={() => setActiveMode("ai")}
                className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  activeMode === "ai"
                    ? "bg-gradient-to-r from-[#DF4235] to-[#FF7A00] text-white shadow-sm"
                    : "text-[#6B543E] hover:text-[#342511]"
                }`}
              >
                <Sparkles size={15} />
                <span>Ask AI</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode("search")}
                className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  activeMode === "search"
                    ? "bg-[#342511] text-white"
                    : "text-[#6B543E] hover:text-[#342511]"
                }`}
              >
                <Search size={15} />
                <span>Search</span>
              </button>
            </div>

            <button
              type="button"
              onClick={submitSearch}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#342511] text-white transition-opacity hover:opacity-90"
              aria-label={activeMode === "ai" ? "Ask AI" : "Search"}
            >
              <ArrowUp size={18} />
            </button>
          </div>
        </div>
      </div>

      <Filter
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        initialTab="Buy"
        initialValues={selectedFilters}
      />
    </div>
  );
};
