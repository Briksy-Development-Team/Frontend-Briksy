import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useRoleAccess } from "../../../modules/auth";
import { getRolePortalBaseRoute } from "../../../modules/auth/core/roleRoutes";
import { useNotifications } from "./useNotifications";
import { showDesktopAlerts } from "./desktopAlerts";
import { NotificationDropdown } from "./NotificationDropdown";
import { useDismissOnOutside } from "../../ui/useDismissOnOutside";

const NotificationBell = () => {
  const { isSuperAdmin } = useRoleAccess();
  const portalBase = getRolePortalBaseRoute(isSuperAdmin ? ["super_admin"] : ["admin"]);
  const { items, unreadCount, markRead, markAllRead, loaded } = useNotifications();
  const navigate = useNavigate();
  const newest = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const dismissRefs = useMemo(() => [triggerRef, menuRef], []);

  useDismissOnOutside(open, close, dismissRefs);

  useEffect(() => {
    if (!loaded) return;
    const latest = items.reduce((max, item) => ((item.created_at ?? "") > max ? (item.created_at ?? "") : max), "");
    // The first load is what was already waiting, not news.
    if (newest.current !== null) {
      const since = newest.current;
      showDesktopAlerts(
        items.filter((item) => !item.read_at && (item.created_at ?? "") > since),
        (item) => navigate(item.action_url || `${portalBase}/notifications`),
      );
    }
    newest.current = latest > (newest.current ?? "") ? latest : (newest.current ?? "");
  }, [items, loaded, navigate, portalBase]);

  const rect = open ? triggerRef.current?.getBoundingClientRect() : null;

  return (
    <div className="app-navbar-item">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        aria-label="Notifications"
        className="d-inline-flex align-items-center justify-content-center rounded-circle position-relative"
        style={{
          width: 36,
          height: 36,
          background: "#faf7f2",
          border: "1px solid #e6ddd2",
          color: "#4a3d31",
          cursor: "pointer",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 ? (
          <span
            className="position-absolute d-inline-flex align-items-center justify-content-center fw-semibold"
            style={{
              top: -4,
              right: -4,
              minWidth: 19,
              height: 19,
              padding: "0 5px",
              borderRadius: 999,
              background: "#d94f2b",
              color: "#ffffff",
              fontSize: 10.5,
              border: "2px solid #ffffff",
            }}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open &&
        rect &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: rect.bottom + 8,
              right: Math.max(12, window.innerWidth - rect.right),
              width: 410,
              maxWidth: "calc(100vw - 24px)",
              zIndex: 1080,
            }}
          >
            <NotificationDropdown
              items={items}
              unreadCount={unreadCount}
              portalBase={portalBase}
              onMarkRead={markRead}
              onMarkAllRead={markAllRead}
              onClose={() => setOpen(false)}
            />
          </div>,
          document.body,
        )}
    </div>
  );
};

export { NotificationBell };
