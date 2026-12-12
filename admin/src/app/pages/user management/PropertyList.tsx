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
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [mapFilters, setMapFilters] = useState({
    status: "",
    suburb: "",
    state: "",
    postcode: "",
    property_type_id: "",
    search: "",
  });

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
        onClick: async (row: PropertyList) => {
          if (!window.confirm("Archive this property?")) return;
          try {
            await archivePropertyApi(row.id);
            toast.success("Property archived.");
            dispatch(removePropertyFromList(row.id));
            if (location.pathname !== `${portalBase}/property-management`) {
              window.location.reload();
            } else {
              await dispatch(fetchPropertyList(listParams));
            }
          } catch (reason: any) { toast.danger(reason?.response?.data?.message ?? "Unable to update property status."); }
        },
      },
      {
        label: "Restore",
        className: "text-success",
        permission: "property.update",
        showIf: (row: PropertyList) => row.status === "Archived",
        onClick: async (row: PropertyList) => {
          if (!window.confirm("Restore this property?")) return;
          try {
            await restorePropertyApi(row.id);
            toast.success("Property restored.");
            if (location.pathname !== `${portalBase}/property-management`) {
              window.location.reload();
            } else {
              await dispatch(fetchPropertyList(listParams));
            }
          } catch (reason: any) { toast.danger(reason?.response?.data?.message ?? "Unable to update property status."); }
        },
      },
    ];
  const propertyRowActions = isSuperAdmin ? [...reviewRowActions, ...defaultPropertyRowActions] : defaultPropertyRowActions;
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
              />
              {loading && <div className="alert alert-light py-2">Loading properties...</div>}

              <div className="d-flex justify-content-end mb-5">
                <div className="btn-group">
                  <button
                    type="button"
                    className={`btn btn-sm ${viewMode === "list" ? "btn-primary" : "btn-light"}`}
                    onClick={() => setViewMode("list")}
                  >
                    List View
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${viewMode === "map" ? "btn-primary" : "btn-light"}`}
                    onClick={() => setViewMode("map")}
                  >
                    Map View
                  </button>
                </div>
              </div>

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
                <div className="d-flex flex-column gap-5">
                  <div className="card shadow-sm border-0">
                    <div className="card-body">
                      <div className="row g-4">
                        <div className="col-md-3">
                          <label className="form-label">Search</label>
                          <input
                            className="form-control form-control-solid"
                            value={mapFilters.search}
                            onChange={(e) => setMapFilters((prev) => ({ ...prev, search: e.target.value }))}
                            placeholder="Search properties"
                          />
                        </div>
                        <div className="col-md-2">
                          <label className="form-label">Status</label>
                          <select
                            className="form-select form-select-solid"
                            value={mapFilters.status}
                            onChange={(e) => setMapFilters((prev) => ({ ...prev, status: e.target.value }))}
                          >
                            <option value="">All</option>
                            <option value="Draft">Draft</option>
                            <option value="Pending Review">Pending Review</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Published">Published</option>
                            <option value="Archived">Archived</option>
                          </select>
                        </div>
                        <div className="col-md-2">
                          <label className="form-label">Suburb</label>
                          <input
                            className="form-control form-control-solid"
                            value={mapFilters.suburb}
                            onChange={(e) => setMapFilters((prev) => ({ ...prev, suburb: e.target.value }))}
                          />
                        </div>
                        <div className="col-md-2">
                          <label className="form-label">State</label>
                          <select className="form-select form-select-solid" value={mapFilters.state} onChange={(e) => setMapFilters((prev) => ({ ...prev, state: e.target.value }))}>
                            <option value="">All states</option>
                            {AUSTRALIAN_STATES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                          </select>
                        </div>
                        <div className="col-md-2">
                          <label className="form-label">Postcode</label>
                          <input
                            className="form-control form-control-solid"
                            value={mapFilters.postcode}
                            onChange={(e) => setMapFilters((prev) => ({ ...prev, postcode: e.target.value }))}
                          />
                        </div>
                        <div className="col-md-1 d-flex align-items-end">
                          <button
                            type="button"
                            className="btn btn-light w-100"
                            onClick={() =>
                              setMapFilters({
                                status: "",
                                suburb: "",
                                state: "",
                                postcode: "",
                                property_type_id: "",
                                search: "",
                              })
                            }
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                      <div className="text-muted fs-7 mt-3">
                        {mappedCount} mapped property markers, {mapProperties.length - mappedCount} missing coordinates.
                      </div>
                    </div>
                  </div>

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

      {reviewModal}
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
