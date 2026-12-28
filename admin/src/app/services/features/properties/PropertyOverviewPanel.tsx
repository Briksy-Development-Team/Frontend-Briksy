import { useEffect, useState } from "react";
import type { Property, PropertyFeatureGroup } from "./property.types";
import { fetchPropertyFeaturesApi } from "./property.api";
import { getDisplayId } from "../../utils/displayId";
import { LocationMapCard } from "../../../modules/apps/shared_detail/components/sections/MapWidget";
import CampaignJourneyCard from "../../../modules/apps/shared_detail/components/sections/CampaignJourneyCard";

type Props = {
  data: Property & {
    assigned_agents?: Array<{ id?: string; name?: string }>;
    agents?: Array<{ id?: string; name?: string }>;
  };
  onSelectTab?: (tabId: string) => void;
  onTriggerAction?: (labelMatch: string) => void;
  sectionFilter?: string;
};

const TX_LABELS: Record<string, string> = { BUY: "For Sale", LEASE: "For Rent", SOLD: "Sold", LEASED: "Leased" };
const LP_LABELS: Record<string, string> = { SELL: "For Sale", RENT: "For Rent", BOTH: "Sale & Rent" };

const fmtDate = (val?: string | null) =>
  val ? new Date(val).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

const fmtCompactMoney = (val?: number | null) => {
  if (val == null || Number.isNaN(Number(val))) return null;
  const n = Number(val);
  return n >= 1_000_000 ? `$${Number((n / 1_000_000).toFixed(2))}M` : `$${n.toLocaleString()}`;
};

const initials = (name?: string | null) =>
  (name ?? "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "•";

export default function PropertyOverviewPanel({ data, onSelectTab, onTriggerAction, sectionFilter = "all" }: Props) {
  const [featureGroups, setFeatureGroups] = useState<PropertyFeatureGroup[]>([]);

  useEffect(() => {
    let active = true;
    void fetchPropertyFeaturesApi()
      .then((groups) => { if (active) setFeatureGroups(groups); })
      .catch(() => { if (active) setFeatureGroups([]); });
    return () => { active = false; };
  }, []);

  const show = (id: string) => sectionFilter === "all" || sectionFilter === id;
  const showLeft = show("hero") || show("listing") || show("measurements") || show("journey") || show("address") || show("publication");
  const showRight = show("listed_by") || show("location");

  const photos = data?.images ?? [];
  const heroUrl = photos[0]?.url ?? data?.floorplan?.url ?? null;
  const assignedAgents = data?.assigned_agents ?? data?.agents ?? [];

  const formattedPrice =
    data?.pricing_type === "estimated" && data?.price_min != null && data?.price_max != null
      ? `$${Number(data.price_min).toLocaleString()} – $${Number(data.price_max).toLocaleString()}`
      : data?.price != null && String(data.price) !== ""
        ? `$${Number(data.price).toLocaleString()}`
        : "—";

  const rangeMin = fmtCompactMoney(data?.price_min);
  const rangeMax = fmtCompactMoney(data?.price_max);
  const priceRangeText = rangeMin && rangeMax ? `${rangeMin} – ${rangeMax}` : "—";
  const catLabel = data?.property_category ?? data?.property_type?.category;
  const listingPurposeText =
    (data?.transaction_status && TX_LABELS[data.transaction_status]) ??
    (data?.listing_purpose && LP_LABELS[data.listing_purpose]) ??
    data?.listing_purpose ??
    "—";

  const selectedFeatures = data?.features ?? [];
  const selectedById = new Map(selectedFeatures.map((f) => [f.id, f]));
  const selectedBySlug = new Map(selectedFeatures.map((f) => [f.slug, f]));
  const selectedGroups = featureGroups
    .map((group) => ({
      id: group.id,
      name: group.name,
      pills: group.features
        .map((f) => {
          const sel = selectedById.get(f.id) ?? selectedBySlug.get(f.slug);
          const optVal = f.slug === "bedrooms" ? data?.bedroom_option : f.slug === "bathrooms" ? data?.bathroom_option : f.slug === "car_spaces" ? data?.car_space_option : undefined;
          const qty = sel?.quantity ?? optVal;
          return { id: f.id, name: f.name, selected: Boolean(sel || optVal), qty };
        })
        .filter((p) => p.selected),
    }))
    .filter((group) => group.pills.length > 0);
  const displayedFeatureGroups =
    selectedGroups.length > 0
      ? selectedGroups
      : featureGroups.length === 0 && selectedFeatures.length > 0
        ? [{ id: "selected", name: "Selected features", pills: selectedFeatures.map((f) => ({ id: f.id, name: f.name, selected: true, qty: f.quantity })) }]
        : [];
  const hasAnyFeatures = displayedFeatureGroups.length > 0;

  const numericFeatures = selectedFeatures.filter(
    (f) => f.value_type === "number" && f.quantity != null && !["bedrooms", "bathrooms", "car_spaces"].includes(f.slug),
  );
  const rawMeasurements: Array<{ label: string; val: string | null }> = [
    { label: "Bedrooms", val: data?.bedroom_option ? String(data.bedroom_option) : null },
    { label: "Bathrooms", val: data?.bathroom_option ? String(data.bathroom_option) : null },
    { label: "Car spaces", val: data?.car_space_option ? String(data.car_space_option) : null },
    { label: "Land area", val: data?.land_area_sqm != null ? `${data.land_area_sqm} ${data.land_area_unit ?? "sqm"}` : null },
    { label: "Building area", val: data?.floor_area_sqm != null ? `${data.floor_area_sqm} ${data.floor_area_unit ?? "sqm"}` : null },
    { label: "Internal area", val: data?.carpet_area != null ? `${data.carpet_area} ${data.carpet_area_unit ?? "sqm"}` : null },
    ...numericFeatures.map((f) => ({ label: f.name, val: String(f.quantity) })),
  ];
  const measurements = rawMeasurements.filter((m): m is { label: string; val: string } => Boolean(m.val));

  const statusTone =
    data?.status === "Published" || data?.status === "Approved"
      ? { bg: "#e8f5ee", color: "#1f7a4c" }
      : data?.status === "Rejected"
        ? { bg: "#fbeae8", color: "#c0392b" }
        : { bg: "#fef3dc", color: "#9a6700" };

  const ratingText =
    data?.rating != null
      ? Number.isInteger(Number(data.rating))
        ? `${Number(data.rating)} / 5.0`
        : `${Number(data.rating).toFixed(1)} / 5.0`
      : "—";

  return (
    <div
      className="briksy-detail-grid"
      style={!showLeft || !showRight ? { gridTemplateColumns: "1fr" } : undefined}
    >
      {showLeft && (
        <div className="briksy-detail-main">
          {show("hero") && (
            <div className="briksy-d-card p-0" style={{ position: "relative", overflow: "hidden", height: 350, background: "#f3eee6" }}>
              {heroUrl ? (
                <img src={heroUrl} alt={data?.title ?? "Property"} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              ) : (
                <div className="w-100 h-100 d-flex align-items-center justify-content-center" style={{ color: "#8c7d6e", fontSize: 13 }}>
                  No cover photo uploaded
                </div>
              )}
              <button
                type="button"
                onClick={() => onSelectTab?.("gallery")}
                className="d-inline-flex align-items-center gap-2"
                style={{
                  position: "absolute",
                  right: 14,
                  bottom: 14,
                  background: "rgba(31, 22, 13, 0.86)",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: 8,
                  padding: "6px 12px",
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <rect x="3" y="5" width="14" height="14" rx="2" />
                  <path d="M7 15l3-3 3 3 2-2 2 2" />
                  <path d="M17 3h2a2 2 0 0 1 2 2v12" />
                </svg>
                <span>View gallery</span>
              </button>
            </div>
          )}

          {show("listing") && (
            <div className="briksy-d-card">
              <div className="briksy-d-card-head">
                <span className="briksy-d-card-title">Listing</span>
                {onTriggerAction && (
                  <button
                    type="button"
                    onClick={() => onTriggerAction("Edit")}
                    style={{ background: "none", border: "none", padding: 0, fontSize: 12, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}
                  >
                    Edit details
                  </button>
                )}
              </div>

              <div className="briksy-d-fields-4 mb-4">
                <div>
                  <div className="briksy-d-label">Street address</div>
                  <div className="briksy-d-val">{data?.address_line_1 || data?.address || "—"}</div>
                </div>
                <div>
                  <div className="briksy-d-label">Title</div>
                  <div className="briksy-d-val">{data?.title || "—"}</div>
                </div>
                <div>
                  <div className="briksy-d-label">Type</div>
                  <div className="briksy-d-val text-capitalize">{catLabel || "—"}</div>
                </div>
                <div>
                  <div className="briksy-d-label">Property type</div>
                  <div className="briksy-d-val">{data?.property_type?.name || "—"}</div>
                </div>
                <div>
                  <div className="briksy-d-label">Listing purpose</div>
                  <div className="briksy-d-val">{listingPurposeText}</div>
                </div>
                <div>
                  <div className="briksy-d-label">Price (AUD)</div>
                  <div className="briksy-d-val">{formattedPrice}</div>
                </div>
                <div>
                  <div className="briksy-d-label">Pricing type</div>
                  <div className="briksy-d-val">
                    {data?.pricing_type === "estimated" ? "Estimated Price" : data?.pricing_type === "fixed" ? "Fixed Price" : "—"}
                  </div>
                </div>
                <div>
                  <div className="briksy-d-label">Price range</div>
                  <div className="briksy-d-val">{priceRangeText}</div>
                </div>
              </div>

              <div className="mb-4">
                <div className="briksy-d-label">Description</div>
                <div className="briksy-d-val" style={{ color: "#3d3024" }}>{data?.description || "No description provided."}</div>
              </div>

              <div className="briksy-d-fields-4">
                <div>
                  <div className="briksy-d-label">Cover photo</div>
                  <div className="briksy-d-val">{photos.length > 0 ? `${photos.length} photo${photos.length === 1 ? "" : "s"}` : "—"}</div>
                </div>
                <div>
                  <div className="briksy-d-label">Auction property</div>
                  <div className="briksy-d-val">{data?.is_auction ? "Yes" : "No"}</div>
                </div>
              </div>

              {data?.is_auction && (
                <div className="briksy-d-fields-4 mt-4 pt-4" style={{ borderTop: "1px solid #f0eae1" }}>
                  {[
                    ["Auction date", data.auction_date || "—"],
                    ["Auction time", data.auction_time || "—"],
                    ["Venue", data.auction_venue || "—"],
                    ["Auctioneer", data.auctioneer || "—"],
                    ["Auction contact", data.auction_contact || "—"],
                    ["Auction notes", data.auction_description || "—"],
                  ].map(([lbl, val]) => (
                    <div key={lbl}>
                      <div className="briksy-d-label">{lbl}</div>
                      <div className="briksy-d-val">{val}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {show("measurements") && (
            <div className="briksy-d-card">
              <div className="briksy-d-card-head briksy-d-card-head--divided">
                <span className="briksy-d-card-title">Measurements &amp; Features</span>
                <span style={{ fontSize: 11.5, color: "#7a6b5d", fontFamily: "ui-monospace, monospace" }}>{measurements.length} metrics</span>
              </div>

              {measurements.length > 0 ? (
                <div
                  style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 16 }}
                  className={hasAnyFeatures ? "pb-4 mb-4" : ""}
                >
                  {measurements.map((m) => (
                    <div key={m.label}>
                      <div className="briksy-d-label">{m.label}</div>
                      <div className="briksy-d-val fw-semibold">{m.val}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 12.5, color: "#8c7d6e" }} className={hasAnyFeatures ? "pb-4 mb-4" : ""}>
                  No measurements specified.
                </div>
              )}

              {hasAnyFeatures && (
                <div style={{ borderTop: "1px solid #f0eae1", paddingTop: 16 }} className="row g-4">
                  {displayedFeatureGroups.map((group) => (
                    <div key={group.id} className={displayedFeatureGroups.length === 1 ? "col-12" : "col-md-6"}>
                      <div className="briksy-d-label mb-2">{group.name}</div>
                      <div className="d-flex flex-wrap gap-2">
                        {group.pills.map((p) => (
                          <span
                            key={p.id}
                            style={{
                              background: "#efeae2",
                              color: "#1f160d",
                              border: "1px solid #dfd6ca",
                              borderRadius: 999,
                              padding: "3px 10px",
                              fontSize: 11.5,
                              fontWeight: 600,
                            }}
                          >
                            {p.name}{p.qty != null ? ` (${p.qty})` : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {show("journey") && <CampaignJourneyCard data={data} />}

          {show("address") && (
            <div className="briksy-d-card">
              <div className="briksy-d-card-head briksy-d-card-head--divided">
                <span className="briksy-d-card-title">Address</span>
              </div>
              <div className="briksy-d-fields-4">
                {[
                  ["Unit", data?.address_line_2 || "—"],
                  ["Suburb", data?.suburb || "—"],
                  ["State", data?.state || "—"],
                  ["Postcode", data?.postcode || "—"],
                  ["Country", data?.country || "—"],
                  ["Verified address", data?.location_verified ? "Yes" : "No"],
                  ["Place reference", data?.place_id || "—"],
                  ["Map pin", data?.latitude && data?.longitude ? "Pinned" : "Unpinned"],
                ].map(([lbl, val]) => (
                  <div key={lbl}>
                    <div className="briksy-d-label">{lbl}</div>
                    <div className="briksy-d-val">{val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {show("publication") && (
            <div className="briksy-d-card">
              <div className="briksy-d-card-head briksy-d-card-head--divided">
                <span className="briksy-d-card-title">Publication</span>
              </div>
              <div className="briksy-d-fields-4">
                <div>
                  <div className="briksy-d-label">Status</div>
                  <div>
                    <span style={{ background: statusTone.bg, color: statusTone.color, borderRadius: 6, padding: "2px 8px", fontSize: 11.5, fontWeight: 600 }}>
                      {data?.status ?? "Draft"}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="briksy-d-label">Reviewed by</div>
                  <div className="briksy-d-val">{data?.reviewer?.name || "—"}</div>
                </div>
                <div>
                  <div className="briksy-d-label">Reviewed on</div>
                  <div className="briksy-d-val">{fmtDate(data?.reviewed_at)}</div>
                </div>
                <div>
                  <div className="briksy-d-label">Published on</div>
                  <div className="briksy-d-val">{fmtDate(data?.published_at)}</div>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <div className="briksy-d-label">Rejection reason</div>
                  <div className={`briksy-d-val ${data?.rejection_reason ? "text-danger" : ""}`}>{data?.rejection_reason || "—"}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {showRight && (
        <div className="briksy-detail-side">
          {show("listed_by") && (
            <div className="briksy-d-card">
              <div className="briksy-d-card-head">
                <span className="briksy-d-card-title">Listed by</span>
              </div>
              <div className="d-flex align-items-center gap-3 pb-3 mb-2" style={{ borderBottom: "1px solid #f0eae1" }}>
                <span style={{ width: 36, height: 36, borderRadius: 9, background: "#241a0f", color: "#fff", fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {initials(data?.organization?.name)}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="fw-semibold text-truncate" style={{ fontSize: 13 }}>{data?.organization?.name || "—"}</div>
                  <div style={{ fontSize: 11, color: "#8c7d6e" }}>{getDisplayId(data)}</div>
                </div>
              </div>

              <div>
                <div className="briksy-d-kv">
                  <span style={{ color: "#7a6b5d" }}>Agent</span>
                  {assignedAgents.length > 0 ? (
                    <span className="fw-semibold text-end">{assignedAgents.map((a) => a.name).filter(Boolean).join(", ")}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onTriggerAction?.("Assign")}
                      style={{ background: "none", border: "none", padding: 0, fontSize: 12.5, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}
                    >
                      + Assign agent
                    </button>
                  )}
                </div>
                <div className="briksy-d-kv">
                  <span style={{ color: "#7a6b5d" }}>Creator</span>
                  <span className="fw-semibold text-end">{data?.creator?.name || "—"}</span>
                </div>
                <div className="briksy-d-kv">
                  <span style={{ color: "#7a6b5d" }}>Email</span>
                  <span className="fw-semibold text-truncate text-end">{data?.creator?.email || "—"}</span>
                </div>
                <div className="briksy-d-kv">
                  <span style={{ color: "#7a6b5d" }}>Rating</span>
                  <span className="fw-semibold text-end">{ratingText}</span>
                </div>
              </div>
            </div>
          )}

          {show("location") && (
            <LocationMapCard
              title="Property location"
              latitude={data?.latitude}
              longitude={data?.longitude}
              address={data?.full_address ?? data?.address ?? ""}
              record={data as Record<string, unknown>}
              targetLabel={data?.suburb ?? data?.address ?? data?.title ?? "address"}
              onEdit={onTriggerAction ? () => onTriggerAction("Edit") : undefined}
            />
          )}
        </div>
      )}
    </div>
  );
}
