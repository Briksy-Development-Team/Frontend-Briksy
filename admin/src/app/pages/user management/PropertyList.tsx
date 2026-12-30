import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPropertyList } from "../../services/features/properties/property.slice";
import {
  openPropertyModal,
  closePropertyModal,
  removePropertyFromList,
  saveProperty,
} from "../../services/features/properties/property.slice";

import { propertyListConfig } from "../../services/features/properties/property.config";
import { archivePropertyApi, fetchPropertyMapApi, restorePropertyApi } from "../../services/features/properties/property.api";
import type { RootState, AppDispatch } from "../../services/store";

import { useEntityTable } from "../../modules/apps/shared_table/hooks/useEntityTable";
import { EntityList } from "../../modules/apps/shared_table/entity-list/EntityList";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { SearchFilterBar } from "../../modules/apps/shared_table/entity-list/components/header/SearchFilterBar";
import { Content } from "../../../_metronic/layout/components/content";

import { getRolePortalBaseRoute, useRoleAccess } from "../../modules/auth";
import { AUSTRALIAN_STATES } from "../../utils/australianState";

import { Routes, Route, useSearchParams } from "react-router-dom";
import { useLocation } from "react-router-dom";
import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage";
import PropertyModal from "../../services/features/properties/component/PropertyModal";
import PropertyImportModal from "../../services/features/properties/component/PropertyImportModal";
import PropertyMapView from "../../services/features/properties/component/PropertyMapView";
import { fetchPropertyApi } from "../../services/features/properties/property.api";
import { useToast } from "../../services/ui/toast/useToast";
import type { Property, PropertyList } from "../../services/features/properties/property.types";
import { usePropertyReviewActions } from "../../services/features/properties/usePropertyReviewActions";
import PropertyAgentAssignmentModal from "../../services/features/properties/component/PropertyAgentAssignmentModal";
import axiosInstance from "../../services/api/axiosInstance";
import { ModalShell } from "../../modules/apps/component/ModalShell";

const PropertyListPage = ({ rowActions }: { rowActions?: any[] }) => {
  const dispatch = useDispatch<AppDispatch>();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const isApprovalListing = searchParams.get("approvals") === "1";
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [mapProperties, setMapProperties] = useState<PropertyList[]>([]);
  const [mapLoading, setMapLoading] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [savedProperty, setSavedProperty] = useState<Property | null>(null);
  const [assignmentProperty, setAssignmentProperty] = useState<any | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [propertyConfirmation, setPropertyConfirmation] = useState<{ property: PropertyList; action: "archive" | "restore" } | null>(null);
  const emptyMapFilters = {
    status: "",
    suburb: "",
    state: "",
    postcode: "",
    property_type_id: "",
    search: "",
  };
  const [mapFilters, setMapFilters] = useState(emptyMapFilters);
  const [mapDraft, setMapDraft] = useState<Record<string, string>>(emptyMapFilters);

  const { isSuperAdmin } = useRoleAccess();
  const location = useLocation();
  const portalBase = getRolePortalBaseRoute(isSuperAdmin ? ["super_admin"] : ["admin"]) as "/super-admin" | "/admin";
  const resolvePropertyId = (row: { id: string; generated_id?: string | null; display_id?: string | null }) =>
    row.display_id || row.generated_id || row.id;
  const {
    data,
    total,
    error,
    loading,
    isModalOpen,
    editingProperty,
    saving,
  } = useSelector((s: RootState) => s.propertyList);
  const { rowActions: reviewRowActions, modal: reviewModal } = usePropertyReviewActions({
    onChanged: () => {
      const onDetailPage = location.pathname !== `${portalBase}/property-management`;

      if (onDetailPage) {
        window.location.reload();
        return;
      }

      void dispatch(fetchPropertyList(listParams));
    },
  });

  useEffect(() => {
    const editId = searchParams.get("edit");

    if (!editId) {
      return;
    }

    let active = true;

    void fetchPropertyApi(editId)
      .then((property) => {
        if (!active) {
          return;
        }

        dispatch(openPropertyModal(property));
      })
      .catch(() => undefined)
      .finally(() => {
        if (!active) {
          return;
        }

        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete("edit");
        setSearchParams(nextParams, { replace: true });
      });

    return () => {
      active = false;
    };
  }, [dispatch, searchParams, setSearchParams]);

  const { params, handleParamsChange } = useEntityTable(
    (p) => dispatch(fetchPropertyList(isApprovalListing
      ? { ...p, filters: { ...p.filters, status: "Pending Review" } }
      : p)),
    { sort: "created_at", direction: "desc" },
    isApprovalListing,
  );
  const listParams = useMemo(
    () => isApprovalListing
      ? { ...params, filters: { ...params.filters, status: "Pending Review" } }
      : params,
    [isApprovalListing, params],
  );
  const listFilters = isApprovalListing
    ? propertyListConfig.filters.filter((filter) => filter.key !== "status")
    : propertyListConfig.filters;

  const updatePropertyArchiveStatus = async (property: PropertyList, action: "archive" | "restore") => {
    try {
      if (action === "archive") {
        await archivePropertyApi(property.id);
        toast.success("Property archived.");
        dispatch(removePropertyFromList(property.id));
        if (location.pathname !== `${portalBase}/property-management`) {
          window.location.reload();
        } else {
          await dispatch(fetchPropertyList(listParams));
        }
      } else {
        await restorePropertyApi(property.id);
        toast.success("Property restored.");
        const { status: _archivedStatus, ...remainingFilters } = params.filters ?? {};
        const refreshedParams = { ...params, page: 1, filters: remainingFilters };
        if (location.pathname !== `${portalBase}/property-management`) {
          window.location.reload();
        } else {
          handleParamsChange(refreshedParams);
        }
      }
    } catch (reason: any) {
      toast.danger(reason?.response?.data?.message ?? "Unable to update property status.");
    }
  };

  useEffect(() => {
    if (viewMode !== "map") {
      return;
    }

    let active = true;
    setMapLoading(true);
    setMapError(null);

    fetchPropertyMapApi({
      ...listParams,
      search: mapFilters.search || params.search,
      filters: {
        ...(params.filters ?? {}),
        status: mapFilters.status || (params.filters as Record<string, unknown>)?.status || undefined,
        suburb: mapFilters.suburb || (params.filters as Record<string, unknown>)?.suburb || undefined,
        state: mapFilters.state || (params.filters as Record<string, unknown>)?.state || undefined,
        postcode: mapFilters.postcode || (params.filters as Record<string, unknown>)?.postcode || undefined,
        property_type_id: mapFilters.property_type_id || (params.filters as Record<string, unknown>)?.property_type_id || undefined,
      },
    })
      .then((items) => {
        if (!active) {
          return;
        }

        setMapProperties(items);
      })
      .catch((error: unknown) => {
        if (!active) {
          return;
        }

        setMapError(error instanceof Error ? error.message : "Failed to load property map data");
      })
      .finally(() => {
        if (active) {
          setMapLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isApprovalListing, listParams, mapFilters, params, viewMode]);

  const mappedCount = useMemo(
    () => mapProperties.filter((property) => typeof property.latitude === "number" && typeof property.longitude === "number").length,
    [mapProperties],
  );

  const defaultPropertyRowActions =
    rowActions ?? [
      {
        label: "Edit",
        permission: "property.update",
        onClick: (row: PropertyList) => {
          void fetchPropertyApi(row.id)
            .then((property) => dispatch(openPropertyModal(property)))
            .catch(() => undefined);
        },
      },
      {
        label: "Archive",
        className: "text-warning",
        permission: "property.update",
        showIf: (row: PropertyList) => row.status !== "Archived",
        onClick: (row: PropertyList) => setPropertyConfirmation({ property: row, action: "archive" }),
      },
      {
        label: "Restore",
        className: "text-success",
        permission: "property.update",
        showIf: (row: PropertyList) => row.status === "Archived",
        onClick: (row: PropertyList) => setPropertyConfirmation({ property: row, action: "restore" }),
      },
    ];
  const assignAgentsAction = {
    label: "Assign agents",
    permission: "user.update",
    onClick: async (row: any) => {
      try {
        const response = await axiosInstance.get<{ data: any[] }>(`/admin/properties/${row.id}/agents`);
        setAssignmentProperty({ ...row, agents: response.data.data ?? [] });
      } catch (reason: any) {
        toast.danger(reason?.response?.data?.message ?? "Unable to load property agents.");
      }
    },
  };
  const propertyRowActions = isSuperAdmin ? [...reviewRowActions, ...defaultPropertyRowActions] : [assignAgentsAction, ...defaultPropertyRowActions];
  const headerActions = [
    !isSuperAdmin ? {
          label: "Import Properties",
          permission: "property.create",
          onClick: () => setIsImportModalOpen(true),
    } : null,
    {
      label: "Add Property",
      permission: "property.create",
      onClick: () => dispatch(openPropertyModal(null)),
    },
  ].filter(Boolean) as {
    label: string;
    permission?: string;
    onClick: () => void;
  }[];

  if (error)
    return (
      <Content>
        <PageHeader
          title={isApprovalListing ? "Property Approvals" : isSuperAdmin ? "Property Management - At a Glance" : "Property Management"}
          subtitle={isApprovalListing ? "Properties submitted for approval" : isSuperAdmin ? "All properties across companies" : "Manage properties for your company"}
        />
        <div className="text-danger">{error}</div>
      </Content>
    );

  return (
    <>
      <Routes>
        <Route
          index
          element={
            <Content>
              <PageHeader
                title={isApprovalListing ? "Property Approvals" : isSuperAdmin ? "Property Management - At a Glance" : "Property Management"}
                subtitle={isApprovalListing ? "Properties submitted for approval" : isSuperAdmin ? "All properties across companies" : "Manage properties for your company"}
              >
                <div
                  className="d-inline-flex align-items-center"
                  role="tablist"
                  aria-label="Property view mode"
                  style={{
                    background: "#f3eee6",
                    border: "1px solid #e6ddd2",
                    borderRadius: 999,
                    padding: 4,
                    gap: 4,
                  }}
                >
                  {(
                    [
                      {
                        id: "list",
                        label: "List View",
                        icon: (color: string) => (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="8" y1="6" x2="21" y2="6" />
                            <line x1="8" y1="12" x2="21" y2="12" />
                            <line x1="8" y1="18" x2="21" y2="18" />
                            <circle cx="3.5" cy="6" r="1" fill={color} stroke="none" />
                            <circle cx="3.5" cy="12" r="1" fill={color} stroke="none" />
                            <circle cx="3.5" cy="18" r="1" fill={color} stroke="none" />
                          </svg>
                        ),
                      },
                      {
                        id: "map",
                        label: "Map View",
                        icon: (color: string) => (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                            <line x1="8" y1="2" x2="8" y2="18" />
                            <line x1="16" y1="6" x2="16" y2="22" />
                          </svg>
                        ),
                      },
                    ] as const
                  ).map((item) => {
                    const active = viewMode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setViewMode(item.id)}
                        className="d-inline-flex align-items-center gap-2 border-0"
                        style={{
                          background: active ? "#352c22" : "transparent",
                          color: active ? "#ffffff" : "#5c4e41",
                          borderRadius: 999,
                          padding: "7px 16px",
                          fontSize: 13,
                          fontWeight: active ? 600 : 500,
                          cursor: "pointer",
                          transition: "background 0.16s ease, color 0.16s ease",
                        }}
                      >
                        {item.icon(active ? "#ea7c69" : "#5c4e41")}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </PageHeader>
              {loading && <div className="alert alert-light py-2">Loading properties...</div>}

              {viewMode === "list" ? (
                <EntityList
                  listingSummary={isSuperAdmin ? (isApprovalListing ? listingSummaries.propertyApprovals : listingSummaries.property) : undefined}
                  entityName={isApprovalListing ? "pending properties" : "properties"}
                  data={data}
                  total={total}
                  params={listParams}
                  onParamsChange={handleParamsChange}
                  columns={propertyListConfig.columns}
                  filtersConfig={listFilters}
                  getRowLink={(row) => `${portalBase}/property-management/${resolvePropertyId(row)}`}
                  enableRowClick
                  headerActions={headerActions}
                  rowActions={propertyRowActions}
                />
              ) : (
                <div className="d-flex flex-column gap-4">
                  <SearchFilterBar
                    values={mapDraft}
                    onChange={setMapDraft}
                    onApply={() => setMapFilters(mapDraft as typeof mapFilters)}
                    onReset={() => { setMapDraft(emptyMapFilters); setMapFilters(emptyMapFilters); }}
                    fields={[
                      { key: "search", label: "Search", type: "search", span: 2, placeholder: "Search properties..." },
                      { key: "status", label: "Status", type: "select", options: [{ label: "All", value: "" }, "Draft", "Pending Review", "Approved", "Rejected", "Published", "Archived"] },
                      { key: "suburb", label: "Suburb", placeholder: "Filter by suburb..." },
                      { key: "state", label: "State", type: "select", options: [{ label: "All states", value: "" }, ...AUSTRALIAN_STATES.map(([value, label]) => ({ label, value }))] },
                      { key: "postcode", label: "Postcode", placeholder: "e.g. 3000" },
                    ]}
                    extraActions={
                      <span className="text-muted fs-8 me-2">
                        {mappedCount} mapped, {mapProperties.length - mappedCount} missing coords
                      </span>
                    }
                  />

                  {mapLoading ? <div className="alert alert-light">Loading property map...</div> : null}
                  {mapError ? <div className="alert alert-danger">{mapError}</div> : null}
                  {!mapLoading && !mapError ? <PropertyMapView properties={mapProperties} portalBase={portalBase} /> : null}
                </div>
              )}
            </Content>
          }
        />
        <Route
          path=":id"
          element={<GenericDetailPage rowActions={propertyRowActions} dataPatch={savedProperty} />}
        />
        <Route
          path="detail/:id"
          element={<GenericDetailPage rowActions={propertyRowActions} dataPatch={savedProperty} />}
        />
      </Routes>

      {isModalOpen && (
        <PropertyModal
          initialValues={editingProperty}
          isSubmitting={saving}
          onClose={() => dispatch(closePropertyModal())}
          onSubmit={async (values) => {
            try {
              const saved = await dispatch(
                saveProperty({
                  id: editingProperty?.id,
                  values,
                }),
              ).unwrap();
              setSavedProperty(saved);

              dispatch(fetchPropertyList(listParams));
              toast.success(editingProperty ? "Property updated." : "Property created.");
            } catch (error: any) {
              const apiError = error?.payload ?? error?.response?.data;
              const message = apiError?.code === "PLAN_IMAGE_LIMIT_REACHED"
                ? "Maximum image upload limit reached. Delete an existing image or upgrade your plan."
                : apiError?.message ?? error?.message ?? "Unable to save property.";
              toast.danger(message);
            }
          }}
        />
      )}

      {assignmentProperty && !isSuperAdmin && (
        <PropertyAgentAssignmentModal
          propertyId={assignmentProperty.id}
          selectedAgents={assignmentProperty.agents ?? []}
          onClose={() => setAssignmentProperty(null)}
          onSaved={(agents) => {
            setAssignmentProperty(null);
            setSavedProperty((current) => current ? { ...current, agents } : current);
            if (location.pathname !== `${portalBase}/property-management`) window.location.reload();
          }}
        />
      )}

      {reviewModal}
      {propertyConfirmation && (
        <ModalShell
          title={`${propertyConfirmation.action === "archive" ? "Archive" : "Restore"} Property?`}
          onClose={() => setPropertyConfirmation(null)}
          onSubmit={async () => {
            const confirmation = propertyConfirmation;
            setPropertyConfirmation(null);
            await updatePropertyArchiveStatus(confirmation.property, confirmation.action);
          }}
          isSubmitting={loading}
          submitLabel={propertyConfirmation.action === "archive" ? "Archive Property" : "Restore Property"}
          isValid
        >
          <p className="text-gray-700 fs-5">
            {propertyConfirmation.action === "archive"
              ? "This property will be hidden from the active listings. Its information and history will be preserved and it can be restored later."
              : "This property will return to the active listings."}
          </p>
        </ModalShell>
      )}
      {isImportModalOpen ? (
        <PropertyImportModal
          onClose={() => setIsImportModalOpen(false)}
          onCompleted={() => {
            void dispatch(fetchPropertyList(listParams));
          }}
        />
      ) : null}
    </>
  );
};

export default PropertyListPage;
