import { useEffect, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { EntityTable, type RowAction } from "../../modules/apps/shared_table/entity-list/table/EntityTable";
import type { Column } from "../../modules/apps/shared_table/entity-list/types";
import { fetchBillingInvoicesApi } from "../../services/features/billing/billing.api";
import type { BillingInvoice } from "../../services/features/billing/billing.types";

const formatMoney = (value: number | null | undefined, currency = "AUD") =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency, maximumFractionDigits: 2 }).format(value ?? 0);

const getRow = (row: BillingInvoice) =>
  "original" in row ? (row as unknown as { original: BillingInvoice }).original : row;

const columns: Column<BillingInvoice>[] = [
  {
    Header: "Invoice",
    accessor: "number",
    Cell: ({ row }) => {
      const invoice = getRow(row);
      return <span className="fw-semibold">{invoice.number ?? invoice.id}</span>;
    },
  },
  {
    Header: "Date",
    accessor: "created_at",
    Cell: ({ row }) => {
      const invoice = getRow(row);
      return invoice.created_at ? new Date(invoice.created_at).toLocaleDateString() : "—";
    },
  },
  {
    Header: "Billing period",
    accessor: "period_start",
    Cell: ({ row }) => {
      const invoice = getRow(row);
      return invoice.period_start && invoice.period_end
        ? `${new Date(invoice.period_start).toLocaleDateString()} – ${new Date(invoice.period_end).toLocaleDateString()}`
        : "—";
    },
  },
  {
    Header: "Amount",
    accessor: "total",
    Cell: ({ row }) => {
      const invoice = getRow(row);
      return formatMoney(invoice.total, invoice.currency ?? "AUD");
    },
  },
  {
    Header: "Status",
    accessor: "status",
    Cell: ({ row }) => {
      const invoice = getRow(row);
      return <span className="badge badge-light-success text-capitalize">{invoice.status ?? "paid"}</span>;
    },
  },
];

const rowActions: RowAction<BillingInvoice>[] = [
  {
    label: "Download",
    showIf: (invoice) => Boolean(invoice.invoice_pdf),
    onClick: (invoice) => {
      if (invoice.invoice_pdf) window.open(invoice.invoice_pdf, "_blank", "noopener,noreferrer");
    },
  },
  {
    label: "View",
    showIf: (invoice) => Boolean(invoice.hosted_invoice_url),
    onClick: (invoice) => {
      if (invoice.hosted_invoice_url) window.open(invoice.hosted_invoice_url, "_blank", "noopener,noreferrer");
    },
  },
];

const AdminInvoicesPage = () => {
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchBillingInvoicesApi()
      .then(setInvoices)
      .catch(() => setError("Unable to load invoice history."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Content>
      <PageHeader title="Invoices" subtitle="View and download your previously generated invoices." />
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {error ? <div className="alert alert-danger m-6">{error}</div> : null}
          {loading ? <div className="p-6 text-muted">Loading invoices...</div> : null}
          {!loading && !error && invoices.length === 0 ? (
            <div className="p-6 text-muted">No invoices have been generated yet.</div>
          ) : null}
          {!loading && invoices.length > 0 ? (
            <EntityTable<BillingInvoice>
              data={invoices}
              columns={columns}
              rowActions={rowActions}
              profileType="none"
              storageKey="admin-invoices"
            />
          ) : null}
        </div>
      </div>
    </Content>
  );
};

export default AdminInvoicesPage;
