import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Route, Routes, useLocation } from "react-router-dom";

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

const InquiryList = ({ rowActions, pricingOnly = false, auctionOnly = false, serviceOnly = false, agentOnly = false }: { rowActions?: any[]; pricingOnly?: boolean; auctionOnly?: boolean; serviceOnly?: boolean; agentOnly?: boolean }) => {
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
    const withSource = (p: QueryParams) => source
        ? { ...p, filters: { ...p.filters, lead_source: source } }
        : p;
    const { params, handleParamsChange } = useEntityTable(
        (p) => dispatch(fetchInquiries(withSource(p))), undefined, source,
    );

    return (
        <Content>
            <PageHeader
                title={inquiryTitle}
                subtitle="Manage enquiries submitted from the website"
            />
            {!pricingOnly && <div className="d-flex gap-3 mb-5 border-bottom pb-3">
                {isSuperAdmin ? <Link className={!auctionOnly && !serviceOnly && !agentOnly ? "fw-bold text-primary" : "text-muted"} to={`${portalBase}/inquiry`}>All enquiries</Link> : (hasModule("property_management") || hasModule("builder_management")) ? <Link className={!auctionOnly && !serviceOnly && !agentOnly ? "fw-bold text-primary" : "text-muted"} to={`${portalBase}/inquiry`}>Real Estate enquiries</Link> : null}
                {(isSuperAdmin || hasModule("property_management") || hasModule("builder_management")) && <Link className={auctionOnly ? "fw-bold text-primary" : "text-muted"} to={`${portalBase}/auction-inquiries`}>Auction enquiries</Link>}
                {(isSuperAdmin || hasModule("service_management")) && <Link className={serviceOnly ? "fw-bold text-primary" : "text-muted"} to={`${portalBase}/service-inquiries`}>Service enquiries</Link>}
                {(isSuperAdmin || hasModule("buyer_management")) && <Link className={agentOnly ? "fw-bold text-primary" : "text-muted"} to={`${portalBase}/agent-inquiries`}>Buyer agent enquiries</Link>}
            </div>}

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
    const { isSuperAdmin } = useRoleAccess();
    const [selectedInquiry, setSelectedInquiry] = useState<any | null>(null);
    const [statusInquiry, setStatusInquiry] = useState<any | null>(null);
    const rowActions = isSuperAdmin ? [{ label: "Create Checkout Link", permission: "plan.update", onClick: (row: any) => { setSelectedInquiry(row); } }, { label: "Change Status", permission: "plan.update", onClick: (row: any) => { setStatusInquiry(row); } }] : undefined;
    return (
        <><Routes><Route index element={<InquiryList rowActions={rowActions} pricingOnly={pricingOnly} auctionOnly={auctionOnly} serviceOnly={serviceOnly} agentOnly={agentOnly} />} /><Route path=":id" element={<GenericDetailPage rowActions={rowActions} />} /></Routes>{selectedInquiry && <CheckoutLinkModal inquiry={selectedInquiry} onClose={() => setSelectedInquiry(null)} />}{statusInquiry && <InquiryStatusModal inquiry={statusInquiry} onClose={() => setStatusInquiry(null)} />}</>
    );
}
