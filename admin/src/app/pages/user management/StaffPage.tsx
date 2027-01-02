import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import { useDispatch, useSelector } from "react-redux"
import { Route, Routes } from "react-router-dom"
import { useMemo, useState } from "react"

import {
  fetchStaff,
  saveStaff,
  deleteStaff,
  bulkDeleteStaff,
  openStaffModal,
  closeStaffModal,
  openDeleteStaffModal,
  closeDeleteStaffModal,
} from "../../services/features/staff/staff.slice";

import { DeleteConfirmModal } from "../../modules/apps/component/DeleteConfirmModal";
import { staffConfig } from "../../services/features/staff/staff.config"
import type { RootState, AppDispatch } from "../../services/store/index"

import { useEntityTable } from "../../modules/apps/shared_table/hooks/useEntityTable"
import { EntityList } from "../../modules/apps/shared_table/entity-list/EntityList"
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader"
import { Content } from "../../../_metronic/layout/components/content"
import { StaffModal } from "../../services/features/staff/component/StaffModal"
import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage"
import { useToast } from "../../services/ui/toast/useToast"
import { useAuth, useRoleAccess } from "../../modules/auth"
import { getRolePortalBaseRoute } from "../../modules/auth/core/roleRoutes"

const StaffList = ({ rowActions }: { rowActions: any[] }) => {
  const dispatch = useDispatch<AppDispatch>()
  const { isSuperAdmin } = useRoleAccess()
  const { entitlements, currentUser } = useAuth()
  const portalBase = getRolePortalBaseRoute(isSuperAdmin ? ['super_admin'] : ['admin'])
  const resolveStaffId = (row: { id: string; generated_id?: string | null; display_id?: string | null }) =>
    row.display_id ?? row.generated_id ?? row.id

  const {
    data,
    total,
    error,
    isModalOpen,
    saving,
  } = useSelector((s: RootState) => s.staff)

  const { params, handleParamsChange } = useEntityTable(
    (p) => dispatch(fetchStaff(p)),
    undefined,
    saving || isModalOpen,
  )



  const staffLimit = entitlements?.limits?.staff_members ?? null;
  // A search or filter shrinks the list total, so fall back to the account's own count.
  const isFiltered = Boolean(params.search) || Object.values(params.filters ?? {}).some(Boolean);
  const seatsUsed = isFiltered ? entitlements?.usage?.staff_members?.used ?? total : total;
  const limitReached = !isSuperAdmin && staffLimit !== null && seatsUsed >= staffLimit;
  const filtersConfig = useMemo(
    () => staffConfig.filters.map((filter) =>
      filter.key === "roles" && filter.type === "select"
        ? { ...filter, options: isSuperAdmin ? ["super_admin_employee"] : ["admin_staff"] }
        : filter
    ),
    [isSuperAdmin]
  );

  if (error) return (
    <Content>
      <PageHeader
        title={isSuperAdmin ? "Platform Staff" : "Staff Management"}
        subtitle={isSuperAdmin ? "Manage platform staff access and permissions" : "Manage company users"}
      />
      <div className="alert alert-danger">{error}</div>
    </Content>
  )

  return (
    <Content>
      <PageHeader
        title={isSuperAdmin ? "Platform Staff" : "Staff Management"}
        subtitle={isSuperAdmin ? "Manage platform staff access and permissions" : "Manage company users"}
      />

      {!isSuperAdmin && staffLimit !== null ? (
        <div className={`alert ${limitReached ? "alert-warning" : "alert-light-info"} mb-5`}>
          {seatsUsed} / {staffLimit} staff seats used{limitReached ? ". Upgrade your plan to add more staff." : ""}
        </div>
      ) : null}
      <EntityList
        listingSummary={isSuperAdmin ? listingSummaries.staff : undefined}
        entityName="staff members"
        data={data}
        total={total}
        params={params}
        onParamsChange={handleParamsChange}
        columns={staffConfig.columns}
        filtersConfig={filtersConfig}
        enableRowClick
        getRowLink={(row) =>
          isSuperAdmin ? `${portalBase}/staff/${resolveStaffId(row)}` : `${portalBase}/users/${resolveStaffId(row)}`
        }
        storageKey="staffColumns"
        headerActions={[{
          label: "Add Staff",
          permission: "user.create",
          onClick: () => {
            if (limitReached) {
              window.alert(`Your current plan allows up to ${staffLimit} staff members. Upgrade your plan to add more staff.`);
              return;
            }
            dispatch(openStaffModal(null));
          },
        }]}
        rowActions={rowActions}
        canSelectRow={(row) => !row.roles?.includes("admin") && row.id !== currentUser?.id}
        bulkActions={(selectedIds) => [{
          label: "Delete selected",
          permission: "user.delete",
          className: "btn-light-danger text-danger",
          onClick: () => {
            if (currentUser?.id && selectedIds.map(String).includes(String(currentUser.id))) {
              window.alert("You cannot delete the account you are currently using.");
              return;
            }
            if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected staff member${selectedIds.length === 1 ? "" : "s"}?`)) {
              dispatch(bulkDeleteStaff(selectedIds.map(String)))
                .unwrap()
                .catch((error) => window.alert(error instanceof Error ? error.message : "Unable to delete the selected staff members."))
            }
          },
        }]}
      />
    </Content>
  )
}

const StaffPage = () => {
  const toast = useToast()
  const dispatch = useDispatch<AppDispatch>()
  const { currentUser } = useAuth()
  const [refreshKey, setRefreshKey] = useState(0)
  
  const {
    isModalOpen,
    editingStaff,
    deleteModalOpen,
    deletingStaff,
    saving,
  } = useSelector((s: RootState) => s.staff)

  const rowActions = [
    {
      label: "Edit",
      permission: "user.update",
      onClick: (row: any) => dispatch(openStaffModal(row)),
    },
    {
      label: "Delete",
      className: "text-danger",
      permission: "user.delete",
      showIf: (row: any) => !row.roles?.includes("admin") && row.id !== currentUser?.id,
      onClick: (row: any) =>
        dispatch(openDeleteStaffModal(row)),
    },
  ];

  return (
    <>
      <Routes>
        <Route index element={<StaffList rowActions={rowActions} />} />
        <Route path=":id" element={<GenericDetailPage rowActions={rowActions} refreshKey={refreshKey} />} />
      </Routes>

      {isModalOpen && (
        <StaffModal
          initialValues={editingStaff}
          isSubmitting={saving}
          onClose={() => dispatch(closeStaffModal())}
          onSubmit={async (values) => {
            await dispatch(saveStaff({ id: editingStaff?.id, values })).unwrap()
            toast.success(editingStaff?.id ? "Staff member updated." : "Staff member added.")
            setRefreshKey((k) => k + 1)
          }}
        />
      )}

      {deleteModalOpen && deletingStaff && (
        <DeleteConfirmModal
          title="Delete Staff"
          message={`Are you sure you want to delete ${deletingStaff.name}?`}
          onClose={() =>
            dispatch(closeDeleteStaffModal())
          }
          onConfirm={() =>
            dispatch(deleteStaff(deletingStaff.id))
          }
        />
      )}
    </>
  )
}

export default StaffPage
