import type { Property } from "./property.types";
import { getDisplayId } from "../../utils/displayId";
import { LocationMapPreview } from "../maps/LocationMapPreview";

type Props = {
  data: Property & {
    assigned_agents?: Array<{ id?: string; name?: string }>;
    agents?: Array<{ id?: string; name?: string }>;
  };
  onSelectTab?: (tabId: string) => void;
  onTriggerAction?: (labelMatch: string) => void;
};

const txLabels: Record<string, string> = { BUY: "For Sale", LEASE: "For Rent", SOLD: "Sold", LEASED: "Leased" };
const fmtShort = (val?: string | null) =>
  val ? new Date(val).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).toUpperCase() : "PENDING";
const fmtAudit = (val?: string | null) =>
  val ? `${new Date(val).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · ${new Date(val).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : "—";
const initials = (name?: string | null) =>
  (name ?? "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "•";

const CARD = { background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 };
const TILE = { background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 12, padding: "12px 14px" };
const LABEL = { fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", color: "#8c7d6e", textTransform: "uppercase" as const };
const MILESTONE_XY: [number, number][] = [[90, 92], [295, 72], [500, 56], [705, 36], [910, 48]];

export default function PropertyOverviewPanel({ data, onSelectTab, onTriggerAction }: Props) {
  const photos = data?.images ?? [];
  const floorplansCount = data?.floorplan?.url ? 1 : 0;
  const videosCount = (data?.videos?.length ?? 0) + (data?.shorts?.length ?? 0);
  const mediaThumbs = [...photos.map((p) => p?.url).filter(Boolean), ...(data?.floorplan?.url ? [data.floorplan.url] : [])].slice(0, 3) as string[];

  const isPublished = data?.status === "Published";
  const isApproved = isPublished || data?.status === "Approved" || Boolean(data?.reviewed_at);
  const isVerified = Boolean(data?.location_verified);
  const isClosed = data?.transaction_status === "SOLD" || data?.transaction_status === "LEASED";
  const daysOnMarket = Math.max(1, Math.floor((Date.now() - (data?.created_at ? new Date(data.created_at).getTime() : Date.now())) / 86400000) + 1);

  const milestones = [
    { top: fmtShort(data?.created_at ?? data?.submitted_at), title: "Submitted & Created", sub: data?.creator?.name ?? "—", state: "done" as const },
    { top: fmtShort(data?.reviewed_at), title: "Property Approved", sub: data?.reviewer?.name ?? (isApproved ? "Approved" : "Awaiting review"), state: isApproved ? ("done" as const) : ("todo" as const) },
    { top: isVerified ? "VERIFIED" : "CHECK", title: "Location Verified", sub: isVerified ? "Address & docs passed" : "Awaiting verification", state: isVerified ? ("done" as const) : ("todo" as const) },
    { top: isPublished ? "LIVE · ACTIVE NOW" : "PUBLISH", title: "Published", sub: isPublished ? "Accepting enquiries" : "Pending publish", state: isPublished ? ("active" as const) : ("todo" as const) },
    { top: isClosed ? "COMPLETED" : "UPCOMING", title: "Inspection & Sold", sub: isClosed ? "Post-market closed" : "Post-market outcome", state: isClosed ? ("done" as const) : ("todo" as const) },
  ];

  const completedCount = milestones.filter((m) => m.state !== "todo").length;
  const progressPct = Math.round((completedCount / milestones.length) * 100);
  const activeIdx = Math.max(0, milestones.reduce((acc, m, idx) => (m.state !== "todo" ? idx : acc), 0));
  const activePt = MILESTONE_XY[activeIdx];

  const formattedPrice =
    data?.pricing_type === "estimated" && data?.price_min != null && data?.price_max != null
      ? `$${Number(data.price_min).toLocaleString()} – $${Number(data.price_max).toLocaleString()}`
      : data?.price != null
        ? `$${Number(data.price).toLocaleString()}`
        : "—";
  const statusColor = data?.status === "Published" || data?.status === "Approved" ? "#1f7a4c" : data?.status === "Rejected" ? "#c0392b" : "#b4690e";
  const assignedAgents = data?.assigned_agents ?? data?.agents ?? [];
  const lat = typeof data?.latitude === "number" ? data.latitude : data?.latitude ? Number(data.latitude) : null;
  const lng = typeof data?.longitude === "number" ? data.longitude : data?.longitude ? Number(data.longitude) : null;
  const hasCoords = lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng);
  const txText = (data?.transaction_status && txLabels[data.transaction_status]) ?? data?.transaction_status ?? "—";
  const shortLoc = [data?.address_line_1 ?? data?.address ?? data?.title, [data?.state, data?.postcode].filter(Boolean).join(" ")].filter(Boolean).join(" · ");

  const specTiles = [
    { label: "ID", value: getDisplayId(data) },
    {
      label: "Status",
      value: (
        <span className="d-inline-flex align-items-center gap-2">
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor, display: "inline-block" }} />
          <span>{data?.status ?? "—"}</span>
        </span>
      ),
    },
    { label: "Price", value: formattedPrice },
    { label: "Listing Status", value: txText },
  ];

  const orNotProvided = (val?: string | null) =>
    val ? <span className="fw-semibold" style={{ fontSize: 13 }}>{val}</span> : <span style={{ fontSize: 12.5, color: "#8c7d6e", fontStyle: "italic" }}>Not provided</span>;

  return (
    <div className="d-flex flex-column gap-4" style={{ color: "#1f160d" }}>
      {/* 1. Campaign Journey */}
      <div style={CARD} className="p-5">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="fw-bold" style={{ fontSize: 15 }}>Campaign journey</span>
              <span style={{ background: "#2e2214", color: "#fff", borderRadius: 999, padding: "2px 10px", fontSize: 10.5, fontWeight: 600 }}>• Day {daysOnMarket} on market</span>
            </div>
            <div style={{ fontSize: 12, color: "#7a6b5d", marginTop: 2 }}>
              {completedCount} of {milestones.length} milestones complete · {isPublished ? "Active on marketplace" : data?.status ?? "In progress"}
            </div>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span style={{ background: isVerified ? "#e8f5ee" : "#fef3dc", color: isVerified ? "#1f7a4c" : "#9a6700", borderRadius: 999, padding: "4px 10px", fontSize: 11, fontWeight: 600 }}>
              {isVerified ? "✓ All checks passed" : "Checks pending"}
            </span>
            <span style={{ background: "#f3eee6", color: "#4a3d31", borderRadius: 999, padding: "4px 10px", fontSize: 11, fontWeight: 700 }}>{progressPct}%</span>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: 680 }}>
            <svg viewBox="0 0 1000 112" style={{ width: "100%", height: 100, display: "block" }}>
              <defs>
                <linearGradient id="briksyJourneyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2e2214" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#2e2214" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`M ${MILESTONE_XY[0][0]} ${MILESTONE_XY[0][1]} C 180 78, 390 66, ${activePt[0]} ${activePt[1]} L ${activePt[0]} 106 L ${MILESTONE_XY[0][0]} 106 Z`} fill="url(#briksyJourneyGrad)" />
              <path d={`M ${MILESTONE_XY[0][0]} ${MILESTONE_XY[0][1]} C 180 78, 390 66, ${activePt[0]} ${activePt[1]}`} fill="none" stroke="#2e2214" strokeWidth="2.4" strokeLinecap="round" />
              {activeIdx < MILESTONE_XY.length - 1 && (
                <path d={`M ${activePt[0]} ${activePt[1]} Q 810 34, ${MILESTONE_XY[4][0]} ${MILESTONE_XY[4][1]}`} fill="none" stroke="#cfc3b4" strokeWidth="2" strokeDasharray="5 5" />
              )}
              {MILESTONE_XY.map(([x, y], idx) => {
                const st = milestones[idx].state;
                const isActive = st === "active";
                const isDone = st === "done";
                return (
                  <g key={idx}>
                    <line x1={x} y1={y + 6} x2={x} y2={106} stroke={isActive ? "#1f7a4c" : "#e6ddd2"} strokeDasharray={isActive ? undefined : "2 3"} strokeWidth={isActive ? 1.5 : 1} />
                    {isActive && <circle cx={x} cy={y} r={10} fill="rgba(31,122,76,0.14)" />}
                    <circle cx={x} cy={y} r={isActive ? 5.5 : 4.5} fill={isActive ? "#1f7a4c" : isDone ? "#2e2214" : "#ffffff"} stroke={isActive ? "#1f7a4c" : isDone ? "#2e2214" : "#b8aca0"} strokeWidth="2" />
                    {isActive && <text x={x} y={y - 14} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1f7a4c">NOW · DAY {daysOnMarket}</text>}
                  </g>
                );
              })}
            </svg>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, paddingTop: 6 }}>
              {milestones.map((m) => (
                <div key={m.title} className="text-center px-1">
                  <div style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: "0.04em", color: m.state === "active" ? "#1f7a4c" : "#8c7d6e" }}>{m.top}</div>
                  <div className="fw-bold" style={{ fontSize: 12, color: m.state === "active" ? "#1f7a4c" : "#1f160d", marginTop: 2 }}>{m.title}</div>
                  <div style={{ fontSize: 11, color: "#7a6b5d" }}>{m.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Lower 4 Bento Boxes */}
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
                      <span style={{ position: "absolute", left: 5, bottom: 5, background: "rgba(31,22,13,0.78)", color: "#fff", fontSize: 8.5, fontWeight: 700, letterSpacing: "0.05em", padding: "1px 5px", borderRadius: 4 }}>COVER</span>
                    )}
                  </div>
                )) : (
                  <div style={{ width: 78, height: 48, borderRadius: 10, background: "#faf7f2", border: "1px solid #e6ddd2", display: "flex", alignItems: "center", justifyContent: "center", color: "#8c7d6e", fontSize: 11 }}>No media</div>
                )}
              </div>
              <div>
                <div className="fw-bold" style={{ fontSize: 14 }}>Media &amp; Cover</div>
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
          <div style={CARD} className="p-5 flex-grow-1 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
                <div>
                  <div className="fw-bold" style={{ fontSize: 15 }}>Property Information</div>
                  <div style={{ fontSize: 12, color: "#7a6b5d" }}>Core specifications, address records, and publishing audit</div>
                </div>
                <button type="button" onClick={() => onTriggerAction?.("Edit")} style={{ background: "#faf7f2", border: "1px solid #e6ddd2", borderRadius: 999, padding: "5px 12px", fontSize: 11.5, fontWeight: 600, color: "#4a3d31", cursor: "pointer" }}>
                  ✎ Edit
                </button>
              </div>

              <div className="row g-3 mb-4">
                {specTiles.map((t) => (
                  <div key={t.label} className="col-6 col-md-3">
                    <div style={TILE} className="h-100">
                      <div style={LABEL}>{t.label}</div>
                      <div className="fw-bold mt-1" style={{ fontSize: 13.5 }}>{t.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="row g-4 pb-4" style={{ borderBottom: "1px solid #f2ede5" }}>
                <div className="col-md-6">
                  <div style={LABEL}>Title</div>
                  <div className="fw-semibold mt-1" style={{ fontSize: 13 }}>{data?.title ?? "—"}</div>
                </div>
                <div className="col-6 col-md-3">
                  <div style={LABEL}>Property Type</div>
                  <div className="fw-semibold mt-1" style={{ fontSize: 13 }}>{data?.property_type?.name ?? "—"}</div>
                </div>
                <div className="col-6 col-md-3">
                  <div style={LABEL}>Property Category</div>
                  <div className="fw-semibold mt-1 text-capitalize" style={{ fontSize: 13 }}>{data?.property_category ?? data?.property_type?.category ?? "—"}</div>
                </div>
              </div>

              <div className="row g-4 py-4" style={{ borderBottom: "1px solid #f2ede5" }}>
                {[
                  ["Address", data?.address ?? "—", "col-md-6"],
                  ["Address Line 1", data?.address_line_1 ?? "—", "col-md-6"],
                  ["Full Address", data?.full_address ?? "—", "col-md-6"],
                  ["Formatted Address", data?.formatted_address ?? "—", "col-md-6"],
                ].map(([lbl, val, col]) => (
                  <div key={lbl} className={col}>
                    <div style={LABEL}>{lbl}</div>
                    <div className="fw-semibold mt-1" style={{ fontSize: 13 }}>{val}</div>
                  </div>
                ))}
                {[
                  ["Address Line 2", data?.address_line_2],
                  ["Suburb", data?.suburb],
                  ["State", data?.state],
                  ["Postcode", data?.postcode],
                ].map(([lbl, val]) => (
                  <div key={lbl as string} className="col-6 col-md-3">
                    <div style={LABEL}>{lbl}</div>
                    <div className="mt-1">{orNotProvided(val)}</div>
                  </div>
                ))}
                <div className="col-6 col-md-3">
                  <div style={LABEL}>Country</div>
                  <div className="fw-semibold mt-1" style={{ fontSize: 13 }}>{data?.country ?? "—"}</div>
                </div>
                <div className="col-6 col-md-6">
                  <div style={LABEL}>Place ID</div>
                  <div className="mt-1">{orNotProvided(data?.place_id)}</div>
                </div>
                <div className="col-6 col-md-3">
                  <div style={LABEL}>Location Verified</div>
                  <div className="fw-semibold mt-1" style={{ fontSize: 13, color: isVerified ? "#1f7a4c" : "#b4690e" }}>
                    {isVerified ? "✓ Yes" : "No"}
                  </div>
                </div>
              </div>
            </div>

            <div className="row g-4 pt-4">
              {[
                ["Reviewer", data?.reviewer?.name ?? "—"],
                ["Reviewed On", fmtAudit(data?.reviewed_at)],
                ["Published On", fmtAudit(data?.published_at)],
                ["Rejection Reason", data?.rejection_reason ?? "—"],
              ].map(([k, v]) => (
                <div key={k} className="col-6 col-md-3">
                  <div style={LABEL}>{k}</div>
                  <div className={`fw-semibold mt-1 ${k === "Rejection Reason" && data?.rejection_reason ? "text-danger" : ""}`} style={{ fontSize: 13 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Box 3 Builder/Organization + Box 4 Location Map */}
        <div className="col-lg-4 d-flex flex-column gap-4">
          <div style={CARD} className="p-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="fw-bold" style={{ fontSize: 14.5 }}>Builder / Organization</span>
              <span style={{ background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 999, padding: "2px 9px", fontSize: 11.5, color: "#5c4e41", fontWeight: 600 }}>★ {Number(data?.rating ?? 0)} / 5.0</span>
            </div>

            <div style={TILE} className="d-flex align-items-center gap-3 mb-4">
              <span style={{ width: 38, height: 38, borderRadius: 10, background: "#2e2214", color: "#fff", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {initials(data?.organization?.name)}
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="d-flex align-items-center gap-1">
                  <span className="fw-bold text-truncate" style={{ fontSize: 13.5 }}>{data?.organization?.name ?? "—"}</span>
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

          <div style={CARD} className="p-5 flex-grow-1 d-flex flex-column">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-bold" style={{ fontSize: 14.5 }}>Location Map</span>
              <span style={{ background: hasCoords ? "#e8f5ee" : "#faf7f2", border: `1px solid ${hasCoords ? "#b8dfc8" : "#e6ddd2"}`, color: hasCoords ? "#1f7a4c" : "#6b5a48", borderRadius: 999, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
                {hasCoords ? "Pinned" : "Unpinned"}
              </span>
            </div>

            {hasCoords ? (
              <LocationMapPreview latitude={lat} longitude={lng} address={data?.full_address ?? data?.address ?? ""} height={190} onChange={() => {}} />
            ) : (
              <div
                className="d-flex flex-column align-items-center justify-content-center text-center p-4 flex-grow-1"
                style={{
                  minHeight: 175,
                  position: "relative",
                  borderRadius: 12,
                  border: "1px solid #ece4da",
                  background: "repeating-linear-gradient(0deg, #faf7f2, #faf7f2 21px, #efe9e0 22px), repeating-linear-gradient(90deg, transparent, transparent 21px, #efe9e0 22px)",
                  backgroundBlendMode: "multiply",
                  overflow: "hidden",
                }}
              >
                {shortLoc && (
                  <span style={{ position: "absolute", top: 10, left: 10, background: "#fff", border: "1px solid #e6ddd2", borderRadius: 999, padding: "3px 9px", fontSize: 10.5, fontWeight: 600, color: "#4a3d31", maxWidth: "calc(100% - 20px)", zIndex: 1 }} className="text-truncate">
                    ⌖ {shortLoc}
                  </span>
                )}
                <svg viewBox="0 0 320 180" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
                  <path d="M 0 135 Q 160 90 320 140" fill="none" stroke="#dfd6ca" strokeWidth="2.5" />
                  <path d="M 110 0 Q 150 90 130 180" fill="none" stroke="#e8e0d6" strokeWidth="1.5" />
                </svg>
                <div style={{ position: "relative", zIndex: 1, width: 28, height: 28, borderRadius: "50%", background: "#fff", border: "1px solid #dfd6ca", display: "flex", alignItems: "center", justifyContent: "center", marginTop: 18, marginBottom: 8, color: "#5c4e41" }}>⌖</div>
                <div style={{ position: "relative", zIndex: 1, fontSize: 11.5, color: "#5c4e41", marginBottom: 10 }}>
                  Pin coordinates for <strong>{data?.suburb ?? data?.address ?? data?.title ?? "address"}</strong>
                </div>
                <button type="button" onClick={() => onTriggerAction?.("Edit")} style={{ position: "relative", zIndex: 1, background: "#2e2214", color: "#fff", border: "none", borderRadius: 999, padding: "6px 14px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                  ⌖ Auto-locate Address
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
