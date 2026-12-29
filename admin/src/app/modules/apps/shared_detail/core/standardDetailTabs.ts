import type { TableSectionConfig } from "./DetailTypes";
import { listingSummaries } from "../../shared_table/listingSummaries";
import { fetchInquiries } from "../../../../services/features/inquiries/inquiry.slice";
import { inquiryConfig } from "../../../../services/features/inquiries/inquiry.config";
import { store, type RootState } from "../../../../services/store";

export type StandardTabDef = {
  id: string;
  label: string;
  aliases: string[];
};

// ponytail: Shared default detail tabs appended when missing; replace empty-tab card with real sections later.
export const STANDARD_TABS: StandardTabDef[] = [
  { id: "billing", label: "Billing", aliases: ["billing"] },
  { id: "enquiries", label: "Enquiries", aliases: ["enquiries", "inquiries", "enquir"] },
  { id: "emails", label: "Emails", aliases: ["emails", "email"] },
  { id: "support", label: "Support", aliases: ["support"] },
  { id: "activity", label: "Activity", aliases: ["activity"] },
  { id: "notes", label: "Notes", aliases: ["notes", "note"] },
  { id: "profile_fields", label: "Profile fields", aliases: ["profile_fields", "profile field"] },
];

export const sharedEnquiriesSection: TableSectionConfig<Record<string, unknown>> = {
  id: "shared_enquiries",
  type: "table",
  title: "Related Enquiries",
  gridColumnSpan: 12,
  listingSummary: (rec) =>
    rec?.id && window.location.pathname.startsWith("/super-admin/") ? listingSummaries.inquiries : undefined,
  scopeFilters: (rec) => {
    if (!rec?.id) return {};
    if ("abn" in rec || "business_type" in rec) return { organization_id: rec.id };
    if ("organization_id" in rec && rec.organization_id && !("price" in rec)) {
      return { organization_id: rec.organization_id };
    }
    if ("email" in rec && "mobile_number" in rec) return { user_id: rec.id };
    return {};
  },
  fetchFn: (params, rec) => {
    if (!rec?.id) return;
    void store.dispatch(fetchInquiries(params));
  },
  dataSelector: (state: RootState) => state.inquiries.data,
  totalSelector: (state: RootState) => state.inquiries.total,
  columns: inquiryConfig.columns,
};
