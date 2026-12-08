import { useEffect, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { fetchBillingInvoicesApi } from "../../services/features/billing/billing.api";
import type { BillingInvoice } from "../../services/features/billing/billing.types";

const formatMoney = (value: number | null | undefined, currency = "AUD") =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency, maximumFractionDigits: 2 }).format(value ?? 0);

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
                      <td>{invoice.created_at ? new Date(invoice.created_at).toLocaleDateString() : "—"}</td>
                      <td>
                        {invoice.period_start && invoice.period_end
                          ? `${new Date(invoice.period_start).toLocaleDateString()} – ${new Date(invoice.period_end).toLocaleDateString()}`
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
