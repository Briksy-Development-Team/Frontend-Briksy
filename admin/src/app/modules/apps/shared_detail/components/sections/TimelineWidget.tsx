import type { TimelineSectionConfig } from "../../core/DetailTypes";
import { getDisplayId } from "../../../../../services/utils/displayId";

type TimelineEventItem = {
  id?: string | number;
  action?: string | null;
  title?: string | null;
  description?: string | null;
  comment?: string | null;
  user_name?: string | null;
  created_at?: string | null;
};

type TimelineRecord = Parameters<typeof getDisplayId>[0] & {
  name?: string | null;
  title?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  timeline_events?: TimelineEventItem[];
};

type Props<T> = {
  config: TimelineSectionConfig;
  data: T;
};

const dotColorFor = (text: string) => {
  const lower = text.toLowerCase();
  if (/reject|fail|cancel|delete/.test(lower)) return "#c0392b";
  if (/approv|publish|verif/.test(lower)) return "#1f7a4c";
  if (/creat/.test(lower)) return "#2e2214";
  return "#c4b8aa";
};

const fmtTimestamp = (val?: string | null) => {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  return `${mm}/${dd}/${d.getFullYear()} · ${time}`;
};

const toTimelineEvents = (data: TimelineRecord) => {
  const events = Array.isArray(data?.timeline_events) ? data.timeline_events : [];
  if (events.length > 0) {
    return events.map((ev, index) => {
      const title = ev.title ?? ev.action ?? "Update";
      return {
        id: String(ev.id ?? index),
        title,
        description: ev.description ?? ev.comment ?? (ev.user_name ? `Updated by ${ev.user_name}` : "No details provided."),
        date: ev.created_at ?? "",
        dot: dotColorFor(`${ev.action ?? ""} ${title}`),
      };
    });
  }

  const label = data?.name ?? data?.title ?? "Record";
  const fallback = [];
  if (data?.created_at) {
    fallback.push({ id: "created", title: "Created", description: `${label} was added.`, date: data.created_at, dot: "#2e2214" });
  }
  if (data?.updated_at && data.updated_at !== data.created_at) {
    fallback.push({ id: "updated", title: "Updated", description: `${label} details were updated.`, date: data.updated_at, dot: "#1f7a4c" });
  }
  return fallback;
};

export default function TimelineWidget<T>({ config, data }: Props<T>) {
  const rec = (data ?? {}) as TimelineRecord;
  const events = toTimelineEvents(rec);
  const displayId = getDisplayId(rec);

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16, color: "#1f160d" }} className="h-100 p-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-4 mb-5" style={{ borderBottom: "1px solid #f0eae1" }}>
        <div>
          <div className="fw-semibold" style={{ fontSize: 15 }}>{config.title}</div>
          <div style={{ fontSize: 12, color: "#7a6b5d", marginTop: 2 }}>
            Chronological audit trail{displayId !== "—" ? ` for ${displayId}` : ""}
          </div>
        </div>
        <span style={{ background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 999, padding: "4px 12px", fontSize: 11.5, fontWeight: 600, color: "#5c4e41" }}>
          {events.length} {events.length === 1 ? "event" : "events"}
        </span>
      </div>

      {events.length === 0 ? (
        <div style={{ fontSize: 13, color: "#7a6b5d" }}>No activity has been recorded yet.</div>
      ) : (
        <div className="d-flex flex-column">
          {events.map((ev, idx) => {
            const isLast = idx === events.length - 1;
            return (
              <div key={ev.id} className="d-flex align-items-stretch gap-4">
                <div className="d-flex flex-column align-items-center" style={{ width: 14, flexShrink: 0, paddingTop: 5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: ev.dot, flexShrink: 0 }} />
                  {!isLast && <span style={{ width: 1, flex: 1, background: "#ece4da", marginTop: 4 }} />}
                </div>
                <div className={`d-flex flex-wrap justify-content-between align-items-start gap-2 flex-grow-1 ${isLast ? "" : "pb-5"}`}>
                  <div>
                    <div className="fw-semibold" style={{ fontSize: 13.5, color: "#1f160d" }}>{ev.title}</div>
                    <div style={{ fontSize: 12, color: "#7a6b5d", marginTop: 2 }}>{ev.description}</div>
                  </div>
                  <span style={{ fontSize: 11.5, color: "#5c4e41", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", whiteSpace: "nowrap" }}>
                    {fmtTimestamp(ev.date)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
