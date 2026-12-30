import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { fetchBillingAddonsApi, purchaseBillingAddonsApi } from "../../services/features/billing/billing.api";
import type { Addon, BillingCheckoutAddonSelection } from "../../services/features/billing/billing.types";
import { useAuth } from "../../modules/auth";
import "./AddonPurchasePage.css";

const priceFor = (addon: Addon) =>
  addon.pricing_type === "yearly"
    ? addon.yearly_price
    : addon.pricing_type === "one_time"
      ? addon.one_time_price
      : addon.monthly_price;

const unitFor = (addon: Addon) =>
  addon.pricing_type === "one_time" ? "once" : addon.pricing_type === "yearly" ? "year" : "month";

const defaultDuration = (addon: Addon): number | undefined => {
  if (addon.pricing_type === "monthly") return 1;
  if (addon.pricing_type === "yearly") return 12;
  return undefined;
};

const TAG_MAP: Array<[RegExp, string]> = [
  [/exclusive|featured/i, "Featured"],
  [/propert(y|ies)|listing|capacity/i, "Capacity"],
  [/employee|staff|team|seat|support/i, "Team"],
  [/map|tour|3d|brand|white|portal|discovery/i, "Discovery"],
  [/ai|smart|sms|crm|sync|auto/i, "Automation"],
  [/analytic|insight|market|report/i, "Analytics"],
];

const tagFor = (addon: Addon) => {
  const key = `${addon.slug} ${addon.feature_key} ${addon.name}`;
  return TAG_MAP.find(([re]) => re.test(key))?.[1] ?? "Discovery";
};

const TAG_DOT_COLORS: Record<string, string> = {
  Featured: "#d94f2b",
  Capacity: "#2b5cab",
  Team: "#1f7a4c",
  Discovery: "#9e6514",
  Automation: "#6d4aff",
  Analytics: "#0e7490",
};

const bulletsFor = (addon: Addon, tag: string): string[] => {
  if (tag === "Featured") {
    return ["Priority placement above listings", "Official Briksy Exclusive tag", "Higher buyer & service visibility"];
  }
  if (tag === "Capacity") {
    return ["Additional active property slots", "Full map & list visibility", "Instant activation"];
  }
  if (tag === "Team") {
    return ["Custom role permissions", "Shared lead inbox routing", "Individual activity audit"];
  }
  return [
    addon.pricing_type === "one_time" ? "One-time activation" : "Flexible monthly billing",
    "Instant workspace activation",
    "Cancel anytime",
  ];
};

const iconFor = (addon: Addon) => {
  const k = `${addon.slug} ${addon.feature_key} ${addon.name}`.toLowerCase();
  if (k.includes("exclusive")) {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" /></svg>;
  }
  if (k.includes("employee") || k.includes("staff")) {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></svg>;
  }
  if (k.includes("map")) {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" /></svg>;
  }
  if (k.includes("ai")) {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" /></svg>;
  }
  if (k.includes("support")) {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 18v-6a9 9 0 0 1 18 0v6" /><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" /></svg>;
  }
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 12h6M12 9v6" /></svg>;
};

const CheckIcon = () => (
  <span
    className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
    style={{ width: 16, height: 16, background: "#1f7a4c", color: "#ffffff" }}
  >
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  </span>
);

const AddonPurchasePage = () => {
  const { entitlements } = useAuth();
  const [addons, setAddons] = useState<Addon[]>([]);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchBillingAddonsApi()
      .then((list) => setAddons(Array.isArray(list) ? list : []))
      .catch(() => setError("Unable to load add-ons."))
      .finally(() => setLoading(false));
  }, []);

  const popularAddons = useMemo(() => {
    const featured = addons.find((a) => tagFor(a) === "Featured");
    const others = addons.filter((a) => a.id !== featured?.id);
    if (!featured) return addons.slice(0, 3);
    const left = others[0];
    const right = others[1];
    return [left, featured, right].filter((x): x is Addon => Boolean(x));
  }, [addons]);

  const popularIds = useMemo(() => new Set(popularAddons.map((a) => a.id)), [popularAddons]);

  const catalogSource = useMemo(() => {
    const rest = addons.filter((a) => !popularIds.has(a.id));
    return rest.length >= 3 ? rest : addons;
  }, [addons, popularIds]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(catalogSource.map(tagFor)));
    return ["All", ...unique];
  }, [catalogSource]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalogSource.filter((addon) => {
      if (activeCategory !== "All" && tagFor(addon) !== activeCategory) return false;
      if (!q) return true;
      return `${addon.name} ${addon.description ?? ""} ${tagFor(addon)}`.toLowerCase().includes(q);
    });
  }, [activeCategory, catalogSource, search]);

  const visibleCatalog = showAll ? filteredCatalog : filteredCatalog.slice(0, 9);
  const selectedAddons = useMemo(() => addons.filter((addon) => (selected[addon.id] ?? 0) > 0), [addons, selected]);
  const addonTotal = selectedAddons.reduce((sum, addon) => sum + (priceFor(addon) ?? 0) * (selected[addon.id] ?? 0), 0);
  const planName = entitlements?.plan?.name ? `${entitlements.plan.name} Plan` : "Current Plan";
  const planBase = Number(entitlements?.plan?.monthly_price ?? 0);
  const newTotal = planBase > 0 ? planBase + addonTotal : addonTotal;

  const toggleAddon = (id: string) => {
    setSelected((prev) => ({ ...prev, [id]: prev[id] ? 0 : 1 }));
  };

  const purchase = async () => {
    setPurchasing(true);
    setError(null);
    try {
      const payload: BillingCheckoutAddonSelection[] = selectedAddons.map((addon) => ({
        addon_id: addon.id,
        quantity: selected[addon.id],
        duration_months: defaultDuration(addon),
      }));
      const response = await purchaseBillingAddonsApi(payload);
      if (response.checkout_url) window.location.href = response.checkout_url;
      else setMessage("Your add-ons have been added to your subscription.");
    } catch {
      setError("Unable to purchase the selected add-ons. Please try again.");
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="briksy-addon-page pb-16">
      <Content>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-4 mb-6">
          <div>
            <div className="fw-semibold text-uppercase mb-1" style={{ fontSize: 10.5, letterSpacing: "0.08em", color: "#d94f2b" }}>
              Briksy Subscription Extras
            </div>
            <h1 className="fw-semibold mb-1" style={{ fontSize: 24, color: "#1f160d", letterSpacing: "-0.3px" }}>
              Unlock More Benefits
            </h1>
            <p className="mb-0" style={{ fontSize: 13, color: "#7a6b5d" }}>
              Get more from your Briksy subscription with powerful extras.
            </p>
          </div>

          <div
            className="d-flex align-items-center gap-2"
            style={{
              background: "#ffffff",
              border: "1px solid #e6ddd2",
              borderRadius: 999,
              height: 38,
              width: 260,
              maxWidth: "100%",
              padding: "0 14px",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8c7d6e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search add-ons..."
              className="border-0 bg-transparent w-100"
              style={{ outline: "none", fontSize: 13, color: "#1f160d" }}
            />
          </div>
        </div>

        {error ? <div className="alert alert-danger mb-4">{error}</div> : null}
        {message ? <div className="alert alert-success mb-4">{message}</div> : null}
        {loading ? <div className="py-6" style={{ color: "#7a6b5d" }}>Loading add-ons...</div> : null}

        {!loading && addons.length === 0 ? (
          <div className="briksy-addon-summary p-6" style={{ color: "#6B543E" }}>
            No add-ons are currently available.
          </div>
        ) : null}

        {!loading && addons.length > 0 && (
          <>
            {/* Most Popular Add-Ons */}
            {popularAddons.length > 0 && !search.trim() && (
              <div className="mb-7">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="fw-semibold" style={{ fontSize: 14, color: "#1f160d" }}>
                    Most Popular Add-Ons
                  </span>
                  <span style={{ fontSize: 12, color: "#7a6b5d" }}>Top {popularAddons.length} recommended</span>
                </div>

                <div className="row g-4 align-items-stretch">
                  {popularAddons.map((addon, idx) => {
                    const tag = tagFor(addon);
                    const isDark = tag === "Featured" || (popularAddons.length === 3 && idx === 1 && !popularAddons.some((a) => tagFor(a) === "Featured"));
                    const qty = selected[addon.id] ?? 0;
                    const included = Boolean(addon.feature_key && entitlements?.features?.[addon.feature_key]?.enabled);
                    const bullets = bulletsFor(addon, tag);

                    return (
                      <div key={addon.id} className="col-lg-4 col-md-6 col-12">
                        <div
                          className="h-100 d-flex flex-column"
                          style={{
                            background: isDark ? "#2e2214" : "#ffffff",
                            color: isDark ? "#ffffff" : "#1f160d",
                            border: isDark ? "1px solid #2e2214" : qty > 0 ? "1.5px solid #2e2214" : "1px solid #e6ddd2",
                            borderRadius: 16,
                            padding: "20px 22px",
                            boxShadow: isDark ? "0 14px 32px rgba(31, 22, 13, 0.16)" : undefined,
                          }}
                        >
                          <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                            <h4 className="fw-semibold mb-0" style={{ fontSize: 16, color: isDark ? "#ffffff" : "#1f160d" }}>
                              {addon.name}
                            </h4>
                            <span
                              className="d-inline-flex align-items-center gap-1 fw-semibold flex-shrink-0"
                              style={{
                                background: isDark ? "#ffffff" : "#faf7f2",
                                color: "#1f160d",
                                border: isDark ? "none" : "1px solid #e6ddd2",
                                borderRadius: 999,
                                padding: "3px 10px",
                                fontSize: 11,
                              }}
                            >
                              <span>{tag}</span>
                              <span style={{ width: 6, height: 6, borderRadius: "50%", background: TAG_DOT_COLORS[tag] ?? "#2b5cab" }} />
                            </span>
                          </div>

                          <div className="d-flex align-items-baseline gap-1 mb-2">
                            <span className="fw-semibold" style={{ fontSize: 28, letterSpacing: "-0.5px" }}>
                              {addon.currency} {priceFor(addon) ?? 0}
                            </span>
                            <span style={{ fontSize: 12.5, color: isDark ? "rgba(255,255,255,0.72)" : "#7a6b5d" }}>
                              /{unitFor(addon)}
                            </span>
                          </div>

                          <p className="mb-4" style={{ fontSize: 12.5, lineHeight: 1.5, color: isDark ? "rgba(255,255,255,0.76)" : "#6b5a48", minHeight: 38 }}>
                            {addon.description || "Extend your Briksy subscription with this feature."}
                          </p>

                          <ul className="list-unstyled d-flex flex-column gap-2 mb-5 flex-grow-1">
                            {bullets.map((b) => (
                              <li key={b} className="d-flex align-items-center gap-2" style={{ fontSize: 12.5, color: isDark ? "rgba(255,255,255,0.9)" : "#3d3024" }}>
                                <CheckIcon />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>

                          {included ? (
                            <button
                              type="button"
                              disabled
                              className="w-100 border-0 fw-semibold"
                              style={{
                                background: isDark ? "#ffffff" : "#f3eee6",
                                color: "#1f160d",
                                borderRadius: 999,
                                padding: "9px 14px",
                                fontSize: 12.5,
                              }}
                            >
                              Included in Subscription
                            </button>
                          ) : qty > 0 ? (
                            <div className="d-flex align-items-center justify-content-between gap-2">
                              <div className="d-flex align-items-center gap-2">
                                <button type="button" className="briksy-addon-step-btn" onClick={() => setSelected((c) => ({ ...c, [addon.id]: Math.max(0, qty - 1) }))}>−</button>
                                <span className="fw-semibold px-2">{qty}</span>
                                <button type="button" className="briksy-addon-step-btn" onClick={() => setSelected((c) => ({ ...c, [addon.id]: qty + 1 }))}>+</button>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelected((c) => ({ ...c, [addon.id]: 0 }))}
                                style={{ background: "none", border: "none", color: isDark ? "#ffffff" : "#6b5a48", fontSize: 12.5, fontWeight: 500, cursor: "pointer" }}
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleAddon(addon.id)}
                              className="w-100 fw-semibold"
                              style={{
                                background: "#ffffff",
                                color: "#1f160d",
                                border: isDark ? "none" : "1px solid #dfd6ca",
                                borderRadius: 999,
                                padding: "9px 14px",
                                fontSize: 12.5,
                                cursor: "pointer",
                              }}
                            >
                              + Add to purchase
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Filter Tabs & View Toggle */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div
                className="d-inline-flex align-items-center flex-wrap"
                style={{ background: "#f3eee6", border: "1px solid #e6ddd2", borderRadius: 999, padding: 4, gap: 4 }}
              >
                {categories.map((cat) => {
                  const active = activeCategory === cat;
                  const label = cat === "All" ? `All (${catalogSource.length})` : cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className="border-0 fw-medium"
                      style={{
                        background: active ? "#2e2214" : "transparent",
                        color: active ? "#ffffff" : "#5c4e41",
                        borderRadius: 999,
                        padding: "5px 14px",
                        fontSize: 12.5,
                        cursor: "pointer",
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="d-flex align-items-center gap-3">
                <span style={{ fontSize: 12, color: "#7a6b5d" }}>
                  Showing {visibleCatalog.length} of {filteredCatalog.length}
                </span>
                <div
                  className="d-inline-flex align-items-center"
                  style={{ background: "#f3eee6", border: "1px solid #e6ddd2", borderRadius: 999, padding: 3, gap: 2 }}
                >
                  {(["grid", "list"] as const).map((mode) => {
                    const active = viewMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setViewMode(mode)}
                        aria-label={`${mode} view`}
                        className="border-0 d-inline-flex align-items-center justify-content-center rounded-circle"
                        style={{
                          width: 26,
                          height: 26,
                          background: active ? "#2e2214" : "transparent",
                          color: active ? "#ffffff" : "#5c4e41",
                          cursor: "pointer",
                        }}
                      >
                        {mode === "grid" ? (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
                        ) : (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Catalog Cards */}
            <div className="row g-3">
              {visibleCatalog.map((addon) => {
                const qty = selected[addon.id] ?? 0;
                const tag = tagFor(addon);
                const isOn = qty > 0;
                return (
                  <div key={addon.id} className={viewMode === "grid" ? "col-lg-4 col-md-6 col-12" : "col-12"}>
                    <div
                      className="h-100 d-flex flex-column justify-content-between"
                      style={{
                        background: "#ffffff",
                        border: isOn ? "1.5px solid #2e2214" : "1px solid #e6ddd2",
                        borderRadius: 14,
                        padding: "16px 18px",
                      }}
                    >
                      <div>
                        <div className="d-flex justify-content-between align-items-start gap-3 mb-2">
                          <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                            <span
                              className="d-inline-flex align-items-center justify-content-center flex-shrink-0"
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: 9,
                                background: "#faf7f2",
                                border: "1px solid #ece4da",
                                color: "#4a3d31",
                              }}
                            >
                              {iconFor(addon)}
                            </span>
                            <div style={{ minWidth: 0 }}>
                              <div className="fw-semibold text-truncate" style={{ fontSize: 13.5, color: "#1f160d" }}>
                                {addon.name}
                              </div>
                              <div style={{ fontSize: 11.5, color: "#7a6b5d" }}>{tag}</div>
                            </div>
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={isOn}
                            onClick={() => toggleAddon(addon.id)}
                            className="border-0 flex-shrink-0 d-inline-flex align-items-center"
                            style={{
                              width: 38,
                              height: 22,
                              borderRadius: 999,
                              background: isOn ? "#2e2214" : "#dfd7cc",
                              padding: 2,
                              cursor: "pointer",
                              transition: "background 0.16s ease",
                            }}
                          >
                            <span
                              style={{
                                width: 18,
                                height: 18,
                                borderRadius: "50%",
                                background: "#ffffff",
                                boxShadow: "0 1px 3px rgba(0,0,0,0.18)",
                                transform: isOn ? "translateX(16px)" : "translateX(0)",
                                transition: "transform 0.16s ease",
                              }}
                            />
                          </button>
                        </div>

                        <p className="mb-3" style={{ fontSize: 12.5, color: "#6b5a48", lineHeight: 1.45 }}>
                          {addon.description || "Extend your Briksy subscription with this feature."}
                        </p>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2">
                        <div>
                          <span className="fw-semibold" style={{ fontSize: 14, color: "#1f160d" }}>
                            {addon.currency} {priceFor(addon) ?? 0}
                          </span>{" "}
                          <span style={{ fontSize: 12, color: "#7a6b5d" }}>/{unitFor(addon)}</span>
                        </div>
                        {isOn ? (
                          <div className="d-flex align-items-center gap-2">
                            <button type="button" className="briksy-addon-step-btn" onClick={() => setSelected((c) => ({ ...c, [addon.id]: Math.max(0, qty - 1) }))}>−</button>
                            <span className="fw-semibold" style={{ fontSize: 12.5 }}>{qty}</span>
                            <button type="button" className="briksy-addon-step-btn" onClick={() => setSelected((c) => ({ ...c, [addon.id]: qty + 1 }))}>+</button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 11.5, color: "#8c7d6e" }}>Optional</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredCatalog.length > 9 && (
              <div className="text-center mt-5">
                <button
                  type="button"
                  onClick={() => setShowAll((p) => !p)}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #dfd6ca",
                    borderRadius: 999,
                    padding: "7px 18px",
                    fontSize: 12.5,
                    fontWeight: 500,
                    color: "#1f160d",
                    cursor: "pointer",
                  }}
                >
                  {showAll ? "Show fewer add-ons ⌃" : `Show all ${filteredCatalog.length} catalog add-ons ⌄`}
                </button>
              </div>
            )}
          </>
        )}
      </Content>

      {/* Floating Bottom Summary Bar */}
      {selectedAddons.length > 0 && (
        <div
          className="position-fixed start-50 translate-middle-x d-flex align-items-center justify-content-between gap-4 flex-wrap"
          style={{
            bottom: 20,
            zIndex: 1050,
            background: "#2e2214",
            color: "#ffffff",
            borderRadius: 999,
            padding: "9px 10px 9px 14px",
            boxShadow: "0 16px 40px rgba(31, 22, 13, 0.28)",
            maxWidth: "calc(100vw - 32px)",
          }}
        >
          <div className="d-flex align-items-center gap-3">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
              style={{ width: 30, height: 30, background: "#d94f2b", color: "#ffffff" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <line x1="7" y1="7" x2="7.01" y2="7" />
              </svg>
            </span>
            <div>
              <div className="fw-semibold" style={{ fontSize: 12.5 }}>
                {selectedAddons.length} add-on{selectedAddons.length === 1 ? "" : "s"} selected · {planName}
              </div>
              <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.72)" }}>
                + AUD {addonTotal} /mo{planBase > 0 ? ` · New total AUD ${newTotal.toLocaleString()} /mo` : ""}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              onClick={() => setSelected({})}
              className="border-0 bg-transparent p-0"
              style={{ fontSize: 12.5, color: "rgba(255,255,255,0.78)", cursor: "pointer" }}
            >
              Reset
            </button>
            <button
              type="button"
              disabled={purchasing}
              onClick={() => void purchase()}
              className="border-0 fw-semibold"
              style={{
                background: "#ffffff",
                color: "#1f160d",
                borderRadius: 999,
                padding: "8px 16px",
                fontSize: 12.5,
                cursor: "pointer",
              }}
            >
              {purchasing ? "Processing..." : "Add to Subscription →"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddonPurchasePage;
