import { useRoleAccess } from "../../../modules/auth";
import { getRolePortalBaseRoute } from "../../../modules/auth/core/roleRoutes";
import { useNotifications } from "./useNotifications";
import { NotificationDropdown } from "./NotificationDropdown";

const NotificationBell = () => {
  const { isSuperAdmin } = useRoleAccess();
  const portalBase = getRolePortalBaseRoute(isSuperAdmin ? ["super_admin"] : ["admin"]);
  const { items, unreadCount, markRead, markAllRead } = useNotifications();

  return (
    <div className="app-navbar-item">
      <div
        data-kt-menu-trigger="{default: 'click'}"
        data-kt-menu-attach="parent"
        data-kt-menu-placement="bottom-end"
        className="d-inline-flex align-items-center justify-content-center rounded-circle position-relative cursor-pointer"
        style={{
          width: 36,
          height: 36,
          background: "#faf7f2",
          border: "1px solid #e6ddd2",
          color: "#4a3d31",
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
      </div>
      <NotificationDropdown
        items={items}
        unreadCount={unreadCount}
        portalBase={portalBase}
        onMarkRead={markRead}
        onMarkAllRead={markAllRead}
      />
    </div>
  );
};

export { NotificationBell };
