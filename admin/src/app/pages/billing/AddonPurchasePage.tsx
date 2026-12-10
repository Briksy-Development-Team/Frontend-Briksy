import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { fetchBillingAddonsApi, purchaseBillingAddonsApi } from "../../services/features/billing/billing.api";
import type { Addon, BillingCheckoutAddonSelection } from "../../services/features/billing/billing.types";

const defaultDuration = (addon: Addon) => addon.pricing_type === "yearly" ? 12 : 1;
const durationPrice = (addon: Addon, months: number) => {
  if (addon.pricing_type === "yearly") return (addon.yearly_price ?? 0) * months / 12;
  if (addon.pricing_type === "monthly") return (addon.monthly_price ?? 0) * months;
  if (addon.pricing_type === "usage_based") return (addon.monthly_price ?? addon.one_time_price ?? 0) * months;
  return addon.one_time_price ?? 0;
};

const AddonPurchasePage = () => {
  const [addons, setAddons] = useState<Addon[]>([]);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [durations, setDurations] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchBillingAddonsApi().then(setAddons).catch(() => setError("Unable to load add-ons.")).finally(() => setLoading(false));
  }, []);

  const selectedAddons = useMemo(() => addons.filter((addon) => selected[addon.id]), [addons, selected]);
  const total = selectedAddons.reduce((sum, addon) => sum + durationPrice(addon, durations[addon.id] ?? defaultDuration(addon)) * (selected[addon.id] ?? 0), 0);

  const purchase = async () => {
    setPurchasing(true);
    setError(null);
    try {
      const payload: BillingCheckoutAddonSelection[] = selectedAddons.map((addon) => ({ addon_id: addon.id, quantity: selected[addon.id], duration_months: durations[addon.id] ?? defaultDuration(addon) }));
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
    <Content>
      <PageHeader title="Purchase Add-ons" subtitle="Add features to your existing subscription at any time." />
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {message ? <div className="alert alert-success">{message}</div> : null}
      {loading ? <div className="text-muted">Loading add-ons...</div> : null}
      {!loading && addons.length === 0 ? <div className="card"><div className="card-body text-muted">No add-ons are currently available.</div></div> : null}
      {!loading && addons.length > 0 ? (
        <div className="row g-5">
          <div className="col-lg-8">
            <div className="row g-4">
              {addons.map((addon) => {
                const quantity = selected[addon.id] ?? 0;
                return (
                  <div className="col-md-6" key={addon.id}>
                    <div className={`card h-100 ${quantity ? "border border-primary" : "border-0"}`}>
                      <div className="card-body d-flex flex-column gap-3">
                        <div>
                          <h4 className="mb-1">{addon.name}</h4>
                          <p className="text-muted mb-0">{addon.description || "Extend your Briksy subscription with this feature."}</p>
                        </div>
                        <div className="fw-bold">{addon.currency} {durationPrice(addon, durations[addon.id] ?? defaultDuration(addon)).toFixed(2)} <span className="text-muted fs-7 fw-normal">/{addon.pricing_type === "one_time" ? "once" : `${durations[addon.id] ?? defaultDuration(addon)} month${(durations[addon.id] ?? defaultDuration(addon)) === 1 ? "" : "s"}`}</span></div>
                        {quantity ? (
                          <div className="d-flex align-items-center gap-2 flex-wrap">
                            {addon.pricing_type !== "one_time" && (
                              <select className="form-select form-select-sm w-auto" value={durations[addon.id] ?? defaultDuration(addon)} onChange={(event) => setDurations((current) => ({ ...current, [addon.id]: Number(event.target.value) }))}>
                                {Array.from({ length: 12 }, (_, index) => index + 1).map((months) => <option value={months} key={months}>{months} month{months === 1 ? "" : "s"}</option>)}
                              </select>
                            )}
                            <button type="button" className="btn btn-sm btn-light" onClick={() => setSelected((current) => ({ ...current, [addon.id]: Math.max(0, quantity - 1) }))}>−</button>
                            <span className="fw-bold">{quantity}</span>
                            <button type="button" className="btn btn-sm btn-light" onClick={() => setSelected((current) => ({ ...current, [addon.id]: quantity + 1 }))}>+</button>
                          </div>
                        ) : (
                          <button type="button" className="btn btn-light-primary mt-auto" onClick={() => setSelected((current) => ({ ...current, [addon.id]: 1 }))}>Add to purchase</button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm sticky-lg-top" style={{ top: 24 }}>
              <div className="card-body">
                <h3 className="mb-4">Your add-ons</h3>
                {selectedAddons.length === 0 ? <p className="text-muted">Select an add-on to continue.</p> : selectedAddons.map((addon) => <div className="d-flex justify-content-between mb-3" key={addon.id}><span>{addon.name} × {selected[addon.id]}<small className="d-block text-muted">{addon.pricing_type === "one_time" ? "One-time" : `${durations[addon.id] ?? defaultDuration(addon)} month duration`}</small></span><strong>{addon.currency} {(durationPrice(addon, durations[addon.id] ?? defaultDuration(addon)) * (selected[addon.id] ?? 0)).toFixed(2)}</strong></div>)}
                <hr />
                <div className="d-flex justify-content-between fw-bold mb-4"><span>Total</span><span>AUD {total.toFixed(2)}</span></div>
                <button type="button" className="btn btn-primary w-100" disabled={!selectedAddons.length || purchasing} onClick={() => void purchase()}>{purchasing ? "Processing..." : "Purchase Add-ons"}</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </Content>
  );
};

export default AddonPurchasePage;
