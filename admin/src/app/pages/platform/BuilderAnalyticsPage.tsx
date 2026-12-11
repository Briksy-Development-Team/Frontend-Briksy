import { useEffect, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import axiosInstance from "../../services/api/axiosInstance";
import { getApiErrorMessage } from "../../utils/apiErrors";

type Analytics = {
  period?: { from?: string; to?: string };
  metrics?: { views?: number; unique_visitors?: number; enquiries?: number; saves?: number; shares?: number; profile_views?: number; enquiry_starts?: number; design_views?: number; display_home_views?: number; package_views?: number; quotation_requests?: number; display_home_appointments?: number; information_pack_requests?: number; brochure_downloads?: number; floorplan_views?: number; facade_selections?: number; interior_option_selections?: number; conversion_rate?: number | null };
  series?: Array<{ date: string; views: number; design_views: number; enquiries: number; saves: number; shares: number }>;
  popular_designs?: Array<{ id: string; name: string; views: number }>;
  popular_facades?: Array<{ id: string; name: string; selections: number }>;
  popular_interior_options?: Array<{ id: string; name: string; selections: number }>;
  insights?: Array<{ type: string; message: string }>;
  breakdowns?: { event_type?: Record<string, number>; traffic_source?: Record<string, number>; device_type?: Record<string, number> };
};

const metricCards = [
  ["views", "Catalogue views"],
  ["unique_visitors", "Unique visitors"],
  ["enquiries", "Enquiries"],
  ["saves", "Home design saves"],
  ["shares", "Home design shares"],
  ["profile_views", "Builder profile views"],
  ["conversion_rate", "Enquiry conversion"],
  ["design_views", "Home design views"],
  ["display_home_views", "Display home views"],
  ["package_views", "Package views"],
  ["enquiry_starts", "Enquiry starts"],
  ["quotation_requests", "Quotation requests"],
  ["display_home_appointments", "Display home appointments"],
  ["information_pack_requests", "Information pack requests"],
  ["brochure_downloads", "Brochure downloads"],
  ["floorplan_views", "Floorplan views"],
  ["facade_selections", "Facade selections"],
  ["interior_option_selections", "Interior option selections"],
] as const;

export default function BuilderAnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [designId, setDesignId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get<{ data: Analytics }>("/admin/builder-analytics", { params: { from: from || undefined, to: to || undefined, home_design_id: designId || undefined } });
      setAnalytics(response.data.data);
    } catch (reason) {
      setError(getApiErrorMessage(reason));
    } finally {
      setLoading(false);
    }
  };

  const downloadExport = async () => {
    setExporting(true);
    setError(null);
    try {
      const response = await axiosInstance.get<Blob>("/admin/builder-analytics/export", {
        params: { from: from || undefined, to: to || undefined, home_design_id: designId || undefined },
        responseType: "blob",
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "builder-analytics-" + (from || "last-30-days") + (to ? "-to-" + to : "") + ".csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (reason) {
      setError(getApiErrorMessage(reason));
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const value = (key: keyof NonNullable<Analytics["metrics"]>) => {
    const current = analytics?.metrics?.[key];
    return key === "conversion_rate" ? (current == null ? "—" : `${current}%`) : Number(current ?? 0).toLocaleString();
  };

  const ranking = (title: string, items: Array<{ id: string; name: string; views?: number; selections?: number }> = []) => <div className="col-xl-4"><div className="card card-flush h-100"><div className="card-header"><h3 className="card-title">{title}</h3></div><div className="card-body pt-0">{items.length ? items.slice(0, 5).map((item) => <div className="d-flex justify-content-between border-bottom border-gray-200 py-3" key={item.id}><span className="text-muted">{item.name}</span><span className="fw-bold">{(item.views ?? item.selections ?? 0).toLocaleString()}</span></div>) : <span className="text-muted">No recorded events in this period.</span>}</div></div></div>;

  return <Content>{error && <div className="alert alert-danger">{error}</div>}<div className="d-flex flex-wrap justify-content-between align-items-start gap-4 mb-8"><div><h1 className="fw-bold mb-2">Performance &amp; Insights</h1><p className="text-muted mb-0">Understand how customers discover and engage with your builder catalogue.</p></div><div className="d-flex gap-3"><button type="button" className="btn btn-light-primary" onClick={() => void downloadExport()} disabled={exporting}>{exporting ? "Preparing…" : "Download CSV"}</button><button type="button" className="btn btn-primary" onClick={() => void load()} disabled={loading}>{loading ? "Refreshing…" : "Refresh"}</button></div></div><div className="card card-flush mb-8"><div className="card-body d-flex flex-wrap align-items-end gap-4"><div><label className="form-label">From</label><input type="date" className="form-control form-control-solid" value={from} onChange={(event) => setFrom(event.target.value)} /></div><div><label className="form-label">To</label><input type="date" className="form-control form-control-solid" value={to} onChange={(event) => setTo(event.target.value)} /></div><div><label className="form-label">Home design ID <span className="text-muted">(optional)</span></label><input className="form-control form-control-solid" placeholder="Filter by design UUID" value={designId} onChange={(event) => setDesignId(event.target.value)} /></div><button type="button" className="btn btn-light-primary" onClick={() => void load()} disabled={loading}>Apply filters</button></div></div>{analytics?.period && <p className="text-muted mb-5">Showing {analytics.period.from} to {analytics.period.to}</p>}<div className="row g-5 mb-8">{metricCards.map(([key, label]) => <div className="col-sm-6 col-xl-3" key={key}><div className="card card-flush h-100"><div className="card-body"><span className="text-muted fw-semibold d-block mb-2">{label}</span><span className="fs-2hx fw-bold text-gray-800">{value(key)}</span></div></div></div>)}</div>{analytics?.series && analytics.series.length > 0 && <div className="card card-flush mb-8"><div className="card-header"><h3 className="card-title">Historical activity</h3></div><div className="card-body"><div className="d-flex align-items-end gap-2 overflow-auto" style={{ minHeight: 220 }}>{analytics.series.map((row) => { const height = Math.max(4, Math.min(180, row.views * 4)); return <div className="d-flex flex-column align-items-center gap-2" style={{ minWidth: 42 }} key={row.date} title={`${row.date}: ${row.views} views, ${row.enquiries} enquiries`}><div className="bg-primary rounded-top" style={{ width: 26, height }} /><small className="text-muted">{row.date.slice(5)}</small></div>; })}</div><small className="text-muted">Daily catalogue views for the selected period. Hover a bar for enquiries.</small></div></div>}{(analytics?.insights?.length ?? 0) > 0 && <div className="card card-flush mb-8"><div className="card-header"><h3 className="card-title">Actionable insights</h3></div><div className="card-body">{analytics?.insights?.map((insight) => <div className="border-bottom border-gray-200 py-3" key={insight.type}><span>{insight.message}</span></div>)}</div></div>}<div className="row g-5 mb-8">{ranking("Most viewed designs", analytics?.popular_designs)}{ranking("Most selected facades", analytics?.popular_facades)}{ranking("Most selected interior options", analytics?.popular_interior_options)}</div><div className="row g-5"><Breakdown title="Traffic sources" values={analytics?.breakdowns?.traffic_source} /><Breakdown title="Devices" values={analytics?.breakdowns?.device_type} /><Breakdown title="Events" values={analytics?.breakdowns?.event_type} /></div></Content>;
}

function Breakdown({ title, values }: { title: string; values?: Record<string, number> }) {
  return <div className="col-xl-4"><div className="card card-flush h-100"><div className="card-header"><h3 className="card-title">{title}</h3></div><div className="card-body pt-0">{Object.entries(values ?? {}).length ? Object.entries(values ?? {}).map(([name, count]) => <div className="d-flex justify-content-between border-bottom border-gray-200 py-3" key={name}><span className="text-muted text-capitalize">{name.replace(/_/g, " ")}</span><span className="fw-bold">{count.toLocaleString()}</span></div>) : <span className="text-muted">No events in this period.</span>}</div></div></div>;
}
