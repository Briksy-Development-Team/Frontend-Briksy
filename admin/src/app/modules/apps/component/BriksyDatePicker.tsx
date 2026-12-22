import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./ModalShell.css";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const PRESETS = [["today", "Today"], ["last7", "Last 7d"], ["last14", "Last 14d"], ["month", "Whole Month"] ] as const;

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const parseIso = (val?: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(val ?? "");
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};

const fmtDisplay = (val?: string) =>
  parseIso(val)?.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) ?? "";

const diffDays = (start?: string, end?: string) => {
  const s = parseIso(start);
  const e = parseIso(end);
  return s && e ? Math.max(1, Math.round((e.getTime() - s.getTime()) / 86400000) + 1) : 0;
};

const CalendarSvg = (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: "#7a6b5d" }}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

type CommonProps = {
  placeholder?: string;
  disabled?: boolean;
  compact?: boolean;
  borderless?: boolean;
  portal?: boolean;
  ariaLabel?: string;
};

type BaseProps = CommonProps & {
  mode: "single" | "range";
  startValue: string;
  endValue?: string;
  onSelectSingle?: (val: string) => void;
  onSelectRange?: (start: string, end: string) => void;
};

const BriksyCalendarBase = ({
  mode,
  startValue,
  endValue = "",
  onSelectSingle,
  onSelectRange,
  placeholder = "Select date",
  disabled = false,
  compact = false,
  borderless = false,
  portal = true,
  ariaLabel,
}: BaseProps) => {
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(startValue);
  const [draftEnd, setDraftEnd] = useState(endValue);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const now = new Date();
  const todayIso = toIso(now);
  const initDate = parseIso(startValue) ?? parseIso(endValue) ?? now;
  const [view, setView] = useState(() => ({ y: initDate.getFullYear(), m: initDate.getMonth() }));

  useEffect(() => {
    setDraftStart(startValue);
    setDraftEnd(mode === "range" ? endValue : "");
    if (!open) { setRect(null); return; }
    setActivePreset(null);
    const d = parseIso(startValue) ?? parseIso(endValue);
    if (d) setView({ y: d.getFullYear(), m: d.getMonth() });
    const updateRect = () => setRect(triggerRef.current?.getBoundingClientRect() ?? null);
    updateRect();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node | null;
      if (!triggerRef.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    if (portal) {
      window.addEventListener("scroll", updateRect, true);
      window.addEventListener("resize", updateRect);
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", updateRect, true);
      window.removeEventListener("resize", updateRect);
    };
  }, [open, startValue, endValue, mode, portal]);

  const cells = useMemo(() => {
    const firstDay = new Date(view.y, view.m, 1).getDay();
    const total = Math.ceil((firstDay + new Date(view.y, view.m + 1, 0).getDate()) / 7) * 7;
    return Array.from({ length: total }, (_, i) => {
      const dt = new Date(view.y, view.m, i - firstDay + 1);
      return { iso: toIso(dt), day: dt.getDate(), outside: dt.getMonth() !== view.m };
    });
  }, [view]);

  const applyPreset = (id: string) => {
    setActivePreset(id);
    const shift = (n: number) => toIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));
    if (id === "today") { setDraftStart(todayIso); setDraftEnd(todayIso); }
    else if (id === "last7") { setDraftStart(shift(-6)); setDraftEnd(todayIso); }
    else if (id === "last14") { setDraftStart(shift(-13)); setDraftEnd(todayIso); }
    else { setDraftStart(toIso(new Date(view.y, view.m, 1))); setDraftEnd(toIso(new Date(view.y, view.m + 1, 0))); }
  };

  const handleDayClick = (iso: string) => {
    setActivePreset(null);
    if (mode === "single") { onSelectSingle?.(iso); setOpen(false); return; }
    if (!draftStart || draftEnd) { setDraftStart(iso); setDraftEnd(""); }
    else if (iso < draftStart) { setDraftEnd(draftStart); setDraftStart(iso); }
    else setDraftEnd(iso);
  };

  const rangeDays = mode === "range" && draftStart ? diffDays(draftStart, draftEnd || draftStart) : 0;
  const spaceBelow = rect ? window.innerHeight - rect.bottom - 12 : 420;
  const openAbove = rect ? spaceBelow < 370 && rect.top > spaceBelow : false;
  const display = mode === "range"
    ? (startValue || endValue ? `${fmtDisplay(startValue) || "Start"} → ${fmtDisplay(endValue) || "End"}` : "")
    : fmtDisplay(startValue);

  const calendarNode = open && (
    <div
      ref={menuRef}
      className="briksy-select-menu briksy-cal"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: portal ? "fixed" : "absolute",
        zIndex: 1085,
        width: 320,
        padding: 0,
        overflow: "hidden",
        ...(portal && rect
          ? { ...(openAbove ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }), left: Math.max(12, Math.min(rect.left, window.innerWidth - 332)) }
          : { top: "calc(100% + 6px)", left: 0 }),
      }}
    >
      <style>{`
        .briksy-cal-nav{width:28px;height:28px;border-radius:8px;border:1px solid #e6ddd2;background:#fff;color:#4a3d31;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
        .briksy-cal-chip{border-radius:999px;border:1px solid #e6ddd2;background:#fff;color:#5c4e41;font-size:11px;font-weight:600;padding:4px 10px;cursor:pointer}
        .briksy-cal-chip.active{border-color:#312516;background:#312516;color:#fff}
        .briksy-cal-day{height:32px;font-size:12px;font-weight:500;cursor:pointer;padding:0;border:none;background:transparent;color:#1f160d}
        .briksy-cal-day.outside{color:#b8aca0}
        .briksy-cal-day.today{border:1px solid #d6cbbd;font-weight:700}
        .briksy-cal-day.in-range{background:#efe9df;border-radius:0}
        .briksy-cal-day.selected{background:#312516;color:#fff;font-weight:700;border:none}
      `}</style>

      <div style={{ background: "#fbf9f5", borderBottom: "1px solid #ece4da", padding: "12px 12px 10px" }}>
        <div className="d-flex align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2 flex-grow-1" style={{ background: "#fff", border: "1px solid #e6ddd2", borderRadius: 10, padding: "6px 10px", fontSize: 12, fontWeight: 600, color: "#1f160d", minWidth: 0 }}>
            {CalendarSvg}
            <span className="text-truncate">
              {mode === "range"
                ? (draftStart ? `${fmtDisplay(draftStart)}  →  ${draftEnd ? fmtDisplay(draftEnd) : "End date"}` : "Select date range")
                : (draftStart ? fmtDisplay(draftStart) : "Select date")}
            </span>
          </div>
          {rangeDays > 0 && (
            <span style={{ background: "#f3eee6", border: "1px solid #e6ddd2", borderRadius: 999, padding: "4px 9px", fontSize: 11, fontWeight: 600, color: "#5c4e41", whiteSpace: "nowrap" }}>
              {rangeDays} {rangeDays === 1 ? "day" : "days"}
            </span>
          )}
        </div>
        {mode === "range" && (
          <div className="d-flex flex-wrap gap-1 mt-2">
            {PRESETS.map(([id, label]) => (
              <button key={id} type="button" className={`briksy-cal-chip${activePreset === id ? " active" : ""}`} onClick={() => applyPreset(id)}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: "12px 12px 10px", background: "#fff" }}>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <button type="button" className="briksy-cal-nav" aria-label="Previous month" onClick={() => setView((p) => { const d = new Date(p.y, p.m - 1, 1); return { y: d.getFullYear(), m: d.getMonth() }; })}>‹</button>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: "#1f160d" }}>
            {new Date(view.y, view.m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </span>
          <button type="button" className="briksy-cal-nav" aria-label="Next month" onClick={() => setView((p) => { const d = new Date(p.y, p.m + 1, 1); return { y: d.getFullYear(), m: d.getMonth() }; })}>›</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", textAlign: "center", marginBottom: 4 }}>
          {WEEKDAYS.map((w) => <div key={w} style={{ fontSize: 11, fontWeight: 600, color: "#6b5a48", padding: "3px 0" }}>{w}</div>)}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", rowGap: 3 }}>
          {cells.map((c) => {
            const effEnd = mode === "range" ? (draftEnd || draftStart) : draftStart;
            const isStart = Boolean(draftStart && c.iso === draftStart);
            const isEnd = Boolean(effEnd && c.iso === effEnd);
            const inRange = mode === "range" && Boolean(draftStart && effEnd && c.iso > draftStart && c.iso < effEnd);
            const selected = isStart || isEnd;
            const radius = isStart && isEnd ? 8 : isStart ? "8px 0 0 8px" : isEnd ? "0 8px 8px 0" : undefined;

            return (
              <button
                key={c.iso}
                type="button"
                className={`briksy-cal-day${c.outside ? " outside" : ""}${c.iso === todayIso ? " today" : ""}${inRange ? " in-range" : ""}${selected ? " selected" : ""}`}
                style={{ borderRadius: selected ? radius : inRange ? 0 : 8 }}
                onClick={() => handleDayClick(c.iso)}
              >
                {c.day}
              </button>
            );
          })}
        </div>

        <div className="d-flex align-items-center justify-content-between pt-3 mt-3" style={{ borderTop: "1px solid #f0eae1" }}>
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              style={{ border: "none", background: "transparent", color: "#7a6b5d", fontSize: 12, fontWeight: 600, cursor: "pointer", padding: 0 }}
              onClick={() => { setDraftStart(""); setDraftEnd(""); setActivePreset(null); mode === "range" ? onSelectRange?.("", "") : onSelectSingle?.(""); setOpen(false); }}
            >
              Clear
            </button>
            <button
              type="button"
              style={{ border: "none", background: "transparent", color: "#1f160d", fontSize: 12, fontWeight: 700, cursor: "pointer", padding: 0 }}
              onClick={() => {
                setView({ y: now.getFullYear(), m: now.getMonth() });
                if (mode === "single") { onSelectSingle?.(todayIso); setOpen(false); }
                else { setDraftStart(todayIso); setDraftEnd(todayIso); setActivePreset("today"); }
              }}
            >
              Today
            </button>
          </div>
          {mode === "range" && (
            <button
              type="button"
              style={{ border: "none", background: "#312516", color: "#fff", borderRadius: 999, padding: "6px 14px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}
              onClick={() => { onSelectRange?.(draftStart, draftEnd || draftStart); setOpen(false); }}
            >
              Apply Range
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ position: "relative", width: compact ? "auto" : "100%" }}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        className={`briksy-select-trigger${open ? " is-open" : ""}`}
        style={{
          ...(borderless
            ? { border: "none", background: "transparent", padding: "4px 6px", minHeight: 32, height: 32, boxShadow: "none" }
            : compact
              ? { minHeight: 34, height: 34, padding: "4px 10px" }
              : undefined),
          opacity: disabled ? 0.55 : 1,
          cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 12.5,
        }}
        onClick={() => !disabled && setOpen((p) => !p)}
      >
        <span className="d-inline-flex align-items-center gap-2 text-truncate" style={{ color: display ? "#1f160d" : "#8c7d6e" }}>
          {CalendarSvg}
          <span className="text-truncate">{display || placeholder}</span>
        </span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : undefined }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (portal ? createPortal(calendarNode, document.body) : calendarNode)}
    </div>
  );
};

export const BriksyDatePicker = ({ value, onChange, ...rest }: CommonProps & { value: string; onChange: (val: string) => void }) => (
  <BriksyCalendarBase mode="single" startValue={value} onSelectSingle={onChange} {...rest} />
);

export const BriksyDateRangePicker = ({
  startValue,
  endValue,
  onRangeChange,
  placeholder = "Select date range",
  ...rest
}: CommonProps & { startValue: string; endValue: string; onRangeChange: (start: string, end: string) => void }) => (
  <BriksyCalendarBase mode="range" startValue={startValue} endValue={endValue} onSelectRange={onRangeChange} placeholder={placeholder} {...rest} />
);
