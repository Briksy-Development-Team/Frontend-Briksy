import React from "react";
import type { InfoSectionConfig } from "../../core/DetailTypes";

type Props<T> = {
  config: InfoSectionConfig<T>;
  data: T;
  onTriggerAction?: (labelMatch: string) => void;
};

const LABEL_STYLE = {
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: "0.06em",
  color: "#8c7d6e",
  textTransform: "uppercase" as const,
};

const TILE_STYLE = {
  background: "#faf7f2",
  border: "1px solid #ece4da",
  borderRadius: 12,
  padding: "12px 14px",
};

const renderFieldValue = (label: string, val: unknown): React.ReactNode => {
  if (val === null || val === undefined || val === "") {
    return <span style={{ fontSize: 12.5, color: "#8c7d6e", fontStyle: "italic" }}>Not provided</span>;
  }
  const str = String(val);
  const lowerLbl = label.toLowerCase();
  if (lowerLbl === "status" || lowerLbl.endsWith(" status")) {
    const lower = str.toLowerCase();
    const dotColor = /publish|approv|active|paid|verified|complete/.test(lower)
      ? "#1f7a4c"
      : /reject|cancel|fail|inactive|expired/.test(lower)
        ? "#c0392b"
        : "#b4690e";
    return (
      <span className="d-inline-flex align-items-center gap-2">
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: dotColor, display: "inline-block" }} />
        <span>{val as React.ReactNode}</span>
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
  return val as React.ReactNode;
};

export default function InfoCard<T>({ config, data, onTriggerAction }: Props<T>) {
  const fields = config.fields.map((field) => ({
    label: field.label,
    colSpan: field.colSpan || 6,
    value: typeof field.accessor === "function" ? field.accessor(data) : data[field.accessor as keyof T],
  }));

  const showTopTiles = fields.length >= 4;
  const topTiles = showTopTiles ? fields.slice(0, 4) : [];
  const bodyFields = showTopTiles ? fields.slice(4) : fields;

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 }} className="h-100 p-5 d-flex flex-column">
      <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
        <div>
          <div className="fw-bold" style={{ fontSize: 15, color: "#1f160d" }}>{config.title}</div>
          <div style={{ fontSize: 12, color: "#7a6b5d" }}>Record details and field summary</div>
        </div>
        {onTriggerAction && (
          <button
            type="button"
            onClick={() => onTriggerAction("Edit")}
            style={{ background: "#faf7f2", border: "1px solid #e6ddd2", borderRadius: 999, padding: "5px 12px", fontSize: 11.5, fontWeight: 600, color: "#4a3d31", cursor: "pointer" }}
          >
            ✎ Edit
          </button>
        )}
      </div>

      {topTiles.length > 0 && (
        <div className="row g-3 pb-4" style={{ borderBottom: bodyFields.length ? "1px solid #f2ede5" : undefined }}>
          {topTiles.map((f, idx) => (
            <div key={idx} className="col-6 col-md-3">
              <div style={TILE_STYLE} className="h-100">
                <div style={LABEL_STYLE}>{f.label}</div>
                <div className="fw-bold mt-1 text-break" style={{ fontSize: 13.5, color: "#1f160d" }}>
                  {renderFieldValue(f.label, f.value)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {bodyFields.length > 0 && (
        <div className={`row g-4 ${topTiles.length > 0 ? "pt-4" : ""}`}>
          {bodyFields.map((f, idx) => (
            <div key={idx} className={`col-12 col-md-${f.colSpan}`}>
              <div style={LABEL_STYLE}>{f.label}</div>
              <div className="fw-semibold mt-1 text-break" style={{ fontSize: 13, color: "#1f160d" }}>
                {renderFieldValue(f.label, f.value)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
