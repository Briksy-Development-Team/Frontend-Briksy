import type { ResultType } from "../../types/search";
import { useEffect, useState } from "react";
import { useResultSearchParams } from "./useResultSearchParams";
import { getOrganizations, type PublicOrganization } from "../../api/seeker/organization.api";
import { getProperties, type PublicProperty } from "../../api/property/property.api";
import { organizationToBuilder, organizationToTrader, propertyToCard } from "../../api/public.mappers";
import ProfileGridCard from "../../components/cards/ProfileGridCard";
import PropertyGridCard from "../../components/cards/property/PropertyGridCard";
import { propertyQueryToParams } from "../../api/property/propertySearch";
import MapSplitView from "./MapSplitView";
import ResultsLoadingSkeleton from "./ResultsLoadingSkeleton";
import { SwiperSection } from "../../components/swiper";
import { serviceSlugForLabel } from "../../constants/categories";
import { useServiceCategories } from "../../hooks/useTaxonomy";
import { getAgentProfiles, type PublicAgentProfile } from "../../api/agent.api";
import AgentGridCard from "../../components/cards/agent/AgentGridCard";

const organizationTypeForResult = (resultType: ResultType, tab?: string | null, agentType?: string | null) => {
  if (resultType === "builder" && agentType) return agentType;
  if (resultType === "builder" && tab === "agents") return "buyers-agent";
  if (resultType === "builder" && tab === "real-estate") return "real-estate-agent";
  if (resultType === "builder" && tab && tab !== "builders") return tab;
  if (resultType === "builder") return "builders";
  return "trades-professionals";
};

const agentOrganizationType = (tab: string | null) => {
  if (tab === "buyer") return "buyers-agent";
  if (tab === "real-estate") return "real-estate-agent";
  return undefined;
};

const agentTypeForTab = (tab: string | null) => {
  if (tab === "buyer") return "buyers-agent";
  if (tab === "real-estate") return "real-estate-agent";
  return undefined;
};

const BuilderGridCard = ProfileGridCard;

const organizationSort = (sort?: string) =>
  sort === "created_at" || sort === "rating" || sort === "name" || sort === "priority" ? sort : undefined;

function Section<T extends { id: string | number }>({ title, count, items, Card, onViewMore }: {
  title: string; count: number; items: T[]; Card: React.ComponentType<{ item: T }>; onViewMore: () => void;
}) {
  return (
    <SwiperSection
      title={title}
      variant="search"
      count={count}
      showViewAll={items.length > 4}
      onViewAll={onViewMore}
      items={items.slice(0, 10)}
      slideClassName="!w-auto"
      spaceBetween={16}
      renderItem={(item) => <div key={item.id}><Card item={item} /></div>}
    />
  );
}

export default function ResultsView({
  resultType, selectedSub, showMap, onViewMore,
}: {
  resultType: ResultType; selectedSub: string; showMap: boolean; onViewMore: (section: "popular" | "newly") => void;
}) {
  const [organizations, setOrganizations] = useState<PublicOrganization[]>([]);
  const [agentProfiles, setAgentProfiles] = useState<PublicAgentProfile[]>([]);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [, setNewlyProperties] = useState<PublicProperty[]>([]);
  const [searchParams] = useResultSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const { data: serviceCategories = [] } = useServiceCategories();

  const isAgents = resultType === "builder" && (Boolean(searchParams.get("agent_type")) || !["", "builders", "agents"].includes(searchParams.get("tab") || ""));
  const hasSearch = Boolean(searchParams.get("q") || searchParams.get("search") || searchParams.get("suburb"));

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const query = propertyQueryToParams(searchParams);
    // During a slow navigation the URL can still contain the previous tab
    // for one render. Prefer the tab that was just clicked so the request
    // cannot accidentally reuse the previous service slug.
    const serviceSlug = selectedSub
      ? serviceSlugForLabel(selectedSub, serviceCategories) || searchParams.get("service_slug") || undefined
      : undefined;
    const categoryId = searchParams.get("type");
    const organizationType = categoryId === "agents"
      ? agentOrganizationType(searchParams.get("tab"))
      : organizationTypeForResult(resultType, selectedSub.toLowerCase(), searchParams.get("agent_type") || searchParams.get("tab"));
    const intent = query.purpose || (selectedSub === "Buy" ? "sell" : selectedSub === "Rent" || selectedSub === "Lease" ? "rent" : undefined);
    const isCommercialAuction = resultType === "commercial" && selectedSub === "Auction";
    const commercialStatus = query.transaction_status || (resultType === "commercial" && ["Buy", "Lease", "Sold", "Leased"].includes(selectedSub) ? (selectedSub.toUpperCase() as "BUY" | "LEASE" | "SOLD" | "LEASED") : undefined);
    const propertyStatus = query.transaction_status || (resultType === "property" && selectedSub === "Sold" ? "SOLD" : undefined);
    const request = resultType === "property" || resultType === "commercial" || resultType === "auction"
      ? Promise.all([
          getProperties({ ...query, purpose: intent, category: resultType === "commercial" ? "commercial" : resultType === "property" ? "residential" : query.category, transaction_status: resultType === "property" ? propertyStatus : commercialStatus, auction_only: resultType === "auction" || isCommercialAuction ? 1 : undefined, verified_only: 1 }),
          getProperties({ ...query, purpose: intent, category: resultType === "commercial" ? "commercial" : resultType === "property" ? "residential" : query.category, transaction_status: resultType === "property" ? propertyStatus : commercialStatus, auction_only: resultType === "auction" || isCommercialAuction ? 1 : undefined, sort: "created_at", direction: "desc", verified_only: 1 }),
        ])
      : categoryId === "agents"
        ? getAgentProfiles({
            search: query.search,
            organization_id: undefined,
            agent_type: searchParams.get("agent_type") || agentTypeForTab(searchParams.get("tab")),
          })
        : getOrganizations({ type: organizationType, search: query.search, service_slug: categoryId === "traders" ? serviceSlug : undefined, sort: organizationSort(query.sort), direction: query.direction });
    request.then((r: any) => {
      if (!active) return;
      if (resultType === "property" || resultType === "commercial" || resultType === "auction") {
        setProperties(r[0].data);
        setNewlyProperties(r[1].data);
        setTotal(r[0].meta?.pagination?.total ?? r[0].data.length);
      } else {
        if (categoryId === "agents") {
          setAgentProfiles(r.data);
          setOrganizations([]);
          setTotal(r.meta?.pagination?.total ?? r.data.length);
          return;
        }
        const agentOrganizations = categoryId === "agents"
          ? r.data.filter((organization: PublicOrganization) =>
              organization.type?.module === "Agents" ||
              ["buyers-agent", "real-estate-agent"].includes(organization.type?.slug || ""),
            )
          : r.data;
        setOrganizations(agentOrganizations);
        setTotal(agentOrganizations.length);
      }
    }).catch((reason: any) => { if (active) setError(reason?.message || "Unable to load results."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [resultType, selectedSub, serviceCategories, searchParams.toString()]);

  const traders = organizations.map(organizationToTrader);
  const builders = organizations.map(organizationToBuilder);
  const propertyCards = properties.map(propertyToCard);
  const displayItems = resultType === "trader" ? traders : resultType === "builder" ? (isAgents ? agentProfiles : builders) : propertyCards;
  const backendAgentTypeName = organizations.find((organization) => organization.type?.module === "Agents")?.type?.name;
  const selectedHeading = resultType === "builder" && backendAgentTypeName
    ? backendAgentTypeName
    : selectedSub || (resultType === "trader" ? "Professionals" : resultType === "commercial" ? "Commercial Real Estate" : resultType === "auction" ? "Auctions" : "Real Estate");

  const hasLoadedItems = resultType === "property" || resultType === "commercial" || resultType === "auction"
    ? properties.length > 0
    : isAgents ? agentProfiles.length > 0 : organizations.length > 0;
  if (loading && !hasLoadedItems) return <ResultsLoadingSkeleton resultType={resultType} />;
  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (resultType === "trader" && traders.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-primary-light-brown">
        <p>No services found for the selected filters.</p>
      </div>
    );
  }
  if ((resultType === "property" || resultType === "commercial" || resultType === "auction") && propertyCards.length === 0) {
    return <div className="rounded-2xl bg-white p-8 text-center text-primary-light-brown"><p>No properties found for the selected filters.</p></div>;
  }

  return (
    <>
      <p className="text-[0.75rem] text-[#8B6F54] mb-5">{total} verified results</p>

      {showMap && !isAgents ? (
        <MapSplitView resultType={resultType} items={displayItems} />
      ) : (
        <>
          {resultType === "trader" && (
            <Section title={selectedHeading} count={traders.length} items={traders} Card={ProfileGridCard} onViewMore={() => onViewMore("popular")} />
          )}
          {resultType === "builder" && (
            <>
              {isAgents ? <Section title={selectedHeading || "Real Estate Agents"} count={total} items={agentProfiles} Card={AgentGridCard} onViewMore={() => onViewMore("popular")} /> : <><Section title="Popular Builders" count={builders.length} items={builders.slice(0, 4)} Card={BuilderGridCard} onViewMore={() => onViewMore("popular")} />{!hasSearch && <Section title="Newly Listed Builders" count={builders.length} items={builders.slice(4)} Card={BuilderGridCard} onViewMore={() => onViewMore("newly")} />}</>}
            </>
          )}
          {(resultType === "property" || resultType === "commercial" || resultType === "auction") && (
            <Section title={selectedHeading} count={total} items={propertyCards} Card={PropertyGridCard} onViewMore={() => onViewMore("popular")} />
          )}
        </>
      )}
    </>
  );
}
