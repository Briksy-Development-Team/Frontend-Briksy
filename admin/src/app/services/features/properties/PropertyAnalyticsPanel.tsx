import { useEffect, useState } from "react";
import { BriksySelect } from "../../../modules/apps/component/BriksySelect";
import { BriksyDateRangePicker } from "../../../modules/apps/component/BriksyDatePicker";
import { fetchPropertyAnalyticsApi, type PropertyAnalytics } from "./property.analytics.api";

type RangePreset = "7d" | "30d" | "90d" | "lifetime" | "custom";

const MONO = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const topRoundedBar = (x: number, y: number, w: number, h: number, r: number) => {
  const rad = Math.min(r, w / 2, h);
  return `M ${x} ${y + h} L ${x} ${y + rad} Q ${x} ${y} ${x + rad} ${y} L ${x + w - rad} ${y} Q ${x + w} ${y} ${x + w} ${y + rad} L ${x + w} ${y + h} Z`;
};

const dateValue = (date: Date) => date.toISOString().slice(0, 10);
const rangeFor = (preset: Exclude<RangePreset, "custom">) => {
  if (preset === "lifetime") return { from: "", to: "" };
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - (preset === "7d" ? 6 : preset === "90d" ? 89 : 29));
  return { from: dateValue(start), to: dateValue(end) };
};

const formatPeriodLabel = (from?: string, to?: string) => {
  if (!from && !to) return "";
  const parse = (v?: string) => (v ? new Date(`${v}T00:00:00`) : null);
  const start = parse(from);
  const end = parse(to);
  if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return [from, to].filter(Boolean).join(" – ");
  }
  const sameYear = start.getFullYear() === end.getFullYear();
  const startStr = start.toLocaleDateString("en-AU", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
  const endStr = end.toLocaleDateString("en-AU", { month: "short", day: "numeric", year: "numeric" });
  return startStr === endStr ? endStr : `${startStr} – ${endStr}`;
};

const PERIOD_SUBTITLES: Record<RangePreset, string> = {
  "7d": "7-day total",
  "30d": "30-day total",
  "90d": "90-day total",
  lifetime: "All-time total",
  custom: "Selected range",
};

const ENGAGEMENT_KEYS: Array<[string, string]> = [
  ["saves", "Saves"],
  ["shares", "Shares"],
  ["inspection_actions", "Inspection actions"],
  ["floorplan_views", "Floorplan views"],
  ["gallery_opens", "Gallery opens"],
  ["video_views", "Video views"],
  ["phone_reveals", "Phone reveals"],
  ["email_clicks", "Email clicks"],
];

const BreakdownCard = ({ title, entries }: { title: string; entries: Array<[string, number]> }) => {
  const total = entries.reduce((sum, [, val]) => sum + Number(val || 0), 0);
  const shades = ["#291e14", "#7a6b5d", "#b5a695"];

  return (
    <div className="briksy-d-card h-100">
      <div className="briksy-d-card-head briksy-d-card-head--divided">
        <span className="briksy-d-card-title">{title}</span>
        <span style={{ fontSize: 11.5, color: "#7a6b5d", fontFamily: MONO }}>{total} total</span>
      </div>
      {entries.length === 0 ? (
        <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>No data available yet.</div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {entries.map(([key, value], idx) => {
            const pct = total > 0 ? (value / total) * 100 : 0;
            const pctText = Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;
            return (
              <div key={key}>
                <div className="d-flex justify-content-between align-items-center mb-2" style={{ fontSize: 12.5 }}>
                  <span className="fw-semibold text-capitalize" style={{ color: "#1f160d" }}>{key || "unknown"}</span>
                  <span className="fw-semibold" style={{ color: "#1f160d" }}>
                    {value} <span style={{ fontWeight: 400, color: "#4a3d31" }}>({pctText})</span>
                  </span>
                </div>
                <div style={{ height: 7, background: "#f2ede4", borderRadius: 999, overflow: "hidden" }}>
                  <div style={{ width: `${Math.max(value > 0 ? 5 : 0, pct)}%`, height: "100%", background: shades[idx % shades.length], borderRadius: 999 }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default function PropertyAnalyticsPanel({ data }: { data: { id?: string } }) {
  const [preset, setPreset] = useState<RangePreset>("30d");
  const [range, setRange] = useState(() => rangeFor("30d"));
  const [analytics, setAnalytics] = useState<PropertyAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!data?.id) return;
    let active = true;
    setLoading(true);
    setError(null);
    void fetchPropertyAnalyticsApi(data.id, range.from || undefined, range.to || undefined)
      .then((result) => active && setAnalytics(result))
      .catch(() => active && setError("Unable to load property analytics."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [data?.id, range]);

  const setPresetValue = (value: RangePreset) => {
    setPreset(value);
    if (value !== "custom") setRange(rangeFor(value));
  };

  if (loading) return <div className="briksy-d-card" style={{ color: "#7a6b5d" }}>Loading performance data…</div>;
  if (error) return <div className="alert alert-danger mb-0">{error}</div>;
  if (!analytics) return null;

  const metrics = analytics.metrics ?? {};
  const series = analytics.series ?? [];
  const maxY = Math.max(1, ...series.map((r) => Math.max(r.views, r.enquiries)));
  const yCeiling = Math.ceil(maxY * 1.15);
  const yTicks = Array.from(new Set([yCeiling, Math.round(yCeiling * 0.6), Math.round(yCeiling * 0.3), 0]));

  const W = 560;
  const H = 190;
  const padL = 34;
  const padR = 26;
  const padT = 26;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const baselineY = padT + plotH;
  const slotW = plotW / Math.max(1, series.length);
  const xAt = (i: number) => padL + (i + 0.5) * slotW;
  const yAt = (v: number) => baselineY - (v / Math.max(1, yCeiling)) * plotH;

  const hasEnquiries = series.some((r) => r.enquiries > 0);
  const barGap = series.length > 35 ? 1.5 : 3;
  const barW = hasEnquiries
    ? Math.min(22, Math.max(3, (slotW * 0.64 - barGap) / 2))
    : Math.min(34, Math.max(4, slotW * 0.44));
  const peakIdx = series.reduce((best, r, i) => (r.views >= (series[best]?.views ?? 0) ? i : best), 0);
  const peakBarX = hasEnquiries ? xAt(peakIdx) - (barW + barGap) / 2 : xAt(peakIdx);
  const peakBarY = series[peakIdx] ? yAt(series[peakIdx].views) : baselineY;
  const periodLabel = formatPeriodLabel(analytics.period?.from, analytics.period?.to);

  const kpis = [
    { label: "Impressions", value: metrics.impressions ?? 0, sub: "Search & feed", emphasize: false },
    { label: "Property views", value: metrics.views ?? 0, sub: PERIOD_SUBTITLES[preset], emphasize: true },
    { label: "Unique visitors", value: metrics.unique_visitors ?? 0, sub: "Tracked sessions", emphasize: false },
    { label: "Enquiries", value: metrics.enquiries ?? 0, sub: "Direct leads", emphasize: false },
    { label: "Conversion rate", value: `${metrics.conversion_rate ?? 0}%`, sub: "Views to enquiries", emphasize: false },
  ];

  return (
    <div className="d-flex flex-column gap-4" style={{ color: "#1f160d" }}>
      {/* Unified Performance Summary + Filters + 5 KPIs */}
      <div className="briksy-d-card">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-4 mb-2">
          <div>
            <div className="briksy-d-card-title">Performance summary</div>
            <div style={{ fontSize: 12, color: "#7a6b5d", marginTop: 2 }}>
              Views, engagement actions, and audience breakdown
            </div>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <BriksySelect
              compact
              label="Period"
              value={preset}
              onChange={(val) => setPresetValue(val as RangePreset)}
              options={[
                { value: "7d", label: "Last 7 days" },
                { value: "30d", label: "Last 30 days" },
                { value: "90d", label: "Last 90 days" },
                { value: "lifetime", label: "Lifetime" },
                { value: "custom", label: "Custom" },
              ]}
            />
            <BriksyDateRangePicker
              compact
              portal
              ariaLabel="Date range"
              startValue={range.from}
              endValue={range.to}
              onRangeChange={(from, to) => {
                setPreset("custom");
                setRange({ from, to });
              }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 20 }}>
          {kpis.map((k) => (
            <div key={k.label}>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: k.emphasize ? 600 : 500,
                  color: k.emphasize ? "#1f160d" : "#7a6b5d",
                }}
              >
                {k.label}
              </div>
              <div className="fw-semibold" style={{ fontSize: 24, lineHeight: 1.15, margin: "6px 0", color: "#1f160d" }}>
                {k.value}
              </div>
              <div style={{ fontSize: 11.5, color: "#7a6b5d" }}>{k.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Middle: Trend Chart + Engagement Actions */}
      <div className="row g-4 align-items-stretch">
        <div className="col-lg-7">
          <div className="briksy-d-card h-100 d-flex flex-column justify-content-between">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 pb-4">
              <div>
                <div className="briksy-d-card-title">Views and engagement trend</div>
                <div style={{ fontSize: 12, color: "#7a6b5d", marginTop: 2 }}>
                  Daily listing views vs. enquiries{periodLabel ? ` (${periodLabel})` : ""}
                </div>
              </div>
              <div className="d-flex align-items-center gap-3" style={{ fontSize: 11.5, color: "#4a3d31", fontWeight: 500 }}>
                <span className="d-inline-flex align-items-center gap-2">
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#291e14", display: "inline-block" }} />
                  Views
                </span>
                <span className="d-inline-flex align-items-center gap-2">
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#1f7a4c", display: "inline-block" }} />
                  Enquiries
                </span>
              </div>
            </div>

            {series.length === 0 ? (
              <div className="py-10 text-center" style={{ fontSize: 12.5, color: "#7a6b5d" }}>
                No tracked activity for this period.
              </div>
            ) : (
              <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", overflow: "visible" }}>
                {yTicks.map((tick) => {
                  const y = yAt(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={W - padR}
                        y2={y}
                        stroke={tick === 0 ? "#dfd7cc" : "#ebe4da"}
                        strokeDasharray={tick === 0 ? undefined : "3 3"}
                      />
                      <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="9.5" fill="#8c7d6e" fontFamily={MONO}>
                        {tick}
                      </text>
                    </g>
                  );
                })}
                {series.map((r, i) => {
                  const cx = xAt(i);
                  const viewsH = r.views > 0 ? Math.max(3, baselineY - yAt(r.views)) : 0;
                  const enqH = r.enquiries > 0 ? Math.max(3, baselineY - yAt(r.enquiries)) : 0;
                  const xViews = hasEnquiries ? cx - barW - barGap / 2 : cx - barW / 2;
                  const xEnq = cx + barGap / 2;
                  const rx = Math.min(4, barW / 2);
                  return (
                    <g key={r.date}>
                      <title>{`${r.date}: ${r.views} views · ${r.enquiries} enquiries`}</title>
                      {viewsH > 0 && (
                        <path
                          d={topRoundedBar(xViews, baselineY - viewsH, barW, viewsH, rx)}
                          fill={i === peakIdx ? "#291e14" : "#4a3d31"}
                        />
                      )}
                      {hasEnquiries && enqH > 0 && (
                        <path
                          d={topRoundedBar(xEnq, baselineY - enqH, barW, enqH, rx)}
                          fill="#1f7a4c"
                        />
                      )}
                    </g>
                  );
                })}
                {(series[peakIdx]?.views ?? 0) > 0 && (
                  <text
                    x={peakBarX}
                    y={Math.max(12, peakBarY - 8)}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily={MONO}
                    fill="#1f160d"
                  >
                    {series[peakIdx].views} views
                  </text>
                )}
                {series.map((r, i) => (
                  series.length <= 10 || i % Math.ceil(series.length / 7) === 0 || i === series.length - 1 ? (
                    <text key={r.date} x={xAt(i)} y={H - 4} textAnchor="middle" fontSize="9.5" fill="#8c7d6e" fontFamily={MONO}>
                      {r.date.slice(5)}
                    </text>
                  ) : null
                ))}
              </svg>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="briksy-d-card h-100">
            <div className="briksy-d-card-head briksy-d-card-head--divided">
              <span className="briksy-d-card-title">Engagement actions</span>
            </div>
            <div>
              {ENGAGEMENT_KEYS.map(([key, label]) => (
                <div key={key} className="briksy-d-kv" style={{ padding: "10px 0" }}>
                  <span style={{ color: "#7a6b5d" }}>{label}</span>
                  <span className="fw-semibold" style={{ fontSize: 13, color: "#1f160d" }}>{metrics[key] ?? 0}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Traffic Sources & Device Breakdown */}
      <div className="row g-4">
        <div className="col-lg-6">
          <BreakdownCard title="Traffic sources" entries={Object.entries(analytics.breakdowns.traffic_source)} />
        </div>
        <div className="col-lg-6">
          <BreakdownCard title="Device breakdown" entries={Object.entries(analytics.breakdowns.device_type)} />
        </div>
      </div>

      <div style={{ fontSize: 11.5, color: "#7a6b5d" }}>
        Historical coverage begins {analytics.coverage_start ?? "when tracking starts"}. Counts use deduplicated property events with privacy-preserving session identifiers.
      </div>
    </div>
  );
}
