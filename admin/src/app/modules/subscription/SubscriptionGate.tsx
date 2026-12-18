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

  if (!readOnly || window.location.pathname.startsWith("/admin/billing/")) return null;

  return (
    <div className="position-fixed bottom-0 start-0 w-100 px-3 py-3" style={{ zIndex: 1050 }}>
      <div className="alert alert-warning shadow-sm d-flex flex-wrap align-items-center justify-content-between gap-3 mb-0">
        <span>
          Your subscription has ended. You can view and export existing data, invoices, and statements, but changes are temporarily disabled.
        </span>
        <Link to="/admin/billing" className="btn btn-sm btn-warning fw-bold">Renew plan</Link>
      </div>
    </div>
  );
};

export { SubscriptionGate };
