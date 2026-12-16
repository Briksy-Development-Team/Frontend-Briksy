import { FC, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ToolbarWrapper } from "../../../_metronic/layout/components/toolbar";
import { Content } from "../../../_metronic/layout/components/content";
import { useAuth, useRoleAccess } from "../../modules/auth";
import {
  fetchAdminDashboardSummary,
  fetchSuperAdminDashboardSummary,
  type DashboardFilters,
  type AdminDashboardSummary,
  type SuperAdminDashboardSummary,
} from "../../services/features/dashboard/dashboard.api";
import { formatDateTime } from "../../services/utils/dateFormat";
import DashboardChart from "./components/DashboardChart";
import CategoryDashboard from "./components/CategoryDashboard";
import {
  AgentPerformanceCard,
  DashboardHeaderAndFilters,
  DashboardShellStyles,
  ExportCsvButton,
  LeadFunnelCard,
  LeadSourceFunnelCard,
  ManagementShortcutsCard,
  MonthlyRevenueVsLeadsCard,
  SnapshotTableCard,
  SuperAdminHeroGrid,
  TopAgentsCard,
} from "./components/DashboardSections";
import { downloadCsv, formatMoney, getInitials } from "./components/statUtils";

const DashboardPage: FC = () => {
  const { roles, isSuperAdmin } = useRoleAccess();
  const { auth, currentUser } = useAuth();
  const subscriptionStatus =
    currentUser?.subscription?.status ?? auth?.user?.subscription?.status;
  const subscriptionBlocked =
    !isSuperAdmin &&
    Boolean(
      subscriptionStatus && !["active", "trialing"].includes(subscriptionStatus),
    );
  const isAgent = roles.includes("admin_staff") && !roles.includes("admin");

  const [summary, setSummary] = useState<
    SuperAdminDashboardSummary | AdminDashboardSummary | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<DashboardFilters>({
    date_from: "",
    date_to: "",
    role: "",
    agent_id: "",
    organization_id: "",
  });

  useEffect(() => {
    if (subscriptionBlocked) {
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    const loader = isSuperAdmin
      ? fetchSuperAdminDashboardSummary
      : fetchAdminDashboardSummary;

    void loader(filters)
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load dashboard summary",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isSuperAdmin, filters, subscriptionBlocked]);

  const superAdminSummary = isSuperAdmin
    ? (summary as SuperAdminDashboardSummary | null)
    : null;
  const adminSummary = (
    !isSuperAdmin ? (summary as AdminDashboardSummary | null) : null
  ) as AdminDashboardSummary;

  const agentOptions =
    (isSuperAdmin
      ? superAdminSummary?.agent_leaderboard
      : adminSummary?.agent_leaderboard) ?? [];
  const companyOptions = superAdminSummary?.recent_companies ?? [];
  const dashboardConfig = adminSummary?.dashboard_config ?? {
    title: "Business Dashboard",
    primary_metric: "New Enquiries",
    primary_metric_key: "new_inquiries",
    recent_title: "Recent Activity",
  };

  const setFilter = (key: keyof DashboardFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const clearAnalyticsFilters = () => {
    setFilters({
      date_from: "",
      date_to: "",
      role: "",
      agent_id: "",
      organization_id: "",
    });
  };

  return (
    <>
      <ToolbarWrapper />
      <Content>
        <div className="briksy-dash-root">
          <DashboardShellStyles />

          {loading && (
            <div className="alert alert-light border mb-4">
              Loading dashboard analytics...
            </div>
          )}
          {error && <div className="alert alert-danger mb-4">{error}</div>}

          {/* ── SUPER ADMIN DASHBOARD ── */}
          {isSuperAdmin && (
            <>
              <DashboardHeaderAndFilters
                title="Platform Command"
                subtitle="Platform-wide monitoring, growth, and governance."
                filters={filters}
                onFilterChange={setFilter}
                onClear={clearAnalyticsFilters}
                roleOptions={[
                  { value: "admin_staff", label: "Admin staff" },
                  {
                    value: "super_admin_employee",
                    label: "Super admin employee",
                  },
                ]}
                agentOptions={agentOptions}
                agentPlaceholder="All agents"
                companyOptions={companyOptions}
              />

              {superAdminSummary && (
                <>
                  <SuperAdminHeroGrid summary={superAdminSummary} />

                  <ManagementShortcutsCard
                    items={[
                      {
                        title: "Companies",
                        description: "View and manage organization records.",
                        to: "/super-admin/companies",
                      },
                      {
                        title: "End Users",
                        description: "Open end user profiles and details.",
                        to: "/super-admin/endusers",
                      },
                      {
                        title: "Invoices",
                        description:
                          "Review Stripe invoice records for superadmin.",
                        to: "/super-admin/invoices",
                      },
                      {
                        title: "Plans",
                        description: "Edit pricing and feature permissions.",
                        to: "/super-admin/plans",
                      },
                      {
                        title: "Orders",
                        description:
                          "Review subscriptions and billing activity.",
                        to: "/super-admin/orders",
                      },
                    ]}
                  />

                  {/* Row: Recent Companies + Platform Revenue + Platform Conversion */}
                  <div className="row g-4 mb-5">
                    <div className="col-xl-4">
                      <div className="briksy-dash-card h-100 p-5">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-4">
                          <div>
                            <div
                              className="fw-bold"
                              style={{ fontSize: 15, color: "#1f160d" }}
                            >
                              Recent Companies
                            </div>
                            <div style={{ fontSize: 12, color: "#7a6b5d" }}>
                              Latest organizations added
                            </div>
                          </div>
                          <Link
                            to="/super-admin/companies"
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: "#4a3d31",
                              textDecoration: "none",
                            }}
                          >
                            All →
                          </Link>
                        </div>

                        <div className="d-flex flex-column">
                          {superAdminSummary.recent_companies.length === 0 ? (
                            <div style={{ fontSize: 13, color: "#7a6b5d" }}>
                              No companies added yet.
                            </div>
                          ) : (
                            superAdminSummary.recent_companies
                              .slice(0, 5)
                              .map((company) => (
                                <div
                                  key={company.id}
                                  className="d-flex align-items-center justify-content-between gap-3 py-3"
                                  style={{
                                    borderBottom: "1px solid #f2ede5",
                                  }}
                                >
                                  <div
                                    className="d-flex align-items-center gap-3"
                                    style={{ minWidth: 0 }}
                                  >
                                    <span
                                      style={{
                                        width: 28,
                                        height: 28,
                                        borderRadius: "50%",
                                        background: "#f3eee6",
                                        color: "#5c4e41",
                                        fontSize: 10.5,
                                        fontWeight: 700,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                      }}
                                    >
                                      {getInitials(company.name)}
                                    </span>
                                    <span
                                      className="fw-semibold text-truncate"
                                      style={{ fontSize: 12.5, color: "#1f160d" }}
                                    >
                                      {company.name}
                                    </span>
                                  </div>
                                  <span
                                    style={{
                                      fontSize: 11.5,
                                      color: "#7a6b5d",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {company.created_at
                                      ? formatDateTime(company.created_at, {
                                          withRelative: false,
                                        })
                                      : "—"}
                                  </span>
                                </div>
                              ))
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-xl-4">
                      <DashboardChart
                        className="h-100"
                        title="Platform Revenue"
                        subtitle="Monthly platform revenue trend"
                        chartType="bar"
                        height={215}
                        showLegend={false}
                        actions={
                          <ExportCsvButton
                            onClick={() =>
                              downloadCsv(
                                "platform_revenue.csv",
                                ["Month", "Revenue"],
                                superAdminSummary.trend_series.map((row) => [
                                  row.label,
                                  row.revenue,
                                ]),
                              )
                            }
                          />
                        }
                        categories={superAdminSummary.trend_series.map(
                          (row) => row.label,
                        )}
                        series={[
                          {
                            name: "Revenue",
                            data: superAdminSummary.trend_series.map(
                              (row) => row.revenue,
                            ),
                            color: "#2e2214",
                          },
                        ]}
                      />
                    </div>

                    <div className="col-xl-4">
                      <DashboardChart
                        className="h-100"
                        title="Platform Conversion"
                        subtitle="Monthly subscription conversion rate"
                        chartType="area"
                        height={215}
                        showLegend={false}
                        actions={
                          <ExportCsvButton
                            onClick={() =>
                              downloadCsv(
                                "platform_conversion.csv",
                                ["Month", "Conversion %"],
                                superAdminSummary.trend_series.map((row) => [
                                  row.label,
                                  row.company_conversion_rate,
                                ]),
                              )
                            }
                          />
                        }
                        categories={superAdminSummary.trend_series.map(
                          (row) => row.label,
                        )}
                        series={[
                          {
                            name: "Conversion %",
                            data: superAdminSummary.trend_series.map(
                              (row) => row.company_conversion_rate,
                            ),
                            color: "#2e2214",
                          },
                        ]}
                      />
                    </div>
                  </div>

                  {/* Row: Platform Snapshot + Lead Funnel */}
                  <div className="row g-4 mb-5">
                    <div className="col-xl-5">
                      <SnapshotTableCard
                        title="Platform Snapshot"
                        subtitle="Quick month-over-month summary"
                        columns={["Month", "Companies", "Subs", "Revenue"]}
                        rows={superAdminSummary.trend_series.map((row) => ({
                          key: row.label,
                          col1: row.label,
                          col2: row.companies,
                          col3: row.subscriptions,
                          col4: formatMoney(row.revenue),
                          highlight:
                            row.revenue > 0 ||
                            row.companies > 0 ||
                            row.subscriptions > 0,
                        }))}
                      />
                    </div>
                    <div className="col-xl-7">
                      <LeadFunnelCard
                        rows={superAdminSummary.lead_funnel}
                        csvFilename="platform_lead_funnel.csv"
                      />
                    </div>
                  </div>

                  {/* Row: Lead Source Funnel + Monthly Revenue vs Leads */}
                  <div className="row g-4 mb-5">
                    <div className="col-xl-5">
                      <LeadSourceFunnelCard
                        rows={superAdminSummary.lead_source_funnel}
                        csvFilename="lead_source_funnel.csv"
                      />
                    </div>
                    <div className="col-xl-7">
                      <MonthlyRevenueVsLeadsCard
                        rows={superAdminSummary.monthly_pipeline}
                        csvFilename="monthly_revenue_vs_leads.csv"
                      />
                    </div>
                  </div>

                  {/* Row: Agent Performance + Top Agents */}
                  <div className="row g-4 mb-4">
                    <div className="col-xl-5">
                      <AgentPerformanceCard
                        rows={superAdminSummary.agent_leaderboard}
                        csvFilename="agent_performance.csv"
                      />
                    </div>
                    <div className="col-xl-7">
                      <TopAgentsCard
                        rows={superAdminSummary.agent_leaderboard}
                        csvFilename="top_agents.csv"
                        showCompany
                      />
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* ── ADMIN DASHBOARD (PAIRED UI) ── */}
          {!isSuperAdmin && adminSummary && (
            <>
              <DashboardHeaderAndFilters
                title={dashboardConfig.title}
                subtitle={
                  isAgent
                    ? "Work assigned listings, enquiries, and company tasks with your permissions."
                    : "Track your company performance, billing, and growth in one place."
                }
                filters={filters}
                onFilterChange={setFilter}
                onClear={clearAnalyticsFilters}
                roleOptions={[
                  { value: "admin", label: "Admin" },
                  { value: "admin_staff", label: "Admin staff" },
                ]}
                agentOptions={agentOptions}
                agentPlaceholder="All team members"
              />

              <CategoryDashboard summary={adminSummary} />

              <div className="row g-4 mb-5">
                <div className="col-xl-5">
                  <SnapshotTableCard
                    title="Monthly Snapshot"
                    subtitle="Orders, enquiries, and revenue by month"
                    columns={["Month", "Enquiries", "Orders", "Revenue"]}
                    rows={adminSummary.trend_series.map((row) => ({
                      key: row.label,
                      col1: row.label,
                      col2: row.inquiries,
                      col3: row.orders,
                      col4: formatMoney(row.revenue),
                      highlight:
                        row.revenue > 0 || row.inquiries > 0 || row.orders > 0,
                    }))}
                  />
                </div>
                <div className="col-xl-7">
                  <LeadFunnelCard
                    rows={adminSummary.lead_funnel}
                    csvFilename="admin_lead_funnel.csv"
                  />
                </div>
              </div>

              <div className="row g-4 mb-5">
                <div className="col-xl-5">
                  <LeadSourceFunnelCard
                    rows={adminSummary.lead_source_funnel}
                    csvFilename="admin_lead_source_funnel.csv"
                    subtitle="Where your leads are coming from"
                  />
                </div>
                <div className="col-xl-7">
                  <MonthlyRevenueVsLeadsCard
                    rows={adminSummary.monthly_pipeline}
                    csvFilename="admin_monthly_revenue_vs_leads.csv"
                  />
                </div>
              </div>

              <div className="row g-4 mb-5">
                <div className="col-xl-5">
                  <AgentPerformanceCard
                    rows={adminSummary.agent_leaderboard}
                    csvFilename="admin_agent_performance.csv"
                    subtitle="Revenue contribution by staff member"
                  />
                </div>
                <div className="col-xl-7">
                  <TopAgentsCard
                    rows={adminSummary.agent_leaderboard}
                    csvFilename="admin_top_agents.csv"
                    showCompany={false}
                  />
                </div>
              </div>

              <ManagementShortcutsCard
                title="Quick Shortcuts"
                subtitle="Jump straight to your company workspace screens"
                columns={3}
                items={[
                  {
                    title: "Business Details",
                    description:
                      "Edit your organization profile and plan-facing company information.",
                    to: "/admin/businesses",
                  },
                  {
                    title: "Referrals",
                    description:
                      "Track onboarding growth coming from your invite link.",
                    to: "/admin/referrals",
                  },
                  {
                    title: "Billing",
                    description:
                      "Review your subscription, add-ons, and renewal timeline.",
                    to: "/admin/billing",
                  },
                ]}
              />
            </>
          )}
        </div>
      </Content>
    </>
  );
};

const DashboardWrapper: FC = () => <DashboardPage />;

export { DashboardWrapper };
