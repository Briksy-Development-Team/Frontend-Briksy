import React from "react";
import type { EmailsSectionConfig } from "../../core/DetailTypes";

type Props = {
  config: EmailsSectionConfig;
};

export default function EmailThreadWidget({ config }: Props) {
  return (
    <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 }} className="h-100 p-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center gap-3">
          <span style={{ width: 34, height: 34, borderRadius: "50%", background: "#2e2214", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 13 }}>✉</span>
          <div>
            <div className="fw-semibold" style={{ fontSize: 15, color: "#1f160d" }}>{config.title}</div>
            <div style={{ fontSize: 12, color: "#7a6b5d" }}>Communication History</div>
          </div>
        </div>
      </div>
      <div style={{ background: "#faf7f2", border: "1px dashed #dfd6ca", borderRadius: 12, padding: 20, fontSize: 12.5, color: "#7a6b5d" }}>
        No communication history is available from the API.
      </div>
    </div>
  );
}
