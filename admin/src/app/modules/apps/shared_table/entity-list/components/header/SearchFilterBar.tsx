import { useEffect, useRef, useState, type ReactNode } from "react";
import { dotColor } from "../../types";

export type SearchFilterOption = string | { label: string; value: string; dot?: string };

export type SearchFilterField = {
  key: string;
  label: string;
  type?: "search" | "text" | "select" | "date";
  placeholder?: string;
  options?: SearchFilterOption[];
  span?: number;
  disabled?: boolean;
};

type Props = {
  fields: SearchFilterField[];
  values: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
  onApply: () => void;
  onReset: () => void;
  extraActions?: ReactNode;
  title?: string;
  className?: string;
};

const normOpt = (opt: SearchFilterOption) =>
  typeof opt === "string"
    ? { label: opt, value: opt, dot: dotColor(opt) }
    : { ...opt, dot: opt.dot ?? dotColor(`${opt.label} ${opt.value}`) };

export const SearchFilterBar = ({
  fields,
  values,
  onChange,
  onApply,
  onReset,
  extraActions,
  title = "Search & Filters",
  className = "",
}: Props) => {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpenKey(null);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const activeCount = fields.filter((f) => Boolean((values[f.key] ?? "").trim())).length;
  const setField = (key: string, val: string) => onChange({ ...values, [key]: val });

  return (
    <div ref={rootRef} className={`briksy-sf-card ${className}`}>
      <div className="briksy-sf-header">
        <div className="d-flex align-items-center gap-2">
          <span className="briksy-popover-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="7" y1="12" x2="17" y2="12" />
              <line x1="10" y1="18" x2="14" y2="18" />
            </svg>
            {title}
          </span>
          <span className="briksy-popover-pill">{activeCount} active</span>
        </div>

        <div className="briksy-sf-actions">
          {extraActions}
          <button type="button" className="briksy-popover-btn-reset" onClick={() => { setOpenKey(null); onReset(); }}>
            Reset
          </button>
          <button type="button" className="briksy-popover-btn-apply" onClick={() => { setOpenKey(null); onApply(); }}>
            <span>✓</span>
            <span>Apply</span>
          </button>
        </div>
      </div>

      <div className="briksy-sf-grid">
        {fields.map((f) => {
          const val = values[f.key] ?? "";
          const opts = (f.options ?? []).map(normOpt);
          const selected = opts.find((o) => o.value === val);
          const isOpen = openKey === f.key;

          return (
            <div key={f.key} className={f.span === 2 ? "briksy-sf-span-2" : undefined}>
              <label className="briksy-filter-field-label">{f.label}</label>

              {f.type === "select" ? (
                <div className="briksy-sf-select-wrap">
                  <button
                    type="button"
                    disabled={f.disabled}
                    className={`briksy-sf-select-btn${isOpen ? " is-open" : ""}`}
                    onClick={() => setOpenKey(isOpen ? null : f.key)}
                  >
                    <span className="text-truncate">{selected ? selected.label : f.placeholder ?? "All"}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isOpen ? "rotate(180deg)" : undefined, flexShrink: 0 }}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>

                  {isOpen && (
                    <div className="briksy-sf-select-menu">
                      {opts.map((opt) => {
                        const isSel = opt.value === val;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            className={`briksy-sf-select-opt${isSel ? " is-selected" : ""}`}
                            onClick={() => {
                              setField(f.key, opt.value);
                              setOpenKey(null);
                            }}
                          >
                            <span className="d-inline-flex align-items-center gap-2 text-truncate">
                              {opt.value !== "" && opt.dot && (
                                <span className="briksy-filter-dot" style={{ background: opt.dot }} />
                              )}
                              <span className="text-truncate">{opt.label}</span>
                            </span>
                            {isSel && <span>✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : f.type === "search" ? (
                <div className="briksy-col-search">
                  <span className="briksy-col-search-icon" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </span>
                  <input
                    type="search"
                    value={val}
                    disabled={f.disabled}
                    placeholder={f.placeholder}
                    onChange={(e) => setField(f.key, e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") onApply(); }}
                  />
                </div>
              ) : (
                <input
                  type={f.type ?? "text"}
                  className="briksy-filter-input"
                  style={{ height: 38 }}
                  value={val}
                  disabled={f.disabled}
                  placeholder={f.placeholder}
                  onChange={(e) => setField(f.key, e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") onApply(); }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
