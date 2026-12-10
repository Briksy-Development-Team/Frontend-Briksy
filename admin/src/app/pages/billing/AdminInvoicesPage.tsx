import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { fetchBillingInvoicesApi } from "../../services/features/billing/billing.api";
import type { BillingInvoice } from "../../services/features/billing/billing.types";

const formatMoney = (value: number | null | undefined, currency = "AUD") =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency, maximumFractionDigits: 2 }).format(value ?? 0);

type DateRange = {
  start: string;
  end: string;
};

type RangePreset = "lifetime" | "previous_month" | "previous_quarter" | "previous_half_year" | "previous_year" | "custom";

const toDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const previousCompleteRange = (preset: Exclude<RangePreset, "custom" | "lifetime">): DateRange => {
  const today = new Date();
  const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  let start: Date;
  let end: Date;

  if (preset === "previous_month") {
    start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    end = new Date(today.getFullYear(), today.getMonth(), 0);
  } else if (preset === "previous_quarter") {
    const currentQuarterStartMonth = Math.floor(today.getMonth() / 3) * 3;
    start = new Date(today.getFullYear(), currentQuarterStartMonth - 3, 1);
    end = new Date(today.getFullYear(), currentQuarterStartMonth, 0);
  } else if (preset === "previous_half_year") {
    start = new Date(today.getFullYear(), today.getMonth() - 6, 1);
    end = new Date(currentMonthStart.getTime() - 24 * 60 * 60 * 1000);
  } else {
    start = new Date(today.getFullYear() - 1, 0, 1);
    end = new Date(today.getFullYear() - 1, 11, 31);
  }

  return { start: toDateInputValue(start), end: toDateInputValue(end) };
};

const formatDate = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleDateString("en-AU") : "—";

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
          {!loading && !error && invoices.length > 0 && filteredInvoices.length === 0 ? (
            <div className="p-6 text-muted">No invoices found for the selected period.</div>
          ) : null}
          {!loading && !error && filteredInvoices.length > 0 ? (
            <div className="table-responsive">
              <table className="table align-middle table-row-bordered table-row-gray-100 mb-0">
                <thead>
                  <tr className="text-muted fs-7 text-uppercase">
                    <th className="ps-6">Invoice</th>
                    <th>Date</th>
                    <th>Billing period</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th className="text-end pe-6">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="ps-6 fw-semibold">{invoice.number ?? invoice.id}</td>
                      <td>{formatDate(invoice.created_at)}</td>
                      <td>
                        {invoice.period_start && invoice.period_end
                          ? `${formatDate(invoice.period_start)} – ${formatDate(invoice.period_end)}`
                          : "—"}
                      </td>
                      <td>{formatMoney(invoice.total, invoice.currency ?? "AUD")}</td>
                      <td><span className="badge badge-light-success text-capitalize">{invoice.status ?? "paid"}</span></td>
                      <td className="text-end pe-6">
                        {invoice.invoice_pdf ? (
                          <a className="btn btn-sm btn-light-primary me-2" href={invoice.invoice_pdf} target="_blank" rel="noreferrer">Download</a>
                        ) : null}
                        {invoice.hosted_invoice_url ? (
                          <a className="btn btn-sm btn-light" href={invoice.hosted_invoice_url} target="_blank" rel="noreferrer">View</a>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
    </Content>
  );
};

export default AdminInvoicesPage;
