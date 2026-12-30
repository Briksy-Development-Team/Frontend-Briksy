import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import FilterPanel from "./panels/FilterPanel";
// import { getFieldsForMode } from "./filterConfig";
import type { FilterMode } from "./filterConfig";
import { PROPERTY_TAB_PARAMS } from "./selectedFilterHelpers";
import { SEARCH_CATEGORIES, SEARCH_TAB_CATEGORIES, serviceSlugForLabel } from "../../constants/categories";
import { useAgentTypes } from "../../hooks/useTaxonomy";

const FILTER_PARAM_KEYS: Record<string, string> = {
  keyword: "q",
  priceMin: "min_price",
  priceMax: "max_price",
  carSpaces: "car_spaces",
  landSizeMin: "min_land_size",
  landSizeMax: "max_land_size",
  propertyTypes: "property_types",
  showPriceOnly: "has_price",
};

const scalarFilterKeys = new Set(["bedrooms", "bathrooms", "carSpaces"]);

const normalizeScalarFilterValue = (key: string, value: unknown) => {
  if (scalarFilterKeys.has(key) && typeof value === "string" && value.endsWith("+")) {
    return value.slice(0, -1);
  }
  return value;
};

type FilterProps = {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: FilterMode;
  category?: string;
  initialValues?: Record<string, unknown>;
  onApply?: (values: Record<string, unknown>, activeTab?: string) => void;
};

const getVisibleTabs = () => {
  return SEARCH_TAB_CATEGORIES.map(c => ({
    label: c.label,
    value: c.id
  }));
};

const Filter = ({
  isOpen,
  onClose,
  initialTab,
  category = "buy",
  initialValues,
  onApply,
}: FilterProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: agentTypes = [] } = useAgentTypes();
  const visibleTabs = getVisibleTabs();
  const [activeTab, setActiveTab] = useState<string>(category);
  const tabsScrollRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [currentValues, setCurrentValues] = useState<Record<string, any>>({});

  useEffect(() => {
    const btn = tabRefs.current[activeTab];
    const container = tabsScrollRef.current;
    if (!btn || !container) return;
    const btnLeft = btn.offsetLeft;
    const btnRight = btnLeft + btn.offsetWidth;
    const containerLeft = container.scrollLeft;
    const containerRight = containerLeft + container.offsetWidth;
    if (btnLeft < containerLeft + 16) container.scrollTo({ left: btnLeft - 16, behavior: "smooth" });
    else if (btnRight > containerRight - 16) container.scrollTo({ left: btnRight - container.offsetWidth + 16, behavior: "smooth" });
  }, [activeTab]);

  useEffect(() => {
    if (!isOpen) return;
    const initialLower = (initialTab || "").toLowerCase();
    if (category === "real-estate" || category === "buy" || category === "rent" || category === "sold") {
      if (initialLower === "rent" || category === "rent") setActiveTab("rent");
      else if (initialLower === "sold" || category === "sold") setActiveTab("sold");
      else setActiveTab("buy");
    } else if (category && category !== "all" && category !== "address") {
      setActiveTab(category);
    } else {
      setActiveTab("buy");
    }
  }, [isOpen, category, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const params = new URLSearchParams(location.search);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const initial: Record<string, any> = {};
    params.forEach((val, key) => {
      const cleanKey = key.replace(/\[\]$/, "");
      const allVals = params.getAll(key);
      if (allVals.length > 1 || key.endsWith("[]")) {
        initial[cleanKey] = allVals;
      } else {
        initial[cleanKey] = val;
      }
    });

    // Handle initializing propertyFor from URL tab param or initialTab prop (for agents, traders, commercial)
    const isPropertyTab = activeTab === "buy" || activeTab === "rent" || activeTab === "sold";
    if (!isPropertyTab) {
      const tabParam = params.get("tab");
      if (tabParam) {
        const staticConfig = SEARCH_CATEGORIES.find(c => c.id === activeTab);
        const catConfig = activeTab === "agents" && agentTypes.length > 0
          ? {
            ...staticConfig,
            propTypes: [
              { id: "all", label: "All" },
              ...agentTypes.map((agentType) => ({
                id: agentType.slug,
                label: agentType.display_name || agentType.label || agentType.name,
              })),
            ],
          }
          : staticConfig;
        const match = catConfig?.propTypes.find(p => p.id.toLowerCase() === tabParam.toLowerCase() || p.label.toLowerCase() === tabParam.toLowerCase());
        if (match) initial.propertyFor = match.id;
      } else if (initialTab) {
        initial.propertyFor = initialTab.toLowerCase();
      }
    }

    if (initial.property_types && !initial.propertyTypes) {
      initial.propertyTypes = initial.property_types;
    }

    if (initialValues) {
      setCurrentValues(initialValues);
      return;
    }
    setCurrentValues(initial);
  }, [isOpen, location.search, activeTab, initialTab, initialValues, agentTypes]);

  // Handle locking body scroll when modal is open
  useEffect(() => {
    if (!isOpen) return;
    const scrollY = window.scrollY;
    const body = document.body;
    Object.assign(body.style, { position: "fixed", top: `-${scrollY}px`, left: "0", right: "0", width: "100%", overflow: "hidden" });
    return () => {
      Object.assign(body.style, { position: "", top: "", left: "", right: "", width: "", overflow: "" });
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  const handleClear = () => {
    setCurrentValues({});
    if (onApply) onApply({}, activeTab);
    else navigate(`${location.pathname}`, { replace: true });
  };

  const handleApply = () => {
    if (onApply) {
      onApply(currentValues, activeTab);
      onClose();
      return;
    }
    const params = new URLSearchParams();
    const isPropertyTab = activeTab === "buy" || activeTab === "rent" || activeTab === "sold";
    const targetType = isPropertyTab ? "real-estate" : activeTab;
    const staticCategoryConfig = SEARCH_CATEGORIES.find((category) => category.id === targetType);
    const categoryConfig = targetType === "agents" && agentTypes.length > 0
      ? {
        ...staticCategoryConfig,
        propTypes: [
          { id: "all", label: "All" },
          ...agentTypes.map((agentType) => ({
            id: agentType.slug,
            label: agentType.display_name || agentType.label || agentType.name,
          })),
        ],
      }
      : staticCategoryConfig;

    params.set("page", "1");
    params.set("type", targetType);

    if (isPropertyTab) {
      params.set("tab", activeTab);
      if (PROPERTY_TAB_PARAMS[activeTab]) params.set(...PROPERTY_TAB_PARAMS[activeTab]);
    } else {
      // Extract propertyFor from currentValues if it's there
      const selectedPropType = currentValues.propertyFor;

      if (selectedPropType && selectedPropType !== "all" && selectedPropType.length > 0) {
        const propTypeValue = String(Array.isArray(selectedPropType) ? selectedPropType[0] : selectedPropType);
        params.set("tab", propTypeValue.toLowerCase());
        if (propTypeValue.toLowerCase() === "buy") params.set("purpose", "sell");
        if (propTypeValue.toLowerCase() === "rent") params.set("purpose", "rent");

        const serviceLabel = categoryConfig?.propTypes.find((propType) =>
          propType.id.toLowerCase() === propTypeValue.toLowerCase() ||
          propType.label.toLowerCase() === propTypeValue.toLowerCase(),
        )?.label;
        const serviceSlug = serviceSlugForLabel(serviceLabel || propTypeValue);
        if (serviceSlug) params.set("service_slug", serviceSlug);

        if (activeTab === "commercial" && ["buy", "lease", "sold", "leased"].includes(propTypeValue.toLowerCase())) {
          params.set("transaction_status", propTypeValue.toUpperCase());
        }
      } else if (categoryConfig && categoryConfig.propTypes.length > 0) {
        params.set("tab", "all");
      }
    }

    Object.entries(currentValues).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "" || key === "propertyFor") return;
      const paramKey = FILTER_PARAM_KEYS[key] || key;
      if (Array.isArray(value)) {
        const values = value.filter((v) => v !== "any" && v !== "");
        if (values.length > 0) {
          if (scalarFilterKeys.has(key)) {
            params.set(paramKey, String(normalizeScalarFilterValue(key, values[0])));
          } else {
            values.forEach(v => params.append(`${paramKey}[]`, String(v)));
          }
        }
      } else {
        if (key === "showPriceOnly") {
          if (value) params.set(paramKey, "1");
        } else if (key === "keyword" && String(value).trim()) {
          params.set(paramKey, String(value).trim());
        } else {
          params.set(paramKey, String(value));
        }
      }
    });

    navigate(`/result?${params.toString()}`);
    onClose();
  };

  const handleTabsWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY === 0) return;
    e.currentTarget.scrollLeft += e.deltaY;
    e.preventDefault();
  };

  const handleTabChange = (newTab: string) => {
    if (newTab !== activeTab) {
      setActiveTab(newTab);
      setCurrentValues(prev => {
        const next = { ...prev };
        delete next.propertyFor;
        return next;
      });
    }
  };

  const modalWidthClass = "md:w-[90vw] lg:w-[75vw] xl:w-[65vw] max-w-6xl";

  const panel = (
    <>
      <div
        className={`fixed inset-0 z-[99998] bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
        onClick={onClose}
      />
      <div
        className={`fixed z-[99999] flex flex-col overflow-hidden bg-white shadow-2xl transition-all duration-300 ease-out
          bottom-0 left-0 right-0 h-[92vh] rounded-t-3xl
          md:bottom-auto md:left-1/2 md:right-auto md:top-1/2 md:h-[85vh] ${modalWidthClass}
          md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl
          ${isOpen ? "translate-y-0 md:opacity-100 md:scale-100" : "translate-y-full md:opacity-0 md:scale-95 md:pointer-events-none"}`}
      >
        <div className="px-6 pt-5 pb-4">
          <button onClick={onClose} className="p-1 -ml-1 text-gray-500 transition hover:text-gray-900 mb-2 block">
            <X size={24} strokeWidth={1.5} />
          </button>
          <h2 className="text-[22px] font-semibold text-charcoal">Filters</h2>
        </div>

        <div
          ref={tabsScrollRef}
          className="flex w-full shrink-0 overflow-x-auto gap-3 pb-3 mx-4 scrollbar-hide"
          style={{ scrollBehavior: "smooth" }}
          onWheel={handleTabsWheel}
        >
          {visibleTabs.map((tab) => (
            <button
              key={tab.value}
              ref={(el) => { tabRefs.current[tab.value] = el; }}
              type="button"
              onClick={() => handleTabChange(tab.value)}
              className={`shrink-0 border-2 rounded-xl cursor-pointer px-6 sm:px-8 md:px-8 xl:px-14 py-2 text-sm font-medium transition-all ${activeTab === tab.value ? "bg-espresso text-white border-espresso" : "border-border-oat hover:text-gray-700"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          className="flex-1 overflow-y-auto md:overflow-hidden overscroll-contain px-6 py-6"
          style={{ touchAction: "pan-y", WebkitOverflowScrolling: "touch" } as React.CSSProperties}
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
        >
          <FilterPanel key={activeTab} mode={activeTab} values={currentValues} onChange={setCurrentValues} />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-sand px-6 py-4">
          <button onClick={handleClear} className="rounded-[20px] border border-silver-muted px-6 py-2.5 text-[14px] font-medium text-charcoal transition-colors hover:bg-gray-50">
            Clear filter
          </button>
          <button onClick={handleApply} className="rounded-[20px] bg-espresso px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-espresso-hover">
            {onApply ? "Apply filters" : "Show results"}
          </button>
        </div>
      </div>
    </>
  );

  return createPortal(panel, document.body);
};

export default Filter;
