import { createElement } from "react";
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
import BuilderDetailCatalogueSection from "./BuilderDetailCatalogueSection";
import { formatSubscriptionPrice, getSubscriptionPlanLabel } from "./subscriptionPrice";
import { OfficesCard, QuickActionsCard, RecentEnquiriesCard, SubscriptionCard } from "./OrganizationOverviewWidgets";

const getOrganizationId = (data: any) => String(data?.id ?? data?.organization_id ?? "");

const getRelatedFilters = (data: any, filters?: Record<string, unknown>) => ({
  ...(filters ?? {}),
  organization_id: getOrganizationId(data),
});

const isServiceOrganization = (data: any) =>
  data?.type?.slug === "trades-professionals" ||
  data?.business_type === "solo_trader" ||
  data?.type?.slug === "solo-traders";

const isBuyerAgentOrganization = (data: any) =>
  ["buyers-agent", "buyer-agents", "buyers-agents"].includes(data?.type?.slug) ||
  ["buyers_agent", "buyer_agent"].includes(data?.business_type);

const getOrganizationDisplayId = (data: any) =>
  getDisplayId(data);

const getVerificationStatus = (data: any) => {
  if (typeof data?.business_verification_status === "string" && data.business_verification_status.trim()) {
    return data.business_verification_status;
  }

  if (typeof data?.is_verified === "boolean") return data.is_verified ? "verified" : "pending";
  return "—";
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
    coverAccessor: (data) => {
      const url = data?.banner_url ?? data?.logo_url;
      return typeof url === "string" && url.trim() && !/example\.com/i.test(url) ? url : null;
    },
    eyebrowAccessor: (data) =>
      [data?.type?.name ?? "ORGANISATION", data?.business_type?.replace(/_/g, " "), data?.state]
        .filter(Boolean)
        .map((s) => String(s).toUpperCase())
        .join(" · "),
    badges: [
      {
        label: getVerificationStatus,
        color: getVerificationColor,
      },
    ],
  },
  tabs: [
    {
      id: "overview",
      label: "Overview",
      sections: [
        "org_kpis",
        "company_info",
        "org_offices",
        "org_enquiries",
        "org_subscription",
        "org_quick_actions",
        "organization_map",
      ],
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
      showIf: (data) => !isServiceOrganization(data) && !isBuyerAgentOrganization(data),
    },
    {
      id: "projects",
      label: "Projects",
      sections: ["builder_projects_review"],
      showIf: (data) => data?.type?.slug === "builders",
    },
    {
      id: "home_designs",
      label: "Home Designs",
      sections: ["builder_home_designs"],
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
    },
    {
      id: "home_design_packages",
      label: "Home Design Packages",
      sections: ["builder_home_design_packages"],
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
    },
    {
      id: "display_home",
      label: "Display Home",
      sections: ["builder_display_home"],
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
    },
    {
      id: "house_land_packages",
      label: "House & Land Packages",
      sections: ["builder_house_land_packages"],
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
    },
    {
      id: "enquiries",
      label: "Enquiries",
      sections: ["builder_enquiries"],
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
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
      id: "org_kpis",
      type: "kpis",
      title: "Business KPIs",
      items: [
        {
          label: "Account health",
          tone: "green",
          value: (data) => typeof data?.is_verified === "boolean" ? (data.is_verified ? "Verified" : "Pending") : "—",
          sublabel: (data) => typeof data?.is_verified === "boolean" ? (data.is_verified ? "Business verification complete" : "Awaiting verification") : "—",
        },
        {
          label: (data) => getSubscriptionPlanLabel(data?.subscription),
          tone: "teal",
          value: (data) => formatSubscriptionPrice(data?.subscription),
          sublabel: (data) => data?.subscription?.plan_name || "—",
        },
        {
          label: "Enquiries",
          tone: "blue",
          value: (data) => data?.enquiries_count ?? "—",
          sublabel: (data) => data?.enquiries_count == null ? "—" : "Last 30 days",
        },
        {
          label: "Open tickets",
          tone: "amber",
          value: (data) => data?.open_tickets_count ?? "—",
          sublabel: (data) => data?.open_tickets_count == null ? "—" : "Support history",
        },
      ],
    },
    {
      id: "company_info",
      type: "info",
      title: "Account summary",
      slot: "main",
      fields: [
        { label: "Business type", accessor: (data) => data?.type?.name ?? "—", colSpan: 6 },
        { label: "ABN", accessor: "abn", colSpan: 6 },
        { label: "Email", accessor: "contact_email", colSpan: 6 },
        { label: "Phone", accessor: "contact_phone", colSpan: 6 },
        { label: "Street address", accessor: "address", colSpan: 6 },
        {
          label: "Location",
          accessor: (data) => [data?.suburb, data?.state, data?.postcode].filter(Boolean).join(" ") || "—",
          colSpan: 6,
        },
        {
          label: "Member since",
          accessor: (data) => (data?.created_at ? new Date(data.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"),
          colSpan: 6,
        },
        { label: "Status", accessor: (data) => (data?.is_verified ? "Verified" : getVerificationStatus(data)), colSpan: 6 },
      ],
      footerFields: [
        { label: "Account owner", accessor: (data) => data?.owner?.name ?? data?.creator?.name ?? "—" },
        { label: "Next follow-up", accessor: (data) => data?.next_follow_up ?? "—" },
      ],
    },
    {
      id: "org_offices",
      type: "custom",
      bare: true,
      slot: "main",
      title: "Offices",
      component: ({ data, onTriggerAction }) => createElement(OfficesCard, { data, onTriggerAction }),
    },
    {
      id: "org_enquiries",
      type: "custom",
      bare: true,
      slot: "main",
      title: "Recent customer enquiries",
      component: ({ data, onSelectTab }) => createElement(RecentEnquiriesCard, { data, onSelectTab }),
    },
    {
      id: "org_subscription",
      type: "custom",
      bare: true,
      slot: "side",
      title: "Subscription",
      component: ({ data, onTriggerAction }) => createElement(SubscriptionCard, { data, onTriggerAction }),
    },
    {
      id: "org_quick_actions",
      type: "custom",
      bare: true,
      slot: "side",
      title: "Quick actions",
      component: ({ onSelectTab, onTriggerAction }) => createElement(QuickActionsCard, { onSelectTab, onTriggerAction }),
    },
    {
      id: "organization_map",
      type: "map",
      slot: "side",
      title: "Office location",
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
      showIf: (data) => !isServiceOrganization(data) && !isBuyerAgentOrganization(data),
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
    {
      id: "builder_home_designs",
      type: "custom",
      title: "Home Designs",
      gridColumnSpan: 12,
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
      component: (props) => createElement(BuilderDetailCatalogueSection, { ...props, kind: "home-designs" }),
    },
    {
      id: "builder_home_design_packages",
      type: "custom",
      title: "Home Design Packages",
      gridColumnSpan: 12,
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
      component: (props) => createElement(BuilderDetailCatalogueSection, { ...props, kind: "inclusion-packages" }),
    },
    {
      id: "builder_display_home",
      type: "custom",
      title: "Display Home",
      gridColumnSpan: 12,
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
      component: (props) => createElement(BuilderDetailCatalogueSection, { ...props, kind: "display-homes" }),
    },
    {
      id: "builder_house_land_packages",
      type: "custom",
      title: "House & Land Packages",
      gridColumnSpan: 12,
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
      component: (props) => createElement(BuilderDetailCatalogueSection, { ...props, kind: "house-land-packages" }),
    },
    {
      id: "builder_enquiries",
      type: "custom",
      title: "Builder Enquiries",
      gridColumnSpan: 12,
      showIf: (data) => data?.type?.slug === "builders" && getPortalBase() === "/super-admin",
      component: (props) => createElement(BuilderDetailCatalogueSection, { ...props, kind: "builder-enquiries" }),
    },
  ],
};
