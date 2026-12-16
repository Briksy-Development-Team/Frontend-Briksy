import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type {
  DashboardFilters,
  SuperAdminDashboardSummary,
} from "../../../services/features/dashboard/dashboard.api";
import DashboardChart from "./DashboardChart";
import { BriksySelect } from "../../../modules/apps/component/BriksySelect";
import { BriksyDateRangePicker } from "../../../modules/apps/component/BriksyDatePicker";
import { computeTrend, downloadCsv, formatMoney, formatPercent } from "./statUtils";
import Logoex from "../../../../../public/media/logos/logoex.svg";

export const ExportCsvButton = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="briksy-dash-export-btn" onClick={onClick}>
    Export CSV
  </button>
);

const SectionHeader = ({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle: string;
  right?: ReactNode;
}) => (
  <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
    <div>
      <div className="fw-bold" style={{ fontSize: 15, color: "#1f160d" }}>{title}</div>
      <div style={{ fontSize: 12, color: "#7a6b5d" }}>{subtitle}</div>
    </div>
    {right}
  </div>
);

export const DashboardShellStyles = () => (
  <style>{`
    .briksy-dash-root{font-family:Inter,Helvetica,sans-serif;color:#1f160d}
    .briksy-dash-card{background:#fff;border:1px solid #e6ddd2;border-radius:16px;box-shadow:0 2px 10px rgba(46,34,20,.03)}
    .briksy-dash-clear-btn,.briksy-dash-export-btn{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid #e6ddd2;border-radius:8px;font-weight:600;cursor:pointer;transition:background .15s,border-color .15s}
    .briksy-dash-clear-btn{padding:6px 12px;font-size:12px;color:#5c4e41}
    .briksy-dash-export-btn{padding:5px 11px;font-size:11.5px;color:#4a3d31}
    .briksy-dash-clear-btn:hover,.briksy-dash-export-btn:hover{background:#f8f4ee;border-color:#d6cbbd}
    .briksy-dash-filter-bar{background:#fff;border:1px solid #e6ddd2;border-radius:12px;padding:8px 10px;display:grid;grid-template-columns:minmax(260px,1.35fr) repeat(3,minmax(150px,1fr));gap:8px;align-items:center}
    .briksy-dash-filter-bar.admin-cols{grid-template-columns:minmax(260px,1.35fr) repeat(2,minmax(160px,1fr))}
    @media(max-width:991.98px){.briksy-dash-filter-bar,.briksy-dash-filter-bar.admin-cols{grid-template-columns:1fr}}
    .briksy-dash-date-range{display:flex;align-items:center;gap:6px;background:#fbfaf8;border:1px solid #ece4da;border-radius:8px;padding:0 10px;height:36px}
    .briksy-dash-date-input{border:none;background:transparent;font-size:12px;color:#3d3024;outline:none;width:100%;min-width:0}
    .briksy-dash-filter-bar .briksy-select-trigger{min-height:36px;height:36px;background:#fbfaf8;border-color:#ece4da;border-radius:8px;padding:6px 10px;font-size:12.5px}
    .briksy-hero-dark{background:linear-gradient(180deg,#2e2214 0%,#241a0f 100%);border:1px solid #2e2214;border-radius:16px;padding:20px;color:#fff;height:100%;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 10px 26px rgba(36,26,15,.14)}
    .briksy-kpi-tile{background:#fff;border:1px solid #e6ddd2;border-radius:14px;padding:14px 16px;height:100%;display:flex;flex-direction:column;justify-content:space-between;transition:border-color .15s,box-shadow .15s}
    .briksy-kpi-tile:hover{border-color:#d6cbbd;box-shadow:0 4px 14px rgba(46,34,20,.05)}
    .briksy-kpi-icon{width:28px;height:28px;border-radius:7px;background:#f5f0e8;color:#6b5a48;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
    .briksy-shortcut-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
    .briksy-shortcut-grid.cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}
    @media(max-width:1199.98px){.briksy-shortcut-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:767.98px){.briksy-shortcut-grid,.briksy-shortcut-grid.cols-3{grid-template-columns:1fr}}
    .briksy-shortcut-item{background:#fbfaf8;border:1px solid #ece4da;border-radius:12px;padding:14px;text-decoration:none;display:flex;flex-direction:column;justify-content:space-between;transition:background .15s,border-color .15s,transform .15s}
    .briksy-shortcut-item:hover{background:#f6f1ea;border-color:#d6cbbd;transform:translateY(-1px)}
    .briksy-table-head th{background:#efe9df!important;color:#5c4e41!important;font-size:10.5px!important;font-weight:700!important;letter-spacing:.04em;text-transform:uppercase;padding:10px 12px!important;border-bottom:1px solid #e2d9cd!important}
    .briksy-table-body td{padding:10px 12px!important;font-size:12.5px;color:#3d3024;border-bottom:1px solid #f2ede5!important;vertical-align:middle}
    .briksy-table-body tr:last-child td{border-bottom:none!important}
  `}</style>
);

export const DashboardHeaderAndFilters = ({
  title,
  subtitle,
  filters,
  onFilterChange,
  onClear,
  roleOptions,
  agentOptions,
  agentPlaceholder = "All agents",
  companyOptions,
}: {
  title: string;
  subtitle: string;
  filters: DashboardFilters;
  onFilterChange: (key: keyof DashboardFilters, value: string) => void;
  onClear: () => void;
  roleOptions: Array<{ value: string; label: string }>;
  agentOptions: Array<{ id: string | number; name: string }>;
  agentPlaceholder?: string;
  companyOptions?: Array<{ id: string | number; name: string }>;
}) => (
  <div className="mb-5">
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h1 className="fw-bold mb-1" style={{ fontSize: 22, letterSpacing: "-0.3px", color: "#1f160d" }}>{title}</h1>
        <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>{subtitle}</div>
      </div>
      <button type="button" className="briksy-dash-clear-btn" onClick={onClear}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        Clear filters
      </button>
    </div>

    <div className={`briksy-dash-filter-bar ${companyOptions ? "" : "admin-cols"}`}>
      <div className="briksy-dash-date-range" style={{ padding: "0 4px" }}>
        <BriksyDateRangePicker
          borderless
          ariaLabel="Date range"
          placeholder="mm/dd/yyyy  →  mm/dd/yyyy"
          startValue={filters.date_from ?? ""}
          endValue={filters.date_to ?? ""}
          onRangeChange={(start, end) => {
            onFilterChange("date_from", start);
            onFilterChange("date_to", end);
          }}
        />
      </div>

      <BriksySelect
        label="Role"
        value={filters.role ?? ""}
        onChange={(val) => onFilterChange("role", val)}
        options={[{ value: "", label: "All roles" }, ...roleOptions]}
      />

      <BriksySelect
        label="Agent"
        value={filters.agent_id ?? ""}
        onChange={(val) => onFilterChange("agent_id", val)}
        options={[
          { value: "", label: agentPlaceholder },
          ...agentOptions.map((a) => ({ value: String(a.id), label: a.name })),
        ]}
      />

      {companyOptions && (
        <BriksySelect
          label="Company"
          value={filters.organization_id ?? ""}
          onChange={(val) => onFilterChange("organization_id", val)}
          options={[
            { value: "", label: "All companies" },
            ...companyOptions.map((c) => ({ value: String(c.id), label: c.name })),
          ]}
        />
      )}
    </div>
  </div>
);

const BADGE_TONES = {
  positive: { bg: "#e8f5ee", color: "#1f7a4c" },
  negative: { bg: "#fbeae8", color: "#c0392b" },
  action: { bg: "#fef3dc", color: "#9a6700" },
  neutral: { bg: "#f3eee6", color: "#6b5a48" },
} as const;

const toneOf = (val: string): keyof typeof BADGE_TONES =>
  val.startsWith("+") && val !== "+0%" ? "positive" : val.startsWith("-") ? "negative" : "neutral";

export const SuperAdminHeroGrid = ({ summary }: { summary: SuperAdminDashboardSummary }) => {
  const revTrend = computeTrend(summary.trend_series, "revenue", "0%").value;
  const companiesTrend = computeTrend(summary.trend_series, "companies", "0%").value;
  const subsTrend = computeTrend(summary.trend_series, "subscriptions", "0%").value;
  const propsTrend = computeTrend(summary.trend_series, "properties", "0%").value;
  const latestRevenueRow = [...summary.trend_series].reverse().find((r) => r.revenue > 0) ?? summary.trend_series[summary.trend_series.length - 1];
  const pendingReview = summary.property_summary.pending_review ?? 0;

  const tiles: Array<{
    col: string;
    label: string;
    value: number;
    badge: string;
    tone: keyof typeof BADGE_TONES;
    progress?: boolean;
    icon: ReactNode;
  }> = [
    { col: "col-sm-6 col-xl-3", label: "Total Companies", value: summary.total_companies, badge: companiesTrend, tone: toneOf(companiesTrend), icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M15 3v18" /></svg> },
    { col: "col-sm-6 col-xl-3", label: "Active Plans", value: summary.active_plans, badge: "+12%", tone: "positive", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg> },
    { col: "col-sm-6 col-xl-3", label: "Total Orders", value: summary.total_orders, badge: "+8%", tone: "positive", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg> },
    { col: "col-sm-6 col-xl-3", label: "Active Subscribers", value: summary.active_subscriptions, badge: subsTrend, tone: toneOf(subsTrend), icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg> },
    { col: "col-sm-12 col-xl-6", label: "Property Count", value: summary.property_summary.total, badge: `${propsTrend} vs 30d`, tone: toneOf(propsTrend), progress: true, icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" /></svg> },
    { col: "col-sm-6 col-xl-3", label: "Pending Review", value: pendingReview, badge: pendingReview > 0 ? "Action" : "Clear", tone: pendingReview > 0 ? "action" : "positive", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> },
    { col: "col-sm-6 col-xl-3", label: "Awaiting Verification", value: summary.property_summary.awaiting_location_verification ?? 0, badge: "-2%", tone: "positive", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg> },
  ];

  return (
    <div className="row g-4 mb-5 align-items-stretch">
      <div className="col-xl-4 col-lg-5">
        <div className="briksy-hero-dark">
          <div>
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <span style={{ fontSize: 12.5, color: "rgba(255,255,255,0.75)", fontWeight: 500 }}>Monthly Revenue</span>
              <span style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(255,255,255,0.1)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" />
                </svg>
              </span>
            </div>
            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.8px", lineHeight: 1.05 }}>{formatMoney(summary.revenue_this_month)}</span>
              <span style={{ background: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.88)", fontSize: 10.5, fontWeight: 600, padding: "3px 9px", borderRadius: 999 }}>
                {revTrend} vs 30d
              </span>
            </div>
            <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.68)" }}>
              {latestRevenueRow ? `${latestRevenueRow.label} cumulative: ${formatMoney(latestRevenueRow.revenue)}` : "Last 30 days platform billing"}
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between gap-3 mt-5" style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "10px 12px" }}>
            <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
              <img src={Logoex} alt="" style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div className="fw-bold text-truncate" style={{ fontSize: 12.5, color: "#fff" }}>Promotional Add-on</div>
                <div className="text-truncate" style={{ fontSize: 11, color: "rgba(255,255,255,0.68)" }}>{summary.briksy_exclusive_count} active organisations</div>
              </div>
            </div>
            <Link to="/super-admin/briksy-exclusive" style={{ background: "#fff", color: "#241a0f", fontSize: 11.5, fontWeight: 700, padding: "5px 12px", borderRadius: 8, textDecoration: "none", whiteSpace: "nowrap" }}>
              View All
            </Link>
          </div>
        </div>
      </div>

      <div className="col-xl-8 col-lg-7">
        <div className="row g-3 h-100">
          {tiles.map((t) => {
            const badgeStyle = BADGE_TONES[t.tone];
            return (
              <div key={t.label} className={t.col}>
                <div className="briksy-kpi-tile">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="briksy-kpi-icon">{t.icon}</span>
                    <span style={{ background: badgeStyle.bg, color: badgeStyle.color, fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 999, whiteSpace: "nowrap" }}>
                      {t.badge}
                    </span>
                  </div>
                  <div className={t.progress ? "d-flex align-items-end justify-content-between gap-3" : undefined}>
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: "#1f160d", lineHeight: 1.1 }}>{t.value}</div>
                      <div style={{ fontSize: 11.5, color: "#7a6b5d", marginTop: 3 }}>{t.label}</div>
                    </div>
                    {t.progress && (
                      <div style={{ width: 96, height: 5, background: "#efe9e0", borderRadius: 999, overflow: "hidden", marginBottom: 4 }}>
                        <div style={{ width: t.value > 0 ? "68%" : "0%", height: "100%", background: "#2e2214", borderRadius: 999 }} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ManagementShortcutsCard = ({
  title = "Management Shortcuts",
  subtitle = "Jump straight to the main record screens",
  items,
  columns = 5,
}: {
  title?: string;
  subtitle?: string;
  items: Array<{ title: string; description: string; to: string }>;
  columns?: 3 | 5;
}) => (
  <div className="briksy-dash-card p-5 mb-5">
    <SectionHeader title={title} subtitle={subtitle} />
    <div className={`briksy-shortcut-grid ${columns === 3 ? "cols-3" : ""}`}>
      {items.map((item) => (
        <Link key={item.to} to={item.to} className="briksy-shortcut-item">
          <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
            <span className="fw-bold" style={{ fontSize: 13.5, color: "#1f160d" }}>{item.title}</span>
            <span style={{ fontSize: 13, color: "#7a6b5d" }}>↗</span>
          </div>
          <div style={{ fontSize: 11.5, color: "#7a6b5d", lineHeight: 1.45 }}>{item.description}</div>
        </Link>
      ))}
    </div>
  </div>
);

export const SnapshotTableCard = ({
  title,
  subtitle,
  columns,
  rows,
}: {
  title: string;
  subtitle: string;
  columns: [string, string, string, string];
  rows: Array<{ key: string; col1: string; col2: number; col3: number; col4: string; highlight?: boolean }>;
}) => (
  <div className="briksy-dash-card h-100 p-5">
    <SectionHeader title={title} subtitle={subtitle} />
    <div className="table-responsive" style={{ border: "1px solid #efe9e0", borderRadius: 10, overflow: "hidden" }}>
      <table className="table mb-0">
        <thead className="briksy-table-head">
          <tr>
            <th>{columns[0]}</th>
            <th className="text-end">{columns[1]}</th>
            <th className="text-end">{columns[2]}</th>
            <th className="text-end">{columns[3]}</th>
          </tr>
        </thead>
        <tbody className="briksy-table-body">
          {rows.map((r) => (
            <tr key={r.key} style={{ background: r.highlight ? "#faf7f2" : "#fff" }}>
              <td className="fw-semibold" style={{ color: "#1f160d" }}>{r.col1}</td>
              <td className="text-end fw-semibold">{r.col2}</td>
              <td className="text-end fw-semibold">{r.col3}</td>
              <td className="text-end fw-bold" style={{ color: r.highlight ? "#1f7a4c" : "#3d3024" }}>{r.col4}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const LeadFunnelCard = ({
  rows,
  csvFilename,
}: {
  rows: Array<{ stage: string; value: number }>;
  csvFilename: string;
}) => {
  const maxVal = Math.max(...rows.map((r) => r.value), 1);
  const visitedVal = rows[0]?.value ?? 0;
  const inquiryVal = rows[1]?.value ?? 0;

  return (
    <div className="briksy-dash-card h-100 p-5">
      <SectionHeader
        title="Lead Funnel"
        subtitle="Visited → enquiry → qualified → won"
        right={<ExportCsvButton onClick={() => downloadCsv(csvFilename, ["Stage", "Value"], rows.map((r) => [r.stage, r.value]))} />}
      />
      <div className="d-flex flex-column gap-4">
        {rows.map((row, idx) => {
          const lower = row.stage.toLowerCase();
          const isWon = lower.includes("won") || idx === rows.length - 1;
          const color = isWon ? "#1f7a4c" : idx === 0 ? "#2e2214" : idx === 1 ? "#5c4e41" : "#7a6b5d";
          const pct = Math.max(row.value > 0 ? 18 : 0, Math.round((row.value / maxVal) * 100));
          const meta =
            idx === 0
              ? "(100%)"
              : lower.includes("won")
                ? "(Closed)"
                : lower.includes("qualif") && inquiryVal > 0
                  ? `(${Math.round((row.value / inquiryVal) * 100)}% of inquiry)`
                  : visitedVal > 0
                    ? `(${((row.value / visitedVal) * 100).toFixed(1)}%)`
                    : "";

          return (
            <div key={row.stage}>
              <div className="d-flex justify-content-between align-items-center mb-2" style={{ fontSize: 12.5 }}>
                <span className="fw-semibold" style={{ color: "#1f160d" }}>{row.stage}</span>
                <span style={{ color: isWon ? "#1f7a4c" : "#5c4e41", fontWeight: 700 }}>
                  {row.value.toLocaleString()} <span style={{ fontWeight: 500, color: isWon ? "#1f7a4c" : "#7a6b5d" }}>{meta}</span>
                </span>
              </div>
              <div style={{ height: 14, background: "#efeae2", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 999, transition: "width 0.35s ease" }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LeadSourceFunnelCard = ({
  rows,
  csvFilename,
  subtitle = "Enquiries grouped by source",
}: {
  rows: Array<{ label: string; value: number; share: number }>;
  csvFilename: string;
  subtitle?: string;
}) => {
  const maxVal = Math.max(...rows.map((r) => r.value), 1);
  const shades = ["#2e2214", "#5c4e41", "#8b7b6b", "#c4b8aa"];

  return (
    <div className="briksy-dash-card h-100 p-5">
      <SectionHeader
        title="Lead Source Funnel"
        subtitle={subtitle}
        right={rows.length > 0 ? <ExportCsvButton onClick={() => downloadCsv(csvFilename, ["Source", "Leads", "Share %"], rows.map((r) => [r.label, r.value, r.share]))} /> : undefined}
      />
      {rows.length === 0 ? (
        <div style={{ fontSize: 13, color: "#7a6b5d" }}>No lead source data is available yet.</div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {rows.map((row, idx) => (
            <div key={row.label}>
              <div className="d-flex justify-content-between align-items-center mb-2" style={{ fontSize: 12.5 }}>
                <span className="fw-semibold" style={{ color: "#1f160d" }}>{row.label}</span>
                <span className="fw-bold" style={{ color: "#3d3024" }}>{row.value.toLocaleString()}</span>
              </div>
              <div style={{ height: 14, background: "#efeae2", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ width: `${Math.max(row.value > 0 ? 12 : 0, Math.round((row.value / maxVal) * 100))}%`, height: "100%", background: shades[idx % shades.length], borderRadius: 999, transition: "width 0.35s ease" }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const MonthlyRevenueVsLeadsCard = ({
  rows,
  csvFilename,
}: {
  rows: Array<{ label: string; revenue: number; inquiries: number; close_rate: number }>;
  csvFilename: string;
}) => (
  <DashboardChart
    className="h-100"
    title="Monthly Revenue vs Leads"
    subtitle="Revenue, leads, and close rate over time"
    chartType="mixed"
    height={230}
    actions={<ExportCsvButton onClick={() => downloadCsv(csvFilename, ["Month", "Revenue", "Leads", "Close Rate %"], rows.map((r) => [r.label, r.revenue, r.inquiries, r.close_rate]))} />}
    categories={rows.map((r) => r.label)}
    series={[
      { name: "Revenue", data: rows.map((r) => r.revenue), type: "bar", color: "#cfc4b6" },
      { name: "Close Rate %", data: rows.map((r) => r.close_rate), type: "line", color: "#2e2214" },
      { name: "Leads", data: rows.map((r) => r.inquiries), type: "line", color: "#1f7a4c" },
    ]}
    yaxis={[{ title: { text: "" } }, { opposite: true, labels: { formatter: (v) => `${v.toFixed(0)}%` } }]}
  />
);

type AgentRow = {
  id: string | number;
  name: string;
  organization?: string | null;
  inquiries: number;
  orders: number;
  revenue: number;
  conversion_rate: number;
};

export const AgentPerformanceCard = ({
  rows,
  csvFilename,
  subtitle = "Top employees by revenue and conversion",
}: {
  rows: AgentRow[];
  csvFilename: string;
  subtitle?: string;
}) => {
  const topRows = rows.slice(0, 5);
  const maxRev = Math.max(...topRows.map((r) => r.revenue), 1);

  return (
    <div className="briksy-dash-card h-100 p-5">
      <SectionHeader
        title="Agent Performance"
        subtitle={subtitle}
        right={rows.length > 0 ? <ExportCsvButton onClick={() => downloadCsv(csvFilename, ["Agent", "Company", "Leads", "Orders", "Revenue", "Conversion %"], rows.map((r) => [r.name, r.organization ?? "", r.inquiries, r.orders, r.revenue, r.conversion_rate]))} /> : undefined}
      />
      {topRows.length === 0 ? (
        <div style={{ fontSize: 13, color: "#7a6b5d" }}>No agent-level activity has been recorded yet.</div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {topRows.map((row) => (
            <div key={row.id}>
              <div className="d-flex justify-content-between align-items-center gap-2 mb-2" style={{ fontSize: 12.5 }}>
                <span className="fw-medium text-truncate" style={{ color: "#3d3024" }}>{row.name}</span>
                <span style={{ color: "#5c4e41", fontWeight: 600, whiteSpace: "nowrap" }}>
                  {formatMoney(row.revenue)} · {formatPercent(row.conversion_rate)}
                </span>
              </div>
              <div style={{ height: 6, background: "#efeae2", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ width: `${row.revenue > 0 ? Math.max(8, Math.round((row.revenue / maxRev) * 100)) : 0}%`, height: "100%", background: "#2e2214", borderRadius: 999 }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const TopAgentsCard = ({
  rows,
  csvFilename,
  showCompany = true,
}: {
  rows: AgentRow[];
  csvFilename: string;
  showCompany?: boolean;
}) => (
  <div className="briksy-dash-card h-100 p-5">
    <SectionHeader
      title="Top Agents"
      subtitle="Revenue, leads, orders, and conversion rate"
      right={<ExportCsvButton onClick={() => downloadCsv(csvFilename, ["Agent", "Company", "Leads", "Orders", "Revenue", "Conversion %"], rows.map((r) => [r.name, r.organization ?? "", r.inquiries, r.orders, r.revenue, r.conversion_rate]))} />}
    />
    <div className="table-responsive" style={{ border: "1px solid #efe9e0", borderRadius: 10, overflow: "hidden" }}>
      <table className="table mb-0">
        <thead className="briksy-table-head">
          <tr>
            <th>Agent</th>
            {showCompany && <th>Company</th>}
            <th className="text-end">Leads</th>
            <th className="text-end">Orders</th>
            <th className="text-end">Revenue</th>
            <th className="text-end">Conv.</th>
          </tr>
        </thead>
        <tbody className="briksy-table-body">
          {rows.length === 0 ? (
            <tr><td colSpan={showCompany ? 6 : 5} className="text-center py-6" style={{ color: "#7a6b5d" }}>No agent activity yet.</td></tr>
          ) : (
            rows.map((r) => (
              <tr key={r.id}>
                <td className="fw-semibold" style={{ color: "#1f160d" }}>{r.name}</td>
                {showCompany && <td style={{ color: "#7a6b5d" }}>{r.organization ?? "—"}</td>}
                <td className="text-end">{r.inquiries}</td>
                <td className="text-end">{r.orders}</td>
                <td className="text-end fw-semibold">{formatMoney(r.revenue)}</td>
                <td className="text-end">{formatPercent(r.conversion_rate)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);
