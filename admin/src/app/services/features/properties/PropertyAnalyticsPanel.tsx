import { useEffect, useMemo, useState } from "react";
import { BriksySelect } from "../../../modules/apps/component/BriksySelect";
import { BriksyDateRangePicker } from "../../../modules/apps/component/BriksyDatePicker";
import { fetchPropertyAnalyticsApi, type PropertyAnalytics } from "./property.analytics.api";

type RangePreset = "7d" | "30d" | "90d" | "lifetime" | "custom";

const dateValue = (date: Date) => date.toISOString().slice(0, 10);
const rangeFor = (preset: Exclude<RangePreset, "custom">) => {
  if (preset === "lifetime") return { from: "", to: "" };
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - (preset === "7d" ? 6 : preset === "90d" ? 89 : 29));
  return { from: dateValue(start), to: dateValue(end) };
};

const labels: Record<string, string> = {
  impressions: "Impressions", views: "Property views", unique_visitors: "Unique visitors",
  enquiries: "Enquiries", saves: "Saves", shares: "Shares", inspection_actions: "Inspection actions",
  floorplan_views: "Floorplan views", gallery_opens: "Gallery opens", video_views: "Video views",
  phone_reveals: "Phone reveals", email_clicks: "Email clicks",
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

  const maxViews = useMemo(() => Math.max(1, ...(analytics?.series ?? []).map((row) => Math.max(row.views, row.impressions))), [analytics]);
  const metrics = analytics?.metrics ?? {};

  const setPresetValue = (value: RangePreset) => {
    setPreset(value);
    if (value !== "custom") setRange(rangeFor(value));
  };

  if (loading) return <div className="card border-0 shadow-sm"><div className="card-body text-muted">Loading performance data…</div></div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!analytics) return null;

  return <div className="d-flex flex-column gap-5">
    <div className="card border-0 shadow-sm"><div className="card-body">
      <div className="d-flex flex-wrap align-items-end gap-3">
        <div style={{ minWidth: 180 }}><label className="form-label fw-semibold">Reporting period</label><BriksySelect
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
        /></div>
        <div style={{ minWidth: 250 }}><label className="form-label fw-semibold">Date range</label><BriksyDateRangePicker ariaLabel="Date range" disabled={preset !== "custom"} startValue={range.from} endValue={range.to} onRangeChange={(from, to) => setRange({ from, to })} /></div>
      </div>
      <div className="text-muted fs-7 mt-3">Metrics are based on recorded Briksy events. Historical coverage begins {analytics.coverage_start ?? "when tracking starts"}.</div>
    </div></div>

    <div className="row g-4">{Object.entries(labels).map(([key, label]) => <div className="col-12 col-md-6 col-xl-3" key={key}>
      <div className="card border-0 shadow-sm h-100"><div className="card-body"><div className="text-muted fs-7">{label}</div><div className="fs-2 fw-bold">{metrics[key] ?? 0}</div>{key === "views" && metrics.conversion_rate != null ? <div className="text-muted fs-8 mt-2">Enquiry conversion: {metrics.conversion_rate}%</div> : null}</div></div>
    </div>)}</div>

    <div className="card border-0 shadow-sm"><div className="card-header"><h3 className="card-title">Views and engagement trend</h3></div><div className="card-body">
      {analytics.series.length === 0 ? <div className="text-muted">No tracked activity for this period.</div> : <div className="d-flex align-items-end gap-2 overflow-auto" style={{ minHeight: 220 }}>
        {analytics.series.map((row) => <div className="d-flex flex-column align-items-center gap-2" style={{ minWidth: 34 }} key={row.date} title={`${row.date}: ${row.views} views, ${row.impressions} impressions`}>
          <div className="d-flex align-items-end gap-1" style={{ height: 160 }}><div className="bg-primary rounded-top" style={{ width: 12, height: `${Math.max(3, row.views / maxViews * 150)}px` }} /><div className="bg-info rounded-top" style={{ width: 12, height: `${Math.max(3, row.impressions / maxViews * 150)}px` }} /></div>
          <span className="text-muted fs-9" style={{ writingMode: "vertical-rl" }}>{row.date.slice(5)}</span>
        </div>)}
      </div>}
      <div className="text-muted fs-8 mt-3"><span className="badge bg-primary me-2">Views</span><span className="badge bg-info">Impressions</span></div>
    </div></div>

    <div className="row g-5"><div className="col-lg-6"><div className="card border-0 shadow-sm h-100"><div className="card-header"><h3 className="card-title">Traffic sources</h3></div><div className="card-body">{Object.entries(analytics.breakdowns.traffic_source).length ? Object.entries(analytics.breakdowns.traffic_source).map(([key, value]) => <div className="d-flex justify-content-between border-bottom py-2" key={key}><span>{key || "Unknown"}</span><strong>{value}</strong></div>) : <div className="text-muted">No source data available.</div>}</div></div></div>
      <div className="col-lg-6"><div className="card border-0 shadow-sm h-100"><div className="card-header"><h3 className="card-title">Device breakdown</h3></div><div className="card-body">{Object.entries(analytics.breakdowns.device_type).length ? Object.entries(analytics.breakdowns.device_type).map(([key, value]) => <div className="d-flex justify-content-between border-bottom py-2" key={key}><span>{key || "Unknown"}</span><strong>{value}</strong></div>) : <div className="text-muted">No device data available.</div>}</div></div></div>
    </div>

    <div className="alert alert-light-primary mb-0"><strong>How is this calculated?</strong><div className="mt-1">Views and engagement are counted from deduplicated property events. Enquiries use successful enquiry records. Anonymous visitors are represented by privacy-preserving browser/session identifiers; no visitor identity or browsing history is exposed.</div></div>
  </div>;
}
