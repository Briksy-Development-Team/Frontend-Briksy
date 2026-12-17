import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchServiceList,
    saveService,
    deleteService,
    openServiceModal,
    closeServiceModal,
    openDeleteServiceModal,
    closeDeleteServiceModal,
} from "../../services/features/service/service_service_list.slice";
import { Routes, Route } from "react-router-dom";
import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage";

import ServiceModal from "../../services/features/service/component/ServiceModal";
import { DeleteConfirmModal } from "../../modules/apps/component/DeleteConfirmModal";
import { serviceListConfig } from "../../services/features/service/service_list.config";
import { restoreServiceApi } from "../../services/features/service/service_list.api";
import type { RootState, AppDispatch } from "../../services/store";
import type { ServiceList } from "../../services/features/service/service_list.types";
import type { RowAction } from "../../modules/apps/shared_table/entity-list/EntityList";

import { useEntityTable } from "../../modules/apps/shared_table/hooks/useEntityTable";
import { EntityList } from "../../modules/apps/shared_table/entity-list/EntityList";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { Content } from "../../../_metronic/layout/components/content";
import { getRolePortalBaseRoute, useRoleAccess } from "../../modules/auth";
import ServiceMapPage from "../platform/ServiceMapPage";
import { useToast } from "../../services/ui/toast/useToast";

const ServiceListPage = ({ rowActions, onBulkDelete, revision }: {
    rowActions?: RowAction<ServiceList>[];
    onBulkDelete?: (ids: string[]) => void;
    revision: number;
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isSuperAdmin } = useRoleAccess();
  const portalBase = getRolePortalBaseRoute(isSuperAdmin ? ["super_admin"] : ["admin"]);
  const canManage = true;
  const {
        data,
        total,
        error,
        loading,
    } = useSelector((s: RootState) => s.services);

    const { params, handleParamsChange } = useEntityTable((p) =>
        dispatch(fetchServiceList(p)), undefined, isSuperAdmin ? revision : undefined,
    );

    const visibleRowActions = rowActions?.map((action) =>
        action.label !== "Restore"
            ? action
            : {
                ...action,
                onClick: async (row: ServiceList) => {
                    await action.onClick(row);
                    const { is_active: _archivedStatus, ...remainingFilters } = params.filters ?? {};
                    handleParamsChange({ ...params, page: 1, filters: remainingFilters });
                },
            },
    );

    const title = "Services";
    const subtitle = isSuperAdmin
        ? "View all services across the platform"
        : "Manage services offered by your company";

    if (error) {
        return (
            <Content>
                <PageHeader title={title} subtitle={subtitle} />
                <div className="text-danger">{error}</div>
            </Content>
        );
    }

    return (
        <Content>
            {loading && <div className="alert alert-light py-2">Loading services...</div>}

            <EntityList
                listingSummary={isSuperAdmin ? listingSummaries.services : undefined}
                title={title}
                subtitle={subtitle}
                entityName="services"
                profileType="avatar"
                data={data}
                total={total}
                params={params}
                onParamsChange={handleParamsChange}
                columns={serviceListConfig.columns}
                filtersConfig={serviceListConfig.filters}
                enableRowClick={true}
                getRowLink={(row) => `${portalBase}/services/detail/${row.id}`}
        headerActions={canManage ? [
            {
                label: "Add Service",
                permission: "service.create",
                onClick: () => dispatch(openServiceModal(null)),
            },
        ] : []}
                rowActions={visibleRowActions}
                bulkActions={(ids) => onBulkDelete ? [{
                    label: "Archive selected",
                    permission: "service.update",
                    onClick: () => onBulkDelete(ids.map(String)),
                }] : []}
            />

        </Content>
    );
};

const ServiceListPageWrapper = () => {
    const dispatch = useDispatch<AppDispatch>();
    const toast = useToast();
    const canManage = true;
    const {
        saving,
        isModalOpen,
        editingService,
        deleteModalOpen,
        deletingService,
    } = useSelector((s: RootState) => s.services);
    const [bulkDeleteIds, setBulkDeleteIds] = useState<string[]>([]);
    const [savedService, setSavedService] = useState<unknown>(null);
    const [revision, setRevision] = useState(0);
    const refreshList = () => setRevision((value) => value + 1);

    const rowActions: RowAction<ServiceList>[] = canManage
        ? [
            {
                label: "Edit",
                permission: "service.update",
                onClick: (row: ServiceList) => dispatch(openServiceModal(row)),
            },
            {
                label: "Archive",
                className: "text-warning",
                permission: "service.update",
                showIf: (row: ServiceList) => Boolean(row.is_active),
                onClick: (row: ServiceList) => dispatch(openDeleteServiceModal(row)),
            },
            {
                label: "Restore",
                className: "text-success",
                permission: "service.update",
                showIf: (row: ServiceList) => !row.is_active,
                onClick: async (row: ServiceList) => { await restoreServiceApi(row.id); refreshList(); },
            },
        ]
        : [];

    return (
        <>
            <Routes>
                <Route index element={<ServiceListPage rowActions={rowActions} onBulkDelete={setBulkDeleteIds} revision={revision} />} />
                <Route path="map" element={<ServiceMapPage />} />
                <Route path="detail/:id" element={<GenericDetailPage rowActions={rowActions} dataPatch={savedService} />} />
                <Route path=":id" element={<GenericDetailPage rowActions={rowActions} dataPatch={savedService} />} />
            </Routes>

            {canManage && isModalOpen && (
                <ServiceModal
                    initialValues={editingService}
                    isSubmitting={saving}
                    onClose={() => dispatch(closeServiceModal())}
                    onSubmit={(values) =>
                        dispatch(saveService({ id: editingService?.id, values }))
                            .unwrap()
                            .then((saved) => {
                                setSavedService(saved);
                                refreshList();
                            })
                            .catch((error: unknown) => {
                                const err = error as { response?: { data?: { message?: string } }; message?: string };
                                toast.danger(err?.response?.data?.message ?? err?.message ?? "Unable to save service.");
                            })
                    }
                />
            )}

            {canManage && deleteModalOpen && deletingService && (
                <DeleteConfirmModal
                    title="Archive Service"
                    message={`Archive "${deletingService.name}"? You can restore it later.`}
                    onClose={() => dispatch(closeDeleteServiceModal())}
                    onConfirm={async () => {
                        const action = await dispatch(deleteService(deletingService.id));
                        if (deleteService.fulfilled.match(action)) refreshList();
                    }}
                    submitLabel="Archive"
                    showIrreversibleWarning={false}
                    isSubmitting={saving}
                />
            )}

            {canManage && bulkDeleteIds.length > 0 && (
                <DeleteConfirmModal
                    title="Archive Services"
                    message={`Archive ${bulkDeleteIds.length} selected service${bulkDeleteIds.length === 1 ? "" : "s"}? You can restore them later.`}
                    onClose={() => setBulkDeleteIds([])}
                    onConfirm={async () => {
                        const results = await Promise.all(bulkDeleteIds.map((id) => dispatch(deleteService(id))));
                        setBulkDeleteIds([]);
                        refreshList();
                        if (results.some(deleteService.rejected.match)) {
                            toast.danger("Some services could not be deleted.");
                        }
                    }}
                    submitLabel="Archive"
                    showIrreversibleWarning={false}
                    isSubmitting={saving}
                />
            )}
        </>
    );
};

export default ServiceListPageWrapper;
