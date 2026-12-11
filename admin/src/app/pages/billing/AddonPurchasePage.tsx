import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import Pagination from "../../modules/apps/shared_table/entity-list/components/Pagination";
import { fetchBillingAddonsApi, purchaseBillingAddonsApi } from "../../services/features/billing/billing.api";
import type { Addon, BillingCheckoutAddonSelection } from "../../services/features/billing/billing.types";
import "../../modules/apps/shared_table/entity-list/EntityList.css";
import "./AddonPurchasePage.css";

const priceFor = (addon: Addon) =>
  addon.pricing_type === "yearly" ? addon.yearly_price : addon.pricing_type === "one_time" ? addon.one_time_price : addon.monthly_price;

const defaultDuration = (addon: Addon): number | undefined => {
  if (addon.pricing_type === "monthly") return 1;
  if (addon.pricing_type === "yearly") return 12;
  return undefined;
};

const TAG_MAP: Array<[RegExp, string]> = [
  [/exclusive|featured/i, "Featured"],
  [/propert(y|ies)/i, "Capacity"],
  [/employee|staff|team/i, "Team"],
  [/map/i, "Discovery"],
  [/ai|smart/i, "Automation"],
  [/support/i, "Support"],
  [/brand|white/i, "White-label"],
  [/storage/i, "Usage-based"],
  [/service|management/i, "Operations"],
];

const tagFor = (addon: Addon) => {
  const key = `${addon.slug} ${addon.feature_key} ${addon.name}`;
  return TAG_MAP.find(([re]) => re.test(key))?.[1] ?? (addon.pricing_type === "usage_based" ? "Usage-based" : "Add-on");
};

const iconFor = (addon: Addon) => {
  const k = `${addon.slug} ${addon.feature_key} ${addon.name}`.toLowerCase();
  if (k.includes("exclusive")) return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" /></svg>;
  if (k.includes("employee") || k.includes("staff")) return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></svg>;
  if (k.includes("map")) return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" /></svg>;
  if (k.includes("ai")) return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" /></svg>;
  if (k.includes("support")) return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6" /><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" /></svg>;
  if (k.includes("brand")) return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" /><circle cx="8.5" cy="7.5" r=".5" fill="currentColor" /><circle cx="6.5" cy="12.5" r=".5" fill="currentColor" /><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6Z" /></svg>;
  if (k.includes("storage")) return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" /><path d="M12 12v9" /><path d="m16 16-4-4-4 4" /></svg>;
  if (k.includes("service")) return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" /></svg>;
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22v-4h6v4" /><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" /></svg>;
};

const AddonPurchasePage = () => {
  const [addons, setAddons] = useState<Addon[]>([]);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchBillingAddonsApi().then(setAddons).catch(() => setError("Unable to load add-ons.")).finally(() => setLoading(false));
  }, []);

  const selectedAddons = useMemo(() => addons.filter((addon) => selected[addon.id]), [addons, selected]);
  const visibleAddons = useMemo(() => addons.slice((page - 1) * perPage, page * perPage), [addons, page, perPage]);
  const total = selectedAddons.reduce((sum, addon) => sum + (priceFor(addon) ?? 0) * (selected[addon.id] ?? 0), 0);

  const purchase = async () => {
    setPurchasing(true);
    setError(null);
    try {
      const payload: BillingCheckoutAddonSelection[] = selectedAddons.map((addon) => ({ addon_id: addon.id, quantity: selected[addon.id], duration_months: defaultDuration(addon) }));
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
    <div className="briksy-addon-page">
      <Content>
        <PageHeader title="Unlock More Benefits" subtitle="Get more from your Briksy subscription with powerful extras." />
        {error ? <div className="alert alert-danger">{error}</div> : null}
        {message ? <div className="alert alert-success">{message}</div> : null}
        {loading ? <div style={{ color: "#6B543E" }}>Loading add-ons...</div> : null}
        {!loading && addons.length === 0 ? (
          <div className="briksy-addon-summary p-6" style={{ color: "#6B543E" }}>No add-ons are currently available.</div>
        ) : null}
        {!loading && addons.length > 0 ? (
          <div className="row g-5">
            <div className="col-lg-8">
              <div className="briksy-addon-grid">
                {visibleAddons.map((addon) => {
                  const quantity = selected[addon.id] ?? 0;
                  const tag = tagFor(addon);
                  const isFeatured = tag === "Featured";
                  return (
                    <div
                      key={addon.id}
                      className={`briksy-addon-card h-100 p-5 d-flex flex-column gap-3 ${quantity ? "briksy-addon-card--selected" : ""}`}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <span className={`briksy-addon-icon ${isFeatured || quantity ? "briksy-addon-icon--highlight" : ""}`}>
                          {iconFor(addon)}
                        </span>
                        <span className={`briksy-addon-badge ${isFeatured || quantity ? "briksy-addon-badge--featured" : ""}`}>
                          {tag}
                        </span>
                      </div>
                      <div>
                        <h4 className="mb-1 fw-semibold" style={{ color: "#342511" }}>{addon.name}</h4>
                        <p className="mb-0" style={{ color: "#6B543E", fontSize: 13 }}>
                          {addon.description || "Extend your Briksy subscription with this feature."}
                        </p>
                      </div>
                      <div className="briksy-addon-divider pt-3 mt-auto">
                        <div className="fw-bold mb-3" style={{ color: "#342511", fontSize: 16 }}>
                          {addon.currency} {priceFor(addon) ?? 0}{" "}
                          <span className="fw-normal" style={{ color: "#8B6F54", fontSize: 12.5 }}>
                            /{addon.pricing_type === "one_time" ? "once" : addon.pricing_type.replace("ly", "")}
                          </span>
                        </div>
                        {quantity ? (
                          <div className="d-flex align-items-center justify-content-between gap-2">
                            <div className="d-flex align-items-center gap-2">
                              <button type="button" className="briksy-addon-step-btn" onClick={() => setSelected((current) => ({ ...current, [addon.id]: Math.max(0, quantity - 1) }))}>−</button>
                              <span className="fw-bold px-2" style={{ color: "#342511" }}>{quantity}</span>
                              <button type="button" className="briksy-addon-step-btn" onClick={() => setSelected((current) => ({ ...current, [addon.id]: quantity + 1 }))}>+</button>
                            </div>
                            <button type="button" className="briksy-addon-remove-btn" onClick={() => setSelected((current) => ({ ...current, [addon.id]: 0 }))}>
                              Remove
                            </button>
                          </div>
                        ) : (
                          <button type="button" className="briksy-addon-add-btn" onClick={() => setSelected((current) => ({ ...current, [addon.id]: 1 }))}>
                            + Add to purchase
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="briksy-addon-summary mt-4 overflow-hidden">
                <Pagination
                  page={page}
                  per_page={perPage}
                  total={addons.length}
                  onChange={setPage}
                  onPageSizeChange={(size) => {
                    setPerPage(size);
                    setPage(1);
                  }}
                  entityName="add-ons"
                />
              </div>
            </div>
            <div className="col-lg-4">
              <div
                className="briksy-addon-summary p-5 sticky-lg-top"
                style={{ top: "calc(var(--bs-app-header-height, 70px) + 20px)", zIndex: 10 }}
              >
                <h3 className="mb-4 fw-semibold" style={{ color: "#342511" }}>Your add-ons</h3>
                {selectedAddons.length === 0 ? (
                  <div className="briksy-addon-empty mb-4">Select an add-on to continue.</div>
                ) : (
                  <div className="d-flex flex-column gap-3 mb-4">
                    {selectedAddons.map((addon) => (
                      <div className="d-flex justify-content-between align-items-center gap-2" key={addon.id}>
                        <span style={{ color: "#342511", fontSize: 13.5 }}>{addon.name} × {selected[addon.id]}</span>
                        <div className="d-flex align-items-center gap-2">
                          <strong style={{ color: "#342511", fontSize: 13.5 }}>
                            {addon.currency} {((priceFor(addon) ?? 0) * (selected[addon.id] ?? 0)).toFixed(2)}
                          </strong>
                          <button
                            type="button"
                            className="briksy-addon-remove-btn"
                            style={{ padding: "2px 7px" }}
                            aria-label={`Remove ${addon.name}`}
                            onClick={() => setSelected((current) => ({ ...current, [addon.id]: 0 }))}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="briksy-addon-divider pt-3 mb-4 d-flex justify-content-between fw-bold" style={{ color: "#342511" }}>
                  <span>Total</span>
                  <span>AUD {total.toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  className="briksy-addon-purchase-btn"
                  disabled={!selectedAddons.length || purchasing}
                  onClick={() => void purchase()}
                >
                  {purchasing ? "Processing..." : "Add to Subscription"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </Content>
    </div>
  );
};

export default AddonPurchasePage;
