import { listingSummaries } from "../../../modules/apps/shared_table/listingSummaries";
import type { DetailConfig } from "../../../modules/apps/shared_detail/core/DetailTypes";
import { fetchStaff } from "../staff/staff.slice";
import { staffConfig } from "../staff/staff.config";
import { fetchPropertyList } from "../properties/property.slice";
import { propertyListConfig } from "../properties/property.config";
import { fetchServiceList } from "../service/service_service_list.slice";
import { serviceListConfig } from "../service/service_list.config";
import { store, type RootState } from "../../store";
import { getDisplayId } from "../../utils/displayId";
import BuilderProjectsReviewSection from "./BuilderProjectsReviewSection";

const getOrganizationId = (data: any) => String(data?.id ?? data?.organization_id ?? "");

const getRelatedFilters = (data: any, filters?: Record<string, unknown>) => ({
  ...(filters ?? {}),
  organization_id: getOrganizationId(data),
});

const isServiceOrganization = (data: any) =>
  data?.type?.slug === "trades-professionals" ||
  data?.business_type === "solo_trader" ||
  data?.type?.slug === "solo-traders";

const getOrganizationSubtitle = (data: any) =>
  data?.type?.name ?? data?.business_type ?? data?.slug ?? "Organization";

const getOrganizationDisplayId = (data: any) =>
  getDisplayId(data);

const getVerificationStatus = (data: any) => {
  if (typeof data?.business_verification_status === "string" && data.business_verification_status.trim()) {
    return data.business_verification_status;
  }

  return data?.is_verified ? "verified" : "pending";
};

const getVerificationColor = (data: any) => {
  const status = getVerificationStatus(data);

  if (status === "verified" || status === "active") {
    return "success";
  }

  if (status === "rejected" || status === "blocked") {
    return "danger";
  }

  return "warning";
};

const getPropertyMetric = (data: any) =>
  data?.property_count ?? data?.properties_count ?? data?.properties?.length ?? 0;

const getStaffMetric = (data: any) =>
  data?.staff_count ?? data?.staff_members_count ?? data?.staff?.length ?? 0;

const getServiceMetric = (data: any) =>
  data?.service_count ?? data?.services_count ?? data?.services?.length ?? 0;

const getPortalBase = () =>
  typeof window !== "undefined" && window.location.pathname.startsWith("/super-admin")
    ? "/super-admin"
    : "/admin";

const navigateInsidePortal = (path: string) => {
  if (typeof window === "undefined") {
    return;
  }

  // Keep the SPA session alive. Using window.location.href here caused a
  // complete reload and re-ran auth bootstrap when reviewing a property.
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
};

export const organizationDetailConfig: DetailConfig<any> = {
  header: {
    titleAccessor: "name",
    idAccessor: getOrganizationDisplayId,
    coverAccessor: (data) => data?.banner_url ?? data?.logo_url ?? null,
    eyebrowAccessor: (data) =>
      [data?.type?.name ?? "ORGANISATION", data?.business_type?.replace(/_/g, " "), data?.state]
        .filter(Boolean)
        .map((s) => String(s).toUpperCase())
        .join(" · "),
    subtitleAccessor: getOrganizationSubtitle,
    badges: [
      {
        label: getVerificationStatus,
        color: getVerificationColor,
      },
    ],
    metrics: [
      {
        label: "Staff Members",
        valueAccessor: getStaffMetric,
      },
      {
        label: (data) => (isServiceOrganization(data) ? "Total Services" : "Total Properties"),
        valueAccessor: (data) => (isServiceOrganization(data) ? getServiceMetric(data) : getPropertyMetric(data)),
      },
    ],
  },
  tabs: [
    {
      id: "overview",
      label: "Overview",
      sections: ["company_info", "organization_map"],
    },
    {
      id: "staff",
      label: "Staff",
      sections: ["staff_members"],
    },
    {
      id: "properties",
      label: "Properties",
      sections: ["properties_table"],
      showIf: (data) => !isServiceOrganization(data),
    },
    {
      id: "projects",
      label: "Projects",
      sections: ["builder_projects_review"],
      showIf: (data) => data?.type?.slug === "builders",
    },
    {
      id: "services",
      label: "Services",
      sections: ["services_table"],
      showIf: (data) => isServiceOrganization(data),
    },
  ],
  sections: [
    {
      id: "company_info",
      type: "info",
      title: "Company Information",
      gridColumnSpan: 8,
      fields: [
        { label: "Company Name", accessor: "name", colSpan: 6 },
        { label: "ID", accessor: getOrganizationDisplayId, colSpan: 6 },
        {
          label: "Category",
          accessor: (data) => data?.type?.name ?? "—",
          colSpan: 6,
        },
        { label: "Email", accessor: "contact_email", colSpan: 6 },
        { label: "Phone", accessor: "contact_phone", colSpan: 6 },
        { label: "ABN", accessor: "abn", colSpan: 6 },
        { label: "ACN", accessor: "acn", colSpan: 6 },
        { label: "Address", accessor: "address", colSpan: 6 },
        { label: "State", accessor: "state", colSpan: 3 },
        { label: "Postcode", accessor: "postcode", colSpan: 3 },
        { label: "Website", accessor: "website", colSpan: 6 },
        { label: "Slug", accessor: "slug", colSpan: 6 },
        {
          label: "Service Areas",
          accessor: (data) => Array.isArray(data?.service_areas) && data.service_areas.length ? data.service_areas.join(", ") : null,
          colSpan: 12,
        },
        { label: "Description", accessor: "description", colSpan: 12 },
      ],
    },
    {
      id: "organization_map",
      type: "map",
      title: "Location Map",
      gridColumnSpan: 4,
      latAccessor: "latitude",
      lngAccessor: "longitude",
    },
    {
      id: "staff_members",
      listingSummary: (data) => {
        const id = getOrganizationId(data);
        return id && getPortalBase() === "/super-admin"
          ? { ...listingSummaries.staff, endpoint: `/super-admin/organizations/${encodeURIComponent(id)}/staff` }
          : undefined;
      },
      type: "table",
      title: "Staff Members",
      gridColumnSpan: 12,
      fetchFn: (params, data) => {
        const organizationId = getOrganizationId(data);

        if (!organizationId) {
          return;
        }

        void store.dispatch(
          fetchStaff({
            ...params,
            filters: getRelatedFilters(data, params.filters),
            organizationId,
          } as any)
        );
      },
      dataSelector: (state: RootState) => state.staff.data,
      totalSelector: (state: RootState) => state.staff.total,
      columns: staffConfig.columns,
      enableRowClick: true,
      getRowLink: (row) =>
        getPortalBase() === "/super-admin"
          ? `/super-admin/staff/${getDisplayId(row)}`
          : `/admin/users/${getDisplayId(row)}`,
    },
    {
      id: "properties_table",
      listingSummary: (data) => {
        const id = getOrganizationId(data);
        return id && getPortalBase() === "/super-admin"
          ? { ...listingSummaries.property, endpoint: `/super-admin/organizations/${encodeURIComponent(id)}/properties` }
          : undefined;
      },
      type: "table",
      title: "Properties",
      gridColumnSpan: 12,
      showIf: (data) => !isServiceOrganization(data),
      fetchFn: (params, data) => {
        const organizationId = getOrganizationId(data);

        if (!organizationId) {
          return;
        }

        void store.dispatch(
          fetchPropertyList({
            ...params,
            filters: getRelatedFilters(data, params.filters),
            organizationId,
          } as any)
        );
      },
      dataSelector: (state: RootState) => state.propertyList.data,
      totalSelector: (state: RootState) => state.propertyList.total,
      columns: propertyListConfig.columns,
      enableRowClick: true,
      rowActions: [
        {
          label: "Review",
          permission: "property.view",
          onClick: (row) => {
            const scopeBase = getPortalBase();
            const propertyId = getDisplayId(row);

            if (!propertyId) {
              return;
            }

            if (propertyId && propertyId !== "—") {
              navigateInsidePortal(`${scopeBase}/property-management/${encodeURIComponent(propertyId)}`);
            }
          },
        },
      ],
      getRowLink: (row) =>
        getPortalBase() === "/super-admin"
          ? `/super-admin/property-management/${encodeURIComponent(getDisplayId(row))}`
          : `/admin/property-management/${encodeURIComponent(getDisplayId(row))}`,
    },
    {
      id: "services_table",
      listingSummary: (data) => {
        const id = getOrganizationId(data);
        return id && getPortalBase() === "/super-admin"
          ? { ...listingSummaries.services, endpoint: `/super-admin/organizations/${encodeURIComponent(id)}/services` }
          : undefined;
      },
      type: "table",
      title: "Services",
      gridColumnSpan: 12,
      showIf: (data) => isServiceOrganization(data),
      fetchFn: (params, data) => {
        const organizationId = getOrganizationId(data);

        if (!organizationId) {
          return;
        }

        void store.dispatch(
          fetchServiceList({
            ...params,
            filters: getRelatedFilters(data, params.filters),
            organizationId,
          } as any)
        );
      },
      dataSelector: (state: RootState) => state.services.data,
      totalSelector: (state: RootState) => state.services.total,
      columns: serviceListConfig.columns,
      enableRowClick: true,
      getRowLink: (row) =>
        getPortalBase() === "/super-admin" ? `/super-admin/services/${row.id}` : `/admin/services/${row.id}`,
    },
    {
      id: "builder_projects_review",
      type: "custom",
      title: "Builder Projects",
      gridColumnSpan: 12,
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
      component: BuilderProjectsReviewSection,
    },
  ],
};
