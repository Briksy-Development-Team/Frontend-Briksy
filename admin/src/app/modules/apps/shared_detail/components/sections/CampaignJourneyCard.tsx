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
  location_verified_at?: string | null;
  email_verified_at?: string | null;
  transaction_status?: string | null;
  created_at?: string | null;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
  creator?: { name?: string | null } | null;
  reviewer?: { name?: string | null } | null;
  timeline_events?: TimelineEvent[];
  approval_events?: TimelineEvent[];
};

type Milestone = { top: string; title: string; state: "done" | "active" | "todo" };

const WAVE_Y = [70, 56, 44, 28, 40];

const fmtDay = (val?: string | null) =>
  val ? new Date(val).toLocaleDateString("en-AU", { month: "short", day: "numeric" }) : "Pending";

const buildPropertyMilestones = (rec: JourneyRecord): Milestone[] => {
  const isDraft = rec.status === "Draft" && !rec.submitted_at;
  const isRejected = rec.status === "Rejected";
  const isPublished = rec.status === "Published";
  const isApproved = !isRejected && (isPublished || rec.status === "Approved" || Boolean(rec.reviewed_at));
  const isVerified = Boolean(rec.location_verified);
  const isClosed = rec.transaction_status === "SOLD" || rec.transaction_status === "LEASED";
  const closeTitle =
    rec.transaction_status === "LEASE" || rec.transaction_status === "LEASED"
      ? "Inspection & Leased"
      : "Inspection & Sold";

  return [
    isDraft
      ? { top: rec.created_at ? fmtDay(rec.created_at) : "Draft", title: "Draft", state: "active" }
      : { top: fmtDay(rec.submitted_at ?? rec.created_at), title: "Submitted", state: "done" },
    isRejected
      ? { top: fmtDay(rec.reviewed_at), title: "Rejected", state: "active" }
      : { top: isApproved ? fmtDay(rec.reviewed_at) : "Pending", title: "Approved", state: isApproved ? "done" : "todo" },
    {
      top: isVerified ? (rec.location_verified_at ? fmtDay(rec.location_verified_at) : "Verified") : "Pending",
      title: "Verified",
      state: isVerified ? "done" : "todo",
    },
    {
      top: isPublished ? (rec.published_at ? fmtDay(rec.published_at) : "Live now") : "Pending",
      title: "Published",
      state: isPublished ? "active" : "todo",
    },
    { top: isClosed ? "Completed" : "Upcoming", title: closeTitle, state: isClosed ? "done" : "todo" },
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
      top: fmtDay(ev.created_at),
      title: String(ev.title ?? ev.action ?? "Update").replace(/_/g, " "),
      state: idx === slice.length - 1 ? "active" : "done",
    }));
  }

  const items: Milestone[] = [];
  if (rec.created_at ?? rec.submitted_at) {
    items.push({ top: fmtDay(rec.created_at ?? rec.submitted_at), title: "Created", state: "done" });
  }
  if (rec.reviewed_at ?? rec.email_verified_at) {
    items.push({
      top: fmtDay(rec.reviewed_at ?? rec.email_verified_at),
      title: rec.status === "Rejected" ? "Rejected" : "Reviewed",
      state: "done",
    });
  }
  if (rec.published_at) {
    items.push({ top: fmtDay(rec.published_at), title: "Published", state: "done" });
  }
  if (rec.updated_at && rec.updated_at !== rec.created_at) {
    items.push({ top: fmtDay(rec.updated_at), title: "Updated", state: "done" });
  }
  if (items.length === 0) {
    items.push({ top: rec.status ?? "Record", title: rec.status ?? "Created", state: "active" });
  } else {
    items[items.length - 1].state = "active";
  }
  return items;
};

export default function CampaignJourneyCard({ data }: { data: unknown }) {
  const rec = (data ?? {}) as JourneyRecord;
  const isProperty = "transaction_status" in rec || "location_verified" in rec;
  const isRejected = rec.status === "Rejected";
  const startRaw = rec.submitted_at ?? rec.created_at;
  const daysOnMarket = startRaw
    ? Math.max(1, Math.floor((Date.now() - new Date(startRaw).getTime()) / 86400000) + 1)
    : null;

  const milestones = isProperty ? buildPropertyMilestones(rec) : buildActivityMilestones(rec);
  const count = milestones.length;
  const points: Array<[number, number]> = milestones.map((_, idx) => [
    count === 1 ? 500 : Math.round((idx * (1000 / count)) + 40),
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

  const activeColor = isRejected ? "#c0392b" : "#1f7a4c";
  const activeGlow = isRejected ? "rgba(192,57,43,0.16)" : "rgba(31,122,76,0.16)";
  const badgeStyle = isRejected
    ? { bg: "#fbeae8", color: "#c0392b", text: "Rejected" }
    : { bg: "#e8f5ee", color: "#1f7a4c", text: `✓ ${progressPct}% Complete` };

  return (
    <div className="briksy-d-card">
      <div className="briksy-d-card-head align-items-start">
        <div>
          <div className="briksy-d-card-title">{isProperty ? "Campaign journey" : "Activity journey"}</div>
          <div style={{ fontSize: 12, color: "#7a6b5d", marginTop: 2 }}>
            {completedCount} of {count} {count === 1 ? "milestone" : "milestones"} complete
            {daysOnMarket != null ? ` · Day ${daysOnMarket}${isProperty ? " on market" : ""}` : ""}
          </div>
        </div>
        <span style={{ background: badgeStyle.bg, color: badgeStyle.color, borderRadius: 999, padding: "4px 10px", fontSize: 11.5, fontWeight: 600 }}>
          {badgeStyle.text}
        </span>
      </div>

      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: count > 3 ? 620 : undefined }}>
          <div style={{ position: "relative", height: 82, borderBottom: "1px solid #efe9e0" }}>
            <svg viewBox="0 0 1000 82" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
              <defs>
                <linearGradient id="briksyJourneyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2e2214" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#2e2214" stopOpacity="0" />
                </linearGradient>
              </defs>
              {count > 1 && (
                <>
                  <path d={`${solidPath} L ${activePt[0]} 82 L ${points[0][0]} 82 Z`} fill="url(#briksyJourneyGrad)" />
                  <path d={solidPath} fill="none" stroke="#2e2214" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                </>
              )}
              {dashedPath && (
                <path d={dashedPath} fill="none" stroke="#cfc3b4" strokeWidth="1.6" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
              )}
            </svg>

            {points.map(([x, y], idx) => {
              const st = milestones[idx].state;
              const isActive = st === "active";
              const isDone = st === "done";
              return (
                <div key={idx} style={{ position: "absolute", left: `${x / 10}%`, top: 0, bottom: 0, width: 0, pointerEvents: "none" }}>
                  {isActive && (
                    <div style={{ position: "absolute", top: y - 8, left: -8, width: 16, height: 16, borderRadius: "50%", background: activeGlow }} />
                  )}
                  <div
                    style={{
                      position: "absolute",
                      top: y - 4,
                      left: -4,
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: isActive ? activeColor : isDone ? "#2e2214" : "#ffffff",
                      border: isActive ? `1.5px solid ${activeColor}` : isDone ? "1.5px solid #2e2214" : "1.5px solid #cfc3b4",
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`, gap: 8, paddingTop: 10 }}>
            {milestones.map((m, idx) => (
              <div key={`${m.title}-${idx}`} className={count === 1 ? "text-center" : "text-start"}>
                <div style={{ fontSize: 11.5, fontWeight: 500, color: m.state === "active" ? activeColor : "#8c7d6e" }}>{m.top}</div>
                <div className="fw-semibold text-capitalize" style={{ fontSize: 12.5, color: m.state === "active" ? activeColor : "#1f160d", marginTop: 1 }}>{m.title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
