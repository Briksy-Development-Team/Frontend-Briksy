import type { Property } from "./property.types";
import PropertyInformationCard from "./PropertyInformationCard";
import { LocationMapCard } from "../../../modules/apps/shared_detail/components/sections/MapWidget";

type Props = {
  data: Property & {
    assigned_agents?: Array<{ id?: string; name?: string }>;
    agents?: Array<{ id?: string; name?: string }>;
  };
  onSelectTab?: (tabId: string) => void;
  onTriggerAction?: (labelMatch: string) => void;
};

const initials = (name?: string | null) =>
  (name ?? "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "•";

const CARD = { background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 };
const TILE = { background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 12, padding: "12px 14px" };
const LABEL = { fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", color: "#8c7d6e", textTransform: "uppercase" as const };

export default function PropertyOverviewPanel({ data, onSelectTab, onTriggerAction }: Props) {
  const photos = data?.images ?? [];
  const floorplansCount = data?.floorplan?.url ? 1 : 0;
  const videosCount = (data?.videos?.length ?? 0) + (data?.shorts?.length ?? 0);
  const mediaThumbs = [...photos.map((p) => p?.url).filter(Boolean), ...(data?.floorplan?.url ? [data.floorplan.url] : [])].slice(0, 3) as string[];
  const assignedAgents = data?.assigned_agents ?? data?.agents ?? [];
  const shortLoc = [data?.address_line_1 ?? data?.address ?? data?.title, [data?.state, data?.postcode].filter(Boolean).join(" ")].filter(Boolean).join(" · ");

  return (
    <div className="d-flex flex-column gap-4" style={{ color: "#1f160d" }}>
      {/* Lower 4 Bento Boxes */}
      <div className="row g-4 align-items-stretch">
        <div className="col-lg-8 d-flex flex-column gap-4">
          {/* Box 1: Media & Cover */}
          <div style={CARD} className="p-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <div className="d-flex align-items-center gap-2">
                {mediaThumbs.length > 0 ? mediaThumbs.map((url, idx) => (
                  <div key={idx} style={{ position: "relative", width: idx === 0 ? 78 : 48, height: 48, borderRadius: 10, overflow: "hidden", border: "1px solid #e6ddd2", background: "#f8f4ee" }}>
                    <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    {idx === 0 && (
                      <span style={{ position: "absolute", left: 5, bottom: 5, background: "rgba(31,22,13,0.78)", color: "#fff", fontSize: 8.5, fontWeight: 600, letterSpacing: "0.05em", padding: "1px 5px", borderRadius: 4 }}>COVER</span>
                    )}
                  </div>
                )) : (
                  <div style={{ width: 78, height: 48, borderRadius: 10, background: "#faf7f2", border: "1px solid #e6ddd2", display: "flex", alignItems: "center", justifyContent: "center", color: "#8c7d6e", fontSize: 11 }}>No media</div>
                )}
              </div>
              <div>
                <div className="fw-semibold" style={{ fontSize: 14 }}>Media &amp; Cover</div>
                <div className="d-flex align-items-center gap-2 flex-wrap" style={{ fontSize: 12, color: "#7a6b5d", marginTop: 2 }}>
                  <span className="d-inline-flex align-items-center gap-1">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>
                    {photos.length} Photos
                  </span>
                  <span>·</span>
                  <span className="d-inline-flex align-items-center gap-1">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg>
                    {floorplansCount} Floor Plan
                  </span>
                  <span>·</span>
                  <span className="d-inline-flex align-items-center gap-1">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" /></svg>
                    {videosCount} Videos
                  </span>
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button type="button" onClick={() => onTriggerAction?.("Edit")} style={{ background: "#2e2214", color: "#fff", border: "none", borderRadius: 999, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                ✎ Edit Media
              </button>
              <button type="button" onClick={() => onSelectTab?.("gallery")} style={{ background: "#faf7f2", color: "#1f160d", border: "1px solid #e6ddd2", borderRadius: 999, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                Open Gallery →
              </button>
            </div>
          </div>

          {/* Box 2: Property Information */}
          <PropertyInformationCard data={data} onTriggerAction={onTriggerAction} />
        </div>

        {/* Right Column: Box 3 Builder/Organization + Box 4 Location Map */}
        <div className="col-lg-4 d-flex flex-column gap-4">
          <div style={CARD} className="p-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="fw-semibold" style={{ fontSize: 14.5 }}>Builder / Organization</span>
              <span style={{ background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 999, padding: "2px 9px", fontSize: 11.5, color: "#5c4e41", fontWeight: 600 }}>★ {Number(data?.rating ?? 0)} / 5.0</span>
            </div>

            <div style={TILE} className="d-flex align-items-center gap-3 mb-4">
              <span style={{ width: 38, height: 38, borderRadius: 10, background: "#2e2214", color: "#fff", fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {initials(data?.organization?.name)}
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="d-flex align-items-center gap-1">
                  <span className="fw-semibold text-truncate" style={{ fontSize: 13.5 }}>{data?.organization?.name ?? "—"}</span>
                  {data?.organization?.is_verified && <span style={{ color: "#1f7a4c", fontSize: 12 }} title="Verified">✓</span>}
                </div>
                <div className="text-truncate" style={{ fontSize: 11.5, color: "#7a6b5d" }}>{data?.creator?.name ?? "—"}</div>
              </div>
            </div>

            <div className="pb-3 mb-3" style={{ borderBottom: "1px solid #f2ede5" }}>
              <div style={LABEL}>Creator Email</div>
              <div className="fw-semibold mt-1 text-break" style={{ fontSize: 12.5, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                {data?.creator?.email ?? "—"}
              </div>
            </div>

            <div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span style={LABEL}>Assigned Agent(s)</span>
                <button type="button" onClick={() => onTriggerAction?.("Edit")} style={{ background: "none", border: "none", padding: 0, fontSize: 11.5, fontWeight: 600, color: "#1f160d", cursor: "pointer" }}>
                  + Assign agent
                </button>
              </div>
              {assignedAgents.length > 0 ? (
                <div className="d-flex flex-wrap gap-1">
                  {assignedAgents.map((a, i) => (
                    <span key={a.id ?? i} style={{ background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 999, padding: "4px 10px", fontSize: 11.5, fontWeight: 600 }}>{a.name ?? "Agent"}</span>
                  ))}
                </div>
              ) : (
                <div style={{ ...TILE, border: "1px dashed #dfd6ca", fontSize: 12, color: "#7a6b5d" }}>No agents assigned yet</div>
              )}
            </div>
          </div>

          <LocationMapCard
            title="Location Map"
            latitude={data?.latitude}
            longitude={data?.longitude}
            address={data?.full_address ?? data?.address ?? ""}
            shortLocation={shortLoc}
            targetLabel={data?.suburb ?? data?.address ?? data?.title ?? "address"}
            onEdit={onTriggerAction ? () => onTriggerAction("Edit") : undefined}
          />
        </div>
      </div>
    </div>
  );
}
