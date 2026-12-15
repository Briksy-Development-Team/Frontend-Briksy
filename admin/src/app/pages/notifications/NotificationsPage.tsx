import { Link, useNavigate } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import { useNotifications } from "../../services/features/notifications/useNotifications";
import { useRoleAccess } from "../../modules/auth";
import "../../modules/apps/shared_table/entity-list/EntityList.css";
import "./NotificationsPage.css";

const timeAgo = (dateStr?: string | null) => {
  if (!dateStr) return "—";
  const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
};

const NotifIcon = ({ title }: { title: string }) => {
  const s = title.toLowerCase();
  if (/setting|config|platform/.test(s)) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.74 0-1.25.4-1.51 1z" />
      </svg>
    );
  }
  if (/inquiry|enquiry|plan|quote/.test(s)) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18" />
      <path d="M5 21V7l8-4v18" />
      <path d="M19 21V11l-6-4" />
    </svg>
  );
};

const NotificationsPage = () => {
  const { isSuperAdmin } = useRoleAccess();
  const navigate = useNavigate();
  const {
    items, unreadCount, matchingUnreadCount, loading, error, filter, search,
    page, total, lastPage, setFilter, setSearch, setPage, markRead, markAllRead, remove,
  } = useNotifications();

  const title = isSuperAdmin ? "Platform Notifications" : "Notifications";
  const portalBase = isSuperAdmin ? "/super-admin" : "/admin";
  const unreadDisplay = isSuperAdmin ? (matchingUnreadCount ?? unreadCount) : unreadCount;

  const openNotification = async (id: string, actionUrl?: string | null) => {
    await markRead(id);
    if (!actionUrl) return;
    if (actionUrl.startsWith("http")) { window.location.assign(actionUrl); return; }
    navigate(actionUrl);
  };

  return (
    <Content>
      <div className="briksy-page-header">
        <div className="briksy-header-titles">
          <h1 className="briksy-page-title">{title}</h1>
          <p className="briksy-page-subtitle">Track platform activity and account updates.</p>
        </div>
        <Link to={`${portalBase}/settings`} className="briksy-btn-secondary text-decoration-none">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
            <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
            <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
            <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
          </svg>
          Manage notification preferences
        </Link>
      </div>

      <div className="briksy-table-card" style={{ overflow: "hidden" }}>
        <div className="briksy-notif-toolbar">
          <div className="briksy-notif-tabs">
            {([
              ["all", "All", total],
              ["unread", "Unread", unreadDisplay],
              ["high", "High Priority", undefined],
            ] as const).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                className={`briksy-notif-tab${filter === key ? " is-active" : ""}`}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                <span>{label}</span>
                {count !== undefined && <span style={{ opacity: 0.75, fontSize: 11.5 }}>{count}</span>}
              </button>
            ))}
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="briksy-col-search" style={{ width: 220 }}>
              <span className="briksy-col-search-icon" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input type="text" placeholder="Search notifications..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            <button
              type="button"
              className="briksy-popover-btn-reset"
              style={{ flex: "0 0 auto", height: 36, padding: "0 14px", display: "inline-flex", alignItems: "center", gap: 6 }}
              onClick={markAllRead}
              disabled={unreadCount === 0}
            >
              <span>✓</span>
              <span>Mark all read</span>
            </button>
          </div>
        </div>

        {loading && <div className="text-muted text-center py-10">Loading...</div>}
        {error && <div className="alert alert-danger m-5">{error}</div>}
        {!loading && !error && items.length === 0 && (
          <div className="text-center py-10">
            <div className="fw-bold fs-5 mb-1" style={{ color: "#342511" }}>No notifications</div>
            <div className="fs-7" style={{ color: "#7C5F42" }}>Nothing matches your current filter.</div>
          </div>
        )}

        <div>
          {items.map((item) => (
            <div
              key={item.id}
              className={`briksy-notif-row${!item.read_at ? " is-unread" : ""}`}
              role="button"
              tabIndex={0}
              onClick={() => void openNotification(item.id, item.action_url)}
            >
              <div className="d-flex align-items-start gap-3 min-w-0 flex-grow-1">
                <div className="briksy-notif-icon">
                  <NotifIcon title={item.title} />
                  {!item.read_at && <span className="briksy-notif-unread-dot" />}
                </div>
                <div className="min-w-0 flex-grow-1">
                  <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                    <span className="fw-semibold" style={{ fontSize: 13.5, color: "#342511" }}>{item.title}</span>
                    <span className="briksy-notif-pill">{item.priority}</span>
                    {!item.read_at && <span className="briksy-notif-pill briksy-notif-pill--unread">Unread</span>}
                  </div>
                  <div style={{ fontSize: 12.5, color: "#7C5F42" }} className="mb-1">{item.message}</div>
                  <div style={{ fontSize: 11.5, color: "#9B8874" }}>{timeAgo(item.created_at)}</div>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2 flex-shrink-0 briksy-notif-actions" onClick={(e) => e.stopPropagation()}>
                {item.action_url && (
                  <button type="button" className="briksy-notif-btn" onClick={() => void openNotification(item.id, item.action_url)}>
                    Open
                  </button>
                )}
                {!item.read_at && (
                  <button type="button" className="briksy-notif-btn" onClick={() => void markRead(item.id)}>
                    Read
                  </button>
                )}
                <button type="button" className="briksy-notif-del" aria-label="Delete notification" onClick={() => void remove(item.id)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6" /><path d="M14 11v6" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        {!loading && total > 0 && (
          <div className="briksy-notif-footer">
            <span>Page {page} of {lastPage} · {items.length} shown</span>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="briksy-popover-btn-reset"
                style={{ flex: "0 0 auto", height: 32, padding: "0 12px" }}
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
              >
                Previous
              </button>
              <button
                type="button"
                className="briksy-popover-btn-reset"
                style={{ flex: "0 0 auto", height: 32, padding: "0 12px" }}
                onClick={() => setPage(Math.min(lastPage, page + 1))}
                disabled={page >= lastPage}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </Content>
  );
};

export default NotificationsPage;
