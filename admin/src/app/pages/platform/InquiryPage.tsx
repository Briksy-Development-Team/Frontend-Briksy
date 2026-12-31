import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Route, Routes, useLocation } from "react-router-dom";

import type { RootState, AppDispatch } from "../../services/store";
import { useEntityTable } from "../../modules/apps/shared_table/hooks/useEntityTable";
import { EntityList, type QueryParams } from "../../modules/apps/shared_table/entity-list/EntityList";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { Content } from "../../../_metronic/layout/components/content";
import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage";
import { getRolePortalBaseRoute, useModuleAccess, useRoleAccess } from "../../modules/auth";
import { getDisplayId } from "../../services/utils/displayId";
import { fetchInquiries } from "../../services/features/inquiries/inquiry.slice";
import { inquiryConfig } from "../../services/features/inquiries/inquiry.config";
import { CheckoutLinkModal } from "./CheckoutLinkModal";
import { InquiryStatusModal } from "./InquiryStatusModal";
import { InquiryNoteModal } from "./InquiryNoteModal";

const InquiryList = ({ rowActions, pricingOnly = false, auctionOnly = false, serviceOnly = false, agentOnly = false, view = "all", refreshKey = 0 }: { rowActions?: any[]; pricingOnly?: boolean; auctionOnly?: boolean; serviceOnly?: boolean; agentOnly?: boolean; view?: string; refreshKey?: number }) => {
    const dispatch = useDispatch<AppDispatch>();

    const { isSuperAdmin } = useRoleAccess();
    const { hasModule } = useModuleAccess();
    const inquiryTitle = auctionOnly
        ? "Auction enquiries"
        : pricingOnly
        ? "Pricing enquiries"
        : serviceOnly
        ? "Service enquiries"
        : agentOnly
        ? "Buyer agent enquiries"
        : !isSuperAdmin && (hasModule("property_management") || hasModule("builder_management"))
        ? "Real Estate enquiries"
        : !isSuperAdmin && hasModule("builder_management")
        ? "Home Design enquiries"
        : !isSuperAdmin && hasModule("service_management")
            ? "Service Enquiries"
            : "Property Enquiries";

    const portalBase = getRolePortalBaseRoute(
        isSuperAdmin ? ["super_admin"] : ["admin"],
    );

    const {
        data,
        total,
    } = useSelector((s: RootState) => s.inquiries);

    // Keep the property page focused on property enquiries. Auction enquiries
    // have their own view, while builder/home-design enquiries use the
    // dedicated builder-enquiries page.
    const propertyOnly = !isSuperAdmin && !pricingOnly && !auctionOnly && !serviceOnly && !agentOnly && (hasModule("property_management") || hasModule("builder_management"));
    const source = pricingOnly ? "pricing" : auctionOnly ? "auction_registration" : serviceOnly ? "service_profile" : agentOnly ? "agent_profile" : propertyOnly ? "property_listing" : undefined;
    const viewFilters = view === "urgent"
        ? { is_urgent: "1" }
        : view === "pending"
        ? { status: "new" }
        : view === "responded"
        ? { status: "contacted,in_discussion,checkout_sent,payment_pending,paid,closed,expired" }
        : {};
    const withSource = (p: QueryParams) => ({
        ...p,
        filters: { ...p.filters, ...viewFilters, ...(source ? { lead_source: source } : {}) },
    });
    const { params, handleParamsChange } = useEntityTable(
        (p) => dispatch(fetchInquiries(withSource(p))), undefined, `${source ?? "all"}-${refreshKey}`,
    );

    return (
        <Content>
            <PageHeader
                title={inquiryTitle}
                subtitle="Manage enquiries submitted from the website"
            />
            <EntityList
                listingSummary={isSuperAdmin ? listingSummaries.inquiries : undefined}
                entityName="inquiries"
                data={data}
                total={total}
                params={withSource(params)}
                onParamsChange={handleParamsChange}
                columns={pricingOnly
                    ? inquiryConfig.pricingColumns
                    : !isSuperAdmin && hasModule("builder_management")
                    ? inquiryConfig.builderColumns
                    : serviceOnly || agentOnly || (!isSuperAdmin && hasModule("service_management"))
                        ? inquiryConfig.serviceColumns
                    : inquiryConfig.columns}
                filtersConfig={source ? inquiryConfig.filters.filter(({ key }) => key !== "lead_source") : inquiryConfig.filters}
                getRowLink={(row) => `${portalBase}/${auctionOnly ? "auction-inquiries" : serviceOnly ? "service-inquiries" : agentOnly ? "agent-inquiries" : pricingOnly ? "pricing-inquiries" : "inquiry"}/${getDisplayId(row)}`}
                enableRowClick
                rowActions={rowActions}
            />
        </Content>
    );
};

export default function InquiryPage() {
    const location = useLocation();
    const pricingOnly = location.pathname.includes("pricing-inquiries");
    const auctionOnly = location.pathname.includes("auction-inquiries");
    const serviceOnly = location.pathname.includes("service-inquiries");
    const agentOnly = location.pathname.includes("agent-inquiries");
    const view = new URLSearchParams(location.search).get("view") ?? "all";
    const { isSuperAdmin } = useRoleAccess();
    const [selectedInquiry, setSelectedInquiry] = useState<any | null>(null);
    const [statusInquiry, setStatusInquiry] = useState<any | null>(null);
    const [noteInquiry, setNoteInquiry] = useState<any | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const rowActions = [{ label: "Add Note", onClick: (row: any) => { setNoteInquiry(row); } }, ...(isSuperAdmin ? [{ label: "Create Checkout Link", permission: "plan.update", onClick: (row: any) => { setSelectedInquiry(row); } }, { label: "Change Status", permission: "plan.update", onClick: (row: any) => { setStatusInquiry(row); } }] : [])];
    return (
        <><Routes><Route index element={<InquiryList rowActions={rowActions} pricingOnly={pricingOnly} auctionOnly={auctionOnly} serviceOnly={serviceOnly} agentOnly={agentOnly} view={view} refreshKey={refreshKey} />} /><Route path=":id" element={<GenericDetailPage rowActions={rowActions} refreshKey={refreshKey} />} /></Routes>{selectedInquiry && <CheckoutLinkModal inquiry={selectedInquiry} onClose={() => setSelectedInquiry(null)} />}{statusInquiry && <InquiryStatusModal inquiry={statusInquiry} onClose={() => setStatusInquiry(null)} onUpdated={() => setRefreshKey((current) => current + 1)} />}{noteInquiry && <InquiryNoteModal inquiry={noteInquiry} onClose={() => setNoteInquiry(null)} onAdded={(note) => { setNoteInquiry((current: any) => current ? { ...current, notes: [note, ...(current.notes ?? [])] } : current); }} />}</>
    );
}
