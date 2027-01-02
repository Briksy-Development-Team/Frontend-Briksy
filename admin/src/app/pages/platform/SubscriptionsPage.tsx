import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { SearchFilterBar, type SearchFilterField } from "../../modules/apps/shared_table/entity-list/components/header/SearchFilterBar";
import { EntityTable } from "../../modules/apps/shared_table/entity-list/table/EntityTable";
import type { Column } from "../../modules/apps/shared_table/entity-list/types";
import { fetchSuperAdminSubscriptionsApi } from "../../services/features/billing/billing.api";
import type { CompanySubscription } from "../../services/features/billing/billing.types";

const getSub = (row: CompanySubscription) =>
  row && typeof row === "object" && "original" in row
    ? (row as unknown as { original: CompanySubscription }).original
    : row;

const columns: Column<CompanySubscription>[] = [
  {
    Header: "Company",
    accessor: "organization_id",
    Cell: ({ row }) => {
      const item = getSub(row);
      return item?.company ? <Link to={`/super-admin/businesses/${item.company.id}`}>{item.company.name}</Link> : (item?.organization_id ?? "-");
    },
  },
  {
    Header: "Member Since",
    accessor: "company.member_since",
    Cell: ({ row }) => {
      const value = getSub(row)?.company?.member_since;
      return value ? new Date(value).toLocaleDateString("en-AU") : "-";
    },
  },
  { Header: "Category", accessor: "company.type", Cell: ({ row }) => getSub(row)?.company?.type?.name ?? getSub(row)?.company?.type?.module ?? "-" },
  { Header: "Plan", accessor: "plan.name", Cell: ({ row }) => getSub(row)?.plan?.name ?? "-" },
  { Header: "Cycle", accessor: "billing_cycle" },
  { Header: "Amount", accessor: "amount", Cell: ({ row }) => `${getSub(row)?.currency ?? "AUD"} ${getSub(row)?.amount ?? 0}` },
  { Header: "Status", accessor: "status" },
  { Header: "Start Date", accessor: "current_period_start", Cell: ({ row }) => { const s = getSub(row)?.current_period_start; return s ? new Date(s).toLocaleDateString("en-AU") : "-"; } },
  { Header: "Period End", accessor: "current_period_end", Cell: ({ row }) => { const e = getSub(row)?.current_period_end; return e ? new Date(e).toLocaleDateString("en-AU") : "-"; } },
];

const emptyFilters = { organization_id: "", plan_id: "", status: "", billing_cycle: "" };

const subFields: SearchFilterField[] = [
  { key: "organization_id", label: "Company ID", placeholder: "e.g. CMP-1042" },
  { key: "plan_id", label: "Plan ID", placeholder: "e.g. PLN-01" },
  { key: "status", label: "Status", type: "select", options: [{ label: "All", value: "" }, { label: "Active", value: "active" }, { label: "Trialing", value: "trialing" }, { label: "Past Due", value: "past_due" }, { label: "Cancelled", value: "canceled" }] },
  { key: "billing_cycle", label: "Billing Cycle", type: "select", options: [{ label: "All", value: "" }, { label: "Monthly", value: "monthly" }, { label: "Yearly", value: "yearly" }] },
];

export default function SubscriptionsPage() {
  const [items, setItems] = useState<CompanySubscription[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>(emptyFilters);

  const load = async (nextFilters: Record<string, string>) => {
    try {
      const params = Object.fromEntries(Object.entries(nextFilters).filter(([, value]) => value)) as Record<string, string>;
      const list = await fetchSuperAdminSubscriptionsApi(params);
      setItems(Array.isArray(list) ? list : []);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    void load(emptyFilters);
  }, []);

  return (
    <Content>
      <PageHeader title="Subscribers" subtitle="View all company subscribers" />
      <SearchFilterBar
        fields={subFields}
        values={filters}
        onChange={setFilters}
        onApply={() => void load(filters)}
        onReset={() => { setFilters(emptyFilters); void load(emptyFilters); }}
      />
      <div className="briksy-table-card">
        <EntityTable<CompanySubscription>
          data={items}
          columns={columns}
          profileType="none"
          storageKey="super-admin-subscriptions"
        />
      </div>
    </Content>
  );
}
