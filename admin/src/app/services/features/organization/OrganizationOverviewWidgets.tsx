import { getInitials, getStatusPillClass } from "../../../modules/apps/shared_detail/core/detailHelpers";
import { formatTimestamp } from "../../utils/dateFormat";
import { formatSubscriptionPrice, getSubscriptionRateLabel } from "./subscriptionPrice";

type OrgOffice = { id?: string; name?: string; address?: string };
type OrgEnquiry = { id?: string; name?: string; subtitle?: string; status?: string; date?: string };
type OrgData = {
  id?: string;
  name?: string;
  offices?: OrgOffice[];
  recent_enquiries?: OrgEnquiry[];
  subscription?: {
    plan_name?: string;
    amount?: number | string | null;
    billing_cycle?: string | null;
    monthly_rate?: number | string | null;
    status?: string;
    next_renewal?: string;
    scheduled_change?: string;
  } | null;
  current_subscription?: OrgData["subscription"];
};

export function OfficesCard({ data, onTriggerAction }: { data: OrgData; onTriggerAction?: (m: string) => void }) {
  const offices = Array.isArray(data?.offices) ? data.offices : [];
  return (
    <div className="briksy-d-card">
      <div className="briksy-d-card-head briksy-d-card-head--divided">
        <div className="d-flex align-items-center gap-2">
          <span className="briksy-d-card-title">Offices</span>
          <span style={{ background: "#f3eee6", color: "#6b5a48", borderRadius: 999, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>
            {offices.length}
          </span>
        </div>
        {onTriggerAction && (
          <button type="button" onClick={() => onTriggerAction("Edit")} style={{ background: "none", border: "none", padding: 0, fontSize: 12, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}>
            Manage
          </button>
        )}
      </div>

      {offices.length === 0 ? (
        <div className="py-6 text-center" style={{ color: "#7a6b5d" }}>
          <div className="mb-2 d-inline-flex align-items-center justify-content-center" style={{ color: "#8c7d6e" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="2" width="16" height="20" rx="2" />
              <path d="M9 22v-4h6v4" />
              <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
            </svg>
          </div>
          <div className="fw-semibold" style={{ fontSize: 13, color: "#1f160d" }}>No linked offices</div>
          <div style={{ fontSize: 12, marginTop: 2 }}>No office relationship is available for this organization.</div>
        </div>
      ) : (
        <div>
          {offices.map((o, idx) => (
            <div key={o.id ?? idx} className="briksy-d-kv">
              <span className="fw-semibold">{o.name || "Office"}</span>
              <span style={{ color: "#635547" }}>{o.address || "—"}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function RecentEnquiriesCard({ data, onSelectTab }: { data: OrgData; onSelectTab?: (tab: string) => void }) {
  const enquiries = Array.isArray(data?.recent_enquiries) ? data.recent_enquiries : [];

  return (
    <div className="briksy-d-card">
      <div className="briksy-d-card-head briksy-d-card-head--divided">
        <div className="d-flex align-items-center gap-2">
          <span className="briksy-d-card-title">Recent customer enquiries</span>
          <span style={{ background: "#f3eee6", color: "#6b5a48", borderRadius: 999, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>
            {enquiries.length}
          </span>
        </div>
        {onSelectTab && (
          <button type="button" onClick={() => onSelectTab("enquiries")} style={{ background: "none", border: "none", padding: 0, fontSize: 12, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}>
            View history
          </button>
        )}
      </div>

      <div>
        {enquiries.length === 0 ? (
          <div className="py-5 text-center" style={{ color: "#7a6b5d", fontSize: 12.5 }}>No enquiries are linked to this organization.</div>
        ) : enquiries.map((item, idx) => (
          <div key={item.id ?? idx} className="d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ padding: "11px 0", borderBottom: idx < enquiries.length - 1 ? "1px solid #f0eae1" : undefined }}>
            <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
              <span style={{ width: 32, height: 32, borderRadius: "50%", background: "#edf2fa", color: "#2d5594", fontSize: 11, fontWeight: 600, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {getInitials(item.name)}
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="fw-semibold text-truncate" style={{ fontSize: 13 }}>{item.name}</div>
                <div style={{ fontSize: 11.5, color: "#635547" }}>
                  {[item.subtitle, data?.name].filter(Boolean).join(" · ")}
                </div>
              </div>
            </div>
            <div className="text-end">
              <span className={getStatusPillClass(item.status || "Pending")}>
                {item.status || "Open"}
              </span>
              {item.date && <div style={{ fontSize: 11, color: "#7a6b5d", marginTop: 3 }}>{formatTimestamp(item.date)}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SubscriptionCard({ data, onTriggerAction }: { data: OrgData; onTriggerAction?: (m: string) => void }) {
  const sub = data?.subscription ?? data?.current_subscription;
  const rows = [
    ["Current plan", sub?.plan_name || "—"],
    [getSubscriptionRateLabel(sub), formatSubscriptionPrice(sub)],
    ["Status", sub?.status || "—"],
    ["Next renewal", formatTimestamp(sub?.next_renewal)],
    ["Scheduled change", sub?.scheduled_change || "—"],
  ] as const;

  return (
    <div className="briksy-d-card">
      <div className="briksy-d-card-head briksy-d-card-head--divided">
        <span className="briksy-d-card-title">Subscription</span>
      </div>
      <div>
        {rows.map(([label, val]) => (
          <div key={label} className="briksy-d-kv">
            <span style={{ color: "#635547" }}>{label}</span>
            {label === "Status" ? (
              <span className={getStatusPillClass(String(val))}>
                {val}
              </span>
            ) : (
              <span className="fw-semibold text-end">{val}</span>
            )}
          </div>
        ))}
      </div>
      {onTriggerAction && (
        <button
          type="button"
          onClick={() => onTriggerAction("Change plan")}
          className="mt-3 w-100 d-inline-flex align-items-center justify-content-center gap-2"
          style={{ background: "#ffffff", border: "1px solid #dfd6ca", borderRadius: 8, padding: "7px 12px", fontSize: 12.5, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
          <span>Change plan</span>
        </button>
      )}
    </div>
  );
}

export function QuickActionsCard({ onSelectTab, onTriggerAction }: { onSelectTab?: (tab: string) => void; onTriggerAction?: (m: string) => void }) {
  const actions = [
    {
      label: "Set follow-up",
      onClick: () => onTriggerAction?.("Edit"),
      icon: (
        <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      label: "Create ticket",
      onClick: () => onTriggerAction?.("Edit"),
      icon: (
        <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
        </svg>
      ),
    },
    {
      label: "Verification",
      onClick: () => onTriggerAction?.("Verify") ?? onTriggerAction?.("Edit"),
      icon: (
        <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      label: "Billing",
      onClick: () => onSelectTab?.("billing") ?? onTriggerAction?.("Edit"),
      icon: (
        <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      ),
    },
    {
      label: "Staff",
      onClick: () => onSelectTab?.("staff"),
      icon: (
        <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="19" y1="8" x2="19" y2="14" />
          <line x1="22" y1="11" x2="16" y2="11" />
        </svg>
      ),
    },
  ];

  return (
    <div className="briksy-d-card">
      <div className="briksy-d-card-head briksy-d-card-head--divided">
        <span className="briksy-d-card-title">Quick actions</span>
      </div>
      <div className="d-flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={a.onClick}
            className="d-inline-flex align-items-center gap-2"
            style={{ background: "#ffffff", border: "1px solid #e2d9ce", borderRadius: 8, padding: "6px 11px", fontSize: 12, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}
          >
            <span className="d-inline-flex" style={{ color: "#5c4e41" }}>{a.icon}</span>
            <span>{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
