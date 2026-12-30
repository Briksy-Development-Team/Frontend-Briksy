import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useIsMobileApp } from "../../utils/platform";
import type { SortType } from "../../types/search";
import type { FilterTab } from "../../components/filter/filterTypes";
import Breadcrumb, { type BreadcrumbItem } from "../../components/nav/Breadcrumb";
import SearchToolbar from "./SearchToolbar";
import { SEARCH_CATEGORIES, CRUMBS, TAB_MAP, serviceSlugForLabel, agentTypeSlugForTab } from "../../constants/categories";
import { useAgentTypes, useServiceCategories } from "../../hooks/useTaxonomy";
import BrowseView from "./BrowseView";
import ResultsView from "./ResultsView";
import FullListView from "./FullListView";
import { useResultSearchParams } from "./useResultSearchParams";

type BrowseSection = "all" | "popular" | "newly";

const SORTS = ["featured", "newest", "oldest", "price-low", "price-high"];
const SEARCH_QUERY_KEYS = ["q", "search", "suburb"];

const SearchPage = () => {
  const isApp = useIsMobileApp();
  const [searchParams, setSearchParams] = useResultSearchParams();
  const [browseSection, setBrowseSection] = useState<BrowseSection>("all");
  const navigate = useNavigate();
  const outletCtx = useOutletContext<{ setMode?: (m: "collapsed" | "search" | "ai") => void } | null>();
  const { data: agentTypes = [] } = useAgentTypes();
  const { data: serviceCategories = [] } = useServiceCategories();

  const typeParam = searchParams.get("type");
  // Show the active search term regardless of which URL alias created it.
  const queryParam = SEARCH_QUERY_KEYS
    .map((key) => searchParams.get(key) || "")
    .find(Boolean) || "";
  const sortParam = searchParams.get("sort_by") ?? "";
  const sort = (SORTS.includes(sortParam) ? sortParam : "featured") as SortType;
  const showMap = searchParams.get("map") === "1";

  // ponytail: support direct shortcut types (buy, rent, sold) by mapping to real-estate + matching tab
  const isPropertyShortcut = typeParam === "buy" || typeParam === "rent" || typeParam === "sold";
  const resolvedType = isPropertyShortcut ? "real-estate" : typeParam;

  const activeCategoryId =
    SEARCH_CATEGORIES.find((c) => c.id === resolvedType)?.id ||
    (resolvedType !== "all" ? SEARCH_CATEGORIES.find((c) => c.resultType === resolvedType)?.id : undefined) ||
    "all";
  const baseCategory = SEARCH_CATEGORIES.find((c) => c.id === activeCategoryId) || SEARCH_CATEGORIES[0];
  // The API is the source of truth for professional services. Keep the static
  // list as a fast fallback while the taxonomy request is loading.
  const activeCategory = activeCategoryId === "agents" && agentTypes.length > 0
    ? {
      ...baseCategory,
      propTypes: [
        { id: "all", label: "All" },
        ...agentTypes.map((agentType) => ({
          id: agentType.slug,
          label: agentType.display_name || agentType.label || agentType.name,
        })),
      ],
    }
    : activeCategoryId === "traders" && serviceCategories.length > 0
    ? {
      ...baseCategory,
      propTypes: [
        { id: "all", label: "All" },
        ...serviceCategories.map((category) => ({ id: category.slug, label: category.label })),
      ],
    }
    : baseCategory;
  const resultType = activeCategory.resultType;
  const crumb = CRUMBS[activeCategoryId] ?? CRUMBS.all;

  const requestedTab = searchParams.get("tab") || (isPropertyShortcut ? typeParam : "");
  const rawTab = agentTypeSlugForTab(requestedTab) === "buyers-agent"
    ? "buyer"
    : agentTypeSlugForTab(requestedTab) === "real-estate-agent"
      ? "real-estate"
      : requestedTab;
  const categoryTab = activeCategory.propTypes.find((propType) =>
    propType.id === rawTab || propType.label.toLowerCase() === rawTab.toLowerCase()
  )?.label;
  const agentTypeTab = activeCategoryId === "agents"
    ? agentTypes.find((agentType) =>
      agentType.slug === rawTab || agentType.slug === agentTypeSlugForTab(requestedTab)
    )
    : undefined;
  const agentTypeLabel = agentTypeTab
    ? agentTypeTab.display_name || agentTypeTab.label || agentTypeTab.name
    : undefined;
  const dynamicTab = serviceCategories.find((category) =>
    category.slug === rawTab || category.label.toLowerCase() === rawTab.toLowerCase()
  )?.label;
  const tabParam = categoryTab ?? agentTypeLabel ?? dynamicTab ?? TAB_MAP[rawTab ?? ""] ?? null;
  const defaultTab = (activeCategory.propTypes[0]?.label as FilterTab) || null;
  // The URL is the single source of truth. Keeping a second local tab state
  // creates a race on slow deployments: the button can show the new tab while
  // child requests still read the previous query string.
  const activeTab = (tabParam ?? defaultTab) as FilterTab | null;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBrowseSection("all");
  }, [resultType]);

  const updateSearchParams = (mutate: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams);
    mutate(next);
    setSearchParams(next);
  };

  const handleTabChange = (tab: FilterTab | null) => {
    updateSearchParams((next) => {
      ["page", "intent", "purpose", "transaction_status", "service_slug", "auction_only"].forEach((k) => next.delete(k));
      next.set("type", activeCategoryId);

      if (!tab) {
        next.delete("tab");
        return;
      }

      const serviceCategory = serviceCategories.find((category) => category.label === tab);
      const agentType = agentTypes.find((type) =>
        [type.display_name, type.label, type.name].filter(Boolean).some((label) => label?.toLowerCase() === tab.toLowerCase())
      );
      next.set(
        "tab",
        agentType?.slug || serviceCategory?.slug || Object.keys(TAB_MAP).find((key) => TAB_MAP[key] === tab) || tab.toLowerCase(),
      );

      if (tab === "Buy") next.set("purpose", "sell");
      else if (tab === "Rent" || tab === "Lease") next.set("purpose", "rent");

      if (["real-estate", "commercial"].includes(activeCategoryId) && ["Sold", "Lease", "Leased"].includes(tab)) {
        next.set("transaction_status", tab.toUpperCase());
      }

      if (activeCategoryId === "commercial" && tab === "Auction") {
        next.set("auction_only", "1");
      }

      const serviceSlug = serviceSlugForLabel(tab, serviceCategories);
      if (serviceSlug) next.set("service_slug", serviceSlug);
    });
  };

  const handleSortChange = (nextSort: SortType) => {
    updateSearchParams((next) => {
      next.set("sort_by", nextSort);
      next.delete("page");
    });
  };

  const handleToggleMap = () => {
    updateSearchParams((next) => {
      if (next.get("map") === "1") next.delete("map");
      else next.set("map", "1");
    });
  };

  const handleQueryChange = (q: string) => {
    updateSearchParams((next) => {
      next.set("type", activeCategoryId);
      next.delete("page");
      SEARCH_QUERY_KEYS.forEach((key) => next.delete(key));
      if (q.trim()) next.set("q", q);
    });
  };

  const sectionLabel = browseSection === "popular" ? "Popular" : "Newly Listed";
  // ponytail: href-only crumbs — no onClick state mutation, URL is source of truth
  const baseUrl = `/result?type=${activeCategoryId}`;
  const breadcrumbs: BreadcrumbItem[] = [{ label: "Home", href: "/" }];
  if (activeTab && activeTab !== "All") {
    const tabKey = Object.keys(TAB_MAP).find((k) => TAB_MAP[k] === activeTab) ?? activeTab.toLowerCase();
    breadcrumbs.push({ label: crumb, href: baseUrl });
    if (browseSection !== "all") {
      breadcrumbs.push({ label: activeTab, href: `${baseUrl}&tab=${tabKey}` }, { label: sectionLabel });
    } else {
      breadcrumbs.push({ label: activeTab });
    }
  } else if (browseSection !== "all") {
    const noun = crumb.split(" ").pop() || "Results";
    breadcrumbs.push({ label: crumb, href: baseUrl }, { label: `${sectionLabel} ${noun}` });
  } else {
    breadcrumbs.push({ label: crumb });
  }

  let content;
  if (browseSection !== "all") {
    content = <FullListView resultType={resultType} section={browseSection} tab={activeTab} />;
  } else if ((activeTab && activeTab !== "All") || showMap) {
    content = <ResultsView resultType={resultType} selectedSub={activeTab || ""} showMap={showMap} onViewMore={setBrowseSection} />;
  } else {
    content = <BrowseView resultType={resultType} onViewMore={setBrowseSection} />;
  }

  return (
    <div className={`min-h-screen pb-16 font-helvetica ${isApp ? "pt-2" : "pt-20 md:pt-24"}`}>
      {isApp && (
        <div className="flex items-center justify-between px-4 pt-1 pb-3">
          <p className="text-xl font-medium text-primary-brown">Search</p>

          <button
            type="button"
            onClick={() => navigate("/notification")}
            className="relative w-10 h-10 rounded-full bg-white border border-primary-brown/10 flex items-center justify-center text-primary-brown hover:bg-primary-brown/10 active:scale-95 transition-all cursor-pointer shadow-sm"
            aria-label="Notifications"
          >
            <Bell size={19} />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-flame ring-2 ring-white" />
          </button>
        </div>
      )}
      <div className="mx-auto w-full max-w-[1920px] pl-[3%] pt-6 md:px-[3%] space-y-4">
        <Breadcrumb items={breadcrumbs} />
        <SearchToolbar
          activeCategoryId={activeCategoryId}
          propTypes={activeCategory.propTypes}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          sort={sort}
          onSortChange={handleSortChange}
          showMap={showMap}
          onToggleMap={handleToggleMap}
          query={queryParam}
          onQueryChange={handleQueryChange}
          onAskAi={() => outletCtx?.setMode?.("ai")}
        />
        <div className="mt-3 flex flex-col">{content}</div>
      </div>
    </div>
  );
};

export default SearchPage;
