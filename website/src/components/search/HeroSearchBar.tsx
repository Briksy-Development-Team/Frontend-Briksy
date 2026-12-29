import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  SlidersHorizontal,
  Sparkles,
  Search,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import Filter from "../filter/Filter";
import { SelectedFilterChips } from "../filter/SelectedFilterChips";
import {
  buildFilterQueryParams,
  extractFilterChips,
  removeFilterChipFromRecord,
} from "../filter/selectedFilterHelpers";
import { useScrollFade } from "./FloatingSearch";

import { SEARCH_TAB_CATEGORIES, type Category, type PropType } from "../../constants/categories";

type Mode = "collapsed" | "search" | "ai";
type Props = { mode: Mode; setMode: (m: Mode) => void };

// 4 rows × 40px + 12px padding
const LIST_MAX_HEIGHT = 172;

const HeroSearchBar = ({ mode, setMode }: Props) => {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(SEARCH_TAB_CATEGORIES[0]);
  const [propType, setPropType] = useState<PropType | undefined>(
    SEARCH_TAB_CATEGORIES[0].propTypes[0],
  );
  const [typeOpen, setTypeOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, unknown>>({});
  const filterChips = extractFilterChips(selectedFilters);

  const rootRef = useRef<HTMLDivElement>(null);
  const typeRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useScrollFade(rootRef, "out");

  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e instanceof MouseEvent && typeRef.current?.contains(e.target as Node)) return;
      setTypeOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  // One place to switch category (used by mobile + desktop)
  const selectCategory = (cat: Category) => {
    setSelected(cat);
    setPropType(cat.propTypes[0]); // undefined when the category has no types
    setTypeOpen(false);
  };

  const goToResults = (overridePropType?: PropType) => {
    if (mode === "ai") return;

    // Address search requires input
    if (selected.id === "address" && !query.trim()) return;

    const targetType = selected.defaultTab ? "real-estate" : selected.id;
    const params = new URLSearchParams({ type: targetType });

    if (query) {
      params.set(selected.id === "address" ? "location" : "q", query);
    }

    const activePropType = overridePropType || propType;
    if (selected.defaultTab) {
      params.set("tab", selected.defaultTab);
    } else if (activePropType && activePropType.id !== "all") {
      params.set("tab", activePropType.id);
    }
    buildFilterQueryParams(selectedFilters, params);

    navigate(`/result?${params.toString()}`);
  };

  // ── Category tabs (shared by mobile + desktop) ───────────────────────────────
  const tabs = (list: Category[], className: string) => (
    <div className="flex items-center gap-1 w-full">
      {list.map((cat) => (
        <button
          key={cat.id}
          type="button"
          onClick={() => selectCategory(cat)}
          className={`group flex-1 min-w-0 flex items-center justify-center rounded-xl font-medium whitespace-nowrap transition-all duration-200 ${className} ${selected.id === cat.id
            ? "bg-primary-bleach text-primary-brown shadow-sm"
            : "bg-transparent text-white hover:bg-white/10"
            }`}
        >
          <p>{cat.label}</p>
        </button>
      ))}
    </div>
  );

  // ── Type dropdown (fixed width, scrolls with wheel, shows 4 rows) ────────────
  const typeDropdown = propType && (
    <div ref={typeRef} className="relative shrink-0 w-[180px]">
      <button
        type="button"
        onClick={() => setTypeOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 text-slate-muted text-[15px] hover:text-primary-brown transition"
      >
        <span className="truncate">{propType.label}</span>
        <ChevronDown
          size={15}
          className={`shrink-0 transition-transform duration-200 ${typeOpen ? "rotate-180" : ""}`}
        />
      </button>

      {typeOpen && (
        <div className="absolute right-0 bottom-full mb-4 w-56 bg-white rounded-2xl shadow-xl border border-sand z-50 overflow-hidden">
          <div
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            style={{ maxHeight: LIST_MAX_HEIGHT }}
            className="overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin] [scrollbar-color:var(--color-scroll-thumb)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-scroll-thumb"
          >
            {selected.propTypes.map((pt) => {
              const active = propType.id === pt.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => {
                    setPropType(pt);
                    setTypeOpen(false);
                  }}
                  className={`flex w-full h-10 items-center justify-between rounded-lg px-3 text-[15px] transition-colors hover:bg-cream ${active
                    ? "bg-cream font-medium text-primary-brown"
                    : "text-gray-700"
                    }`}
                >
                  <span className="truncate">{pt.label}</span>
                  {active && <Check size={16} className="shrink-0 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  const openAi = () => {
    setMode("ai");
    window.dispatchEvent(new CustomEvent("briksy:ai-ask", { detail: query.trim() }));
  };

  // ── Desktop input row ────────────────────────────────────────────────────────
  const divider = <div className="w-px h-8 bg-sand shrink-0" />;
  const aiButtonColors =
    "bg-white border-[1.5px] border-ai-orange shadow-[inset_0_0_20px_rgba(245,86,32,0.4)] text-ai-orange hover:opacity-90 transition";

  const inputRow = (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 items-center bg-white border border-sand rounded-xl h-12 px-5 gap-3 shadow-sm">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && goToResults()}
          placeholder={selected.placeholder}
          className="flex-1 min-w-0 bg-transparent outline-none text-gray-700 placeholder:text-slate-muted text-base"
        />

        {selected.id !== "address" && (
          <>
            {divider}
            {typeDropdown && (
              <>
                {typeDropdown}
                {divider}
              </>
            )}
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="text-gray-500 hover:text-primary-brown transition p-1"
              aria-label="Open filters"
            >
              <SlidersHorizontal size={16} />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => goToResults()}
          aria-label="Search"
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-white hover:bg-primary-hover transition shrink-0"
        >
          <Search size={16} />
        </button>
      </div>

      {/* Ask AI — orange glow button */}
      <button
        type="button"
        onClick={openAi}
        className={`group flex shrink-0 items-center gap-2 px-4 py-2 rounded-full text-[15px] whitespace-nowrap hover:scale-105 ${aiButtonColors}`}
      >
        <Sparkles size={16} fill="currentColor" />
        <p>Ask AI</p>
      </button>
    </div>
  );

  useEffect(() => {
    const handleSelectTab = (e: Event) => {
      const targetId = (e as CustomEvent<{ categoryId: string }>).detail?.categoryId;
      const cat = SEARCH_TAB_CATEGORIES.find(
        (c) => c.id === targetId || (targetId === "real-estate" && c.id === "buy")
      );
      if (cat) selectCategory(cat);
    };
    window.addEventListener("briksy:select-hero-tab", handleSelectTab);
    return () => window.removeEventListener("briksy:select-hero-tab", handleSelectTab);
  }, []);

  const glass = "w-full rounded-2xl border border-white/10 bg-primary-brown/88 backdrop-blur-md shadow-lg overflow-visible";

  return (
    <div ref={rootRef} id="hero-search-bar" className="mx-auto w-full max-w-5xl relative">
      {/* ── Mobile layout (< md) ── */}
      <div className={`md:hidden ${glass}`}>
        <div className="px-3 pt-3 pb-2">
          {tabs(SEARCH_TAB_CATEGORIES.slice(0, 5), "py-1.5 text-xs px-1")}
        </div>

        <div className="pb-3 px-3 flex items-center gap-2">
          <div className="flex flex-1 min-w-0 items-center gap-2 bg-white border border-sand rounded-xl px-4 py-[10px] shadow-sm">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && goToResults()}
              placeholder={selected.placeholder}
              className="flex-1 min-w-0 bg-transparent outline-none text-gray-700 placeholder:text-gray-500 text-[15px]"
            />
            {selected.id !== "address" && (
              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                className="text-gray-500 hover:text-gray-800 transition"
                aria-label="Open filters"
              >
                <SlidersHorizontal size={16} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openAi}
            className={`flex shrink-0 items-center justify-center h-8 px-2 rounded-3xl font-medium ${aiButtonColors}`}
            aria-label="AI search"
          >
            <Sparkles size={14} fill="currentColor" />
          </button>
        </div>

        <SelectedFilterChips
          chips={filterChips}
          onRemove={(chip) => setSelectedFilters((prev) => removeFilterChipFromRecord(prev, chip))}
          className="px-3 pb-3"
        />
      </div>

      {/* ── Desktop layout (≥ md) ── */}
      <div className={`hidden md:block ${glass}`}>
        <div className="px-3 pt-3 pb-2">{tabs(SEARCH_TAB_CATEGORIES, "py-2 text-[0.9rem]")}</div>
        <div className="px-3 pb-3">{inputRow}</div>
        <SelectedFilterChips
          chips={filterChips}
          onRemove={(chip) => setSelectedFilters((prev) => removeFilterChipFromRecord(prev, chip))}
          className="px-3 pb-3"
        />
      </div>

      <Filter
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        category={selected.defaultTab ? "real-estate" : selected.id}
        initialTab={selected.defaultTab ? selected.label : (propType?.label || "All")}
        initialValues={selectedFilters}
        onApply={(values, tab) => {
          setSelectedFilters(values);
          if (tab) {
            const matched = SEARCH_TAB_CATEGORIES.find((c) => c.id === tab);
            if (matched) selectCategory(matched);
          }
        }}
      />
    </div>
  );
};

export default HeroSearchBar;