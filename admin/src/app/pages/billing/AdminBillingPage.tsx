import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import {
  createBillingCheckoutApi,
  fetchBillingAddonsApi,
  fetchBillingCurrentSubscriptionApi,
  fetchBillingPlansApi,
} from "../../services/features/billing/billing.api";
import type {
  Addon,
  BillingCheckoutAddonSelection,
  BillingCycle,
  CompanySubscription,
  SubscriptionPlanBilling,
} from "../../services/features/billing/billing.types";
import { SubscriptionList } from "../../modules/SubscriptionList/SubscriptionList";
import type { Plan } from "../../services/features/subscriptions/plan.types";
import { useAuth } from "../../modules/auth";

type UsageMetric = {
  label: string;
  used: number;
  limit: number;
  unitLeft: string;
};

export default function AdminBillingPage() {
  const { entitlements } = useAuth();
  const [current, setCurrent] = useState<CompanySubscription | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlanBilling[]>([]);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [addonQuantities, setAddonQuantities] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Side Panel Drawer States
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"details" | "addons">("details");

  useEffect(() => {
    void Promise.all([
      fetchBillingCurrentSubscriptionApi(),
      fetchBillingPlansApi(),
      fetchBillingAddonsApi(),
    ]).then(([subscription, planList, addonList]) => {
      setCurrent(subscription);
      setPlans(planList);
      setAddons(addonList);
      setSelectedPlanId(planList[0]?.id ?? "");
      setSelectedAddonIds([]);
      setAddonQuantities({});
      setLoading(false);
    });
  }, []);

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlanId(plan.id);
    setIsPanelOpen(true);
  };

  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId) ?? null;
  const usageMetrics = useMemo<UsageMetric[]>(() => {
    const limits = entitlements?.limits ?? {};
    const numLimit = (keys: string[], fallback: number) => {
      for (const k of keys) {
        const v = limits[k];
        if (typeof v === "number" && v > 0) return v;
      }
      return fallback;
    };
    const propLimit = numLimit(["properties", "property_listings", "listings"], 200);
    const teamLimit = numLimit(["staff", "team_members", "seats", "users"], 15);
    const promoLimit = numLimit(["promo_offers", "featured_listings", "promotions"], 4);
    const mediaLimit = numLimit(["images", "media_assets", "photos"], 50);
    // ponytail: Dummy consumed counts until billing usage-metrics API is exposed on entitlements.
    return [
      { label: "Property Listings", used: Math.min(propLimit, Math.round(propLimit * 0.84)), limit: propLimit, unitLeft: "left" },
      { label: "Team Members", used: Math.min(teamLimit, Math.round(teamLimit * 0.8)), limit: teamLimit, unitLeft: "seats left" },
      { label: "Promo Offers", used: Math.min(promoLimit, Math.max(1, Math.round(promoLimit * 0.75))), limit: promoLimit, unitLeft: promoLimit - Math.round(promoLimit * 0.75) === 1 ? "slot left" : "slots left" },
      { label: "Media Assets", used: Math.min(mediaLimit, Math.round(mediaLimit * 0.64)), limit: mediaLimit, unitLeft: "left" },
    ];
  }, [entitlements?.limits]);

  const usageResetDate = useMemo(() => {
    const raw = current?.current_period_end ?? entitlements?.subscription?.current_period_end;
    if (!raw) return "Jan 15, 2027";
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? "Jan 15, 2027" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }, [current?.current_period_end, entitlements?.subscription?.current_period_end]);
  const catalogPlans = useMemo<Plan[]>(
    () => plans.map((plan) => ({
      ...plan,
      price: plan.price ?? plan.monthly_price ?? 0,
      popular: Boolean(plan.popular),
      features: plan.features ?? [],
      is_current: current?.status === "active" && current.plan?.id === plan.id,
    })),
    [current, plans],
  );
  const selectedAddons = addons.filter((addon) => selectedAddonIds.includes(addon.id));
  const basePrice = billingCycle === "yearly"
    ? (selectedPlan?.yearly_price ?? 0)
    : (selectedPlan?.monthly_price ?? 0);
  const addonTotal = selectedAddons.reduce((total, addon) => {
    const quantity = Math.max(1, addonQuantities[addon.id] ?? 1);
    const price =
      billingCycle === "yearly"
        ? (addon.yearly_price ?? addon.monthly_price ?? addon.one_time_price ?? 0)
        : (addon.monthly_price ?? addon.one_time_price ?? 0);
    return total + price * quantity;
  }, 0);
  const total = useMemo(() => Math.round(basePrice + addonTotal), [addonTotal, basePrice]);
  const displayCurrency = (currency?: string | null) =>
    currency?.toUpperCase() === "AUD" || !currency ? "$" : currency;
  const selectedAddonSelections: BillingCheckoutAddonSelection[] = selectedAddons.map((addon) => ({
    addon_id: addon.id,
    quantity: Math.max(1, addonQuantities[addon.id] ?? 1),
  }));

  const toggleAddon = (addonId: string) => {
    const isSelected = selectedAddonIds.includes(addonId);

    setSelectedAddonIds((current) =>
      current.includes(addonId)
        ? current.filter((id) => id !== addonId)
        : [...current, addonId],
    );

    setAddonQuantities((current) => {
      if (isSelected) {
        const next = { ...current };
        delete next[addonId];
        return next;
      }

      return {
        ...current,
        [addonId]: current[addonId] ?? 1,
      };
    });
  };

  const checkout = async () => {
    if (!selectedPlan) return;
    const response = await createBillingCheckoutApi({
      plan_id: selectedPlan.id,
      billing_cycle: billingCycle,
      addons: selectedAddonSelections,
    });

    if (response.checkout_url) {
      window.location.href = response.checkout_url;
    }
  };

  if (loading) {
    return <Content><div className="p-10">Loading billing...</div></Content>;
  }

  return (
    <Content>
      <PageHeader title="Billing" subtitle="Choose a plan and optional add-ons" />
      {current ? (
        <div
          className="mb-4"
          style={{
            background: "#f7f4ef",
            border: "1px solid #e6ddd2",
            borderRadius: 12,
            padding: "14px 20px",
          }}
        >
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-4">
            <div className="d-flex align-items-center gap-4 flex-wrap">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="d-flex align-items-center justify-content-center"
                  style={{ width: 34, height: 34, borderRadius: 9, background: "#2e2214", color: "#ffffff", flexShrink: 0 }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                </div>
                <div>
                  <div className="fw-semibold text-uppercase" style={{ fontSize: 10.5, letterSpacing: "0.05em", color: "#7a6b5d" }}>
                    Active Subscription
                  </div>
                  <div className="d-flex align-items-center gap-2 mt-1">
                    <span className="fw-semibold" style={{ fontSize: 15, color: "#1f160d" }}>
                      {current.plan?.name ?? "No Active Plan"}
                    </span>
                    <span
                      className="text-capitalize fw-semibold"
                      style={{
                        background: current.status === "active" ? "#e8f5ee" : "#fef3dc",
                        color: current.status === "active" ? "#1f7a4c" : "#9a6700",
                        border: current.status === "active" ? "1px solid #c5e6d2" : "1px solid #f0dcad",
                        borderRadius: 999,
                        padding: "2px 9px",
                        fontSize: 11,
                      }}
                    >
                      ✓ {current.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="d-none d-sm-block" style={{ width: 1, height: 28, background: "#e2d9cd" }} />

              <div>
                <div className="fw-semibold text-uppercase" style={{ fontSize: 10.5, letterSpacing: "0.05em", color: "#7a6b5d" }}>
                  Latest Invoice
                </div>
                <div className="mt-1" style={{ fontSize: 12.5, color: "#1f160d", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                  {current.latest_invoice_id ?? "No invoice yet"}
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              {current.invoice_download_url ? (
                <a
                  className="d-inline-flex align-items-center gap-2 text-decoration-none"
                  href={current.invoice_download_url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    background: "#ffffff",
                    border: "1px solid #dfd6ca",
                    borderRadius: 8,
                    padding: "7px 14px",
                    fontSize: 12.5,
                    fontWeight: 500,
                    color: "#1f160d",
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Download invoice
                </a>
              ) : null}
              <Link
                className="d-inline-flex align-items-center text-decoration-none"
                to="/admin/invoices"
                style={{
                  background: "#ffffff",
                  border: "1px solid #dfd6ca",
                  borderRadius: 8,
                  padding: "7px 14px",
                  fontSize: 12.5,
                  fontWeight: 500,
                  color: "#1f160d",
                }}
              >
                View all invoices
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <div
        className="mb-4"
        style={{
          background: "#ffffff",
          border: "1px solid #e6ddd2",
          borderRadius: 12,
          padding: "18px 20px",
        }}
      >
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
          <div>
            <div className="d-flex align-items-center gap-2">
              <h4 className="fw-semibold mb-0" style={{ fontSize: 15.5, color: "#1f160d" }}>
                Plan Usage
              </h4>
              <span
                className="fw-semibold"
                style={{
                  background: "#f3eee6",
                  color: "#5c4e41",
                  borderRadius: 999,
                  padding: "2px 10px",
                  fontSize: 11.5,
                }}
              >
                {current?.plan?.name ?? entitlements?.plan?.name ?? "Starter"}
              </span>
            </div>
            <div className="mt-1" style={{ fontSize: 12, color: "#7a6b5d" }}>
              Current billing cycle consumption · Resets {usageResetDate}
            </div>
          </div>

          <button
            type="button"
            className="d-inline-flex align-items-center gap-2"
            onClick={() => {
              const targetId = current?.plan?.id || plans[0]?.id || "";
              if (targetId) setSelectedPlanId(targetId);
              setActiveTab("addons");
              setIsPanelOpen(true);
            }}
            style={{
              background: "#ffffff",
              border: "1px solid #dfd6ca",
              borderRadius: 8,
              padding: "6px 12px",
              fontSize: 12.5,
              fontWeight: 500,
              color: "#1f160d",
              cursor: "pointer",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <line x1="12" y1="8" x2="12" y2="16" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
            Add capacity
          </button>
        </div>

        <div className="row g-3 mt-2">
          {usageMetrics.map((metric) => {
            const pct = metric.limit > 0 ? Math.min(100, Math.round((metric.used / metric.limit) * 100)) : 0;
            const remaining = Math.max(0, metric.limit - metric.used);
            const nearLimit = pct >= 82;
            return (
              <div key={metric.label} className="col-xl-3 col-md-6 col-12">
                <div
                  style={{
                    background: "#faf8f5",
                    border: "1px solid #e6ddd2",
                    borderRadius: 10,
                    padding: "12px 14px",
                    height: "100%",
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <span className="fw-medium" style={{ fontSize: 12.5, color: "#4a3d31" }}>
                      {metric.label}
                    </span>
                    <span
                      className="fw-semibold"
                      style={{
                        background: nearLimit ? "#c94022" : "#efeae2",
                        color: nearLimit ? "#ffffff" : "#4a3d31",
                        borderRadius: 6,
                        padding: "2px 8px",
                        fontSize: 11,
                      }}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="d-flex align-items-baseline justify-content-between gap-2">
                    <div>
                      <span className="fw-semibold" style={{ fontSize: 15, color: "#1f160d" }}>
                        {metric.used}
                      </span>{" "}
                      <span style={{ fontSize: 12, color: "#7a6b5d" }}>/ {metric.limit}</span>
                    </div>
                    <span style={{ fontSize: 11.5, color: "#7a6b5d" }}>
                      {remaining} {metric.unitLeft}
                    </span>
                  </div>
                  <div
                    className="mt-3"
                    style={{
                      height: 4,
                      borderRadius: 999,
                      background: "#e6ddd2",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        borderRadius: 999,
                        background: nearLimit ? "#c94022" : "#4a3d31",
                        transition: "width 0.25s ease",
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="row g-5">
        <div className="col-12">
          <div
            className="mb-4 d-flex align-items-center justify-content-between flex-wrap gap-4"
            style={{
              background: "#ffffff",
              border: "1px solid #e6ddd2",
              borderRadius: 12,
              padding: "16px 20px",
            }}
          >
            <div>
              <h4 className="fw-semibold mb-1" style={{ fontSize: 16, color: "#1f160d" }}>
                Choose Your Plan
              </h4>
              <p className="mb-0" style={{ fontSize: 12.5, color: "#7a6b5d" }}>
                {current?.plan?.name ? (
                  <>
                    Current plan: <span className="fw-semibold" style={{ color: "#1f160d" }}>{current.plan.name}</span> — upgrade anytime or switch to annual billing to save 20%.
                  </>
                ) : (
                  "Upgrade anytime or switch to annual billing to save 20%."
                )}
              </p>
            </div>

            <div
              className="d-inline-flex align-items-center"
              style={{ background: "#faf8f5", borderRadius: 10, border: "1px solid #e6ddd2", padding: 3 }}
            >
              <button
                type="button"
                className="border-0 fw-semibold"
                style={{
                  borderRadius: 7,
                  padding: "6px 14px",
                  fontSize: 12.5,
                  background: billingCycle === "monthly" ? "#2e2214" : "transparent",
                  color: billingCycle === "monthly" ? "#ffffff" : "#4a3d31",
                  transition: "all 0.15s ease",
                  cursor: "pointer",
                }}
                onClick={() => setBillingCycle("monthly")}
              >
                Monthly
              </button>
              <button
                type="button"
                className="border-0 fw-semibold d-inline-flex align-items-center gap-2"
                style={{
                  borderRadius: 7,
                  padding: "6px 12px",
                  fontSize: 12.5,
                  background: billingCycle === "yearly" ? "#2e2214" : "transparent",
                  color: billingCycle === "yearly" ? "#ffffff" : "#4a3d31",
                  transition: "all 0.15s ease",
                  cursor: "pointer",
                }}
                onClick={() => setBillingCycle("yearly")}
              >
                Annual
                <span
                  className="fw-semibold"
                  style={{
                    background: billingCycle === "yearly" ? "rgba(255,255,255,0.18)" : "#e8f5ee",
                    color: billingCycle === "yearly" ? "#ffffff" : "#1f7a4c",
                    borderRadius: 999,
                    padding: "2px 7px",
                    fontSize: 10.5,
                  }}
                >
                  Save 20%
                </span>
              </button>
            </div>
          </div>

          <SubscriptionList
            plans={catalogPlans}
            canManage={false}
            hideHeader
            billingCycle={billingCycle}
            onSelectPlan={(plan) => handleSelectPlan(plan)}
          />
        </div>
      </div>

      <style>{`
        @keyframes briksyFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes briksySlideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .briksy-drawer-backdrop {
          animation: briksyFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .briksy-drawer-panel {
          animation: briksySlideIn 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* Side Drawer Floating Overlay (Appears on top of cards) */}
      {isPanelOpen && selectedPlan ? (
        <>
          {/* Backdrop */}
          <div
            className="position-fixed top-0 start-0 w-100 h-100 briksy-drawer-backdrop"
            style={{
              zIndex: 1040,
              background: "rgba(30, 20, 10, 0.35)",
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
            }}
            onClick={() => setIsPanelOpen(false)}
          />

          {/* Floating Drawer Card */}
          <div
            className="position-fixed top-0 end-0 h-100 bg-white d-flex flex-column briksy-drawer-panel"
            style={{
              width: "100%",
              maxWidth: 480,
              zIndex: 1050,
              boxShadow: "-16px 0 48px rgba(52, 37, 17, 0.2)",
              borderTopLeftRadius: "20px",
              borderBottomLeftRadius: "20px",
            }}
          >
            <div className="p-6 d-flex flex-column h-100">
              {/* Drawer Header */}
              <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                <div>
                  <span className="badge badge-light-primary fw-bold text-uppercase fs-8 mb-1">
                    Selected Plan
                  </span>
                  <h3 className="fw-bolder mb-0 text-gray-900">{selectedPlan.name}</h3>
                </div>
                <button
                  type="button"
                  className="btn btn-icon btn-sm btn-active-light-primary rounded-circle"
                  onClick={() => setIsPanelOpen(false)}
                  title="Close Panel"
                >
                  <span className="fs-3 fw-bolder">✕</span>
                </button>
              </div>

              {/* Navigation Tabs */}
              <ul className="nav nav-tabs nav-line-tabs nav-line-tabs-2x mb-5 fs-6 fw-bold">
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link py-2 px-4 ${activeTab === "details" ? "active text-primary border-primary" : "text-muted"}`}
                    onClick={() => setActiveTab("details")}
                  >
                    Plan Details
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link py-2 px-4 ${activeTab === "addons" ? "active text-primary border-primary" : "text-muted"}`}
                    onClick={() => setActiveTab("addons")}
                  >
                    Add-ons ({selectedAddonIds.length})
                  </button>
                </li>
              </ul>

              {/* Tab 1: Plan Details */}
              {activeTab === "details" && (
                <div className="flex-grow-1 overflow-auto pe-2">
                  <div className="mb-4">
                    <div className="fs-7 text-muted fw-semibold mb-1">Description</div>
                    <p className="text-gray-800 fs-6">{selectedPlan.description || "Full access to features included in this plan."}</p>
                  </div>

                  <div className="fs-7 text-muted fw-semibold mb-3">Included Features</div>
                  <div className="d-flex flex-column gap-3">
                    {selectedPlan.features && selectedPlan.features.filter((f) => f.enabled).length > 0 ? (
                      selectedPlan.features.filter((f) => f.enabled).map((feature, idx) => (
                        <div key={idx} className="d-flex align-items-center gap-3 p-2 rounded-2 hover-bg-light">
                          <span
                            className="d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: "50%",
                              background: "rgba(245,85,26,0.12)",
                              color: "#f5551a",
                              fontSize: 12,
                              fontWeight: 700,
                            }}
                          >
                            ✓
                          </span>
                          <span className="fs-6 text-gray-800 fw-semibold">
                            {feature.name}
                            {feature.value !== undefined && feature.value !== null && String(feature.value) !== "" && (
                              <strong className="ms-1 text-dark">: {String(feature.value)}</strong>
                            )}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="text-muted fs-7">No specific feature list attached.</div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Add-ons */}
              {activeTab === "addons" && (
                <div className="flex-grow-1 overflow-auto pe-2">
                  <h5 className="fw-bold mb-3 text-gray-800">Select Optional Add-ons</h5>
                  <div className="d-flex flex-column gap-3 mb-4">
                    {addons.map((addon) => (
                      <div key={addon.id} className="p-3 border rounded-3 bg-light-subtle">
                        <div className="d-flex gap-3 align-items-start">
                          <input
                            className="form-check-input mt-1"
                            type="checkbox"
                            checked={selectedAddonIds.includes(addon.id)}
                            onChange={() => toggleAddon(addon.id)}
                          />
                          <div className="flex-grow-1">
                            <div className="d-flex justify-content-between align-items-center gap-2">
                              <div>
                                <span className="fw-bold d-block text-gray-900">{addon.name}</span>
                                <span className="text-muted fs-7">
                                  {billingCycle === "yearly"
                                    ? addon.yearly_price ?? addon.monthly_price ?? addon.one_time_price ?? 0
                                    : addon.monthly_price ?? addon.one_time_price ?? 0}{" "}
                                  {displayCurrency(addon.currency)}
                                </span>
                              </div>
                              {selectedAddonIds.includes(addon.id) ? (
                                <input
                                  type="number"
                                  min={1}
                                  className="form-control form-control-sm form-control-solid w-75px"
                                  value={addonQuantities[addon.id] ?? 1}
                                  onChange={(event) =>
                                    setAddonQuantities((current) => ({
                                      ...current,
                                      [addon.id]: Math.max(1, Number(event.target.value) || 1),
                                    }))
                                  }
                                />
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Summary & Checkout */}
              <div className="border-top pt-4 mt-auto">
                <div className="d-flex justify-content-between mb-2 fs-6 text-gray-700">
                  <span>Base Plan ({selectedPlan.name})</span>
                  <strong>{basePrice} {displayCurrency(selectedPlan?.currency)}</strong>
                </div>
                <div className="d-flex justify-content-between mb-2 fs-6 text-gray-700">
                  <span>Add-ons Total</span>
                  <strong>{addonTotal} {displayCurrency(selectedPlan?.currency)}</strong>
                </div>
                <div className="d-flex justify-content-between fs-3 fw-bolder text-gray-900 border-top pt-3 mt-2">
                  <span>Total</span>
                  <span className="text-primary">{total} {displayCurrency(selectedPlan?.currency)}</span>
                </div>
                <button
                  className="btn btn-primary w-100 mt-4 py-3 fw-bold fs-6 shadow-sm"
                  onClick={checkout}
                  disabled={!selectedPlan}
                >
                  Subscribe / Upgrade
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </Content>
  );
}
