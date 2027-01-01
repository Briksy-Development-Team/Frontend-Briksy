import { useEffect, useState, type ReactNode } from "react";
import { fetchOrganizationInvoicesApi } from "../../../../../services/features/billing/billing.api";
import type { BillingInvoice } from "../../../../../services/features/billing/billing.types";
import { formatSubscriptionPrice, getSubscriptionRateSuffix } from "../../../../../services/features/organization/subscriptionPrice";
import { getDisplayId } from "../../../../../services/utils/displayId";
import { getInitials, getStatusPillClass } from "../../core/detailHelpers";

type InvoiceItem = {
  id: string;
  number: string;
  description: string;
  amount: string;
  status: string;
  date: string;
  note?: string;
  pdfUrl?: string | null;
};

type RecordInvoice = {
  id: string;
  number?: string | null;
  description?: string | null;
  amount?: number | string | null;
  currency?: string | null;
  status?: string | null;
  date?: string | null;
};

type SubscriptionItem = {
  id: string;
  title: string;
  code: string;
  rate: string;
  status: string;
  date: string;
};

type OrderItem = {
  id: string;
  number: string;
  description: string;
  status: string;
  date: string;
};

type BillingRecord = {
  id?: string | null;
  display_id?: string | null;
  generated_id?: string | null;
  name?: string | null;
  title?: string | null;
  subscription?: {
    id?: string;
    plan_name?: string | null;
    plan?: { name?: string | null } | null;
    amount?: number | string | null;
    billing_cycle?: string | null;
    monthly_rate?: number | string | null;
    status?: string | null;
    current_period_end?: string | null;
  } | null;
  abn?: string | null;
  business_type?: string | null;
  invoices?: RecordInvoice[];
  subscriptions?: SubscriptionItem[];
  orders?: OrderItem[];
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

const formatMoney = (value?: number | string | null, currency?: string | null) => {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) return String(value);
  const text = `$${amount.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return !currency || currency === "AUD" ? text : `${currency} ${text}`;
};

const STRIPE_STATUS_LABELS: Record<string, string> = { paid: "Paid", open: "Due", uncollectible: "Due", void: "Void" };

const fromStripeInvoice = (invoice: BillingInvoice): InvoiceItem => ({
  id: invoice.id,
  number: invoice.number ?? invoice.id,
  description: invoice.description ?? "Invoice",
  amount: formatMoney(invoice.total, invoice.currency),
  status: STRIPE_STATUS_LABELS[invoice.status ?? ""] ?? invoice.status ?? "—",
  date: formatDate(invoice.created_at),
  note: invoice.tax_amount ? `incl. GST ${formatMoney(invoice.tax_amount, invoice.currency)}` : undefined,
  pdfUrl: invoice.invoice_pdf ?? invoice.hosted_invoice_url,
});

const fromRecordInvoice = (invoice: RecordInvoice): InvoiceItem => ({
  id: invoice.id,
  number: invoice.number ?? invoice.id,
  description: invoice.description ?? "Invoice",
  amount: formatMoney(invoice.amount, invoice.currency),
  status: invoice.status ?? "—",
  date: formatDate(invoice.date),
});

const downloadCsv = (filename: string, rows: InvoiceItem[]) => {
  const header = ["Invoice", "Description", "Amount", "Status", "Date"];
  const body = rows.map((r) => [r.number, r.description, r.amount, r.status, r.date].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","));
  const blob = new Blob([[header.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

const COUNT_PILL = {
  background: "#f3eee6",
  color: "#6b5a48",
  borderRadius: 999,
  padding: "2px 8px",
  fontSize: 11,
  fontWeight: 600,
} as const;

type SideRowItem = {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  date: string;
  icon: ReactNode;
  iconStyle: React.CSSProperties;
};

function BillingSideListCard({
  title,
  count,
  headerRight,
  rows,
}: {
  title: string;
  count: number;
  headerRight?: ReactNode;
  rows: SideRowItem[];
}) {
  return (
    <div className="briksy-d-card">
      <div className="briksy-d-card-head briksy-d-card-head--divided">
        <div className="d-flex align-items-center gap-2">
          <span className="briksy-d-card-title">{title}</span>
          <span style={COUNT_PILL}>{count}</span>
        </div>
        {headerRight}
      </div>

      <div>
        {rows.map((row, idx) => (
          <div
            key={row.id}
            className="d-flex justify-content-between align-items-center gap-3"
            style={{ padding: "10px 0", borderBottom: idx < rows.length - 1 ? "1px solid #f0eae1" : undefined }}
          >
            <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  ...row.iconStyle,
                }}
              >
                {row.icon}
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="fw-semibold text-truncate" style={{ fontSize: 13 }}>{row.title}</div>
                <div className="text-truncate" style={{ fontSize: 11.5, color: "#635547" }}>{row.subtitle}</div>
              </div>
            </div>
            <div className="text-end" style={{ flexShrink: 0 }}>
              <span className={getStatusPillClass(row.status)}>{row.status}</span>
              <div style={{ fontSize: 11, color: "#7a6b5d", marginTop: 3 }}>{row.date}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BillingTabPanel({
  data,
  onTriggerAction,
}: {
  data: unknown;
  onTriggerAction?: (labelMatch: string) => void;
}) {
  const rec = (data ?? {}) as BillingRecord;
  const [filter, setFilter] = useState<"All" | "Paid" | "Due">("All");
  const displayId = getDisplayId(rec);
  const subCode = displayId !== "—" ? `SUB-${displayId}` : "—";

  // This tab is shared by every detail page; only organizations have billing history.
  const organizationId =
    rec.id && ("abn" in rec || "business_type" in rec) && window.location.pathname.startsWith("/super-admin/") ? rec.id : null;
  const [stripeInvoices, setStripeInvoices] = useState<BillingInvoice[]>([]);
  const [loadState, setLoadState] = useState<"idle" | "loading" | "error">("idle");

  useEffect(() => {
    setStripeInvoices([]);
    if (!organizationId) {
      setLoadState("idle");
      return;
    }
    let cancelled = false;
    setLoadState("loading");
    fetchOrganizationInvoicesApi(organizationId)
      .then((list) => {
        if (cancelled) return;
        setStripeInvoices(list);
        setLoadState("idle");
      })
      .catch(() => {
        if (!cancelled) setLoadState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [organizationId]);

  const invoices: InvoiceItem[] = [
    ...stripeInvoices.filter((invoice) => invoice.status !== "draft").map(fromStripeInvoice),
    ...(Array.isArray(rec.invoices) ? rec.invoices.map(fromRecordInvoice) : []),
  ];
  const visibleInvoices = filter === "All" ? invoices : invoices.filter((inv) => inv.status === filter);
  const subscriptionPrice = formatSubscriptionPrice(rec.subscription);
  const subscriptions: SubscriptionItem[] = Array.isArray(rec.subscriptions)
    ? rec.subscriptions
    : rec.subscription
      ? [{
          id: String((rec.subscription as any).id ?? "subscription"),
          title: String((rec.subscription as any).plan_name ?? (rec.subscription as any).plan?.name ?? "Subscription"),
          code: subCode,
          rate: subscriptionPrice !== "—" ? `${subscriptionPrice}${getSubscriptionRateSuffix(rec.subscription)}` : "—",
          status: String((rec.subscription as any).status ?? "—"),
          date: formatDate((rec.subscription as any).current_period_end),
        }]
      : [];

  return (
    <div className="briksy-detail-grid">
      <div className="briksy-detail-main">
        <div className="briksy-d-card">
          <div className="briksy-d-card-head briksy-d-card-head--divided flex-wrap">
            <div className="d-flex align-items-center gap-2">
              <span className="briksy-d-card-title">Invoices</span>
              <span style={COUNT_PILL}>{invoices.length}</span>
            </div>
            <div className="d-flex align-items-center gap-3">
              <div className="d-inline-flex align-items-center p-1" style={{ background: "#faf7f2", border: "1px solid #e6ddd2", borderRadius: 8 }}>
                {(["All", "Paid", "Due"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFilter(opt)}
                    style={{
                      border: "none",
                      borderRadius: 6,
                      padding: "3px 10px",
                      fontSize: 11.5,
                      fontWeight: 500,
                      background: filter === opt ? "#241a0f" : "transparent",
                      color: filter === opt ? "#ffffff" : "#635547",
                      cursor: "pointer",
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setFilter("All")}
                style={{ background: "none", border: "none", padding: 0, fontSize: 12, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}
              >
                All invoices
              </button>
            </div>
          </div>

          <div>
            {loadState === "error" && (
              <div className="py-4 text-center" style={{ fontSize: 12.5, color: "#b42318" }}>
                Unable to load Stripe invoices. Please refresh to try again.
              </div>
            )}
            {loadState !== "error" && visibleInvoices.length === 0 && (
              <div className="py-4 text-center" style={{ fontSize: 12.5, color: "#7a6b5d" }}>
                {loadState === "loading" ? "Loading invoices..." : "No invoices to show."}
              </div>
            )}
            {visibleInvoices.map((inv, idx) => {
              const isPaid = inv.status === "Paid";
              return (
                <div
                  key={inv.id}
                  className="d-flex flex-wrap justify-content-between align-items-center gap-3"
                  style={{ padding: "12px 0", borderBottom: idx < visibleInvoices.length - 1 ? "1px solid #f0eae1" : undefined }}
                >
                  <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 9,
                        background: "#edf2fa",
                        color: "#2d5594",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="8" y1="13" x2="16" y2="13" />
                        <line x1="8" y1="17" x2="13" y2="17" />
                      </svg>
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className="fw-semibold" style={{ fontSize: 13 }}>{inv.number}</div>
                      <div className="text-truncate" style={{ fontSize: 11.5, color: "#635547" }}>{inv.description}</div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-4">
                    <div className="text-end">
                      <div className="fw-semibold" style={{ fontSize: 13.5, color: "#1f160d" }}>{inv.amount}</div>
                      {inv.note && <div style={{ fontSize: 11, color: "#7a6b5d" }}>{inv.note}</div>}
                    </div>
                    <div className="text-end" style={{ minWidth: 74 }}>
                      <span
                        style={{
                          background: isPaid ? "#e8f5ee" : "#fef3dc",
                          color: isPaid ? "#1f7a4c" : "#9a6700",
                          borderRadius: 6,
                          padding: "2px 8px",
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {inv.status}
                      </span>
                      <div style={{ fontSize: 11, color: "#7a6b5d", marginTop: 3 }}>{inv.date}</div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Download ${inv.number}`}
                      onClick={() =>
                        inv.pdfUrl
                          ? window.open(inv.pdfUrl, "_blank", "noopener,noreferrer")
                          : downloadCsv(`${inv.number}.csv`, [inv])
                      }
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        background: "#ffffff",
                        border: "1px solid #e2d9ce",
                        color: "#4a3d31",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="d-flex justify-content-between align-items-center pt-3 mt-1" style={{ borderTop: "1px solid #f0eae1" }}>
            <span style={{ fontSize: 11.5, color: "#635547" }}>
              Showing {visibleInvoices.length} of {invoices.length} invoices
            </span>
            <button
              type="button"
              onClick={() => downloadCsv(`invoices-${displayId}.csv`, visibleInvoices)}
              style={{ background: "none", border: "none", padding: 0, fontSize: 12, fontWeight: 600, color: "#1f160d", cursor: "pointer" }}
            >
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="briksy-detail-side">
        <BillingSideListCard
          title="Subscriptions"
          count={subscriptions.length}
          headerRight={
            onTriggerAction ? (
              <button
                type="button"
                onClick={() => onTriggerAction("Change plan")}
                style={{ background: "none", border: "none", padding: 0, fontSize: 12, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}
              >
                Manage plans
              </button>
            ) : undefined
          }
          rows={subscriptions.map((sub) => ({
            id: sub.id,
            title: sub.title,
            subtitle: `${sub.code} · ${sub.rate}`,
            status: sub.status,
            date: sub.date,
            icon: getInitials(sub.title),
            iconStyle: { background: "#e8f5ee", color: "#1f7a4c", fontSize: 11.5, fontWeight: 600 },
          }))}
        />

      </div>
    </div>
  );
}
