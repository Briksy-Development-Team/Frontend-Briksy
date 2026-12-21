import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Route, Routes } from "react-router-dom";

import {
  fetchPlanRequests,
  savePlanRequest,
  deletePlanRequest,
  approvePlanRequest,
  rejectPlanRequest,
  openPlanRequestModal,
  closePlanRequestModal,
  openReviewModal,
  closeReviewModal,
  openDeletePlanRequestModal,
  closeDeletePlanRequestModal,
} from "../../services/features/plan_requests/plan-request.slice";

import { planRequestConfig } from "../../services/features/plan_requests/plan-request.config";

import { PlanRequestModal } from "../../services/features/plan_requests/component/PlanRequestModal";
import { PlanRequestReviewModal } from "../../services/features/plan_requests/component/PlanRequestReviewModal";

import type { RootState, AppDispatch } from "../../services/store";
import { useEntityTable } from "../../modules/apps/shared_table/hooks/useEntityTable";
import { EntityList } from "../../modules/apps/shared_table/entity-list/EntityList";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { Content } from "../../../_metronic/layout/components/content";
import { DeleteConfirmModal } from "../../modules/apps/component/DeleteConfirmModal";
import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage";
import { getRolePortalBaseRoute, useRoleAccess } from "../../modules/auth";
import { getDisplayId } from "../../services/utils/displayId";

const PlanRequestList = ({ rowActions }: { rowActions: any[] }) => {
  const dispatch = useDispatch<AppDispatch>();

  const { isSuperAdmin } = useRoleAccess();

  const portalBase = getRolePortalBaseRoute(
    isSuperAdmin ? ["super_admin"] : ["admin"],
  );

  const {
    data,
    total,
    saving,
  } = useSelector((s: RootState) => s.planRequests);

  const { params, handleParamsChange } = useEntityTable((p) =>
    dispatch(fetchPlanRequests(p)), undefined, isSuperAdmin ? saving : undefined,
  );

  return (
    <Content>
      <PageHeader title="Plan Requests" subtitle="Manage plan requests" />

      <EntityList
        listingSummary={isSuperAdmin ? listingSummaries.planRequests : undefined}
        entityName="plan requests"
        data={data}
        total={total}
        params={params}
        onParamsChange={handleParamsChange}
        columns={planRequestConfig.columns}
        filtersConfig={planRequestConfig.filters}
        getRowLink={(row) => `${portalBase}/plan-requests/${getDisplayId(row)}`}
        enableRowClick
        headerActions={[
          {
            label: "New Request",
            permission: "plan_request.create",
            onClick: () => dispatch(openPlanRequestModal(null)),
          },
        ]}
        rowActions={rowActions}
      />
    </Content>
  );
};

export default function PlanRequestPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [refreshKey, setRefreshKey] = useState(0);
  const {
    isModalOpen,
    editingRequest,
    reviewingRequest,
    reviewAction,
    saving,
    deleteModalOpen,
    deletingRequest,
  } = useSelector((s: RootState) => s.planRequests);

  const rowActions = [
    {
      label: "Edit",
      permission: "plan_request.update",
      onClick: (row: any) => dispatch(openPlanRequestModal(row)),
    },
    {
      label: "Approve",
      permission: "plan_request.approve",
      onClick: (row: any) =>
        dispatch(
          openReviewModal({
            request: row,
            actionType: "approve",
          }),
        ),
    },
    {
      label: "Reject",
      permission: "plan_request.reject",
      onClick: (row: any) =>
        dispatch(
          openReviewModal({
            request: row,
            actionType: "reject",
          }),
        ),
    },
    {
      label: "Delete",
      className: "text-danger",
      permission: "plan_request.delete",
      onClick: (row: any) => dispatch(openDeletePlanRequestModal(row)),
    },
  ];

  return (
    <>
      <Routes>
        <Route index element={<PlanRequestList rowActions={rowActions} />} />
        <Route path=":id" element={<GenericDetailPage rowActions={rowActions} refreshKey={refreshKey} />} />
      </Routes>

      {isModalOpen && (
        <PlanRequestModal
          initialValues={editingRequest}
          isSubmitting={saving}
          onClose={() => dispatch(closePlanRequestModal())}
          onSubmit={async (values) => {
            await dispatch(
              savePlanRequest({
                id: editingRequest?.id,
                values,
              }),
            ).unwrap();
            setRefreshKey((k) => k + 1);
          }}
        />
      )}

      {reviewingRequest && reviewAction && (
        <PlanRequestReviewModal
          request={reviewingRequest}
          action={reviewAction}
          isSubmitting={saving}
          onClose={() => dispatch(closeReviewModal())}
          onSubmit={async (payload) => {
            await dispatch(
              reviewAction === "approve"
                ? approvePlanRequest({
                  id: reviewingRequest.id,
                  payload,
                })
                : rejectPlanRequest({
                  id: reviewingRequest.id,
                  payload,
                }),
            ).unwrap();
            setRefreshKey((k) => k + 1);
          }}
        />
      )}

      {deleteModalOpen && deletingRequest && (
        <DeleteConfirmModal
          title="Delete Plan Request"
          message={`Are you sure you want to delete ${deletingRequest.company_name ??
            deletingRequest.contact_name ??
            "this request"
            }?`}
          onClose={() => dispatch(closeDeletePlanRequestModal())}
          onConfirm={() => dispatch(deletePlanRequest(deletingRequest.id))}
          isSubmitting={saving}
        />
      )}
    </>
  );
}
