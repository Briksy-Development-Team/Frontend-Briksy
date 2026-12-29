import { useState } from "react";
import { getDisplayId } from "../../../../../services/utils/displayId";

const fmtDate = (val?: unknown) => {
  if (typeof val !== "string" || !val) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

const humanize = (key: string) => key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const SKIP_KEYS = new Set([
  "id", "display_id", "generated_id", "name", "title", "abn", "acn", "slug", "description",
  "contact_email", "email", "contact_phone", "phone", "mobile_number", "website", "address",
  "address_line_1", "suburb", "state", "postcode", "country", "latitude", "longitude",
  "service_areas", "status", "business_verification_status", "created_at", "updated_at",
  "marketing_consent", "staff_count", "property_count",
]);

export default function ProfileFieldsTabPanel({ data }: { data: unknown }) {
  const rec = (data ?? {}) as Record<string, unknown>;
  const [optedIn, setOptedIn] = useState<boolean>(Boolean(rec.marketing_consent ?? true));
  const isOrg = "abn" in rec || "business_type" in rec || "business_verification_status" in rec;
  const typeObj = rec.type as { name?: string } | undefined;
  const propTypeObj = rec.property_type as { name?: string } | undefined;
  const statusVal = String(rec.status ?? rec.business_verification_status ?? (rec.is_verified ? "Verified" : "Active"));
  const desc = typeof rec.description === "string" && rec.description.trim() ? rec.description : null;
  const sub = rec.subscription as { plan_name?: string } | undefined;

  const baseFields: Array<{ label: string; value: string | number; full?: boolean }> = [
    { label: "Name", value: String(rec.name ?? rec.title ?? "—") },
    { label: isOrg ? "Business type" : "Type", value: String(typeObj?.name ?? propTypeObj?.name ?? rec.category ?? rec.property_category ?? "—") },
    ...(isOrg
      ? [
          { label: "ABN", value: String(rec.abn || "—") },
          { label: "ACN", value: String(rec.acn || "—") },
          { label: "Slug", value: String(rec.slug || "—") },
        ]
      : []),
    ...(desc ? [{ label: "Description", value: desc, full: true }] : []),
    { label: "Email", value: String(rec.contact_email ?? rec.email ?? "—") },
    { label: "Phone", value: String(rec.contact_phone ?? rec.phone ?? rec.mobile_number ?? "—") },
    { label: "Website", value: String(rec.website || "—") },
    { label: "Street address", value: String(rec.address_line_1 ?? rec.address ?? "—") },
    { label: "Suburb", value: String(rec.suburb || "—") },
    { label: "State", value: String(rec.state || "—") },
    { label: "Postcode", value: String(rec.postcode || "—") },
    { label: "Country", value: String(rec.country || "Australia") },
    { label: "Map pin", value: rec.latitude != null && rec.longitude != null ? "Pinned" : "Unpinned" },
    ...(Array.isArray(rec.service_areas) && rec.service_areas.length > 0
      ? [{ label: "Service suburbs", value: rec.service_areas.join(", ") }]
      : []),
    { label: "Status", value: statusVal },
    // ponytail: Dummy plan/pending counts fallback until profile-fields API attributes are exposed.
    ...(isOrg
      ? [
          { label: "Plan", value: sub?.plan_name || "Elite" },
          { label: "Member since", value: fmtDate(rec.created_at) ?? "—" },
          { label: "Team members", value: Number(rec.staff_count ?? 2) },
          { label: "Pending listings", value: Number(rec.pending_listings ?? 0) },
          { label: "Pending projects", value: Number(rec.pending_projects ?? 0) },
        ]
      : Object.entries(rec)
          .filter(([k, v]) => !SKIP_KEYS.has(k) && v !== null && v !== undefined && v !== "" && typeof v !== "object")
          .slice(0, 6)
          .map(([k, v]) => ({ label: humanize(k), value: typeof v === "boolean" ? (v ? "Yes" : "No") : String(v) }))),
    { label: "Created", value: fmtDate(rec.created_at) ?? "—" },
    { label: "Record ID", value: getDisplayId(rec as Parameters<typeof getDisplayId>[0]) },
  ];

  return (
    <div className="briksy-detail-grid">
      <div className="briksy-detail-main">
        <div className="briksy-d-card">
          <div className="briksy-d-card-head briksy-d-card-head--divided">
            <span className="briksy-d-card-title">Profile</span>
          </div>

          <div className="briksy-d-fields-3-eq" style={{ rowGap: 20 }}>
            {baseFields.map((f) => (
              <div key={f.label} style={f.full ? { gridColumn: "1 / -1" } : undefined}>
                <div className="briksy-d-label">{f.label}</div>
                {f.label === "Status" ? (
                  <span style={{ background: "#e8f5ee", color: "#1f7a4c", borderRadius: 6, padding: "2px 8px", fontSize: 11.5, fontWeight: 600 }} className="d-inline-block text-capitalize">
                    {f.value}
                  </span>
                ) : (
                  <div className="briksy-d-val">{f.value}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="briksy-detail-side">
        <div className="briksy-d-card">
          <div className="briksy-d-card-head briksy-d-card-head--divided">
            <span className="briksy-d-card-title">Contact preferences</span>
          </div>
          <div className="briksy-d-kv">
            <span style={{ color: "#635547" }}>Marketing consent</span>
            <span
              style={{
                background: optedIn ? "#e8f5ee" : "#fbeae8",
                color: optedIn ? "#1f7a4c" : "#c0392b",
                borderRadius: 6,
                padding: "2px 8px",
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              {optedIn ? "Opted in" : "Opted out"}
            </span>
          </div>
          {/* ponytail: Local preference toggle until marketing-consent endpoint is connected. */}
          <button
            type="button"
            onClick={() => setOptedIn((p) => !p)}
            className="mt-3"
            style={{ background: "none", border: "none", padding: 0, fontSize: 12, fontWeight: 600, color: "#9a3412", cursor: "pointer" }}
          >
            Change preference
          </button>
        </div>
      </div>
    </div>
  );
}
