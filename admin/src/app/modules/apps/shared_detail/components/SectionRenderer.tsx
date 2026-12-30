import React from "react";
import type { SectionConfig } from "../core/DetailTypes";
import InfoCard from "./sections/InfoCard";
import GalleryWidget from "./sections/GalleryWidget";
import RelatedTable from "./sections/RelatedTable";
import MapWidget from "./sections/MapWidget";
import TimelineWidget from "./sections/TimelineWidget";
import { useEffect, useState } from "react";
import { updateSeekerApi } from "../../../../services/features/seeker/seekerApi";
import { formatTimestamp } from "../../../../services/utils/dateFormat";

type Props<T> = {
  config: SectionConfig<T>;
  data: T;
  onSelectTab?: (tabId: string) => void;
  onTriggerAction?: (labelMatch: string) => void;
  editActionLabel?: string;
  onEditAction?: () => void;
  sectionFilter?: string;
};

function NotesWidget({ data }: { data: Record<string, unknown> | null }) {
  const [notes, setNotes] = useState<string>(typeof data?.admin_notes === "string" ? data.admin_notes : "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => setNotes(typeof data?.admin_notes === "string" ? data.admin_notes : ""), [data?.admin_notes]);
  const save = async () => {
    if (typeof data?.id !== "string") return;
    setSaving(true); setMessage("");
    try { await updateSeekerApi(data.id, { admin_notes: notes }); setMessage("Saved"); }
    catch { setMessage("Unable to save notes"); }
    finally { setSaving(false); }
  };
  return (
    <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 }} className="h-100 p-5 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex align-items-center gap-3 mb-4">
          <span style={{ width: 34, height: 34, borderRadius: "50%", background: "#2e2214", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 13 }}>✎</span>
          <div>
            <div className="fw-semibold" style={{ fontSize: 15, color: "#1f160d" }}>Internal Notes</div>
            <div style={{ fontSize: 12, color: "#7a6b5d" }}>Visible to authorised staff only</div>
          </div>
        </div>
        <textarea
          className="form-control"
          style={{ background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 12, color: "#1f160d", fontSize: 13 }}
          rows={6}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Add internal notes"
        />
      </div>
      <div className="d-flex align-items-center justify-content-between mt-4">
        <span style={{ fontSize: 12, color: "#7a6b5d" }}>{message || "Changes apply immediately on save."}</span>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          style={{ background: "#2e2214", color: "#ffffff", border: "none", borderRadius: 999, padding: "7px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
        >
          {saving ? "Saving…" : "Save notes"}
        </button>
      </div>
    </div>
  );
}

const KPI_TONES = {
  green: { bg: "#e8f5ee", color: "#1f7a4c" },
  teal: { bg: "#e6f5f0", color: "#157f66" },
  blue: { bg: "#ebf2fc", color: "#2563eb" },
  amber: { bg: "#fef3dc", color: "#9a6700" },
} as const;

export default function SectionRenderer<T>({ config, data, onSelectTab, onTriggerAction, editActionLabel, onEditAction, sectionFilter }: Props<T>) {
  switch (config.type) {
    case "kpis":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 16 }}>
          {config.items.map((item) => {
            const tone = KPI_TONES[item.tone ?? "amber"];
            const sub = typeof item.sublabel === "function" ? item.sublabel(data) : item.sublabel;
            return (
              <div key={item.label} className="briksy-d-card d-flex align-items-start gap-3" style={{ padding: "16px 18px" }}>
                {item.icon && (
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: tone.bg,
                      color: tone.color,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    {item.icon}
                  </span>
                )}
                <div style={{ minWidth: 0 }}>
                  <div className="briksy-d-label" style={{ marginBottom: 2 }}>{item.label}</div>
                  <div className="fw-semibold" style={{ fontSize: 22, lineHeight: 1.15, color: "#1f160d" }}>{item.value(data)}</div>
                  {sub && <div style={{ fontSize: 11.5, color: "#635547", marginTop: 4 }}>{sub}</div>}
                </div>
              </div>
            );
          })}
        </div>
      );

    case "info":
      return <InfoCard config={config} data={data} onTriggerAction={onTriggerAction} editActionLabel={editActionLabel} onEditAction={onEditAction} />;
    
    case "table":
      return <RelatedTable config={config} data={data} />;
    
    case "custom": {
      const CustomComponent = config.component as React.ComponentType<{
        data: T;
        onSelectTab?: (tabId: string) => void;
        onTriggerAction?: (labelMatch: string) => void;
        sectionFilter?: string;
      }>;
      if (config.bare) {
        return <CustomComponent data={data} onSelectTab={onSelectTab} onTriggerAction={onTriggerAction} sectionFilter={sectionFilter} />;
      }
      return (
        <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 14 }} className="h-100 p-5">
          <div className="fw-semibold mb-4" style={{ fontSize: 14.5, color: "#1f160d" }}>{config.title}</div>
          <CustomComponent data={data} onSelectTab={onSelectTab} onTriggerAction={onTriggerAction} sectionFilter={sectionFilter} />
        </div>
      );
    }

    case "gallery":
      return <GalleryWidget config={config} data={data} onTriggerAction={onTriggerAction} />;

    case "map":
      return <MapWidget config={config} data={data} onTriggerAction={onTriggerAction} />;

    case "timeline":
      return <TimelineWidget config={config} data={data} />;
    case "emails":
      return (
        <div className="briksy-d-card h-100">
          <div className="briksy-d-card-head">
            <span className="briksy-d-card-title">{config.title}</span>
          </div>
          {(() => {
            const record = data as T & { emails?: unknown[]; email_history?: unknown[] };
            const emails = Array.isArray(record?.email_history)
              ? record.email_history
              : Array.isArray(record?.emails) ? record.emails : [];
            if (emails.length === 0) {
              return <div style={{ fontSize: 13, color: "#7a6b5d" }}>No email history is available for this record.</div>;
            }
            return (
              <div className="d-flex flex-column gap-3">
                {emails.map((email, index) => {
                  const item = (email ?? {}) as { subject?: string; to?: string; recipient?: string; sent_at?: string; created_at?: string; status?: string };
                  return (
                    <div key={index} className="briksy-d-subcard">
                      <div className="fw-semibold" style={{ fontSize: 13.5 }}>{item.subject || "—"}</div>
                      <div style={{ fontSize: 12, color: "#7a6b5d", marginTop: 4 }}>
                        {[item.to || item.recipient, item.status, item.sent_at || item.created_at ? formatTimestamp(item.sent_at || item.created_at) : null].filter(Boolean).join(" · ") || "—"}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      );

    case "notes":
      return <NotesWidget data={data as Record<string, unknown>} />;

    default:
      return (
        <div className="alert alert-warning">
          Unknown section type
        </div>
      );
  }
}
