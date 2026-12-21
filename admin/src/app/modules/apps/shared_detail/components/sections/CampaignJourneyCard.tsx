type TimelineEvent = {
  action?: string | null;
  title?: string | null;
  description?: string | null;
  user_name?: string | null;
  created_at?: string | null;
};

type JourneyRecord = {
  name?: string | null;
  title?: string | null;
  status?: string | null;
  is_active?: boolean | null;
  location_verified?: boolean | null;
  email_verified_at?: string | null;
  transaction_status?: string | null;
  created_at?: string | null;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
  creator?: { name?: string | null } | null;
  reviewer?: { name?: string | null } | null;
  organization?: { name?: string | null } | null;
  timeline_events?: TimelineEvent[];
  approval_events?: TimelineEvent[];
};

type Milestone = { top: string; title: string; sub: string; state: "done" | "active" | "todo" };

const CARD = { background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 };
const WAVE_Y = [88, 68, 52, 36, 48];

const fmtShort = (val?: string | null) =>
  val ? new Date(val).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).toUpperCase() : "PENDING";

const buildPropertyMilestones = (rec: JourneyRecord): Milestone[] => {
  const isPublished = rec.status === "Published";
  const isApproved = isPublished || rec.status === "Approved" || Boolean(rec.reviewed_at);
  const isVerified = Boolean(rec.location_verified);
  const isClosed = rec.transaction_status === "SOLD" || rec.transaction_status === "LEASED";

  return [
    { top: fmtShort(rec.created_at ?? rec.submitted_at), title: "Submitted & Created", sub: rec.creator?.name ?? "—", state: "done" },
    { top: fmtShort(rec.reviewed_at), title: "Property Approved", sub: rec.reviewer?.name ?? (isApproved ? "Approved" : "Awaiting review"), state: isApproved ? "done" : "todo" },
    { top: isVerified ? "VERIFIED" : "CHECK", title: "Location Verified", sub: isVerified ? "Address & docs passed" : "Awaiting verification", state: isVerified ? "done" : "todo" },
    { top: isPublished ? "LIVE · ACTIVE NOW" : "PUBLISH", title: "Published", sub: isPublished ? "Accepting enquiries" : "Pending publish", state: isPublished ? "active" : "todo" },
    { top: isClosed ? "COMPLETED" : "UPCOMING", title: "Inspection & Sold", sub: isClosed ? "Post-market closed" : "Post-market outcome", state: isClosed ? "done" : "todo" },
  ];
};

const buildActivityMilestones = (rec: JourneyRecord): Milestone[] => {
  const rawEvents = Array.isArray(rec.timeline_events) && rec.timeline_events.length
    ? rec.timeline_events
    : Array.isArray(rec.approval_events) && rec.approval_events.length
      ? rec.approval_events
      : null;

  if (rawEvents) {
    const slice = rawEvents.slice(-5);
    return slice.map((ev, idx) => ({
      top: fmtShort(ev.created_at),
      title: String(ev.title ?? ev.action ?? "Update").replace(/_/g, " "),
      sub: ev.description ?? (ev.user_name ? `By ${ev.user_name}` : "Recorded"),
      state: idx === slice.length - 1 ? "active" : "done",
    }));
  }

  const label = rec.name ?? rec.title ?? "Record";
  const items: Milestone[] = [];
  if (rec.created_at ?? rec.submitted_at) {
    items.push({ top: fmtShort(rec.created_at ?? rec.submitted_at), title: "Created", sub: rec.creator?.name ?? `${label} was added`, state: "done" });
  }
  if (rec.reviewed_at ?? rec.email_verified_at) {
    items.push({ top: fmtShort(rec.reviewed_at ?? rec.email_verified_at), title: "Reviewed", sub: rec.reviewer?.name ?? "Verified", state: "done" });
  }
  if (rec.published_at) {
    items.push({ top: fmtShort(rec.published_at), title: "Published", sub: "Live on platform", state: "done" });
  }
  if (rec.updated_at && rec.updated_at !== rec.created_at) {
    items.push({ top: fmtShort(rec.updated_at), title: "Updated", sub: "Details updated", state: "done" });
  }
  if (items.length === 0) {
    items.push({ top: "RECORD", title: rec.status ?? "Created", sub: `${label}`, state: "active" });
  } else {
    items[items.length - 1].state = "active";
  }
  return items;
};

export default function CampaignJourneyCard({ data }: { data: unknown }) {
  const rec = (data ?? {}) as JourneyRecord;
  const isProperty = "transaction_status" in rec || "location_verified" in rec;
  const isVerified = Boolean(rec.location_verified ?? rec.is_active ?? rec.status === "Published");
  const isPublished = rec.status === "Published" || rec.status === "active" || Boolean(rec.is_active);
  const daysOnMarket = Math.max(1, Math.floor((Date.now() - (rec.created_at ? new Date(rec.created_at).getTime() : Date.now())) / 86400000) + 1);

  const milestones = isProperty ? buildPropertyMilestones(rec) : buildActivityMilestones(rec);
  const count = milestones.length;
  const points: Array<[number, number]> = milestones.map((_, idx) => [
    Math.round(((idx + 0.5) / count) * 1000),
    WAVE_Y[Math.min(idx, WAVE_Y.length - 1)],
  ]);

  const completedCount = milestones.filter((m) => m.state !== "todo").length;
  const progressPct = Math.round((completedCount / count) * 100);
  const activeIdx = Math.max(0, milestones.reduce((acc, m, idx) => (m.state !== "todo" ? idx : acc), 0));
  const activePt = points[activeIdx];
  const solidPath = points.slice(0, activeIdx + 1).map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
  const dashedPath = activeIdx < count - 1
    ? points.slice(activeIdx).map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ")
    : "";

  return (
    <div style={{ ...CARD, color: "#1f160d" }} className="p-5">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="fw-semibold" style={{ fontSize: 15 }}>{isProperty ? "Campaign journey" : "Activity journey"}</span>
            <span style={{ background: "#2e2214", color: "#fff", borderRadius: 999, padding: "2px 10px", fontSize: 10.5, fontWeight: 600 }}>• Day {daysOnMarket}</span>
          </div>
          <div style={{ fontSize: 12, color: "#7a6b5d", marginTop: 2 }}>
            {completedCount} of {count} {count === 1 ? "milestone" : "milestones"} complete · {isPublished ? "Active on marketplace" : rec.status ?? "In progress"}
          </div>
        </div>
        <div className="d-flex align-items-center gap-2">
          {isProperty && (
            <span style={{ background: isVerified ? "#e8f5ee" : "#fef3dc", color: isVerified ? "#1f7a4c" : "#9a6700", borderRadius: 999, padding: "4px 10px", fontSize: 11, fontWeight: 600 }}>
              {isVerified ? "✓ All checks passed" : "Checks pending"}
            </span>
          )}
          <span style={{ background: "#f3eee6", color: "#4a3d31", borderRadius: 999, padding: "4px 10px", fontSize: 11, fontWeight: 600 }}>{progressPct}%</span>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: count > 3 ? 680 : undefined }}>
          <div style={{ position: "relative", height: 108 }}>
            <svg viewBox="0 0 1000 108" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
              <defs>
                <linearGradient id="briksyJourneyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2e2214" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#2e2214" stopOpacity="0" />
                </linearGradient>
              </defs>
              {count > 1 && (
                <>
                  <path d={`${solidPath} L ${activePt[0]} 104 L ${points[0][0]} 104 Z`} fill="url(#briksyJourneyGrad)" />
                  <path d={solidPath} fill="none" stroke="#2e2214" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                </>
              )}
              {dashedPath && (
                <path d={dashedPath} fill="none" stroke="#cfc3b4" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
              )}
            </svg>

            {points.map(([x, y], idx) => {
              const st = milestones[idx].state;
              const isActive = st === "active";
              const isDone = st === "done";
              return (
                <div key={idx} style={{ position: "absolute", left: `${x / 10}%`, top: 0, bottom: 0, width: 0, pointerEvents: "none" }}>
                  <div style={{ position: "absolute", top: y + 6, bottom: 2, left: -0.75, borderLeft: isActive ? "1.5px solid #1f7a4c" : "1px dashed #e6ddd2" }} />
                  {isActive && (
                    <>
                      <div style={{ position: "absolute", top: y - 22, left: 0, transform: "translateX(-50%)", fontSize: 9.5, fontWeight: 600, color: "#1f7a4c", whiteSpace: "nowrap" }}>
                        NOW · DAY {daysOnMarket}
                      </div>
                      <div style={{ position: "absolute", top: y - 10, left: -10, width: 20, height: 20, borderRadius: "50%", background: "rgba(31,122,76,0.14)" }} />
                    </>
                  )}
                  <div
                    style={{
                      position: "absolute",
                      top: y - (isActive ? 5.5 : 4.5),
                      left: -(isActive ? 5.5 : 4.5),
                      width: isActive ? 11 : 9,
                      height: isActive ? 11 : 9,
                      borderRadius: "50%",
                      background: isActive ? "#1f7a4c" : isDone ? "#2e2214" : "#ffffff",
                      border: `2px solid ${isActive ? "#1f7a4c" : isDone ? "#2e2214" : "#b8aca0"}`,
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${count}, 1fr)`, gap: 0, paddingTop: 6 }}>
            {milestones.map((m, idx) => (
              <div key={`${m.title}-${idx}`} className="text-center px-2">
                <div style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: "0.04em", color: m.state === "active" ? "#1f7a4c" : "#8c7d6e" }}>{m.top}</div>
                <div className="fw-semibold text-capitalize" style={{ fontSize: 12, color: m.state === "active" ? "#1f7a4c" : "#1f160d", marginTop: 2 }}>{m.title}</div>
                <div style={{ fontSize: 11, color: "#7a6b5d" }}>{m.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
