import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { SearchFilterBar, type SearchFilterField } from "../../modules/apps/shared_table/entity-list/components/header/SearchFilterBar";
import Pagination from "../../modules/apps/shared_table/entity-list/components/Pagination";
import { EntityTable, type RowAction } from "../../modules/apps/shared_table/entity-list/table/EntityTable";
import type { Column } from "../../modules/apps/shared_table/entity-list/types";
import { useServerListing } from "../../modules/apps/shared_table/hooks/useServerListing";
import { useListingSummary, type ListingSummary } from "../../modules/apps/shared_table/hooks/useListingSummary";
import type { CompanySubscription } from "../../services/features/billing/billing.types";

type InvoiceFilters = {
  search: string;
  organization_id: string;
  plan_id: string;
  status: string;
  billing_cycle: string;
};

const initialFilters: InvoiceFilters = {
  search: "",
  organization_id: "",
  plan_id: "",
  status: "",
  billing_cycle: "",
};

const formatMoney = (value: number | null | undefined, currency = "AUD") =>
  new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value ?? 0);

const invoiceSummary: ListingSummary = {
  endpoint: "/super-admin/subscriptions",
  resetKeys: ["organization_id", "plan_id", "status", "billing_cycle"],
};

const getSub = (row: CompanySubscription) =>
  "original" in row ? (row as unknown as { original: CompanySubscription }).original : row;

const getInvoiceId = (item: CompanySubscription) =>
  item.latest_invoice_id ?? item.stripe_checkout_session_id ?? item.id;

const invoiceColumns: Column<CompanySubscription>[] = [
  {
    Header: "Invoice",
    accessor: "latest_invoice_id",
    Cell: ({ row }) => {
      const item = getSub(row);
      return (
        <div>
          <div className="fw-semibold">{getInvoiceId(item)}</div>
          <div className="text-muted fs-7">{item.stripe_subscription_id ?? "No Stripe subscription"}</div>
        </div>
      );
    },
  },
  {
    Header: "Company",
    accessor: "organization_id",
    Cell: ({ row }) => {
      const item = getSub(row);
      return item.company ? <Link to={`/super-admin/businesses/${item.company.id}`}>{item.company.name}</Link> : item.organization_id;
    },
  },
  {
    Header: "Member Since",
    accessor: "company.member_since",
    Cell: ({ row }) => {
      const value = getSub(row).company?.member_since;
      return value ? new Date(value).toLocaleDateString("en-AU") : "-";
    },
  },
  {
    Header: "Plan",
    accessor: "plan",
    Cell: ({ row }) => getSub(row).plan?.name ?? "-",
  },
  { Header: "Cycle", accessor: "billing_cycle" },
  {
    Header: "Amount",
    accessor: "amount",
    Cell: ({ row }) => {
      const item = getSub(row);
      return formatMoney(item.amount, item.currency);
    },
  },
  {
    Header: "Status",
    accessor: "payment_status",
    Cell: ({ row }) => {
      const item = getSub(row);
      return (
        <span className={`badge badge-light-${item.payment_status === "paid" ? "success" : item.payment_status === "unpaid" ? "warning" : "secondary"}`}>
          {item.payment_status ?? item.status}
        </span>
      );
    },
  },
  {
    Header: "Period End",
    accessor: "current_period_end",
    Cell: ({ row }) => {
      const item = getSub(row);
      return item.current_period_end ? new Date(item.current_period_end).toLocaleDateString("en-AU") : "-";
    },
  },
];

const invoiceActions: RowAction<CompanySubscription>[] = [
  {
    label: "Open Stripe",
    showIf: (item) => Boolean(getInvoiceId(item)),
    onClick: (item) => {
      const invoiceId = getInvoiceId(item);
      if (invoiceId) window.open(`https://dashboard.stripe.com/invoices/${invoiceId}`, "_blank", "noopener,noreferrer");
    },
  },
];

const invoiceFields: SearchFilterField[] = [
  { key: "search", label: "Search", type: "search", span: 2, placeholder: "Search company, plan, or invoice..." },
  { key: "organization_id", label: "Company ID", placeholder: "e.g. CMP-1042" },
  { key: "plan_id", label: "Plan ID", placeholder: "e.g. PLN-01" },
  { key: "status", label: "Status", type: "select", options: [{ label: "All", value: "" }, { label: "Paid", value: "paid" }, { label: "Unpaid", value: "unpaid" }, { label: "Active", value: "active" }, { label: "Cancelled", value: "canceled" }] },
  { key: "billing_cycle", label: "Billing Cycle", type: "select", options: [{ label: "All", value: "" }, { label: "Monthly", value: "monthly" }, { label: "Yearly", value: "yearly" }] },
];

const InvoicePage = () => {
  const [filters, setFilters] = useState<InvoiceFilters>(initialFilters);
  const { rows: items, total, params, setParams, loading, error } =
    useServerListing<CompanySubscription>(invoiceSummary.endpoint, { sort: "created_at", direction: "desc" });
  const allInvoices = useListingSummary(invoiceSummary, params, items, "invoices")?.[0];

  const apply = ({ search, ...values }: InvoiceFilters) => {
    const activeFilters = Object.fromEntries(Object.entries(values).filter(([, value]) => value.trim() !== ""));
    setParams((current) => ({ ...current, search, filters: activeFilters, page: 1 }));
  };

  const resetCounts = () => {
    const next = { ...initialFilters, search: params.search };
    setFilters(next);
    apply(next);
  };

  const totalAmount = useMemo(
    () => items.reduce((sum, item) => sum + (item.amount ?? 0), 0),
    [items],
  );

  return (
    <Content>
      <PageHeader
        title="Invoices"
        subtitle="Stripe invoice records synced into the superadmin area for audit and support."
      />

      <SearchFilterBar
        fields={invoiceFields}
        values={filters}
        onChange={(next) => setFilters(next as InvoiceFilters)}
        onApply={() => apply(filters)}
        onReset={() => { setFilters(initialFilters); apply(initialFilters); }}
      />

      <div className="card">
        <div className="card-body">

          <div className="briksy-invoice-summary d-flex flex-wrap gap-4 mb-5">
            <button
              type="button"
              className={`briksy-summary-card rounded px-4 py-3 gap-0 ${allInvoices?.active ? "briksy-summary-card--active" : ""}`}
              aria-pressed={Boolean(allInvoices?.active)}
              onClick={resetCounts}
            >
              <span className="text-muted fs-7">All invoices</span>
              <span className="fw-bold fs-4">{allInvoices?.count}</span>
            </button>
            <div className="briksy-summary-card briksy-summary-card--amount rounded px-4 py-3">
              <div className="text-muted fs-7">Page amount</div>
              <div className="fw-bold fs-4">{formatMoney(totalAmount)}</div>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}
          {loading ? <div className="alert alert-light">Loading invoices...</div> : null}

          <EntityTable<CompanySubscription>
            data={items}
            columns={invoiceColumns}
            rowActions={invoiceActions}
            profileType="none"
            storageKey="super-admin-invoices"
          />
          <Pagination
            entityName="invoices"
            page={params.page}
            per_page={params.per_page}
            total={total}
            maxPageSize={100}
            onChange={(page) => setParams((current) => ({ ...current, page }))}
            onPageSizeChange={(per_page) => setParams((current) => ({ ...current, per_page, page: 1 }))}
          />
        </div>
      </div>
    </Content>
  );
};

export default InvoicePage;
