import { Link } from "react-router-dom";
import type { AdminDashboardSummary } from "../../../services/features/dashboard/dashboard.api";
import DashboardChart from "./DashboardChart";
import { DashboardStatGrid } from "./DashboardStatGrid";
import { computeTrend, type StatCardProps } from "./statUtils";

type Props = { summary: AdminDashboardSummary };
type DashboardConfig = {
  title: string;
  description: string;
  metrics: Array<StatCardProps | [string, string | number, (string | number)?, string?]>;
  chartTitle: string;
  chartSubtitle: string;
  series: Array<{ name: string; data: number[]; color: string }>;
  link: string;
  linkLabel: string;
};

const formatPercent = (value: number | null | undefined) => `${(value ?? 0).toFixed(1)}%`;

const downloadCsv = (filename: string, headers: string[], rows: Array<Array<unknown>>) => {
  const csvCell = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const CategoryDashboard = ({ summary }: Props) => {
  const category = summary.category ?? "business";
  const rows = summary.trend_series;
  const config = ({
    "real-estate": {
      title: "Briksy Control Center",
      description: "Monitor listings, property approvals, and buyer enquiries.",
      metrics: [
        { label: "New Enquiries", value: summary.metrics.new_inquiries, trend: computeTrend(rows, "inquiries"), to: "/admin/inquiry" },
        { label: "Active Listings", value: summary.metrics.published_properties, trend: computeTrend(rows, "active_properties"), to: "/admin/property-management" },
        { label: "Properties", value: summary.metrics.properties, trend: computeTrend(rows, "properties"), to: "/admin/property-management" },
        { label: "Team Members", value: summary.metrics.team_members, trend: computeTrend(rows, "team_members"), to: "/admin/users" },
      ],
      chartTitle: "Active Properties vs Enquiries",
      chartSubtitle: "Active listings and new enquiries over the last six months",
      series: [
        { name: "Active Properties", data: rows.map((row) => Number(row.active_properties ?? row.properties ?? 0)), color: "#bf9f7d" },
        { name: "Enquiries", data: rows.map((row) => row.inquiries), color: "#df4235" },
      ],
      link: "/admin/property-management",
      linkLabel: "Manage Properties",
    },
    "buyers-agent": {
      title: "Briksy Control Center",
      description: "Manage buyer briefs, preferences, and enquiry activity.",
      metrics: [
        { label: "Team Members", value: summary.metrics.team_members, trend: computeTrend(rows, "team_members") },
        { label: "Buyer Briefs", value: summary.metrics.buyer_briefs ?? 0, trend: computeTrend(rows, "buyer_briefs") },
        { label: "New Enquiries", value: summary.metrics.new_inquiries, trend: computeTrend(rows, "inquiries") },
        { label: "Total Enquiries", value: summary.metrics.inquiries, trend: computeTrend(rows, "inquiries") },
      ],
      chartTitle: "Buyer Network Activity",
      chartSubtitle: "Buyer briefs and enquiries created over the last six months",
      series: [
        { name: "Buyer Briefs", data: rows.map((row) => row.buyer_briefs), color: "#bf9f7d" },
        { name: "Enquiries", data: rows.map((row) => row.inquiries), color: "#df4235" },
      ],
      link: "/admin/buyer-briefs",
      linkLabel: "Manage Buyer Briefs",
    },
    "real-estate-agent": {
      title: "Briksy Control Center",
      description: "Manage your agent brief and enquiry activity.",
      metrics: [
        { label: "Team Members", value: summary.metrics.team_members, trend: computeTrend(rows, "team_members") },
        { label: "Agent Briefs", value: summary.metrics.buyer_briefs ?? 0, trend: computeTrend(rows, "buyer_briefs") },
        { label: "New Enquiries", value: summary.metrics.new_inquiries, trend: computeTrend(rows, "inquiries") },
      ],
      chartTitle: "Agent Activity",
      chartSubtitle: "Briefs and enquiries created over the last six months",
      series: [
        { name: "Briefs", data: rows.map((row) => row.buyer_briefs), color: "#bf9f7d" },
        { name: "Enquiries", data: rows.map((row) => row.inquiries), color: "#df4235" },
      ],
      link: "/admin/buyer-management",
      linkLabel: "Manage Agent Briefs",
    },
    builders: {
      title: "Briksy Control Center",
      description: "Manage builder organisations, projects, verification and subscriptions.",
      metrics: [
        { label: "Active Projects", value: summary.metrics.builder_projects ?? 0, trend: computeTrend(rows, "builder_projects") },
        { label: "Total Properties", value: summary.metrics.properties, trend: computeTrend(rows, "properties") },
        { label: "Active Properties", value: summary.metrics.published_properties, trend: computeTrend(rows, "active_properties") },
        { label: "Monthly Enquiries", value: summary.metrics.new_inquiries, trend: computeTrend(rows, "inquiries") },
      ],
      chartTitle: "Project Activity",
      chartSubtitle: "Building projects and enquiries created over the last six months",
      series: [
        { name: "Projects", data: rows.map((row) => row.builder_projects), color: "#bf9f7d" },
        { name: "Enquiries", data: rows.map((row) => row.inquiries), color: "#df4235" },
      ],
      link: "/admin/builder-projects",
      linkLabel: "Manage Projects",
    },
    "trades-professionals": {
      title: "Briksy Control Center",
      description: "Manage services, service providers, coverage regions, and leads.",
      metrics: [
        { label: "Team Members", value: summary.metrics.team_members, trend: computeTrend(rows, "team_members") },
        { label: "Services", value: summary.metrics.services, trend: computeTrend(rows, "services") },
        { label: "Service Regions", value: summary.metrics.service_regions ?? 0, trend: computeTrend(rows, "service_regions") },
        { label: "New Enquiries", value: summary.metrics.new_inquiries, trend: computeTrend(rows, "inquiries") },
      ],
      chartTitle: "Service Coverage Activity",
      chartSubtitle: "Services, coverage regions, and enquiries created over the last six months",
      series: [
        { name: "Services", data: rows.map((row) => row.services), color: "#bf9f7d" },
        { name: "Service Regions", data: rows.map((row) => row.service_regions), color: "#6f4e37" },
        { name: "Enquiries", data: rows.map((row) => row.inquiries), color: "#df4235" },
      ],
      link: "/admin/services",
      linkLabel: "Manage Services",
    },
  }[category] ?? {
    title: "Briksy Control Center",
    description: "Monitor your business activity and enquiries.",
    metrics: [
      { label: "Team Members", value: summary.metrics.team_members, trend: computeTrend(rows, "team_members") },
      { label: "New Enquiries", value: summary.metrics.new_inquiries, trend: computeTrend(rows, "inquiries") },
      { label: "Total Enquiries", value: summary.metrics.inquiries, trend: computeTrend(rows, "inquiries") },
      { label: "Referrals", value: summary.metrics.referrals, trend: computeTrend(rows, "referrals") },
    ],
    chartTitle: "Business Activity",
    chartSubtitle: "Enquiries created over the last six months",
    series: [{ name: "Enquiries", data: rows.map((row) => row.inquiries), color: "#df4235" }],
    link: "/admin/businesses",
    linkLabel: "View Business Details",
  }) as DashboardConfig;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-5">
        <div>
        </div>
        <Link to={config.link} className="btn btn-primary">{config.linkLabel}</Link>
      </div>

      <div className="mb-8">
        <DashboardStatGrid items={config.metrics} />
      </div>

      <div className="row g-5 mb-8">
        <div className="col-xl-8">
          <DashboardChart
            className="h-100 shadow-sm border-0"
            title={config.chartTitle}
            subtitle={config.chartSubtitle}
            chartType="area"
            categories={rows.map((row) => row.label)}
            series={config.series}
            actions={<button type="button" className="btn btn-sm btn-light" onClick={() => downloadCsv(`${category}-activity.csv`, ["Month", ...config.series.map((series) => series.name)], rows.map((row, index) => [row.label, ...config.series.map((series) => series.data[index])] ))}>Export CSV</button>}
          />
        </div>
        <div className="col-xl-4">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-header border-0 pt-5">
              <h3 className="card-title flex-column align-items-start">
                <span className="card-label fw-bold fs-3 mb-1">Current Snapshot</span>
                <span className="text-muted fw-semibold fs-7">Plan and workflow performance</span>
              </h3>
            </div>
            <div className="card-body pt-0">
              <div className="d-flex flex-column gap-4">
                <div className="d-flex justify-content-between"><span className="text-muted">Plan</span><strong>{summary.current_subscription?.plan_name ?? "—"}</strong></div>
                <div className="d-flex justify-content-between"><span className="text-muted">Status</span><strong className="text-capitalize">{summary.current_subscription?.status ?? "—"}</strong></div>
                <div className="d-flex justify-content-between"><span className="text-muted">Lead conversion</span><strong>{formatPercent(summary.lead_conversion_rate)}</strong></div>
                <div className="d-flex justify-content-between"><span className="text-muted">Referrals</span><strong>{summary.metrics.referrals}</strong></div>
              </div>
              <Link to="/admin/invoices" className="btn btn-light w-100 mt-6">View Billing</Link>
            </div>
          </div>
        </div>
      </div>

    </>
  );
};

export default CategoryDashboard;
