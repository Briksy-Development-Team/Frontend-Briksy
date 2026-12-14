import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Props = {
  onClose: () => void;
  onExportSelected: () => void;
  onExportCurrent: () => void;
  onExportAll?: () => void;
  selectedCount: number;
  currentCount?: number;
  totalCount?: number;
};

type Mode = "selected" | "current" | "all";

const DownloadIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const ExportModal = ({
  onClose,
  onExportSelected,
  onExportCurrent,
  onExportAll,
  selectedCount,
  currentCount = 0,
  totalCount = 0,
}: Props) => {
  const [mode, setMode] = useState<Mode>(selectedCount > 0 ? "selected" : "current");
  const [closing, setClosing] = useState(false);

  const requestClose = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(onClose, 180);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") requestClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const options: Array<{ id: Mode; label: string; desc: string; count: number; disabled?: boolean; action: () => void }> = [
    { id: "selected", label: "Selected rows", desc: "Only checked rows in the table", count: selectedCount, disabled: selectedCount === 0, action: onExportSelected },
    { id: "current", label: "Current page", desc: "All rows visible in the current view", count: currentCount, action: onExportCurrent },
    { id: "all", label: "All records", desc: "Entire filtered dataset", count: totalCount, action: onExportAll ?? onExportCurrent },
  ];

  const active = options.find((o) => o.id === mode) ?? options[1];

  return createPortal(
    <div className={`briksy-export-backdrop${closing ? " is-closing" : ""}`} role="dialog" aria-modal="true" aria-label="Export Data" onClick={requestClose}>
      <div className="briksy-export-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="briksy-popover-header">
          <span className="briksy-popover-title">
            {DownloadIcon}
            Export Data
          </span>
          <button type="button" className="btn btn-sm btn-icon border-0 bg-transparent" style={{ color: "var(--briksy-dark-brown)", fontWeight: 700, fontSize: 15 }} onClick={requestClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div style={{ padding: "16px 18px" }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", color: "var(--briksy-text-secondary)", marginBottom: 10 }}>
            ROWS TO EXPORT
          </div>
          <div className="briksy-export-group">
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={opt.disabled}
                className={`briksy-export-option${mode === opt.id ? " is-selected" : ""}`}
                onClick={() => setMode(opt.id)}
              >
                <span className="d-flex align-items-start gap-3">
                  <span className="briksy-export-radio mt-1" />
                  <span>
                    <span className="d-block fw-semibold" style={{ fontSize: 13.5, color: "var(--briksy-dark-brown)" }}>{opt.label}</span>
                    <span className="d-block" style={{ fontSize: 12, color: "var(--briksy-text-secondary)" }}>{opt.desc}</span>
                  </span>
                </span>
                <span style={{ fontSize: 13, fontWeight: 500, color: mode === opt.id ? "var(--briksy-dark-brown)" : "var(--briksy-text-secondary)" }}>
                  {opt.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="briksy-popover-footer align-items-center justify-content-between">
          <span style={{ fontSize: 13, color: "var(--briksy-text-secondary)" }}>{active.count} rows</span>
          <div className="d-flex gap-2">
            <button type="button" className="briksy-popover-btn-reset" style={{ flex: "0 0 auto", padding: "0 16px" }} onClick={requestClose}>
              Cancel
            </button>
            <button
              type="button"
              className="briksy-popover-btn-apply d-inline-flex align-items-center gap-2"
              style={{ flex: "0 0 auto", padding: "0 16px" }}
              onClick={() => { active.action(); requestClose(); }}
            >
              {DownloadIcon}
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ExportModal;
