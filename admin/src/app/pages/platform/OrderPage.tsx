import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Route, Routes } from "react-router-dom";

import {
  fetchOrders,
  saveOrder,
  openOrderModal,
  closeOrderModal,
  deleteOrder,
  cancelOrder,
  markOrderPaid,
  openDeleteOrderModal,
  closeDeleteOrderModal,
} from "../../services/features/orders/order.slice";
import { DeleteConfirmModal } from "../../modules/apps/component/DeleteConfirmModal";

import { orderConfig } from "../../services/features/orders/order.config";

import type { RootState, AppDispatch } from "../../services/store";

import { useEntityTable } from "../../modules/apps/shared_table/hooks/useEntityTable";
import { EntityList } from "../../modules/apps/shared_table/entity-list/EntityList";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { Content } from "../../../_metronic/layout/components/content";

import { OrderModal } from "../../services/features/orders/component/OrderModal";

import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage";

import { useRoleAccess } from "../../modules/auth";
import { getRolePortalBaseRoute } from "../../modules/auth/core/roleRoutes";
import { getDisplayId } from "../../services/utils/displayId";

const OrderList = ({ rowActions }: { rowActions: any[] }) => {
  const dispatch = useDispatch<AppDispatch>();

  const { isSuperAdmin } = useRoleAccess();

  const portalBase = getRolePortalBaseRoute(
    isSuperAdmin ? ["super_admin"] : ["admin"],
  );

  const {
    data,
    total,
    error,
    isModalOpen,
    saving,
  } = useSelector((s: RootState) => s.orders);

  const { params, handleParamsChange } = useEntityTable((p) => dispatch(fetchOrders(p)),
    undefined,
    saving || isModalOpen,
  );



  if (error)
    return (
      <Content>
        <PageHeader title="Orders" subtitle="Track plan and billing orders" />
        <div className="alert alert-danger">{error}</div>
      </Content>
    );

  return (
    <Content>
      <PageHeader title="Orders" subtitle="Track plan and billing orders" />

      <EntityList
        listingSummary={isSuperAdmin ? listingSummaries.orders : undefined}
        entityName="orders"
        data={data}
        total={total}
        params={params}
        onParamsChange={handleParamsChange}
        columns={orderConfig.columns}
        filtersConfig={orderConfig.filters}
        enableRowClick
        getRowLink={(row) => `${portalBase}/orders/${getDisplayId(row)}`}
        storageKey="orderColumns"
        headerActions={[
          {
            label: "New Order",
            permission: "order.create",
            onClick: () => dispatch(openOrderModal(null)),
          },
        ]}
        rowActions={rowActions}
      />
    </Content>
  );
};

const OrderPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [refreshKey, setRefreshKey] = useState(0);
  const {
    isModalOpen,
    editingOrder,
    saving,
    deleteModalOpen,
    deletingOrder,
  } = useSelector((s: RootState) => s.orders);

  const rowActions = [
    {
      label: "Edit",
      permission: "order.update",
      onClick: (row: any) => dispatch(openOrderModal(row)),
    },
    {
      label: "Mark Paid",
      permission: "order.update",
      onClick: async (row: any) => {
        await dispatch(markOrderPaid(row.id));
        setRefreshKey((k) => k + 1);
      },
    },
    {
      label: "Cancel",
      permission: "order.cancel",
      onClick: async (row: any) => {
        await dispatch(cancelOrder(row.id));
        setRefreshKey((k) => k + 1);
      },
    },
    {
      label: "Delete",
      className: "text-danger",
      permission: "order.delete",
      onClick: (row: any) => dispatch(openDeleteOrderModal(row)),
    },
  ];

  return (
    <>
      <Routes>
        <Route index element={<OrderList rowActions={rowActions} />} />
        <Route path=":id" element={<GenericDetailPage rowActions={rowActions} refreshKey={refreshKey} />} />
      </Routes>

      {isModalOpen && (
        <OrderModal
          initialValues={editingOrder}
          isSubmitting={saving}
          onClose={() => dispatch(closeOrderModal())}
          onSubmit={async (values) => {
            await dispatch(
              saveOrder({
                id: editingOrder?.id,
                values,
              }),
            ).unwrap();
            setRefreshKey((k) => k + 1);
          }}
        />
      )}

      {deleteModalOpen && deletingOrder && (
        <DeleteConfirmModal
          title="Delete Order"
          message={`Are you sure you want to delete order ${deletingOrder.order_number || deletingOrder.id}?`}
          onClose={() => dispatch(closeDeleteOrderModal())}
          onConfirm={() => dispatch(deleteOrder(deletingOrder.id))}
          isSubmitting={saving}
        />
      )}
    </>
  );
};

export default OrderPage;
