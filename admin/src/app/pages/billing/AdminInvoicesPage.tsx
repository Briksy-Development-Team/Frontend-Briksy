import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { EntityTable, type RowAction } from "../../modules/apps/shared_table/entity-list/table/EntityTable";
import type { Column } from "../../modules/apps/shared_table/entity-list/types";
import { fetchBillingInvoicesApi } from "../../services/features/billing/billing.api";
import type { BillingInvoice } from "../../services/features/billing/billing.types";

const formatMoney = (value: number | null | undefined, currency = "AUD") =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency, maximumFractionDigits: 2 }).format(value ?? 0);

type RangePreset = "lifetime" | "previous_month" | "previous_quarter" | "previous_half_year" | "previous_year" | "custom";
type DateRange = { start: string; end: string };

const formatDate = (value?: string | null) => (value ? new Date(value).toLocaleDateString() : "N/A");

const previousCompleteRange = (preset: Exclude<RangePreset, "lifetime" | "custom">): DateRange => {
  const today = new Date();
  const end = new Date(today.getFullYear(), today.getMonth(), 0);
  const months = preset === "previous_month" ? 1 : preset === "previous_quarter" ? 3 : preset === "previous_half_year" ? 6 : 12;
  const start = new Date(end.getFullYear(), end.getMonth() - months + 1, 1);
  const toInputDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  return { start: toInputDate(start), end: toInputDate(end) };
};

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
  const [preset, setPreset] = useState<RangePreset>("lifetime");
  const [range, setRange] = useState<DateRange>({ start: "", end: "" });

  const filteredInvoices = useMemo(() => {
    const start = range.start ? new Date(`${range.start}T00:00:00`) : null;
    const end = range.end ? new Date(`${range.end}T23:59:59.999`) : null;

    return invoices.filter((invoice) => {
      if (!invoice.created_at) return false;
      const createdAt = new Date(invoice.created_at).getTime();
      return (!start || createdAt >= start.getTime()) && (!end || createdAt <= end.getTime());
    });
  }, [invoices, range]);

  const statement = useMemo(() => {
    const totals = new Map<string, { invoiced: number; paid: number; outstanding: number }>();
    filteredInvoices.forEach((invoice) => {
      const currency = invoice.currency ?? "AUD";
      const current = totals.get(currency) ?? { invoiced: 0, paid: 0, outstanding: 0 };
      const invoiced = invoice.total ?? 0;
      const paid = invoice.amount_paid ?? 0;
      current.invoiced += invoiced;
      current.paid += paid;
      current.outstanding += Math.max(invoiced - paid, 0);
      totals.set(currency, current);
    });
    return Array.from(totals.entries()).map(([currency, values]) => ({ currency, ...values }));
  }, [filteredInvoices]);

  const downloadStatement = () => {
    const rows = [
      ["Invoice", "Date", "Status", "Currency", "Amount", "Paid/Spent"],
      ...filteredInvoices.map((invoice) => [
        invoice.number ?? invoice.id,
        formatDate(invoice.created_at),
        invoice.status ?? "paid",
        invoice.currency ?? "AUD",
        String(invoice.total ?? 0),
        String(invoice.amount_paid ?? 0),
      ]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `briksy-spending-statement-${range.start}-to-${range.end}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePresetChange = (nextPreset: RangePreset) => {
    setPreset(nextPreset);
    if (nextPreset === "lifetime") setRange({ start: "", end: "" });
    else if (nextPreset !== "custom") setRange(previousCompleteRange(nextPreset));
  };

  useEffect(() => {
    void fetchBillingInvoicesApi()
      .then(setInvoices)
      .catch(() => setError("Unable to load invoice history."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Content>
      <PageHeader title="Invoices" subtitle="View and download your previously generated invoices." />
      <div className="card border-0 shadow-sm mb-6">
        <div className="card-body">
          <div className="d-flex flex-wrap align-items-end gap-4">
            <div>
              <label className="form-label fw-semibold">Statement period</label>
              <select
                className="form-select"
                value={preset}
                onChange={(event) => handlePresetChange(event.target.value as RangePreset)}
              >
                <option value="lifetime">All available history</option>
                <option value="previous_month">Previous month</option>
                <option value="previous_quarter">Previous quarter</option>
                <option value="previous_half_year">Previous half year</option>
                <option value="previous_year">Previous year</option>
                <option value="custom">Custom range</option>
              </select>
            </div>
            <div>
              <label className="form-label fw-semibold">From</label>
              <input
                className="form-control"
                type="date"
                value={range.start}
                disabled={preset !== "custom"}
                onChange={(event) => setRange((current) => ({ ...current, start: event.target.value }))}
              />
            </div>
            <div>
              <label className="form-label fw-semibold">To</label>
              <input
                className="form-control"
                type="date"
                value={range.end}
                disabled={preset !== "custom"}
                onChange={(event) => setRange((current) => ({ ...current, end: event.target.value }))}
              />
            </div>
            <button className="btn btn-light-primary" type="button" onClick={downloadStatement} disabled={!filteredInvoices.length}>
              Download statement
            </button>
          </div>
          <div className="text-muted fs-7 mt-3">
            Showing spending from {range.start || "the beginning"} to {range.end || "today"}.
          </div>
        </div>
      </div>
      <div className="row g-4 mb-6">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100"><div className="card-body"><div className="text-muted fs-7">Invoices</div><div className="fs-2 fw-bold">{filteredInvoices.length}</div></div></div>
        </div>
        {statement.map(({ currency, invoiced, paid, outstanding }) => (
          <div className="col-md-3" key={currency}>
            <div className="card border-0 shadow-sm h-100"><div className="card-body">
              <div className="text-muted fs-7">Spent ({currency})</div>
              <div className="fs-2 fw-bold">{formatMoney(paid, currency)}</div>
              <div className="text-muted fs-8 mt-2">Invoiced {formatMoney(invoiced, currency)} · Outstanding {formatMoney(outstanding, currency)}</div>
            </div></div>
          </div>
        ))}
      </div>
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
