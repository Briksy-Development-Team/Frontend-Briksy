import { listingSummaries } from "../../../modules/apps/shared_table/listingSummaries";
import { fetchInquiries } from "../inquiries/inquiry.slice";
import { store, type RootState } from "../../store";
import type { DetailConfig } from "../../../modules/apps/shared_detail/core/DetailTypes";
import type { Seeker } from "./seeker.types";
import { formatDateTime } from "../../utils/dateFormat";
import { getDisplayId } from "../../utils/displayId";

const safeDate = (value: unknown) =>
  typeof value === "string" ? formatDateTime(value) : "—";

export const seekerDetailConfig: DetailConfig<Seeker> = {
  header: {
    titleAccessor: "name",
    subtitleAccessor: "email",
    avatarAccessor: "display_name", // We don't have an avatar URL in Seeker type, fallback to initials
    badges: [
      {
        label: () => "End User",
        color: "primary",
      },
      {
        label: (data) => (data.email_verified_at ? "Verified" : "Unverified"),
        color: (data) => (data.email_verified_at ? "success" : "warning"),
      },
    ],
    metrics: [
      {
        label: "Registered",
        valueAccessor: (data) => safeDate(data.created_at),
      },
      {
        label: "Phone",
        valueAccessor: (data) => data.mobile_number || "N/A",
      },
    ],
  },
  tabs: [
    {
      id: "overview",
      label: "Overview",
      sections: ["personal_info"],
    },
    {
      id: "inquiries",
      label: "Property Enquiries",
      sections: ["property_inquiries"],
    },
    {
      id: "activity",
      label: "Activity",
      sections: ["recent_activity"],
    },
    {
      id: "emails",
      label: "Email History",
      sections: ["email_history"],
    },
    {
      id: "notes",
      label: "Notes",
      sections: ["admin_notes"],
    },
  ],
  sections: [
    {
      id: "personal_info",
      type: "info",
      title: "Personal Information",
      gridColumnSpan: 12,
      fields: [
        { label: "ID", accessor: (data) => getDisplayId(data), colSpan: 6 },
        { label: "Full Name", accessor: "name", colSpan: 6 },
        { label: "Display Name", accessor: "display_name", colSpan: 6 },
        { label: "Email Address", accessor: "email", colSpan: 6 },
        { label: "Mobile Number", accessor: "mobile_number", colSpan: 6 },
        { label: "Organization ID", accessor: "organization_id", colSpan: 6 },
        { 
          label: "Roles", 
          accessor: (data) => data.roles?.join(", ") || "None", 
          colSpan: 6 
        },
      ],
    },
    {
      id: "recent_activity",
      type: "timeline",
      title: "Activity Timeline",
      gridColumnSpan: 12,
    },
    {
      id: "property_inquiries",
      type: "table",
      title: "Related Enquiries",
      listingSummary: (data) => data?.id && window.location.pathname.startsWith("/super-admin/")
        ? listingSummaries.inquiries
        : undefined,
      scopeFilters: (data) => ({ user_id: data?.id }),
      fetchFn: (params, data) => {
        if (data?.id && window.location.pathname.startsWith("/super-admin/")) {
          void store.dispatch(fetchInquiries(params));
        }
      },
      dataSelector: (state: RootState, data: any) => window.location.pathname.startsWith("/super-admin/")
        ? state.inquiries.data
        : data?.inquiries ?? [],
      totalSelector: (state: RootState, data: any) => window.location.pathname.startsWith("/super-admin/")
        ? state.inquiries.total
        : data?.inquiries?.length ?? 0,
      columns: [
        { Header: "Reference", accessor: "reference_no" },
        { Header: "Subject", accessor: "subject" },
        { Header: "Property", accessor: "property_title" },
        { Header: "Organization", accessor: "organization_name" },
        { Header: "Status", accessor: "status" },
        { Header: "Created", accessor: "created_at" },
      ],
    },
    {
      id: "email_history",
      type: "emails",
      title: "Emails",
    },
    {
      id: "admin_notes",
      type: "notes",
      title: "Internal Notes",
    },
  ],
};
