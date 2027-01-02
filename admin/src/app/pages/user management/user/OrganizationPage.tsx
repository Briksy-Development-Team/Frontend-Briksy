import { listingSummaries } from "../../../modules/apps/shared_table/listingSummaries";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchOrganization } from "../../../services/features/organization/organization.slice";
import { organizationConfig } from "../../../services/features/organization/organization.config";
import { RootState, AppDispatch } from "../../../services/store";
import { useEntityTable } from "../../../modules/apps/shared_table/hooks/useEntityTable";
import { EntityList } from "../../../modules/apps/shared_table/entity-list/EntityList";
import type { RowAction } from "../../../modules/apps/shared_table/entity-list/table/EntityTable";
import { PageHeader } from "../../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { Content } from "../../../../_metronic/layout/components/content";
import { useRoleAccess } from "../../../modules/auth";
import { getRolePortalBaseRoute } from "../../../modules/auth/core/roleRoutes";
import type { Organization } from "../../../services/features/organization/organization.types";

type OrganizationPageProps = {
    rowActions?: RowAction<Organization>[];
    title?: string;
    subtitle?: string;
    typeSlugs?: string[];
    businessTypes?: Array<"organisation" | "company" | "solo_trader">;
    addonFeature?: string;
    planFamily?: string;
    activeSubscriptionOnly?: boolean;
};

const OrganizationPage = ({
    rowActions: externalRowActions,
    title,
    subtitle,
    typeSlugs,
    businessTypes,
    addonFeature,
    planFamily,
    activeSubscriptionOnly,
}: OrganizationPageProps) => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const location = useLocation();
    const { isSuperAdmin } = useRoleAccess();
    const portalBase = getRolePortalBaseRoute(isSuperAdmin ? ['super_admin'] : ['admin']);
    const resolveOrganizationId = (row: Organization) =>
        row.display_id ?? row.generated_id ?? row.id;
    const [listReady, setListReady] = useState(false);
    const resolvedTitle = title ?? "Organisations";
    const resolvedSubtitle = subtitle ?? "All registered organisations and companies";
    const resolvedTypeSlugs = typeSlugs ?? [];
    const { data, total, error, loading } = useSelector((s: RootState) => s.organization);

    const fetchStarted = useRef(false);
    const lastList = useRef({ data, total });

    useEffect(() => {
        setListReady(false);
    }, [location.pathname]);

    // The skeleton is for the first load only. Replacing the list on every
    // search would remove the search box while the user is typing in it.
    useEffect(() => {
        if (loading) {
            fetchStarted.current = true;
        } else if (fetchStarted.current) {
            lastList.current = { data, total };
            setListReady(true);
        }
    }, [loading, data, total]);

    const baseFilters: Record<string, unknown> = {
        // Without an explicit list every business type is shown, sole traders included.
        ...(businessTypes?.length ? { business_type: businessTypes } : {}),
        ...(resolvedTypeSlugs.length ? { type_slug: resolvedTypeSlugs } : {}),
        ...(addonFeature ? { addon_feature: addonFeature } : {}),
        ...(planFamily ? { plan_family: planFamily } : {}),
        ...(activeSubscriptionOnly ? { active_subscription: "1" } : {}),
    };

    const { params, handleParamsChange } = useEntityTable(
        (p) => dispatch(fetchOrganization(p)),
        { filters: baseFilters }
    );

    const handleOrganizationParamsChange = (next: typeof params) => {
        handleParamsChange({
            ...next,
            filters: {
                ...(next.filters ?? {}),
                ...baseFilters,
            },
        });
    };
    const rowActions = [
        ...(isSuperAdmin
            ? [
                  {
                      label: "Review Properties",
                      permission: "company.view",
                      onClick: (row: Organization) =>
                          navigate(`${portalBase}/companies/organization/${resolveOrganizationId(row)}`, {
                              state: { data: row, fromPath: location.pathname },
                          }),
                  },
              ]
            : []),
        ...(externalRowActions || []),
    ];
    const isAbnVerifiedCategory = typeSlugs?.some((slug) => ["trades-professionals", "builders", "buyers-agent"].includes(slug))
        || businessTypes?.includes("solo_trader")
        || location.pathname.endsWith("/organization/trades-professionals")
        || location.pathname.endsWith("/organization/builders")
        || location.pathname.endsWith("/organization/buyers-agent")
        || Boolean(planFamily)
        || resolvedTitle.toLowerCase().includes("trades & professionals")
        || resolvedTitle.toLowerCase() === "builders";
    const isTradesProfessional = typeSlugs?.includes("trades-professionals") || location.pathname.endsWith("/organization/trades-professionals") || resolvedTitle.toLowerCase().includes("trades & professionals");
    const entityName = addonFeature ? "organisations" : isTradesProfessional ? "professionals" : typeSlugs?.includes("builders") ? "builders" : "agencies";
    const organizationFilters = isAbnVerifiedCategory
        ? organizationConfig.filters.filter((filter) => filter.key !== "business_verification_status")
        : organizationConfig.filters;

    if (error) return (
        <Content>
            <PageHeader title={resolvedTitle} subtitle={resolvedSubtitle} />
            <div>{error}</div>
        </Content>
    );

    const visibleList = loading ? lastList.current : { data, total };

    if (!listReady) return (
        <Content>
            <PageHeader title={resolvedTitle} subtitle={resolvedSubtitle} />
            <div className="briksy-table-card p-6" aria-label={`Loading ${entityName} list`}>
                <div className="placeholder-glow mb-5" style={{ height: 38, borderRadius: 8, background: "#f3eee7" }} />
                {Array.from({ length: 6 }).map((_, index) => (
                    <div key={index} className="d-flex gap-4 mb-4">
                        <span className="placeholder" style={{ width: "28%", height: 18, borderRadius: 5 }} />
                        <span className="placeholder" style={{ width: "20%", height: 18, borderRadius: 5 }} />
                        <span className="placeholder" style={{ width: "16%", height: 18, borderRadius: 5 }} />
                    </div>
                ))}
            </div>
        </Content>
    );

    return (
        <Content>
            <EntityList
                listingSummary={isSuperAdmin
                    ? (isAbnVerifiedCategory ? listingSummaries.abnVerifiedOrganizations : listingSummaries.organizations)
                    : undefined}
                title={resolvedTitle}
                subtitle={resolvedSubtitle}
                breadcrumbs={["Organisations", "Agents", resolvedTitle]}
                entityName={entityName}
                profileType={isTradesProfessional ? "avatar" : "duo"}
                data={visibleList.data}
                total={visibleList.total}
                params={params}
                onParamsChange={handleOrganizationParamsChange}
                columns={organizationConfig.columns}
                filtersConfig={organizationFilters}
                enableRowClick
                getRowLink={(row) =>
                    isSuperAdmin
                        ? `${portalBase}/companies/organization/${resolveOrganizationId(row)}`
                        : `${portalBase}/businesses/${resolveOrganizationId(row)}`
                }
                rowActions={rowActions}
            />
        </Content>
    );
};

export default OrganizationPage;
