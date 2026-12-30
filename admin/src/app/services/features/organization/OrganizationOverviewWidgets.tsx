import { getInitials, getStatusPillClass } from "../../../modules/apps/shared_detail/core/detailHelpers";
import { formatTimestamp } from "../../utils/dateFormat";

type OrgOffice = { id?: string; name?: string; address?: string };
type OrgEnquiry = { id?: string; name?: string; subtitle?: string; status?: string; date?: string };
type OrgData = {
  id?: string;
  name?: string;
  offices?: OrgOffice[];
  recent_enquiries?: OrgEnquiry[];
  subscription?: {
    plan_name?: string;
    monthly_rate?: number | string;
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
          <div className="mb-2" style={{ fontSize: 18 }}>🏢</div>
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
    ["Monthly rate", sub?.monthly_rate != null ? `$${sub.monthly_rate}` : "—"],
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
          className="mt-3 w-100"
          style={{ background: "#ffffff", border: "1px solid #dfd6ca", borderRadius: 8, padding: "7px 12px", fontSize: 12.5, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}
        >
          ⚙ Change plan
        </button>
      )}
    </div>
  );
}

export function QuickActionsCard({ onSelectTab, onTriggerAction }: { onSelectTab?: (tab: string) => void; onTriggerAction?: (m: string) => void }) {
  const actions = [
    { label: "Set follow-up", onClick: () => onTriggerAction?.("Edit") },
    { label: "Create ticket", onClick: () => onTriggerAction?.("Edit") },
    { label: "Verification", onClick: () => onTriggerAction?.("Verify") ?? onTriggerAction?.("Edit") },
    { label: "Billing", onClick: () => onTriggerAction?.("Edit") },
    { label: "Staff", onClick: () => onSelectTab?.("staff") },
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
            style={{ background: "#ffffff", border: "1px solid #e2d9ce", borderRadius: 8, padding: "6px 11px", fontSize: 12, fontWeight: 500, color: "#1f160d", cursor: "pointer" }}
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}
