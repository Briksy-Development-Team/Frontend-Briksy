import { useEffect, useState } from "react"
import { Routes, Route, Outlet, Navigate } from "react-router-dom"
import OrganizationPage from "./user/OrganizationPage"
import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage"
import OrganizationModal from "../../services/features/organization/component/OrganizationModal"
import { DeleteConfirmModal } from "../../modules/apps/component/DeleteConfirmModal"
import { useRoleAccess, usePermissionAccess } from "../../modules/auth"
import { useToast } from "../../services/ui/toast/useToast"
import { fetchOrganizationTypesApi, updateOrganizationApi, deleteOrganizationApi } from "../../services/features/organization/organization.api"
import type { Organization } from "../../services/features/organization/organization.types"
import type { OrganizationFormValues } from "../../services/features/organization/organization.types"

const UserPage = () => {
  const { isSuperAdmin } = useRoleAccess()
  const { hasPermission } = usePermissionAccess()
  const toast = useToast()
  const canUpdate = isSuperAdmin && hasPermission("company.update")
  const canDelete = isSuperAdmin && hasPermission("company.delete")
  const [editingOrganization, setEditingOrganization] = useState<Organization | null>(null)
  const [deletingOrganization, setDeletingOrganization] = useState<Organization | null>(null)
  const [saving, setSaving] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [agentTypes, setAgentTypes] = useState<Array<{ slug: string; label?: string; name: string }>>([])

  useEffect(() => {
    void fetchOrganizationTypesApi().then(setAgentTypes).catch(() => undefined)
  }, [])

  const organizationRowActions = [
    ...(canUpdate
      ? [
          {
            label: "Edit",
            permission: "company.update",
            onClick: (row: Organization) => setEditingOrganization(row),
          },
        ]
      : []),
    ...(canDelete
      ? [
          {
            label: "Delete",
            permission: "company.delete",
            className: "text-danger",
            onClick: (row: Organization) => setDeletingOrganization(row),
          },
        ]
      : []),
  ]

  const handleUpdate = async (values: OrganizationFormValues) => {
    if (!editingOrganization) return
    setSaving(true)
    try {
      await updateOrganizationApi(editingOrganization.id, values)
      setEditingOrganization(null)
      setRefreshKey((k) => k + 1)
      toast.success("Organization updated.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingOrganization) return
    setSaving(true)
    try {
      await deleteOrganizationApi(deletingOrganization.id)
      setDeletingOrganization(null)
      toast.success("Organization removed.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Routes>
        <Route element={<Outlet />}>
          <Route path="organization" element={<Navigate to="organization/real-estate" replace />} />
          {agentTypes.map((type) => <Route key={type.slug} path={`organization/${type.slug}`} element={<OrganizationPage key={type.slug} rowActions={organizationRowActions} title={type.label || type.name} subtitle={`All registered ${type.label || type.name} organisations`} typeSlugs={type.slug === "buyers-agent" ? ["buyers-agent", "real-estate-agent"] : [type.slug]} />} />)}
          <Route path="organization/real-estate" element={<OrganizationPage key="real-estate" rowActions={organizationRowActions} title="Real Estate" subtitle="All registered real estate agencies" typeSlugs={["real-estate", "property-management"]} businessTypes={["organisation"]} />} />
          <Route path="organization/buyers-agent" element={<OrganizationPage key="buyers-agent-compat" rowActions={organizationRowActions} title="Buyer Agents" subtitle="All registered buyer agent organisations" typeSlugs={["buyers-agent", "real-estate-agent"]} businessTypes={["organisation"]} />} />
          <Route path="organization/builders" element={<OrganizationPage key="builders" rowActions={organizationRowActions} title="Builders" subtitle="All registered builder companies" typeSlugs={["builders"]} />} />
          <Route path="organization/trades-professionals" element={<OrganizationPage key="trades-professionals" rowActions={organizationRowActions} title="Trades & Professionals" subtitle="All registered trade and professional companies" typeSlugs={["trades-professionals", "solo-traders"]} />} />
          <Route path="organization/property-owners" element={<OrganizationPage key="property-owners" rowActions={organizationRowActions} title="Property Organisations" subtitle="Organisations subscribed to register properties" planFamily="property_owner" />} />
          <Route path="organization/:id" element={<GenericDetailPage rowActions={organizationRowActions} refreshKey={refreshKey} />} />
          <Route index element={<Navigate to="organization/real-estate" replace />} />
        </Route>
      </Routes>

      {editingOrganization && (
        <OrganizationModal
          initialValues={editingOrganization}
          isSubmitting={saving}
          showVerificationToggle={false}
          onClose={() => setEditingOrganization(null)}
          onSubmit={handleUpdate}
        />
      )}

      {deletingOrganization && (
        <DeleteConfirmModal
          title="Delete Organization"
          message={`Are you sure you want to delete "${deletingOrganization.name}"?`}
          onClose={() => setDeletingOrganization(null)}
          onConfirm={handleDelete}
          isSubmitting={saving}
        />
      )}
    </>
  )
}

export default UserPage
