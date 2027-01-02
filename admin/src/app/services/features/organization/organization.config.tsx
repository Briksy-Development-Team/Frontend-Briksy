// organization.config.tsx  <- rename from orgrColumns.ts for clarity

import type { Column } from "../../../modules/apps/shared_table/entity-list/EntityList";
import type { Organization } from "./organization.types";
import { formatDateTime } from "../../utils/dateFormat";
import { getDisplayId } from "../../utils/displayId";

const safeDate = (value: unknown) =>
  typeof value === "string" ? formatDateTime(value) : "—";

export const organizationConfig = {
  columns: [
    {
      Header: "ID",
      accessor: "display_id",
      sortable: true,
      alwaysVisible: true,
      Cell: ({ row, value }: { row: any; value: any }) => value || getDisplayId(row),
    },
    {
      Header: "Organization",
      accessor: "name",
      sortable: true,
      Cell: ({ value }) => (value ? String(value) : "—"),
    },
    {
      Header: "Verification",
      accessor: "business_verification_status",
      Cell: ({ row, value }) => ["trades-professionals", "builders"].includes(String(row?.type?.slug ?? ""))
        ? (row?.abn_verified ? "verified" : "not verified")
        : (value ? String(value) : "pending"),
    },
    {
      Header: "Category",
      accessor: "type",
      Cell: ({ value }) => (value as Organization["type"])?.name ?? "—",
    },
    {
      Header: "Pending Projects",
      accessor: "pending_builder_projects_count",
      sortable: true,
      Cell: ({ value }) => (
        <span className={`badge ${(Number(value) || 0) > 0 ? "badge-light-warning" : "badge-light-secondary"}`}>
          {Number(value) || 0}
        </span>
      ),
    },
    {
      Header: "Pending Properties",
      accessor: "pending_properties_count",
      sortable: true,
      Cell: ({ value }) => (
        <span className={`badge ${(Number(value) || 0) > 0 ? "badge-light-warning" : "badge-light-secondary"}`}>
          {Number(value) || 0}
        </span>
      ),
    },
    {
      Header: "ABN",
      accessor: "abn",
      sortable: true,
      Cell: ({ row, value }) => {
        const abn = value ? `ABN: ${String(value)}` : null;
        const acn = row?.acn ? `ACN: ${String(row.acn)}` : null;

        return (
          <div className="d-flex flex-column">
            <span>{abn ?? "—"}</span>
            {acn && <span className="text-muted fs-7">{acn}</span>}
          </div>
        );
      },
    },
    {
      Header: "Email",
      accessor: "contact_email",
      sortable: true,
      Cell: ({ value }) => (value ? String(value) : "—"),
    },
    {
      Header: "Phone",
      accessor: "contact_phone",
      Cell: ({ value }) => (value ? String(value) : "—"),
    },
    {
      Header: "Plan",
      accessor: "plan_name",
      Cell: ({ value }) => (value ? String(value) : "No plan yet"),
    },
    {
      Header: "Member Since",
      accessor: "member_since",
      sortable: true,
      Cell: ({ value }) => safeDate(value),
    },
  ] satisfies Column<Organization>[],

  filters: [
    {
      key: "business_verification_status",
      label: "Verification Status",
      type: "select",
      options: ["pending", "verified", "rejected"],
    },
    {
      key: "created_at",
      label: "Created Date",
      type: "dateRange",
    },
    {
      key: "review_status",
      label: "Review Status",
      type: "select",
      options: [
        { label: "Pending properties", value: "pending_properties" },
        { label: "Pending projects", value: "pending_projects" },
        { label: "Any pending review", value: "pending_any" },
      ],
    },
  ],

  addAction: null, // null = no Add button for this module

  rowActions: [], // [] = no Edit/Delete for view-only modules
};
