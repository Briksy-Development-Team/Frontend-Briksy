import type { DetailConfig } from "../../../modules/apps/shared_detail/core/DetailTypes";
import { getDisplayId } from "../../utils/displayId";

export const staffDetailConfig: DetailConfig<any> = {
  header: {
    titleAccessor: "name",
    subtitleAccessor: "email",
    badges: [
      {
        label: "Staff",
        color: "primary",
      },
      {
        label: (data) => data.status === "inactive" ? "Inactive" : data.email_verified_at ? "Active" : "Email Verification Pending",
        color: (data) => data.status === "inactive" ? "danger" : data.email_verified_at ? "success" : "warning",
      },
    ],
    metrics: [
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
      id: "permissions",
      label: "Permissions",
      sections: ["roles_permissions"],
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
  ],
  sections: [
    {
      id: "personal_info",
      type: "info",
      title: "Staff Information",
      gridColumnSpan: 12,
      fields: [
        { label: "ID", accessor: (data) => getDisplayId(data), colSpan: 6 },
        { label: "Full Name", accessor: "name", colSpan: 6 },
        { label: "Email", accessor: "email", colSpan: 6 },
        { label: "Mobile Number", accessor: "mobile_number", colSpan: 6 },
        { label: "Organization ID", accessor: "organization_id", colSpan: 6 },
      ],
    },
    {
      id: "recent_activity",
      type: "timeline",
      title: "Activity Timeline",
      gridColumnSpan: 12,
    },
    {
      id: "roles_permissions",
      type: "info",
      title: "Roles & Permissions",
      gridColumnSpan: 12,
      fields: [
        { 
          label: "Assigned Roles", 
          accessor: (data) => data.roles?.join(", ") || "None", 
          colSpan: 12 
        },
      ],
    },
    {
      id: "email_history",
      type: "emails",
      title: "Email History",
    },
  ],
};
