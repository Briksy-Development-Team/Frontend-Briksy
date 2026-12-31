import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth";

const SubscriptionGate = () => {
  const { auth, currentUser, entitlements } = useAuth();
  const [writeBlocked, setWriteBlocked] = useState(false);
  const roles = currentUser?.roles ?? auth?.abilities ?? [];
  const isSuperAdmin = roles.includes("super_admin") || roles.includes("super_admin_employee");
  const subscription = currentUser?.subscription ?? auth?.user?.subscription;
  const expired = entitlements
    ? !entitlements.active
    : subscription?.status === "expired" || subscription?.status === "inactive";
  const readOnly = !isSuperAdmin && (expired || writeBlocked);

  useEffect(() => {
    const onSubscriptionReadOnly = () => setWriteBlocked(true);
    window.addEventListener("briksy:subscription-read-only", onSubscriptionReadOnly);
    return () => window.removeEventListener("briksy:subscription-read-only", onSubscriptionReadOnly);
  }, []);

  // The billing page is the recovery path; never cover its plan cards or checkout drawer.
  if (!readOnly || window.location.pathname === "/admin/billing" || window.location.pathname.startsWith("/admin/billing/")) return null;

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 1030, maxWidth: 620, width: "100%" }}
      role="status"
      aria-live="polite"
    >
      <div
        className="d-flex flex-wrap align-items-center justify-content-between gap-3"
        style={{
          background: "#fffaf3",
          border: "1px solid #e7d5bd",
          borderRadius: 12,
          boxShadow: "0 8px 24px rgba(52, 37, 17, 0.12)",
          color: "#342511",
          padding: "14px 16px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 320px" }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>Keep your Briksy profile active</div>
          <div style={{ fontSize: 12.5, lineHeight: 1.45, color: "#7c5f42" }}>
            Your previous plan has ended, but your account and existing data are safe. Choose a plan whenever you’re ready to continue.
          </div>
        </div>
        <Link
          to="/admin/billing"
          className="text-decoration-none"
          style={{
            background: "#342511",
            border: "1px solid #342511",
            borderRadius: 8,
            color: "#ffffff",
            fontSize: 12.5,
            fontWeight: 600,
            padding: "8px 14px",
            whiteSpace: "nowrap",
          }}
        >
          Choose a plan
        </Link>
      </div>
    </div>
  );
};

export { SubscriptionGate };
