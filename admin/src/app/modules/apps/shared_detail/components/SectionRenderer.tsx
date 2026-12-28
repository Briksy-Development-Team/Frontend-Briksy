import React from "react";
import type { SectionConfig } from "../core/DetailTypes";
import InfoCard from "./sections/InfoCard";
import GalleryWidget from "./sections/GalleryWidget";
import RelatedTable from "./sections/RelatedTable";
import MapWidget from "./sections/MapWidget";
import TimelineWidget from "./sections/TimelineWidget";
import { useEffect, useState } from "react";
import { updateSeekerApi } from "../../../../services/features/seeker/seekerApi";

type Props<T> = {
  config: SectionConfig<T>;
  data: T;
  onSelectTab?: (tabId: string) => void;
  onTriggerAction?: (labelMatch: string) => void;
  editActionLabel?: string;
  onEditAction?: () => void;
  sectionFilter?: string;
};

function NotesWidget({ data }: { data: any }) {
  const [notes, setNotes] = useState<string>(data?.admin_notes ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => setNotes(data?.admin_notes ?? ""), [data?.admin_notes]);
  const save = async () => {
    if (!data?.id) return;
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

export default function SectionRenderer<T>({ config, data, onSelectTab, onTriggerAction, editActionLabel, onEditAction, sectionFilter }: Props<T>) {
  switch (config.type) {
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
      // Placeholders for advanced widgets to be implemented in Phase 2
      return (
        <div className="card shadow-sm h-100 border-dashed border-primary">
          <div className="card-header border-0 pt-5">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-semibold text-gray-900">{config.title}</span>
            </h3>
          </div>
          <div className="card-body pt-5 d-flex align-items-center justify-content-center">
            <div className="text-muted text-center">
              <div className="fs-6 fw-semibold">[{config.type.toUpperCase()} WIDGET PLACEHOLDER]</div>
              <div className="fs-7 mt-2">This widget will be fully implemented in Phase 2.</div>
            </div>
          </div>
        </div>
      );

    case "notes":
      return <NotesWidget data={data} />;

    default:
      return (
        <div className="alert alert-warning">
          Unknown section type
        </div>
      );
  }
}
