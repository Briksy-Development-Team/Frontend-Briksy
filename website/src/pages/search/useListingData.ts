import { useEffect, useState } from "react";
import type { ResultType } from "../../types/search";
import type { FilterTab } from "../../components/filter/filterTypes";
import { agentTypeForLabel } from "../../api/agentTypes.api";
import { getOrganizations } from "../../api/seeker/organization.api";
import { getAgentProfiles } from "../../api/agent.api";
import { getProperties } from "../../api/property/property.api";
import {
  organizationToBuilder,
  organizationToTrader,
  propertyToCard,
} from "../../api/public.mappers";
import { useResultSearchParams } from "./useResultSearchParams";
import { agentTypeSlugForTab, serviceSlugForLabel } from "../../constants/categories";
import { useAgentTypes, useServiceCategories } from "../../hooks/useTaxonomy";

const isPropertyType = (resultType: ResultType) =>
  resultType === "property" || resultType === "commercial" || resultType === "auction";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+$/, "");

const organizationTypeFor = (
  resultType: ResultType,
  tab?: FilterTab | null,
) => {
  if (resultType === "builder" && tab === "Agents") return "buyers-agent";
  const agentType = agentTypeSlugForTab(tab);
  if (resultType === "builder" && agentType) return agentType;
  if (resultType === "builder" && tab) return tab;
  if (resultType === "builder") return "builders";
  return "trades-professionals";
};

const purposeFor = (tab?: FilterTab | null) => {
  if (tab === "Buy") return "sell";
  if (tab === "Rent") return "rent";
  return undefined;
};

const transactionStatusFor = (tab?: FilterTab | null) =>
  tab && ["Buy", "Lease", "Sold", "Leased"].includes(tab)
    ? tab.toUpperCase() as "BUY" | "LEASE" | "SOLD" | "LEASED"
    : undefined;

export function useListingDataWithLoading(
  resultType: ResultType,
  filter = "",
  tab: FilterTab | null = null,
  section: "popular" | "newly" = "popular",
  categoryId?: string,
) {
  const [searchParams] = useResultSearchParams();
  const organizationSlug = searchParams.get("organization_slug") || undefined;
  const serviceSlugParam = searchParams.get("service_slug") || undefined;
  const agentTypeParam = searchParams.get("agent_type") || undefined;
  const activeCategoryId = categoryId ?? searchParams.get("type") ?? undefined;
  const { data: serviceCategories = [] } = useServiceCategories();
  const { data: agentTypes = [] } = useAgentTypes();

  const requestKey = `${resultType}|${filter}|${tab ?? ""}|${section}|${activeCategoryId ?? ""}|${organizationSlug ?? ""}|${serviceSlugParam ?? ""}|${agentTypeParam ?? ""}|${serviceCategories.length}|${agentTypes.length}`;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [state, setState] = useState<{ key: string; items: any[] }>({ key: "", items: [] });

  useEffect(() => {
    let active = true;
    const finish = (nextItems: unknown[]) => {
      if (active) setState({ key: requestKey, items: nextItems });
    };

    if (isPropertyType(resultType)) {
      getProperties({
        verified_only: 1,
        category: resultType === "commercial" ? "commercial" : resultType === "property" ? "residential" : undefined,
        purpose: resultType === "commercial" ? undefined : purposeFor(tab),
        transaction_status: resultType === "commercial" || resultType === "property" ? transactionStatusFor(tab) : undefined,
        auction_only: resultType === "auction" || tab === "Auction" ? 1 : undefined,
        search: filter || undefined,
        organization_slug: organizationSlug,
        ...(section === "newly" ? { sort: "created_at", direction: "desc" } : {}),
      })
        .then((res) => finish(res.data.map(propertyToCard)))
        .catch((err) => {
          console.error(err);
          finish([]);
        });
      return () => { active = false; };
    }

    const sortParams = section === "newly" ? { sort: "created_at", direction: "desc" } : {};
    const agentSlug = activeCategoryId === "agents" && tab
      ? agentTypeForLabel(tab, agentTypes)?.slug || agentTypeSlugForTab(tab) || (tab === "Buyer Agents" ? "buyers-agent" : tab === "Real Estate Agents" ? "real-estate-agent" : slugify(tab))
      : undefined;
    const serviceSlug = resultType === "trader" && tab
      ? serviceCategories.find((c) => c.slug === tab || c.label.toLowerCase() === tab.toLowerCase())?.slug || serviceSlugForLabel(tab, serviceCategories) || serviceSlugParam || (filter ? slugify(filter) : undefined)
      : undefined;

    const organizationRequest = activeCategoryId === "agents"
      ? agentSlug === "buyers-agent"
        ? getOrganizations({ type: "buyers-agent", search: filter || undefined, ...sortParams })
        : getAgentProfiles({ agent_type: agentSlug, search: filter || undefined })
      : getOrganizations({
          type: agentTypeParam || organizationTypeFor(resultType, tab),
          service_slug: serviceSlug,
          ...sortParams,
        });
    organizationRequest
      .then((res) => {
        if (activeCategoryId === "agents" && agentSlug !== "buyers-agent") return finish(res.data);
        const organizations = res.data as Awaited<ReturnType<typeof getOrganizations>>["data"];
        finish(resultType === "builder" ? organizations.map(organizationToBuilder) : organizations.map(organizationToTrader));
      })
      .catch((err) => {
        console.error(err);
        finish([]);
      });
    return () => { active = false; };
  }, [requestKey, resultType, filter, tab, section, activeCategoryId, organizationSlug, serviceSlugParam, agentTypeParam, serviceCategories, agentTypes]);

  return {
    items: state.key === requestKey ? state.items : [],
    isLoading: state.key !== requestKey,
  };
}
