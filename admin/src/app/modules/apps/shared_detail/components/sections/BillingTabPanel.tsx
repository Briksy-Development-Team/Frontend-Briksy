import { useState } from "react";
import { getDisplayId } from "../../../../../services/utils/displayId";

type InvoiceItem = {
  id: string;
  number: string;
  description: string;
  amount: string;
  status: "Paid" | "Due";
  date: string;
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
  invoices?: InvoiceItem[];
  subscriptions?: SubscriptionItem[];
  orders?: OrderItem[];
};

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "•";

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

// ponytail: Dummy billing datasets until invoices/subscriptions/orders APIs are connected to detail records.
const DUMMY_INVOICES: InvoiceItem[] = [
  { id: "1", number: "INV-50471", description: "Elite Plan · Monthly renewal", amount: "$399.00", status: "Paid", date: "18 Dec 2026" },
  { id: "2", number: "INV-50118", description: "Featured Suburb Boost · 5 areas", amount: "$99.00", status: "Due", date: "22 Dec 2026" },
  { id: "3", number: "INV-48912", description: "Elite Plan · Monthly renewal", amount: "$399.00", status: "Paid", date: "18 Nov 2026" },
  { id: "4", number: "INV-47305", description: "Starter Plan · Initial setup", amount: "$149.00", status: "Paid", date: "18 Oct 2026" },
];

const DUMMY_ORDERS: OrderItem[] = [
  { id: "1", number: "ORD-22584", description: "Elite Plan Renewal · $399.00", status: "Active", date: "18 Dec 2026" },
  { id: "2", number: "ORD-22190", description: "Featured Suburb Boost · $99.00", status: "Active", date: "12 Dec 2026" },
  { id: "3", number: "ORD-21402", description: "Starter Plan Upgrade · $149.00", status: "Completed", date: "18 Nov 2026" },
];

const COUNT_PILL = {
  background: "#f3eee6",
  color: "#6b5a48",
  borderRadius: 999,
  padding: "2px 8px",
  fontSize: 11,
  fontWeight: 600,
} as const;

export default function BillingTabPanel({
  data,
  onTriggerAction,
}: {
  data: unknown;
  onTriggerAction?: (labelMatch: string) => void;
}) {
  const rec = (data ?? {}) as BillingRecord;
  const [filter, setFilter] = useState<"All" | "Paid" | "Due">("All");
  const recordName = rec.name || rec.title || "Organization";
  const displayId = getDisplayId(rec);
  const subCode = displayId !== "—" ? `SUB-${displayId}` : "SUB-B8608";

  const invoices = Array.isArray(rec.invoices) && rec.invoices.length > 0 ? rec.invoices : DUMMY_INVOICES;
  const visibleInvoices = filter === "All" ? invoices : invoices.filter((inv) => inv.status === filter);
  const subscriptions: SubscriptionItem[] =
    Array.isArray(rec.subscriptions) && rec.subscriptions.length > 0
      ? rec.subscriptions
      : [
          { id: "1", title: `${recordName} · Elite`, code: subCode, rate: "$399/mo", status: "Active", date: "8 Dec 2026" },
          { id: "2", title: "Featured Suburb Boost (5 areas)", code: `${subCode}-ADD`, rate: "$99/mo", status: "Active", date: "12 Dec 2026" },
        ];
  const orders = Array.isArray(rec.orders) && rec.orders.length > 0 ? rec.orders : DUMMY_ORDERS;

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
                    <span className="fw-semibold" style={{ fontSize: 13.5, color: "#1f160d" }}>{inv.amount}</span>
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
                      onClick={() => downloadCsv(`${inv.number}.csv`, [inv])}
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
        <div className="briksy-d-card">
          <div className="briksy-d-card-head briksy-d-card-head--divided">
            <div className="d-flex align-items-center gap-2">
              <span className="briksy-d-card-title">Subscriptions</span>
              <span style={COUNT_PILL}>{subscriptions.length}</span>
            </div>
            {onTriggerAction && (
              <button
                type="button"
                onClick={() => onTriggerAction("Edit")}
                style={{ background: "none", border: "none", padding: 0, fontSize: 12, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}
              >
                Manage plans
              </button>
            )}
          </div>

          <div>
            {subscriptions.map((sub, idx) => (
              <div
                key={sub.id}
                className="d-flex justify-content-between align-items-center gap-3"
                style={{ padding: "10px 0", borderBottom: idx < subscriptions.length - 1 ? "1px solid #f0eae1" : undefined }}
              >
                <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: "#e8f5ee",
                      color: "#1f7a4c",
                      fontSize: 11.5,
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {initials(sub.title)}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="fw-semibold text-truncate" style={{ fontSize: 13 }}>{sub.title}</div>
                    <div style={{ fontSize: 11.5, color: "#635547" }}>{sub.code} · {sub.rate}</div>
                  </div>
                </div>
                <div className="text-end" style={{ flexShrink: 0 }}>
                  <span style={{ background: "#e8f5ee", color: "#1f7a4c", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>
                    {sub.status}
                  </span>
                  <div style={{ fontSize: 11, color: "#7a6b5d", marginTop: 3 }}>{sub.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="briksy-d-card">
          <div className="briksy-d-card-head briksy-d-card-head--divided">
            <div className="d-flex align-items-center gap-2">
              <span className="briksy-d-card-title">Orders</span>
              <span style={COUNT_PILL}>{orders.length}</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 500, color: "#1f160d" }}>All orders</span>
          </div>

          <div>
            {orders.map((ord, idx) => {
              const isActive = ord.status === "Active";
              return (
                <div
                  key={ord.id}
                  className="d-flex justify-content-between align-items-center gap-3"
                  style={{ padding: "10px 0", borderBottom: idx < orders.length - 1 ? "1px solid #f0eae1" : undefined }}
                >
                  <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 9,
                        background: "#faf7f2",
                        border: "1px solid #ece4da",
                        color: "#4a3d31",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                      </svg>
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className="fw-semibold" style={{ fontSize: 13 }}>{ord.number}</div>
                      <div className="text-truncate" style={{ fontSize: 11.5, color: "#635547" }}>{ord.description}</div>
                    </div>
                  </div>
                  <div className="text-end" style={{ flexShrink: 0 }}>
                    <span
                      style={{
                        background: isActive ? "#e8f5ee" : "#f3eee6",
                        color: isActive ? "#1f7a4c" : "#6b5a48",
                        borderRadius: 6,
                        padding: "2px 8px",
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {ord.status}
                    </span>
                    <div style={{ fontSize: 11, color: "#7a6b5d", marginTop: 3 }}>{ord.date}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
