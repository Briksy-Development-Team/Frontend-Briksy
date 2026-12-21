import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Route, Routes } from "react-router-dom";

import {
  fetchCoupons,
  saveCoupon,
  deleteCoupon,
  activateCoupon,
  deactivateCoupon,
  openCouponModal,
  closeCouponModal,
  openValidationModal,
  closeValidationModal,
  openDeleteCouponModal,
  closeDeleteCouponModal,
  validateCoupon,
} from "../../services/features/coupons/coupon.slice";

import { couponConfig } from "../../services/features/coupons/coupon.config";

import type { RootState, AppDispatch } from "../../services/store";
import { DeleteConfirmModal } from "../../modules/apps/component/DeleteConfirmModal";

import { useEntityTable } from "../../modules/apps/shared_table/hooks/useEntityTable";
import { EntityList } from "../../modules/apps/shared_table/entity-list/EntityList";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { Content } from "../../../_metronic/layout/components/content";
import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage";

import CouponModal from "../../services/features/coupons/component/CouponModal";
import CouponValidationModal from "../../services/features/coupons/component/CouponValidationModal";
import { getRolePortalBaseRoute, useRoleAccess } from "../../modules/auth";
import { getDisplayId } from "../../services/utils/displayId";

const CouponList = ({ rowActions }: { rowActions: any[] }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isSuperAdmin } = useRoleAccess();

  const portalBase = getRolePortalBaseRoute(
    isSuperAdmin ? ["super_admin"] : ["admin"],
  );
  const {
    data,
    total,
    error,
    saving,
    isModalOpen,
  } = useSelector((s: RootState) => s.coupons);

  const { params, handleParamsChange } = useEntityTable((p) => dispatch(fetchCoupons(p)),
    undefined,
    saving || isModalOpen,
  );



  if (error) {
    return (
      <Content>
        <PageHeader title="Coupons" subtitle="Manage discount coupons" />
        <div className="alert alert-danger">{error}</div>
      </Content>
    );
  }

  return (
    <Content>
      <PageHeader title="Coupons" subtitle="Manage discount coupons" />

      <EntityList
        listingSummary={listingSummaries.coupons}
        entityName="coupons"
        data={data}
        total={total}
        params={params}
        onParamsChange={handleParamsChange}
        columns={couponConfig.columns}
        filtersConfig={couponConfig.filters}
        getRowLink={(row) => `${portalBase}/coupons/${getDisplayId(row)}`}
        enableRowClick
        storageKey="couponColumns"
        headerActions={[
          {
            label: "Add Coupon",
            permission: "coupon.create",
            onClick: () => dispatch(openCouponModal(null)),
          },
          {
            label: "Validate Coupon",
            permission: "coupon.view",
            onClick: () => dispatch(openValidationModal()),
          },
        ]}
        rowActions={rowActions}
      />
    </Content>
  );
};

const CouponPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [refreshKey, setRefreshKey] = useState(0);
  const {
    saving,
    isModalOpen,
    editingCoupon,
    isValidationModalOpen,
    deleteModalOpen,
    deletingCoupon,
  } = useSelector((s: RootState) => s.coupons);

  const rowActions = [
    {
      label: "Edit",
      permission: "coupon.update",
      onClick: (row: any) => dispatch(openCouponModal(row)),
    },
    {
      label: "Activate",
      permission: "coupon.update",
      onClick: async (row: any) => {
        await dispatch(activateCoupon(row.id)).unwrap();
        setRefreshKey((k) => k + 1);
      },
    },
    {
      label: "Deactivate",
      permission: "coupon.update",
      onClick: async (row: any) => {
        await dispatch(deactivateCoupon(row.id)).unwrap();
        setRefreshKey((k) => k + 1);
      },
    },
    {
      label: "Delete",
      className: "text-danger",
      permission: "coupon.delete",
      onClick: (row: any) => dispatch(openDeleteCouponModal(row)),
    },
  ];

  return (
    <>
      <Routes>
        <Route index element={<CouponList rowActions={rowActions} />} />
        <Route path=":id" element={<GenericDetailPage rowActions={rowActions} refreshKey={refreshKey} />} />
      </Routes>

      {isModalOpen && (
        <CouponModal
          initialValues={editingCoupon}
          isSubmitting={saving}
          onClose={() => dispatch(closeCouponModal())}
          onSubmit={async (values) => {
            await dispatch(
              saveCoupon({
                id: editingCoupon?.id,
                values,
              }),
            ).unwrap();
            setRefreshKey((k) => k + 1);
          }}
        />
      )}

      {isValidationModalOpen && (
        <CouponValidationModal
          onClose={() => dispatch(closeValidationModal())}
          onSubmit={(values) => dispatch(validateCoupon(values)).unwrap()}
        />
      )}
      {deleteModalOpen && deletingCoupon && (
        <DeleteConfirmModal
          title="Delete Coupon"
          message={`Are you sure you want to delete coupon ${deletingCoupon.code}?`}
          onClose={() => dispatch(closeDeleteCouponModal())}
          onConfirm={() => dispatch(deleteCoupon(deletingCoupon.id))}
          isSubmitting={saving}
        />
      )}
    </>
  );
};

export default CouponPage;
