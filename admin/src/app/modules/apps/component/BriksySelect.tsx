import { type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./ModalShell.css";

export type BriksySelectOption = { value: string; label: string; icon?: ReactNode };

export const BriksySelect = ({
  label,
  options,
  value,
  onChange,
  placeholder = "Select...",
  compact = false,
}: {
  label: string;
  options: BriksySelectOption[];
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  compact?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node | null;
      if (!triggerRef.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open]);

  const selected = options.find((o) => o.value === value);
  const rect = open ? triggerRef.current?.getBoundingClientRect() : null;
  const spaceBelow = rect ? window.innerHeight - rect.bottom - 12 : 240;
  const openAbove = rect ? spaceBelow < 150 && rect.top > spaceBelow : false;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`briksy-select-trigger${open ? " is-open" : ""}`}
        style={compact ? { width: "auto", minHeight: 32, padding: "4px 10px", minWidth: 96, flexShrink: 0 } : undefined}
        onClick={() => setOpen((p) => !p)}
      >
        <span className="d-inline-flex align-items-center gap-2 text-truncate">
          {selected?.icon && <span className="d-inline-flex flex-shrink-0">{selected.icon}</span>}
          <span className="text-truncate">{selected?.label ?? placeholder}</span>
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, transition: "transform 0.18s ease", transform: open ? "rotate(180deg)" : undefined }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && rect && createPortal(
        <div
          ref={menuRef}
          className="briksy-select-menu"
          style={{
            ...(openAbove ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }),
            left: Math.min(rect.left, window.innerWidth - Math.max(rect.width, compact ? 130 : 180) - 12),
            width: Math.max(rect.width, compact ? 130 : 180),
          }}
        >
          <div className="briksy-select-header">
            <span>Select {label}</span>
            <span className="briksy-modal-badge">{options.length} options</span>
          </div>
          <div className="briksy-select-list" style={{ maxHeight: Math.min(240, Math.max(120, (openAbove ? rect.top - 12 : spaceBelow) - 44)) }}>
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`briksy-select-opt${opt.value === value ? " is-selected" : ""}`}
                onClick={() => { onChange(opt.value); setOpen(false); }}
              >
                <span className="d-inline-flex align-items-center gap-2 text-truncate">
                  {opt.icon && <span className="d-inline-flex flex-shrink-0">{opt.icon}</span>}
                  <span className="text-truncate">{opt.label}</span>
                </span>
                {opt.value === value && <span>✓</span>}
              </button>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
};
