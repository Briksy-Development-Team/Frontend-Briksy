import { useEffect, useMemo, useState } from "react";
import { ModalShell } from "../../component/ModalShell";
import axiosInstance from "../../../../services/api/axiosInstance";
import type { Plan, PlanFamily } from "../../../../services/features/subscriptions/plan.types";

type Props = {
  data: any;
  scopeBase: "/admin" | "/super-admin";
  entityType?: string;
  onClose: () => void;
  onUpdated: (payload: any) => void;
};

const familyFor = (record: any, entityType?: string): PlanFamily | undefined => {
  if (entityType === "property-management" || entityType === "properties") return "property_owner";
  if (entityType === "services") return "trades_professional";
  if (["builder-projects", "home-designs", "inclusion-packages", "display-homes", "house-land-packages"].includes(entityType ?? "")) return "builders";
  const slug = record?.type?.slug ?? record?.organization?.type?.slug;
  const explicit = record?.type?.plan_family ?? record?.organization?.type?.plan_family;
  if (explicit) return explicit as PlanFamily;
  if (slug === "builders") return "builders";
  if (["buyers-agent", "real-estate-agent"].includes(slug)) return "buyers_agent";
  if (slug === "trades-professionals" || slug === "solo-traders") return "trades_professional";
  if (slug === "real-estate" || record?.org_id || record?.property_type) return "property_owner";
  return undefined;
};

const organizationIdFor = (record: any) =>
  record?.organization_id ?? record?.org_id ?? record?.organization?.id ?? (record?.type ? record?.id : undefined);

export default function PlanSelectionModal({ data, scopeBase, entityType, onClose, onUpdated }: Props) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const family = familyFor(data, entityType);
  const currentPlanId = data?.plan?.id ?? data?.subscription?.plan?.id ?? data?.organization?.plan?.id;

  useEffect(() => {
    let active = true;
    void axiosInstance.get(`${scopeBase}/plans`, scopeBase === "/super-admin" ? { params: { page: 1, per_page: 100 } } : undefined)
      .then((response) => {
        if (!active) return;
        const payload = response.data?.data;
        const available = Array.isArray(payload) ? payload : payload?.plans ?? [];
        setPlans(available);
        setSelectedId(currentPlanId ?? "");
      })
      .catch(() => { if (active) setError("Unable to load plans for this organization."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [currentPlanId, scopeBase]);

  const relevantPlans = useMemo(
    () => plans.filter((plan) => !family || plan.plan_family === family),
    [family, plans],
  );

  const handleSubmit = async () => {
    if (!selectedId) return;
    setSaving(true);
    setError(null);
    try {
      const response = scopeBase === "/super-admin"
        ? await axiosInstance.patch(`${scopeBase}/organizations/${organizationIdFor(data)}/assign-plan`, { plan_id: selectedId })
        : await axiosInstance.post(`${scopeBase}/plans/${selectedId}/select`, {});
      onUpdated(response.data?.data ?? response.data);
      onClose();
    } catch (reason: any) {
      setError(reason?.response?.data?.message ?? "Unable to change the subscription plan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title="Change subscription plan"
      onClose={onClose}
      onSubmit={() => void handleSubmit()}
      isSubmitting={saving}
      submitLabel="Change plan"
      isValid={Boolean(selectedId) && !loading}
    >
      {loading ? <div className="py-5 text-center">Loading available plans...</div> : null}
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {!loading && relevantPlans.length === 0 ? <div className="alert alert-warning">No plans are available for this organization type.</div> : null}
      <div className="d-flex flex-column gap-3">
        {relevantPlans.map((plan) => (
          <label key={plan.id} className={`border rounded p-4 cursor-pointer ${selectedId === plan.id ? "border-primary bg-light-primary" : ""}`}>
            <div className="d-flex align-items-center gap-3">
              <input type="radio" name="subscription-plan" checked={selectedId === plan.id} onChange={() => setSelectedId(plan.id)} />
              <div className="flex-grow-1">
                <div className="fw-semibold">{plan.name}</div>
                <div className="text-muted fs-7">${plan.monthly_price ?? plan.price}/month</div>
              </div>
              {plan.is_current || plan.id === currentPlanId ? <span className="badge badge-light-success">Current</span> : null}
            </div>
          </label>
        ))}
      </div>
    </ModalShell>
  );
}
