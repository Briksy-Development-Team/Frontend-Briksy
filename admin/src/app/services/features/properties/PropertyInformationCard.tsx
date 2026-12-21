import { useEffect, useState, type ReactNode } from "react";
import type { Property, PropertyFeatureGroup } from "./property.types";
import { fetchPropertyFeaturesApi } from "./property.api";
import { getDisplayId } from "../../utils/displayId";

type Props = {
  data: Property;
  onTriggerAction?: (labelMatch: string) => void;
};

type InfoTab = "all" | "core" | "features" | "address" | "audit";

const TX_LABELS: Record<string, string> = { BUY: "For Sale", LEASE: "For Rent", SOLD: "Sold", LEASED: "Leased" };
const LABEL = { fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", color: "#8c7d6e", textTransform: "uppercase" as const };
const SUB_CARD = { background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 14, padding: 16 };
const WHITE_TILE = { background: "#ffffff", border: "1px solid #ece4da", borderRadius: 12, padding: "10px 14px" };

const fmtAudit = (val?: string | null) =>
  val ? `${new Date(val).toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${new Date(val).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : "—";

const fmtCompactMoney = (val?: number | null) => {
  if (val == null || Number.isNaN(Number(val))) return null;
  const n = Number(val);
  return n >= 1_000_000 ? `$${Number((n / 1_000_000).toFixed(2))}M` : `$${n.toLocaleString()}`;
};

export default function PropertyInformationCard({ data, onTriggerAction }: Props) {
  const [tab, setTab] = useState<InfoTab>("all");
  const [hideUnset, setHideUnset] = useState(false);
  const [featureGroups, setFeatureGroups] = useState<PropertyFeatureGroup[]>([]);

  useEffect(() => {
    let active = true;
    void fetchPropertyFeaturesApi()
      .then((groups) => { if (active) setFeatureGroups(groups); })
      .catch(() => { if (active) setFeatureGroups([]); });
    return () => { active = false; };
  }, []);

  const showSection = (id: Exclude<InfoTab, "all">) => tab === "all" || tab === id;
  const status = data?.status ?? "Draft";
  const statusStyle = status === "Published" || status === "Approved"
    ? { bg: "#e8f5ee", border: "#b8dfc8", color: "#1f7a4c", dot: "#1f7a4c" }
    : status === "Rejected"
      ? { bg: "#fbeae8", border: "#f1c2bd", color: "#c0392b", dot: "#c0392b" }
      : { bg: "#fef3dc", border: "#f1d7a2", color: "#9a6700", dot: "#b4690e" };

  const heroPrice = data?.pricing_type === "estimated" && data?.price_min != null && data?.price_max != null
    ? `$${Number(data.price_min).toLocaleString()} – $${Number(data.price_max).toLocaleString()}`
    : data?.price != null
      ? `$${Number(data.price).toLocaleString()}`
      : "—";

  const rangeMin = fmtCompactMoney(data?.price_min);
  const rangeMax = fmtCompactMoney(data?.price_max);
  const priceRangeText = rangeMin && rangeMax ? `${rangeMin} – ${rangeMax}` : null;
  const catLabel = data?.property_category ?? data?.property_type?.category;
  const typeDisplay = [catLabel ? catLabel.charAt(0).toUpperCase() + catLabel.slice(1) : null, data?.property_type?.name].filter(Boolean).join(" · ") || "—";
  const txText = (data?.transaction_status && TX_LABELS[data.transaction_status]) ?? data?.transaction_status ?? "—";
  const pricingTypeText = data?.pricing_type === "estimated" ? "Estimated Price" : "Fixed Price";
  const isVerified = Boolean(data?.location_verified);

  const selectedFeatures = data?.features ?? [];
  const selectedBySlug = new Map(selectedFeatures.map((f) => [f.slug, f]));
  const selectedById = new Map(selectedFeatures.map((f) => [f.id, f]));

  // Measurements (edit modal fields + numeric features)
  const numericFeatures = selectedFeatures.filter((f) => f.value_type === "number" && f.quantity != null && !["bedrooms", "bathrooms", "car_spaces"].includes(f.slug));
  const rawMeasurements: Array<{ label: string; val: string | null }> = [
    { label: "Bedrooms", val: data?.bedroom_option ? String(data.bedroom_option) : null },
    { label: "Bathrooms", val: data?.bathroom_option ? String(data.bathroom_option) : null },
    { label: "Car Spaces", val: data?.car_space_option ? String(data.car_space_option) : null },
    { label: "Land Area", val: data?.land_area_sqm != null ? `${data.land_area_sqm} ${data.land_area_unit ?? "sqm"}` : null },
    { label: "Building Area", val: data?.floor_area_sqm != null ? `${data.floor_area_sqm} ${data.floor_area_unit ?? "sqm"}` : null },
    { label: "Internal Area", val: data?.carpet_area != null ? `${data.carpet_area} ${data.carpet_area_unit ?? "sqm"}` : null },
    ...numericFeatures.map((f) => ({ label: f.name, val: String(f.quantity) })),
  ];
  const measurements = hideUnset ? rawMeasurements.filter((m) => m.val !== null && m.val !== "") : rawMeasurements;

  // Geo & Postal Tokens
  const geoTokens: Array<[string, string | null | undefined]> = [
    ["Country", data?.country],
    ["Address Line 2", data?.address_line_2],
    ["Suburb", data?.suburb],
    ["State", data?.state],
    ["Postcode", data?.postcode],
    ["Place ID", data?.place_id],
  ];
  const setGeoCount = geoTokens.filter(([, v]) => Boolean(v && String(v).trim())).length;
  const visibleGeoTokens = hideUnset ? geoTokens.filter(([, v]) => Boolean(v && String(v).trim())) : geoTokens;

  const coreCards: Array<{ label: string; value: string | null; icon: ReactNode; always?: boolean }> = [
    { label: "Transaction Status", value: txText, always: true, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b5a48" strokeWidth="1.8"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg> },
    { label: "Property Type", value: typeDisplay, always: true, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b5a48" strokeWidth="1.8"><path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg> },
    { label: "Pricing Type", value: pricingTypeText, always: true, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b5a48" strokeWidth="1.8"><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2" /></svg> },
    { label: "Price Range", value: priceRangeText, icon: <span style={{ fontSize: 13, fontWeight: 600, color: "#6b5a48" }}>$</span> },
    { label: "Auction Property", value: data?.is_auction ? "Yes" : "No", always: true, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b5a48" strokeWidth="1.8"><path d="m14 13-7.5 7.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L11 10" /><path d="m16 16 6-6M8 8l6-6M9 7l8 8" /></svg> },
    { label: "Listing Status", value: status, always: true, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1f7a4c" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="m9 12 2 2 4-4" /></svg> },
  ];
  const visibleCoreCards = hideUnset ? coreCards.filter((c) => c.always || Boolean(c.value)) : coreCards;

  const addressRows: Array<[string, string | null | undefined]> = [
    ["Address", data?.address],
    ["Address Line 1", data?.address_line_1],
    ["Full Address", data?.full_address],
    ["Formatted Address", data?.formatted_address],
  ];
  const visibleAddressRows = hideUnset ? addressRows.filter(([, v]) => Boolean(v && String(v).trim())) : addressRows;

  const tabs: Array<[InfoTab, string]> = [
    ["all", "All"],
    ["core", "Core Specs & Pricing"],
    ["features", "Measurements & Features"],
    ["address", "Address & Geo"],
    ["audit", "Audit"],
  ];

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16, color: "#1f160d" }} className="p-5 d-flex flex-column gap-4">
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="d-flex align-items-center gap-3">
          <span style={{ width: 36, height: 36, borderRadius: "50%", background: "#2e2214", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 9h10M7 13h6M7 17h4" /></svg>
          </span>
          <div>
            <div className="fw-semibold" style={{ fontSize: 15 }}>Property Information</div>
            <div style={{ fontSize: 12, color: "#7a6b5d" }}>Structured listing specs, address ledger &amp; audit trail</div>
          </div>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span style={{ background: statusStyle.bg, border: `1px solid ${statusStyle.border}`, color: statusStyle.color, borderRadius: 999, padding: "4px 12px", fontSize: 11.5, fontWeight: 600 }} className="d-inline-flex align-items-center gap-2">
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: statusStyle.dot }} />
            {status}
          </span>
          <button type="button" onClick={() => onTriggerAction?.("Edit")} style={{ background: "#faf7f2", border: "1px solid #e6ddd2", borderRadius: 999, padding: "5px 12px", fontSize: 12, fontWeight: 600, color: "#1f160d", cursor: "pointer" }}>
            ✎ Edit
          </button>
        </div>
      </div>

      {/* Filter Pills + Hide unset */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3" style={{ borderBottom: "1px solid #f0eae1" }}>
        <div className="d-flex flex-wrap gap-2">
          {tabs.map(([id, label]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                style={{
                  background: active ? "#2e2214" : "#ffffff",
                  color: active ? "#ffffff" : "#4a3d31",
                  border: active ? "1px solid #2e2214" : "1px solid #e6ddd2",
                  borderRadius: 999,
                  padding: "5px 13px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setHideUnset((p) => !p)}
          className="d-inline-flex align-items-center gap-1"
          style={{
            background: hideUnset ? "#2e2214" : "#faf7f2",
            color: hideUnset ? "#ffffff" : "#5c4e41",
            border: hideUnset ? "1px solid #2e2214" : "1px solid #e6ddd2",
            borderRadius: 999,
            padding: "5px 12px",
            fontSize: 11.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" /></svg>
          <span>{hideUnset ? "Showing set" : "Hide unset"}</span>
        </button>
      </div>

      {/* 1. Core Specs & Pricing */}
      {showSection("core") && (
        <div style={SUB_CARD} className="d-flex flex-column gap-3">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
            <div>
              <div style={LABEL}>Listing Title</div>
              <div className="fw-semibold mt-1" style={{ fontSize: 15 }}>{data?.title ?? "—"}</div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span style={{ background: "#fff", border: "1px solid #e6ddd2", borderRadius: 999, padding: "4px 12px", fontSize: 12, fontWeight: 600, fontFamily: "ui-monospace, monospace" }}>
                {getDisplayId(data)}
              </span>
              <span style={{ background: "#2e2214", color: "#fff", borderRadius: 999, padding: "4px 14px", fontSize: 12.5, fontWeight: 600, fontFamily: "ui-monospace, monospace" }}>
                {heroPrice}
              </span>
            </div>
          </div>

          <div className="row g-3">
            {visibleCoreCards.map((c) => (
              <div key={c.label} className="col-sm-6 col-md-4">
                <div style={WHITE_TILE} className="d-flex align-items-center gap-3 h-100">
                  <span style={{ width: 28, height: 28, borderRadius: 8, background: "#faf7f2", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {c.icon}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={LABEL}>{c.label}</div>
                    <div className="fw-semibold text-truncate" style={{ fontSize: 13 }}>{c.value ?? "—"}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {data?.is_auction && (
            <div style={WHITE_TILE}>
              <div style={LABEL} className="mb-2">Auction Details</div>
              <div className="row g-3" style={{ fontSize: 12.5 }}>
                {([
                  ["Date", data.auction_date],
                  ["Time", data.auction_time],
                  ["Venue", data.auction_venue],
                  ["Auctioneer", data.auctioneer],
                  ["Contact", data.auction_contact],
                  ["Notes", data.auction_description],
                ] as const).filter(([, v]) => !hideUnset || Boolean(v)).map(([k, v]) => (
                  <div key={k} className="col-6 col-md-4">
                    <div style={LABEL}>{k}</div>
                    <div className="fw-semibold mt-1">{v || "—"}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(!hideUnset || Boolean(data?.description)) && (
            <div style={WHITE_TILE}>
              <div style={LABEL}>Description</div>
              <div style={{ fontSize: 13, color: "#3d3024", marginTop: 4, lineHeight: 1.55 }}>
                {data?.description || "No description provided."}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Measurements & Features */}
      {showSection("features") && (
        <div style={{ border: "1px solid #e6ddd2", borderRadius: 14, padding: 16 }} className="d-flex flex-column gap-4">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2" style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b5a48" strokeWidth="1.8"><path d="M21.3 8.7 8.7 21.3c-1 1-2.5 1-3.4 0l-2.6-2.6c-1-1-1-2.5 0-3.4L15.3 2.7c1-1 2.5-1 3.4 0l2.6 2.6c1 1 1 2.5 0 3.4Z" /></svg>
              <span>PROPERTY MEASUREMENTS</span>
            </div>
            <span style={{ fontSize: 11, color: "#7a6b5d", fontFamily: "ui-monospace, monospace" }}>{measurements.length} metrics</span>
          </div>

          {measurements.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(135px, 1fr))", gap: 10 }}>
              {measurements.map((m) => (
                <div key={m.label} style={{ background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 12, padding: "10px 14px" }}>
                  <div style={LABEL}>{m.label}</div>
                  <div className="fw-semibold mt-1" style={{ fontSize: 14, color: m.val ? "#1f160d" : "#8c7d6e" }}>{m.val ?? "—"}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>No measurements recorded yet.</div>
          )}

          {featureGroups.length > 0 ? (
            <div className="row g-3">
              {featureGroups.map((group) => {
                const pills = group.features.map((f) => {
                  const sel = selectedById.get(f.id) ?? selectedBySlug.get(f.slug);
                  const optVal = f.slug === "bedrooms" ? data?.bedroom_option : f.slug === "bathrooms" ? data?.bathroom_option : f.slug === "car_spaces" ? data?.car_space_option : undefined;
                  const qty = sel?.quantity ?? optVal;
                  return { id: f.id, name: f.name, selected: Boolean(sel || optVal), qty };
                });
                const shown = hideUnset ? pills.filter((p) => p.selected) : pills;
                if (shown.length === 0) return null;
                return (
                  <div key={group.id} className="col-md-6">
                    <div style={{ background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 12, padding: 14 }} className="h-100">
                      <div style={LABEL} className="mb-3">{group.name}</div>
                      <div className="d-flex flex-wrap gap-2">
                        {shown.map((p) => (
                          <span
                            key={p.id}
                            style={{
                              background: p.selected ? "#2e2214" : "#ffffff",
                              color: p.selected ? "#ffffff" : "#7a6b5d",
                              border: p.selected ? "1px solid #2e2214" : "1px solid #ece4da",
                              borderRadius: 999,
                              padding: "4px 11px",
                              fontSize: 11.5,
                              fontWeight: p.selected ? 600 : 500,
                            }}
                          >
                            {p.selected ? `✓ ${p.name}${p.qty != null ? ` (${p.qty})` : ""}` : p.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : selectedFeatures.length > 0 ? (
            <div className="d-flex flex-wrap gap-2">
              {selectedFeatures.map((f) => (
                <span key={f.id} style={{ background: "#2e2214", color: "#fff", borderRadius: 999, padding: "4px 11px", fontSize: 11.5, fontWeight: 600 }}>
                  ✓ {f.name}{f.quantity != null ? ` (${f.quantity})` : ""}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      )}

      {/* 3. Address & Geo */}
      {showSection("address") && (
        <div className="row g-3">
          <div className="col-lg-7">
            <div style={{ border: "1px solid #e6ddd2", borderRadius: 14, padding: 16 }} className="h-100">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-2" style={{ borderBottom: "1px solid #f0eae1" }}>
                <span className="fw-semibold d-inline-flex align-items-center gap-2" style={{ fontSize: 11, letterSpacing: "0.06em" }}>
                  ⌖ <span>ADDRESS RECORDS</span>
                </span>
                <span style={{ background: isVerified ? "#e8f5ee" : "#fef3dc", border: `1px solid ${isVerified ? "#b8dfc8" : "#f1d7a2"}`, color: isVerified ? "#1f7a4c" : "#9a6700", borderRadius: 999, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
                  {isVerified ? "✓ Location Verified: Yes" : "Location Verified: No"}
                </span>
              </div>
              {visibleAddressRows.map(([k, v], i) => (
                <div key={k} className="d-flex flex-wrap justify-content-between align-items-center gap-2 py-2" style={{ borderBottom: i < visibleAddressRows.length - 1 ? "1px solid #f4efe8" : undefined, fontSize: 12.5 }}>
                  <span style={{ color: "#7a6b5d" }}>{k}</span>
                  <span className="fw-semibold text-end">{v || "—"}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-5">
            <div style={SUB_CARD} className="h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-semibold" style={{ fontSize: 11, letterSpacing: "0.06em" }}>GEO &amp; POSTAL TOKENS</span>
                <span style={{ fontSize: 11, color: "#7a6b5d", fontFamily: "ui-monospace, monospace" }}>
                  {setGeoCount} set · {geoTokens.length - setGeoCount} unset
                </span>
              </div>
              <div className="row g-2">
                {visibleGeoTokens.map(([k, v]) => (
                  <div key={k} className="col-6">
                    <div style={{ ...WHITE_TILE, padding: "9px 12px" }} className="h-100">
                      <div style={LABEL}>{k}</div>
                      <div className="fw-semibold mt-1 text-break" style={{ fontSize: 12.5, color: v ? "#1f160d" : "#8c7d6e" }}>{v || "—"}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Audit */}
      {showSection("audit") && (
        <div style={SUB_CARD}>
          <div className="row g-4">
            {[
              ["Reviewer", data?.reviewer?.name ?? "—"],
              ["Reviewed On", fmtAudit(data?.reviewed_at)],
              ["Published On", fmtAudit(data?.published_at)],
              ["Rejection Reason", data?.rejection_reason ?? "None"],
            ].map(([k, v]) => (
              <div key={k} className="col-6 col-md-3">
                <div style={LABEL}>{k}</div>
                <div className={`fw-semibold mt-1 ${k === "Rejection Reason" && data?.rejection_reason ? "text-danger" : ""}`} style={{ fontSize: 13 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
