import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { PlatformNotification } from "./notifications.types";

type Props = {
  items: PlatformNotification[];
  unreadCount: number;
  portalBase: string;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClose?: () => void;
};

type FilterTab = "all" | "unread" | "enquiries" | "listings";

const isEnquiry = (item: PlatformNotification) =>
  /enquir|inquir|lead|brief|message/i.test(`${item.type} ${item.entity_type ?? ""} ${item.title}`);

const isListing = (item: PlatformNotification) =>
  !isEnquiry(item) &&
  /propert|listing|location|project|design|service|approv|verif/i.test(
    `${item.type} ${item.entity_type ?? ""} ${item.title}`,
  );

const isToday = (dateStr?: string | null) => {
  if (!dateStr) return true;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return true;
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
};

const timeAgo = (dateStr?: string | null) => {
  if (!dateStr) return "Just now";
  const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
};

const NotificationIcon = ({ item }: { item: PlatformNotification }) => {
  const text = `${item.type} ${item.title}`.toLowerCase();
  if (isEnquiry(item)) {
    return (
      <span
        className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
        style={{ width: 34, height: 34, background: "#ebf2fc", color: "#2b5cab" }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      </span>
    );
  }
  if (/verif|shield|location/.test(text)) {
    return (
      <span
        className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
        style={{ width: 34, height: 34, background: "#e8f5ee", color: "#1f7a4c" }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
      style={{ width: 34, height: 34, background: "#e8f5ee", color: "#1f7a4c" }}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    </span>
  );
};

const NotificationDropdown = ({ items, unreadCount, portalBase, onMarkRead, onMarkAllRead, onClose }: Props) => {
  const [tab, setTab] = useState<FilterTab>("all");

  const counts = useMemo(
    () => ({
      all: items.length,
      unread: Math.max(unreadCount, items.filter((i) => !i.read_at).length),
      enquiries: items.filter(isEnquiry).length,
      listings: items.filter(isListing).length,
    }),
    [items, unreadCount],
  );

  const filtered = useMemo(() => {
    if (tab === "unread") return items.filter((i) => !i.read_at);
    if (tab === "enquiries") return items.filter(isEnquiry);
    if (tab === "listings") return items.filter(isListing);
    return items;
  }, [items, tab]);

  const todayItems = filtered.filter((i) => isToday(i.created_at));
  const earlierItems = filtered.filter((i) => !isToday(i.created_at));

  const renderGroup = (label: string, groupItems: PlatformNotification[]) => {
    if (groupItems.length === 0) return null;
    return (
      <div>
        <div
          className="fw-semibold text-uppercase"
          style={{
            padding: "8px 18px",
            fontSize: 10.5,
            letterSpacing: "0.06em",
            color: "#7a6b5d",
            background: "#ffffff",
            borderBottom: "1px solid #f2ede5",
          }}
        >
          {label}
        </div>
        {groupItems.map((item) => (
          <Link
            key={item.id}
            to={item.action_url || `${portalBase}/notifications`}
            className="d-flex align-items-start gap-3 text-decoration-none"
            style={{
              padding: "12px 18px",
              borderBottom: "1px solid #f2ede5",
              background: item.read_at ? "#ffffff" : "#fffdfb",
              transition: "background 0.14s ease",
            }}
            onClick={() => {
              if (!item.read_at) void onMarkRead(item.id);
              onClose?.();
            }}
          >
            <NotificationIcon item={item} />
            <div className="flex-grow-1" style={{ minWidth: 0 }}>
              <div className="d-flex align-items-center justify-content-between gap-2">
                <div className="fw-semibold text-truncate" style={{ fontSize: 13.5, color: "#1f160d" }}>
                  {item.title}
                </div>
                <div className="d-flex align-items-center gap-2 flex-shrink-0">
                  <span style={{ fontSize: 11.5, color: "#8c7d6e", whiteSpace: "nowrap" }}>
                    {timeAgo(item.created_at)}
                  </span>
                  {!item.read_at && (
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "#ea5829",
                        flexShrink: 0,
                      }}
                    />
                  )}
                </div>
              </div>
              <div className="text-truncate mt-1" style={{ fontSize: 12.5, color: "#6b5a48" }}>
                {item.message}
              </div>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  return (
    <div
      className="w-100 overflow-hidden"
      style={{
        background: "#ffffff",
        border: "1px solid #e6ddd2",
        borderRadius: 14,
        boxShadow: "0 18px 44px rgba(31, 22, 13, 0.16)",
        animation: "briksyDropIn 0.16s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Header */}
      <div
        className="d-flex justify-content-between align-items-center"
        style={{
          background: "#faf7f2",
          borderBottom: "1px solid #e6ddd2",
          padding: "14px 18px",
        }}
      >
        <div className="d-flex align-items-center gap-2">
          <span className="fw-semibold" style={{ fontSize: 15.5, color: "#1f160d" }}>
            Notifications
          </span>
          <span
            className="d-inline-flex align-items-center justify-content-center fw-semibold"
            style={{
              minWidth: 24,
              height: 22,
              padding: "0 7px",
              borderRadius: 999,
              background: "#352c22",
              color: "#ffffff",
              fontSize: 11.5,
            }}
          >
            {counts.unread}
          </span>
        </div>

        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            className="d-inline-flex align-items-center gap-1 border-0 bg-transparent p-0 fw-medium"
            style={{ fontSize: 12.5, color: "#d94f2b", cursor: "pointer" }}
            onClick={(e) => {
              e.stopPropagation();
              onMarkAllRead();
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 7 17l-5-5" />
              <path d="m22 10-7.5 7.5L13 16" />
            </svg>
            Mark all read
          </button>
          <Link
            to={`${portalBase}/settings`}
            onClick={() => onClose?.()}
            className="d-inline-flex align-items-center justify-content-center"
            style={{ color: "#6b5a48" }}
            title="Notification settings"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.74 0-1.25.4-1.51 1z" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div
        className="d-flex align-items-center gap-5"
        style={{
          padding: "0 18px",
          borderBottom: "1px solid #efe9e0",
          background: "#ffffff",
        }}
      >
        {(
          [
            { id: "all", label: "All", count: counts.all },
            { id: "unread", label: "Unread", count: counts.unread, highlight: counts.unread > 0 },
            { id: "enquiries", label: "Enquiries", count: counts.enquiries },
            { id: "listings", label: "Listings", count: counts.listings },
          ] as Array<{ id: FilterTab; label: string; count: number; highlight?: boolean }>
        ).map((t) => {
          const active = tab === t.id;
          return (
              <button
              key={t.id}
              type="button"
              className="bg-transparent px-0 py-3 d-inline-flex align-items-center gap-1"
              style={{
                fontSize: 12.5,
                fontWeight: active ? 600 : 500,
                color: active ? "#1f160d" : "#7a6b5d",
                borderTop: "none",
                borderLeft: "none",
                borderRight: "none",
                borderBottom: active ? "2px solid #1f160d" : "2px solid transparent",
                marginBottom: -1,
                cursor: "pointer",
              }}
              onClick={(e) => {
                e.stopPropagation();
                setTab(t.id);
              }}
            >
              <span>{t.label}</span>
              <span style={{ color: t.highlight ? "#d94f2b" : active ? "#1f160d" : "#8c7d6e" }}>
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Notification List */}
      <div style={{ maxHeight: 380, overflowY: "auto" }}>
        {filtered.length === 0 ? (
          <div className="py-10 px-5 text-center" style={{ fontSize: 13, color: "#7a6b5d" }}>
            No notifications in this view.
          </div>
        ) : (
          <>
            {renderGroup("Today", todayItems)}
            {renderGroup("Earlier", earlierItems)}
          </>
        )}
      </div>

      {/* Footer CTA */}
      <div
        style={{
          padding: "12px 18px",
          borderTop: "1px solid #efe9e0",
          background: "#ffffff",
        }}
      >
        <Link
          to={`${portalBase}/notifications`}
          onClick={() => onClose?.()}
          className="d-flex align-items-center justify-content-center gap-2 text-decoration-none fw-semibold w-100"
          style={{
            background: "#352c22",
            color: "#ffffff",
            borderRadius: 6,
            padding: "10px 14px",
            fontSize: 13,
          }}
        >
          <span>View all notifications</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  );
};

export { NotificationDropdown };
