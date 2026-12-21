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

    const tabs = !pricingOnly
        ? [
              isSuperAdmin
                  ? { label: "All enquiries", to: `${portalBase}/inquiry`, active: !auctionOnly && !serviceOnly && !agentOnly, dot: "#342511" }
                  : (hasModule("property_management") || hasModule("builder_management"))
                  ? { label: "Real Estate enquiries", to: `${portalBase}/inquiry`, active: !auctionOnly && !serviceOnly && !agentOnly, dot: "#342511" }
                  : null,
              (isSuperAdmin || hasModule("property_management") || hasModule("builder_management"))
                  ? { label: "Auction enquiries", to: `${portalBase}/auction-inquiries`, active: auctionOnly, dot: "#B4690E" }
                  : null,
              (isSuperAdmin || hasModule("service_management"))
                  ? { label: "Service enquiries", to: `${portalBase}/service-inquiries`, active: serviceOnly, dot: "#1D5FA7" }
                  : null,
              (isSuperAdmin || hasModule("buyer_management"))
                  ? { label: "Buyer agent enquiries", to: `${portalBase}/agent-inquiries`, active: agentOnly, dot: "#1F7A4D" }
                  : null,
          ].filter((t): t is NonNullable<typeof t> => Boolean(t))
        : [];

    return (
        <Content>
            <PageHeader
                title={inquiryTitle}
                subtitle="Manage enquiries submitted from the website"
            />
            {tabs.length > 0 && (
                <div className="briksy-tab-bar">
                    {tabs.map((tab) => (
                        <Link
                            key={tab.to}
                            to={tab.to}
                            className={`briksy-tab-item${tab.active ? " is-active" : ""}`}
                        >
                            <span className="briksy-dot" style={{ backgroundColor: tab.active ? "#ffffff" : tab.dot }} />
                            <span>{tab.label}</span>
                        </Link>
                    ))}
                </div>
            )}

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
    const [refreshKey, setRefreshKey] = useState(0);
    const rowActions = isSuperAdmin ? [{ label: "Create Checkout Link", permission: "plan.update", onClick: (row: any) => { setSelectedInquiry(row); } }, { label: "Change Status", permission: "plan.update", onClick: (row: any) => { setStatusInquiry(row); } }] : undefined;
    return (
        <><Routes><Route index element={<InquiryList rowActions={rowActions} pricingOnly={pricingOnly} auctionOnly={auctionOnly} serviceOnly={serviceOnly} agentOnly={agentOnly} />} /><Route path=":id" element={<GenericDetailPage rowActions={rowActions} refreshKey={refreshKey} />} /></Routes>{selectedInquiry && <CheckoutLinkModal inquiry={selectedInquiry} onClose={() => setSelectedInquiry(null)} />}{statusInquiry && <InquiryStatusModal inquiry={statusInquiry} onUpdated={() => setRefreshKey((k) => k + 1)} onClose={() => setStatusInquiry(null)} />}</>
    );
}
