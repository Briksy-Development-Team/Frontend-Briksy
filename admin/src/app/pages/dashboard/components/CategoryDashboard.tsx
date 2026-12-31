import { Link } from "react-router-dom";
import type { AdminDashboardSummary } from "../../../services/features/dashboard/dashboard.api";
import DashboardChart from "./DashboardChart";
import { DashboardStatGrid } from "./DashboardStatGrid";
import { ExportCsvButton } from "./DashboardSections";
import { computeTrend, downloadCsv, formatPercent, type StatCardProps } from "./statUtils";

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
        { name: "Active Properties", data: rows.map((row) => Number(row.active_properties ?? row.properties ?? 0)), color: "#2e2214" },
        { name: "Enquiries", data: rows.map((row) => row.inquiries), color: "#1f7a4c" },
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
      description: "Manage buyer briefs, preferences, and enquiry activity.",
      metrics: [
        { label: "Team Members", value: summary.metrics.team_members, trend: computeTrend(rows, "team_members") },
        { label: "Buyer Briefs", value: summary.metrics.buyer_briefs ?? 0, trend: computeTrend(rows, "buyer_briefs") },
        { label: "New Enquiries", value: summary.metrics.new_inquiries, trend: computeTrend(rows, "inquiries") },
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
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>{config.description}</div>
        <Link
          to={config.link}
          className="btn btn-sm"
          style={{
            background: "#2e2214",
            color: "#ffffff",
            borderRadius: 8,
            padding: "8px 14px",
            fontSize: 12.5,
            fontWeight: 600,
            border: "none",
          }}
        >
          {config.linkLabel} →
        </Link>
      </div>

      <div className="mb-5">
        <DashboardStatGrid items={config.metrics} />
      </div>

      <div className="row g-4 mb-5">
        <div className="col-xl-8">
          <DashboardChart
            className="h-100"
            title={config.chartTitle}
            subtitle={config.chartSubtitle}
            chartType="area"
            height={230}
            categories={rows.map((row) => row.label)}
            series={config.series}
            actions={
              <ExportCsvButton
                onClick={() =>
                  downloadCsv(
                    `${category}-activity.csv`,
                    ["Month", ...config.series.map((series) => series.name)],
                    rows.map((row, index) => [row.label, ...config.series.map((series) => series.data[index])]),
                  )
                }
              />
            }
          />
        </div>
        <div className="col-xl-4">
          <div className="briksy-dash-card h-100 p-5 d-flex flex-column justify-content-between">
            <div>
              <div className="mb-4">
                <div className="fw-bold" style={{ fontSize: 15, color: "#1f160d" }}>Current Snapshot</div>
                <div style={{ fontSize: 12, color: "#7a6b5d" }}>Plan and workflow performance</div>
              </div>
              <div className="d-flex flex-column gap-3">
                <div className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: "1px solid #f2ede5", fontSize: 13 }}>
                  <span style={{ color: "#7a6b5d" }}>Plan</span>
                  <strong style={{ color: "#1f160d" }}>{summary.current_subscription?.plan_name ?? "—"}</strong>
                </div>
                <div className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: "1px solid #f2ede5", fontSize: 13 }}>
                  <span style={{ color: "#7a6b5d" }}>Status</span>
                  <strong className="text-capitalize" style={{ color: "#1f7a4c" }}>{summary.current_subscription?.status ?? "—"}</strong>
                </div>
                <div className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: "1px solid #f2ede5", fontSize: 13 }}>
                  <span style={{ color: "#7a6b5d" }}>Lead conversion</span>
                  <strong style={{ color: "#1f160d" }}>{formatPercent(summary.lead_conversion_rate)}</strong>
                </div>
                <div className="d-flex justify-content-between align-items-center py-2" style={{ fontSize: 13 }}>
                  <span style={{ color: "#7a6b5d" }}>Referrals</span>
                  <strong style={{ color: "#1f160d" }}>{summary.metrics.referrals}</strong>
                </div>
              </div>
            </div>
            <Link
              to="/admin/invoices"
              className="btn w-100 mt-4"
              style={{
                background: "#fbfaf8",
                border: "1px solid #e6ddd2",
                borderRadius: 8,
                color: "#2e2214",
                fontSize: 12.5,
                fontWeight: 600,
                padding: "9px 14px",
              }}
            >
              View Billing
            </Link>
          </div>
        </div>
      </div>

    </>
  );
};

export default CategoryDashboard;
