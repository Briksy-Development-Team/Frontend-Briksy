import React, { useState } from "react";
import type { InfoSectionConfig } from "../../core/DetailTypes";
import { getDisplayId } from "../../../../../services/utils/displayId";

type Props<T> = {
  config: InfoSectionConfig<T>;
  data: T;
  onTriggerAction?: (labelMatch: string) => void;
  editActionLabel?: string;
  onEditAction?: () => void;
};

const LABEL_STYLE = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: "0.06em",
  color: "#8c7d6e",
  textTransform: "uppercase" as const,
};

const SUB_CARD = {
  background: "#faf7f2",
  border: "1px solid #ece4da",
  borderRadius: 14,
  padding: 16,
};

const WHITE_TILE = {
  background: "#ffffff",
  border: "1px solid #ece4da",
  borderRadius: 12,
  padding: "10px 14px",
};

const UNSET_STRINGS = new Set([
  "",
  "—",
  "-",
  "n/a",
  "none",
  "not provided",
  "no highlights specified.",
  "no terms specified.",
  "no notes added.",
  "no description provided.",
]);

const isUnsetValue = (val: unknown) => {
  if (val === null || val === undefined) return true;
  if (typeof val === "string") return UNSET_STRINGS.has(val.trim().toLowerCase());
  return false;
};

const getStatusColors = (raw: string) => {
  const lower = raw.toLowerCase();
  if (/publish|approv|active|paid|verif|complet/.test(lower)) {
    return { bg: "#e8f5ee", border: "#b8dfc8", color: "#1f7a4c", dot: "#1f7a4c" };
  }
  if (/reject|cancel|fail|inact|expir|block/.test(lower)) {
    return { bg: "#fbeae8", border: "#f1c2bd", color: "#c0392b", dot: "#c0392b" };
  }
  return { bg: "#fef3dc", border: "#f1d7a2", color: "#9a6700", dot: "#b4690e" };
};

const renderFieldValue = (label: string, val: unknown): React.ReactNode => {
  if (val === null || val === undefined || val === "") {
    return <span style={{ fontSize: 12.5, color: "#8c7d6e", fontStyle: "italic" }}>Not provided</span>;
  }
  const str = String(val);
  const lowerLbl = label.toLowerCase();
  if (lowerLbl === "status" || lowerLbl.endsWith(" status")) {
    const dotColor = getStatusColors(str).dot;
    return (
      <span className="d-inline-flex align-items-center gap-2">
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: dotColor, display: "inline-block" }} />
        <span className="text-capitalize">{val as React.ReactNode}</span>
      </span>
    );
  }
  if (lowerLbl.includes("verified") && (str === "Yes" || str === "No")) {
    return (
      <span style={{ color: str === "Yes" ? "#1f7a4c" : "#b4690e" }}>
        {str === "Yes" ? "✓ Yes" : "No"}
      </span>
    );
  }
  return <span style={{ whiteSpace: "pre-wrap" }}>{val as React.ReactNode}</span>;
};

export default function InfoCard<T>({ config, data, onTriggerAction, editActionLabel, onEditAction }: Props<T>) {
  const [hideUnset, setHideUnset] = useState(false);

  const fields = config.fields.map((field) => ({
    label: field.label,
    colSpan: field.colSpan || 6,
    value: typeof field.accessor === "function" ? field.accessor(data) : data[field.accessor as keyof T],
  }));

  const d = (data ?? {}) as Record<string, unknown>;
  const rawStatus =
    (typeof d.status === "string" && d.status) ||
    (typeof d.business_verification_status === "string" && d.business_verification_status) ||
    (typeof d.is_active === "boolean" ? (d.is_active ? "Active" : "Inactive") : "");
  const statusText = rawStatus ? rawStatus.replace(/_/g, " ") : "";
  const statusStyle = statusText ? getStatusColors(statusText) : null;
  const displayId = getDisplayId(d as Parameters<typeof getDisplayId>[0]);
  const handleEdit = onEditAction ?? (onTriggerAction ? () => onTriggerAction("Edit") : undefined);

  const visibleFields = hideUnset ? fields.filter((f) => !isUnsetValue(f.value)) : fields;
  const showTopTiles = visibleFields.length >= 4;
  const topTiles = showTopTiles ? visibleFields.slice(0, 4) : [];
  const bodyFields = showTopTiles ? visibleFields.slice(4) : visibleFields;

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16, color: "#1f160d" }} className="h-100 p-5 d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="d-flex align-items-center gap-3">
          <span style={{ width: 36, height: 36, borderRadius: "50%", background: "#2e2214", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 9h10M7 13h6M7 17h4" /></svg>
          </span>
          <div>
            <div className="fw-semibold" style={{ fontSize: 15 }}>{config.title}</div>
            <div style={{ fontSize: 12, color: "#7a6b5d" }}>Structured record specifications &amp; summary</div>
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          {displayId && displayId !== "—" && (
            <span style={{ background: "#faf7f2", border: "1px solid #e6ddd2", borderRadius: 999, padding: "4px 11px", fontSize: 11.5, fontWeight: 600, fontFamily: "ui-monospace, monospace", color: "#4a3d31" }}>
              {displayId}
            </span>
          )}
          {statusStyle && statusText && (
            <span style={{ background: statusStyle.bg, border: `1px solid ${statusStyle.border}`, color: statusStyle.color, borderRadius: 999, padding: "4px 12px", fontSize: 11.5, fontWeight: 600 }} className="d-inline-flex align-items-center gap-2 text-capitalize">
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: statusStyle.dot }} />
              {statusText}
            </span>
          )}
          <button
            type="button"
            onClick={() => setHideUnset((p) => !p)}
            className="d-inline-flex align-items-center gap-1"
            style={{
              background: hideUnset ? "#2e2214" : "#faf7f2",
              color: hideUnset ? "#ffffff" : "#5c4e41",
              border: hideUnset ? "1px solid #2e2214" : "1px solid #e6ddd2",
              borderRadius: 999,
              padding: "5px 11px",
              fontSize: 11.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" /></svg>
            <span>{hideUnset ? "Showing set" : "Hide unset"}</span>
          </button>
          {handleEdit && (
            <button
              type="button"
              onClick={handleEdit}
              style={{ background: "#faf7f2", border: "1px solid #e6ddd2", borderRadius: 999, padding: "5px 12px", fontSize: 12, fontWeight: 600, color: "#1f160d", cursor: "pointer" }}
            >
              ✎ {editActionLabel || "Edit"}
            </button>
          )}
        </div>
      </div>

      {visibleFields.length === 0 ? (
        <div style={{ ...SUB_CARD, fontSize: 12.5, color: "#7a6b5d" }}>No populated fields to display.</div>
      ) : (
        <div style={SUB_CARD} className="d-flex flex-column gap-3">
          {topTiles.length > 0 && (
            <div className="row g-3">
              {topTiles.map((f, idx) => (
                <div key={idx} className="col-6 col-md-3">
                  <div style={WHITE_TILE} className="h-100">
                    <div style={LABEL_STYLE}>{f.label}</div>
                    <div className="fw-semibold mt-1 text-break" style={{ fontSize: 13.5, color: "#1f160d" }}>
                      {renderFieldValue(f.label, f.value)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {bodyFields.length > 0 && (
            <div className="row g-3">
              {bodyFields.map((f, idx) => (
                <div key={idx} className={`col-12 col-md-${f.colSpan}`}>
                  <div style={WHITE_TILE} className="h-100">
                    <div style={LABEL_STYLE}>{f.label}</div>
                    <div className="fw-semibold mt-1 text-break" style={{ fontSize: 13, color: "#1f160d" }}>
                      {renderFieldValue(f.label, f.value)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
