import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Content } from '../../../_metronic/layout/components/content'
import { SubscriptionList } from '../../modules/SubscriptionList/SubscriptionList'
import { PlanModal } from '../../modules/SubscriptionList/PlanModal'
import { DeleteConfirmModal } from '../../modules/apps/component/DeleteConfirmModal'
import { ModalShell } from '../../modules/apps/component/ModalShell'
import { fetchPermissionsApi } from '../../services/features/permissions/permission.api'
import {
    fetchSuperAdminAddonsApi,
    attachAddonToPlanApi,
    detachAddonFromPlanApi,
} from '../../services/features/billing/billing.api'
import {
    fetchPlans, savePlan, removePlan, changePlan,
    openPlanModal, closePlanModal,
} from '../../services/features/subscriptions/plan.slice'
import type { Plan, PlanFamily, PlanSubscriptionSummary } from '../../services/features/subscriptions/plan.types'
import type { Addon } from '../../services/features/billing/billing.types'
import type { RootState, AppDispatch } from '../../services/store'
import { useRoleAccess } from '../../modules/auth'
import type { PermissionGroup } from '../../services/features/permissions/permission.types'
import { getPermissionsByToken } from '../../modules/auth/core/_requests'
import { setBusinessProfile, setEnabledModules, setPermissions } from '../../modules/auth/core/auth.store'

const Subscription = () => {
    const dispatch = useDispatch<AppDispatch>()
    const { isSuperAdmin } = useRoleAccess()
    const canManage = isSuperAdmin

    const { data: plans, loading, error, isModalOpen, editingPlan, saving, changing, subscription } =
        useSelector((s: RootState) => s.plans)

    const [deletingPlan, setDeletingPlan] = useState<Plan | null>(null)
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
    const [selectedFamily, setSelectedFamily] = useState<PlanFamily>("property_owner")
    const [familyTouched, setFamilyTouched] = useState(false)
    const [permissionGroups, setPermissionGroups] = useState<PermissionGroup[]>([])
    const [subscriptionSummary, setSubscriptionSummary] = useState<PlanSubscriptionSummary | null>(null)
    const [availableAddons, setAvailableAddons] = useState<Addon[]>([])

    const availableFamilies = useMemo(() => {
        const families = plans.map((plan) => plan.plan_family ?? "property_owner")
        return Array.from(new Set(families))
    }, [plans])

    useEffect(() => {
        if (familyTouched) {
            return
        }

        const preferredFamily = (
            subscriptionSummary?.plan?.plan_family
            ?? plans.find((plan) => plan.is_current)?.plan_family
            ?? availableFamilies[0]
            ?? "property_owner"
        ) as PlanFamily

        setSelectedFamily(preferredFamily)
    }, [availableFamilies, familyTouched, plans, subscriptionSummary?.plan?.plan_family])

    const visiblePlans = useMemo(
        () => plans.filter((plan) => (plan.plan_family ?? "property_owner") === selectedFamily),
        [plans, selectedFamily],
    )
    useEffect(() => {
        void dispatch(fetchPlans())
    }, [dispatch])

    useEffect(() => {
        if (!canManage) {
            setPermissionGroups([])
            setAvailableAddons([])
            return
        }

        let mounted = true
        void Promise.all([fetchPermissionsApi(), fetchSuperAdminAddonsApi()])
            .then(([permissionsResponse, addonsResponse]) => {
                if (mounted) {
                    setPermissionGroups(permissionsResponse.data.grouped ?? [])
                    setAvailableAddons(addonsResponse.filter((addon) => addon.is_active))
                }
            })
            .catch(() => {
                if (mounted) {
                    setPermissionGroups([])
                    setAvailableAddons([])
                }
            })

        return () => {
            mounted = false
        }
    }, [canManage])

    useEffect(() => {
        setSubscriptionSummary(subscription)
    }, [subscription])

    const handleConfirmChange = async () => {
        if (!selectedPlan) return
        await dispatch(changePlan(selectedPlan.id)).unwrap()
        const permissions = await getPermissionsByToken()
        dispatch(setPermissions(permissions.data.effective_permission_names ?? []))
        dispatch(setEnabledModules(permissions.data.enabled_modules ?? []))
        dispatch(
            setBusinessProfile({
                businessType: permissions.data.user?.business_type ?? null,
                businessVerificationStatus:
                    permissions.data.user?.business_verification_status ?? null,
            }),
        )
        setSelectedPlan(null)
    }

    const syncPlanAddons = async (plan: Plan, addonIds: string[]) => {
        const currentIds = plan.addons?.map((addon) => addon.id) ?? []
        const toAttach = addonIds.filter((id) => !currentIds.includes(id))
        const toDetach = currentIds.filter((id) => !addonIds.includes(id))

        await Promise.all([
            ...toAttach.map((addonId) => attachAddonToPlanApi(plan.id, addonId)),
            ...toDetach.map((addonId) => detachAddonFromPlanApi(plan.id, addonId)),
        ])
    }

    const selectedPlanPropertyLimit = selectedPlan
        ? (selectedPlan.propertyLimit ?? selectedPlan.features.find((feature) => feature.name.toLowerCase() === "property listings")?.value ?? "unlimited")
        : null

    const selectedPlanCapacityLabel = selectedPlan?.plan_family === "trades_professional"
        ? "suburbs"
        : selectedPlan?.plan_family === "builders"
        ? "projects"
        : selectedPlan?.plan_family === "buyers_agent"
        ? "buyer briefs"
        : "properties"

    const familyMeta = (family: PlanFamily) => {
        if (family === "buyers_agent") {
            return {
                label: "Buyers Agent",
                icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                    </svg>
                ),
            }
        }
        if (family === "builders") {
            return {
                label: "Builders",
                icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9" />
                        <path d="M17.64 15 22 10.64" />
                        <path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91" />
                    </svg>
                ),
            }
        }
        if (family === "trades_professional") {
            return {
                label: "Trades & Professionals",
                icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                    </svg>
                ),
            }
        }
        return {
            label: "Real Estate",
            icon: (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                    <path d="M9 22v-4h6v4" />
                    <path d="M8 6h.01" />
                    <path d="M16 6h.01" />
                    <path d="M12 6h.01" />
                    <path d="M12 10h.01" />
                    <path d="M12 14h.01" />
                    <path d="M16 10h.01" />
                    <path d="M16 14h.01" />
                    <path d="M8 10h.01" />
                    <path d="M8 14h.01" />
                </svg>
            ),
        }
    }

    if (loading) return <Content><div className="p-10">Loading...</div></Content>

    return (
        <Content>
            <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-3">
                <div>
                    <h1 className="fw-bold mb-1" style={{ fontSize: 22, letterSpacing: "-0.3px", color: "#1f160d" }}>
                        Subscription Plans
                    </h1>
                    <p className="mb-0" style={{ fontSize: 13, color: "#7a6b5d" }}>
                        {canManage
                            ? "Manage and configure platform plans, pricing tiers, and feature quotas."
                            : "Choose a plan that fits your business"}
                    </p>
                </div>
                {canManage && (
                    <button
                        type="button"
                        className="btn d-inline-flex align-items-center gap-2"
                        onClick={() => dispatch(openPlanModal(null))}
                        style={{
                            background: "#2e2214",
                            color: "#ffffff",
                            borderRadius: 8,
                            padding: "9px 16px",
                            fontSize: 13,
                            fontWeight: 600,
                            border: "none",
                        }}
                    >
                        <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>
                        Add Plan
                    </button>
                )}
            </div>

            {error ? <div className="alert alert-danger mb-6" role="alert">Unable to load subscription plans: {error}</div> : null}

            {subscriptionSummary ? (
                <div className="alert alert-info mb-6">
                    Subscription status: <strong className="ms-1 text-capitalize">{subscriptionSummary.status}</strong>
                    {subscriptionSummary.trial_ends_at ? (
                        <span className="ms-2">Trial ends {new Date(subscriptionSummary.trial_ends_at).toLocaleDateString("en-AU")}</span>
                    ) : null}
                </div>
            ) : null}

            <div className="d-flex justify-content-center mb-5">
                <div
                    className="d-inline-flex flex-wrap align-items-center gap-1"
                    style={{
                        background: "#ffffff",
                        border: "1px solid #e6ddd2",
                        borderRadius: 10,
                        padding: 4,
                    }}
                >
                    {availableFamilies.map((family) => {
                        const active = selectedFamily === family
                        const { label, icon } = familyMeta(family)

                        return (
                            <button
                                key={family}
                                type="button"
                                className="d-inline-flex align-items-center gap-2"
                                onClick={() => {
                                    setFamilyTouched(true)
                                    setSelectedFamily(family)
                                }}
                                style={{
                                    background: active ? "#2e2214" : "transparent",
                                    color: active ? "#ffffff" : "#5c4e41",
                                    border: "none",
                                    borderRadius: 7,
                                    padding: "7px 14px",
                                    fontSize: 12.5,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                    transition: "background 0.15s ease, color 0.15s ease",
                                }}
                            >
                                {icon}
                                <span>{label}</span>
                            </button>
                        )
                    })}
                </div>
            </div>

            <SubscriptionList
                plans={visiblePlans}
                canManage={canManage}
                hideHeader
                onAdd={canManage ? () => dispatch(openPlanModal(null)) : undefined}
                onEdit={canManage ? (plan) => dispatch(openPlanModal(plan)) : undefined}
                onDelete={canManage ? (plan) => setDeletingPlan(plan) : undefined}
                onSelectPlan={!canManage ? (plan) => setSelectedPlan(plan) : undefined}
            />

            {canManage && isModalOpen && (
                <PlanModal
                    initialValues={editingPlan}
                    isSubmitting={saving}
                    onClose={() => dispatch(closePlanModal())}
                    defaultFamily={selectedFamily}
                    availableAddons={availableAddons}
                    onSubmit={async (values) => {
                        const saved = await dispatch(savePlan({ id: editingPlan?.id, values })).unwrap()
                        await syncPlanAddons(saved as Plan, values.addon_ids ?? [])
                    }}
                    permissionGroups={permissionGroups}
                />
            )}

            {canManage && deletingPlan && (
                <DeleteConfirmModal
                    title="Delete Plan"
                    message={`Are you sure you want to delete the "${deletingPlan.name}" plan?`}
                    onClose={() => setDeletingPlan(null)}
                    onConfirm={() => {
                        dispatch(removePlan(deletingPlan.id))
                        setDeletingPlan(null)
                    }}
                />
            )}

            {!canManage && selectedPlan && (
                <ModalShell
                    title="Confirm Plan Change"
                    onClose={() => setSelectedPlan(null)}
                    onSubmit={handleConfirmChange}
                    isSubmitting={changing}
                    submitLabel="Confirm"
                >
                    <div className="text-center py-4">
                        <h4 className="fw-bold mb-2">Switch to {selectedPlan.name}</h4>
                        <p className="text-gray-700 fs-5">
                            ${selectedPlan.price}/month — up to {selectedPlanPropertyLimit} {selectedPlanCapacityLabel}
                        </p>
                        <p className="text-muted fs-6">
                            This change takes effect immediately and your billing will be updated.
                        </p>
                    </div>
                </ModalShell>
            )}
        </Content>
    )
}

export default Subscription
