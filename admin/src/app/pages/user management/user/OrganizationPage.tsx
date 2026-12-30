import { listingSummaries } from "../../../modules/apps/shared_table/listingSummaries";
import { useEffect, useState } from "react";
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
};

const OrganizationPage = ({
    rowActions: externalRowActions,
    title,
    subtitle,
    typeSlugs,
    businessTypes,
    addonFeature,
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
    const resolvedBusinessTypes = businessTypes ?? ["organisation", "company"];
    const { data, total, error, loading } = useSelector((s: RootState) => s.organization);

    useEffect(() => {
        setListReady(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!loading) setListReady(true);
    }, [loading]);

    const baseFilters: Record<string, unknown> = {
        business_type: resolvedBusinessTypes,
        ...(resolvedTypeSlugs.length ? { type_slug: resolvedTypeSlugs } : {}),
        ...(addonFeature ? { addon_feature: addonFeature } : {}),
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
    const isTradesProfessional = typeSlugs?.includes("trades-professionals") || businessTypes?.includes("solo_trader");
    const entityName = addonFeature ? "organisations" : isTradesProfessional ? "professionals" : typeSlugs?.includes("builders") ? "builders" : "agencies";

    if (error) return (
        <Content>
            <PageHeader title={resolvedTitle} subtitle={resolvedSubtitle} />
            <div>{error}</div>
        </Content>
    );

    if (loading || !listReady) return (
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
                listingSummary={isSuperAdmin ? listingSummaries.organizations : undefined}
                title={resolvedTitle}
                subtitle={resolvedSubtitle}
                breadcrumbs={["Organisations", "Agents", resolvedTitle]}
                entityName={entityName}
                profileType={isTradesProfessional ? "avatar" : "duo"}
                data={data}
                total={total}
                params={params}
                onParamsChange={handleOrganizationParamsChange}
                columns={organizationConfig.columns}
                filtersConfig={organizationConfig.filters}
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
