import React, { useState } from "react";
import type { InfoSectionConfig } from "../../core/DetailTypes";
import { getStatusPillClass } from "../../core/detailHelpers";

type Props<T> = {
  config: InfoSectionConfig<T>;
  data: T;
  onTriggerAction?: (labelMatch: string) => void;
  editActionLabel?: string;
  onEditAction?: () => void;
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

const renderFieldValue = (label: string, val: unknown): React.ReactNode => {
  if (val === null || val === undefined || val === "") return <span style={{ color: "#8c7d6e" }}>—</span>;
  const str = String(val);
  const lowerLbl = label.toLowerCase();
  if (lowerLbl === "status" || lowerLbl.endsWith(" status")) {
    return (
      <span className={`${getStatusPillClass(str)} text-capitalize`}>
        {val as React.ReactNode}
      </span>
    );
  }
  if (lowerLbl.includes("verified") && (str === "Yes" || str === "No")) {
    return <span style={{ color: str === "Yes" ? "#1f7a4c" : "#1f160d" }}>{str}</span>;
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

  const handleEdit = onEditAction ?? (onTriggerAction ? () => onTriggerAction("Edit") : undefined);
  const visibleFields = hideUnset ? fields.filter((f) => !isUnsetValue(f.value)) : fields;
  const footerFields = (config.footerFields ?? []).map((field) => ({
    label: field.label,
    value: typeof field.accessor === "function" ? field.accessor(data) : data[field.accessor as keyof T],
  }));

  return (
    <div className="briksy-d-card h-100">
      <div className="briksy-d-card-head">
        <span className="briksy-d-card-title">{config.title}</span>
        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            onClick={() => setHideUnset((p) => !p)}
            style={{ background: "none", border: "none", padding: 0, fontSize: 12, fontWeight: 500, color: hideUnset ? "#1f160d" : "#7a6b5d", cursor: "pointer" }}
          >
            {hideUnset ? "Show all" : "Hide unset"}
          </button>
          {handleEdit && (
            <button
              type="button"
              onClick={handleEdit}
              className="d-inline-flex align-items-center gap-1"
              style={{
                background: "#ffffff",
                border: "1px solid #e2d9ce",
                borderRadius: 7,
                padding: "4px 10px",
                fontSize: 12,
                fontWeight: 500,
                color: "#1f160d",
                cursor: "pointer",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
              <span>{editActionLabel && editActionLabel !== "Edit" ? editActionLabel : "Edit details"}</span>
            </button>
          )}
        </div>
      </div>

      {visibleFields.length === 0 ? (
        <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>No populated fields to display.</div>
      ) : (
        <div className="briksy-d-fields-4">
          {visibleFields.map((f, idx) => (
            <div key={idx} style={f.colSpan >= 12 ? { gridColumn: "1 / -1" } : undefined}>
              <div className="briksy-d-label">{f.label}</div>
              <div className="briksy-d-val">{renderFieldValue(f.label, f.value)}</div>
            </div>
          ))}
        </div>
      )}

      {footerFields.length > 0 && (
        <div className="mt-4 pt-3" style={{ borderTop: "1px solid #f0eae1" }}>
          {footerFields.map((f) => (
            <div key={f.label} className="briksy-d-kv">
              <span style={{ color: "#635547" }}>{f.label}</span>
              <span className="fw-semibold text-end">{renderFieldValue(f.label, f.value)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
