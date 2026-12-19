import { useEffect, useState } from "react";
import { PopoverMenu, PopoverSearch, Switch } from "./PopoverMenu";
import { BriksyDateRangePicker } from "../../../../component/BriksyDatePicker";
import { dotColor } from "../../types";

type Range = { min?: number; max?: number };
type DateRange = { from?: string; to?: string };
type FilterValue = (string | number)[] | Range | DateRange | string | boolean;
export type FilterOption = string | number | { label: string; value: string | number };
export type FilterConfig = { key: string; label: string; type?: string; options?: FilterOption[] | unknown; [key: string]: unknown };
export type { FilterValue };

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const omit = <T extends Record<string, unknown>>(obj: T, key: string) => { const next = { ...obj }; delete next[key]; return next; };
const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const getPresetRange = (preset: string): DateRange => {
  const now = new Date();
  if (preset === "today") return { from: fmt(now), to: fmt(now) };
  if (preset === "week") {
    const mon = new Date(now);
    mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    return { from: fmt(mon), to: fmt(sun) };
  }
  if (preset === "month") return { from: fmt(new Date(now.getFullYear(), now.getMonth(), 1)), to: fmt(new Date(now.getFullYear(), now.getMonth() + 1, 0)) };
  if (preset === "year") return { from: `${now.getFullYear()}-01-01`, to: `${now.getFullYear()}-12-31` };
  return {};
};

const PRESETS = [["today", "Today"], ["week", "This Week"], ["month", "This Month"], ["year", "This Year"]] as const;

const FilterIcon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

type Props = {
  filters: FilterConfig[];
  appliedFilters?: Record<string, unknown>;
  onFilterChange: (filters: Record<string, FilterValue>) => void;
  onReset?: () => void;
  total?: number;
};

const FilterDropdown = ({ filters, appliedFilters, onFilterChange, onReset, total }: Props) => {
  const [values, setValues] = useState<Record<string, FilterValue>>({});
  const [open, setOpen] = useState<string | null>(filters[0]?.key ?? null);
  const [activePreset, setActivePreset] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!appliedFilters) return;
    setValues(appliedFilters as Record<string, FilterValue>);
    setActivePreset({});
  }, [appliedFilters]);

  const selected = (v: FilterValue | undefined) => (Array.isArray(v) ? v : typeof v === "string" || typeof v === "number" ? [v] : []);

  const toggleValue = (key: string, value: string | number, single: boolean) =>
    setValues((prev) => {
      const cur = selected(prev[key]);
      const has = cur.includes(value);
      if (!single) return { ...prev, [key]: has ? cur.filter((x) => x !== value) : [...cur, value] };
      return has ? omit(prev, key) : { ...prev, [key]: String(value) };
    });

  const setRange = (key: string, field: "min" | "max" | "from" | "to", val: string) => {
    if (field === "from" || field === "to") setActivePreset((p) => omit(p, key));
    setValues((prev) => ({
      ...prev,
      [key]: { ...(isRecord(prev[key]) ? prev[key] : {}), [field]: val === "" ? undefined : field === "min" || field === "max" ? Number(val) : val },
    }));
  };

  const getCount = (key: string) => {
    const val = values[key];
    if (!val) return 0;
    if (Array.isArray(val)) return val.length;
    if (isRecord(val)) return Number(Boolean((val as Range).min || (val as Range).max || (val as DateRange).from || (val as DateRange).to));
    if (typeof val === "string") return Number(val.trim().length > 0);
    return Number(Boolean(val));
  };

  const activeCount = filters.filter(({ key }) => getCount(key) > 0).length;
  const q = query.trim().toLowerCase();
  const visible = filters.filter(
    (f) => !q || f.label.toLowerCase().includes(q) || (Array.isArray(f.options) && (f.options as FilterOption[]).some((o) => (isRecord(o) ? String(o.label) : String(o)).toLowerCase().includes(q))),
  );

  return (
    <PopoverMenu
      icon={FilterIcon}
      label="Filter"
      title="Filters"
      badge={`${activeCount} active`}
      triggerActive={activeCount > 0}
      triggerBadge={activeCount > 0 ? activeCount : undefined}
      onReset={() => { setValues({}); setActivePreset({}); setQuery(""); onReset ? onReset() : onFilterChange({}); }}
      onApply={() => onFilterChange(values)}
      className="briksy-filter-popover-panel"
      placement="auto-end"
    >
      <PopoverSearch
        value={query}
        onChange={setQuery}
        placeholder="Find a filter..."
        actionLabel="Clear all"
        onAction={() => { setValues({}); setActivePreset({}); }}
        meta={total !== undefined ? `${total} results` : undefined}
      />

      <div className="briksy-filter-list">
        {visible.map((f) => {
          const isOpen = open === f.key;
          const count = getCount(f.key);
          return (
            <div key={f.key} className="briksy-filter-group">
              <button type="button" className="briksy-filter-trigger" onClick={() => setOpen((p) => (p === f.key ? null : f.key))}>
                <span className="d-inline-flex align-items-center gap-2">
                  <span>{f.label}</span>
                  {count > 0 && <span className="briksy-popover-pill">{count}</span>}
                </span>
                <span style={{ fontSize: 16, fontWeight: 400, color: "#7C5F42" }}>{isOpen ? "−" : "+"}</span>
              </button>

              {isOpen && (
                <div className="briksy-filter-body">
                  {f.type === "select" && Array.isArray(f.options) && (
                    <div style={{ maxHeight: 220, overflowY: "auto" }}>
                      {(f.options as FilterOption[]).map((opt) => {
                        const label = isRecord(opt) && "label" in opt ? String(opt.label) : String(opt);
                        const value = isRecord(opt) && "value" in opt ? (opt.value as string | number) : (opt as string | number);
                        const dot = dotColor(`${label} ${value}`);
                        return (
                          <div key={String(value)} className="briksy-filter-opt">
                            <span className="briksy-filter-opt-label">
                              {dot && <span className="briksy-filter-dot" style={{ background: dot }} />}
                              <span className="text-truncate">{label}</span>
                            </span>
                            <Switch checked={selected(values[f.key]).includes(value)} label={`Toggle ${label}`} onChange={() => toggleValue(f.key, value, f.single === true)} />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {f.type === "range" && (
                    <div className="briksy-filter-grid">
                      {(["min", "max"] as const).map((field) => (
                        <div key={field}>
                          <label className="briksy-filter-field-label">{field === "min" ? "Min" : "Max"}</label>
                          <input
                            type="number"
                            placeholder={field === "min" ? "Min" : "Max"}
                            className="briksy-filter-input"
                            min="0"
                            onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
                            value={(values[f.key] as Range)?.[field] ?? ""}
                            onChange={(e) => setRange(f.key, field, e.target.value)}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {f.type === "dateRange" && (
                    <div>
                      <div className="briksy-filter-presets">
                        {PRESETS.map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            className={`briksy-filter-chip${activePreset[f.key] === id ? " is-active" : ""}`}
                            onClick={() => {
                              const off = activePreset[f.key] === id;
                              setActivePreset((p) => (off ? omit(p, f.key) : { ...p, [f.key]: id }));
                              setValues((p) => (off ? omit(p, f.key) : { ...p, [f.key]: getPresetRange(id) }));
                            }}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <BriksyDateRangePicker
                        ariaLabel={`${f.label} date range`}
                        placeholder="Select date range"
                        startValue={(values[f.key] as DateRange)?.from ?? ""}
                        endValue={(values[f.key] as DateRange)?.to ?? ""}
                        onRangeChange={(from, to) => {
                          setActivePreset((p) => omit(p, f.key));
                          setValues((p) => (!from && !to ? omit(p, f.key) : { ...p, [f.key]: { from, to } }));
                        }}
                      />
                    </div>
                  )}

                  {f.type === "text" && (
                    <input
                      type="text"
                      className="briksy-filter-input"
                      placeholder={`Filter by ${f.label.toLowerCase()}...`}
                      value={(values[f.key] as string) ?? ""}
                      onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    />
                  )}

                  {f.type === "boolean" && (
                    <div className="briksy-filter-opt">
                      <span className="briksy-filter-opt-label">Yes / Enabled</span>
                      <Switch checked={Boolean(values[f.key])} label={`Toggle ${f.label}`} onChange={() => setValues((p) => (p[f.key] ? omit(p, f.key) : { ...p, [f.key]: true }))} />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PopoverMenu>
  );
};

export { FilterDropdown };
