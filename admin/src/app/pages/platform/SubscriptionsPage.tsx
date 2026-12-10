import { useEffect, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { EntityTable } from "../../modules/apps/shared_table/entity-list/table/EntityTable";
import type { Column } from "../../modules/apps/shared_table/entity-list/types";
import { fetchSuperAdminSubscriptionsApi } from "../../services/features/billing/billing.api";
import type { CompanySubscription } from "../../services/features/billing/billing.types";

const getSub = (row: CompanySubscription) =>
  "original" in row ? (row as unknown as { original: CompanySubscription }).original : row;

const columns: Column<CompanySubscription>[] = [
  { Header: "Company", accessor: "organization_id", Cell: ({ row }) => getSub(row).company?.name ?? getSub(row).organization_id },
  { Header: "Category", accessor: "company", Cell: ({ row }) => getSub(row).company?.type?.name ?? getSub(row).company?.type?.module ?? "-" },
  { Header: "Plan", accessor: "plan", Cell: ({ row }) => getSub(row).plan?.name ?? "-" },
  { Header: "Cycle", accessor: "billing_cycle" },
  { Header: "Amount", accessor: "amount", Cell: ({ row }) => `${getSub(row).currency} ${getSub(row).amount ?? 0}` },
  { Header: "Status", accessor: "status" },
  { Header: "Start Date", accessor: "current_period_start", Cell: ({ row }) => { const s = getSub(row).current_period_start; return s ? new Date(s).toLocaleDateString() : "-"; } },
  { Header: "Period End", accessor: "current_period_end", Cell: ({ row }) => { const e = getSub(row).current_period_end; return e ? new Date(e).toLocaleDateString() : "-"; } },
];

export default function SubscriptionsPage() {
  const [items, setItems] = useState<CompanySubscription[]>([]);
  const [filters, setFilters] = useState({ organization_id: "", plan_id: "", status: "", billing_cycle: "" });

  const load = async (nextFilters = filters) => {
    const params = Object.fromEntries(Object.entries(nextFilters).filter(([, value]) => value)) as Record<string, string>;
    setItems(await fetchSuperAdminSubscriptionsApi(params));
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <Content>
      <PageHeader title="Subscribers" subtitle="View all company subscribers" />
      <div className="card">
        <div className="card-body">
          <div className="row g-3 mb-5">
            <div className="col-md-3">
              <input className="form-control form-control-solid" placeholder="Company ID" value={filters.organization_id} onChange={(e) => setFilters((current) => ({ ...current, organization_id: e.target.value }))} />
            </div>
            <div className="col-md-3">
              <input className="form-control form-control-solid" placeholder="Plan ID" value={filters.plan_id} onChange={(e) => setFilters((current) => ({ ...current, plan_id: e.target.value }))} />
            </div>
            <div className="col-md-3">
              <input className="form-control form-control-solid" placeholder="Status" value={filters.status} onChange={(e) => setFilters((current) => ({ ...current, status: e.target.value }))} />
            </div>
            <div className="col-md-3">
              <input className="form-control form-control-solid" placeholder="Billing Cycle" value={filters.billing_cycle} onChange={(e) => setFilters((current) => ({ ...current, billing_cycle: e.target.value }))} />
            </div>
            <div className="col-12 d-flex justify-content-end">
              <button className="btn btn-light me-2" onClick={() => { const next = { organization_id: "", plan_id: "", status: "", billing_cycle: "" }; setFilters(next); void load(next); }}>Reset</button>
              <button className="btn btn-primary" onClick={() => void load()}>Apply Filters</button>
            </div>
          </div>
          <EntityTable<CompanySubscription>
            data={items}
            columns={columns}
            profileType="none"
            storageKey="super-admin-subscriptions"
          />
        </div>
      </div>
    </Content>
  );
}
