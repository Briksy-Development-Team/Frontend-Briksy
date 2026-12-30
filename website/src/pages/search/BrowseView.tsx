import type { ResultType } from "../../types/search";
import { useEffect, useState } from "react";
import {
  getOrganizations,
  type PublicOrganization,
} from "../../api/seeker/organization.api";
import {
  getProperties,
  type PublicProperty,
} from "../../api/property/property.api";
import {
  organizationToBuilder,
  organizationToTrader,
  propertyToCard,
} from "../../api/public.mappers";
import ProfileGridCard from "../../components/cards/ProfileGridCard";
import PropertyGridCard from "../../components/cards/property/PropertyGridCard";
import { useResultSearchParams } from "./useResultSearchParams";
import { propertyQueryToParams } from "../../api/property/propertySearch";
import ResultsLoadingSkeleton from "./ResultsLoadingSkeleton";
import { SwiperSection } from "../../components/swiper";
import { agentTypeSlugForTab } from "../../constants/categories";

const organizationTypeForResult = (
  resultType: ResultType,
  tab?: string | null,
  agentType?: string | null,
) => {
  if (resultType === "builder" && agentType) return agentType;
  const normalizedAgentType = agentTypeSlugForTab(tab);
  if (resultType === "builder" && normalizedAgentType) return normalizedAgentType;
  if (resultType === "builder" && tab === "agents") return "buyers-agent";
  if (resultType === "builder" && tab === "real-estate")
    return "real-estate-agent";
  if (resultType === "builder" && tab && tab !== "builders") return tab;
  if (resultType === "builder") return "builders";
  return "trades-professionals";
};

const organizationSort = (sort?: string) =>
  sort === "created_at" ||
  sort === "rating" ||
  sort === "name" ||
  sort === "priority"
    ? sort
    : undefined;

function Section<T extends { id: string | number }>({
  title,
  count,
  items,
  Card,
  onViewMore,
}: {
  title: string;
  count: number;
  items: T[];
  Card: React.ComponentType<{ item: T }>;
  onViewMore: () => void;
}) {
  if (items.length === 0) {
    return (
      <div>
        <h2 className="text-[1.5rem] ml-2 font-medium tracking-tight text-primary-brown">
          {title}
        </h2>
        <p className="mt-2 ml-2 text-sm text-muted-brown">
          No {title.toLowerCase()} available
        </p>
      </div>
    );
  }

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
      renderItem={(item) => (
        <div key={item.id}>
          <Card item={item} />
        </div>
      )}
    />
  );
}

export default function BrowseView({
  resultType,
  onViewMore,
}: {
  resultType: ResultType;
  onViewMore: (section: "popular" | "newly") => void;
}) {
  const [organizations, setOrganizations] = useState<PublicOrganization[]>([]);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [newlyProperties, setNewlyProperties] = useState<PublicProperty[]>([]);
  const [commercialProperties, setCommercialProperties] = useState<
    PublicProperty[]
  >([]);
  const [newlyCommercialProperties, setNewlyCommercialProperties] = useState<
    PublicProperty[]
  >([]);
  const [searchParams, setSearchParams] = useResultSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const tab = searchParams.get("tab");
  const hasSearch = Boolean(searchParams.get("q") || searchParams.get("search") || searchParams.get("suburb"));
  const isAgents =
    searchParams.get("type") === "agents" ||
    (resultType === "builder" &&
      (Boolean(searchParams.get("agent_type")) ||
        !["", "builders", "agents"].includes(tab || "")));

  const resetFilters = () => {
    const next = new URLSearchParams(searchParams);
    [
      "q",
      "search",
      "min_price",
      "max_price",
      "bedrooms",
      "bathrooms",
      "car_spaces",
      "min_land_size",
      "max_land_size",
      "features[]",
      "features",
      "suburb",
      "postcode",
      "page",
      "tab",
      "transaction_status",
    ].forEach((key) => next.delete(key));
    if (resultType !== "commercial") next.delete("category");
    setSearchParams(next);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const query = propertyQueryToParams(searchParams);
    const serviceSlug = searchParams.get("service_slug") || undefined;

    if (resultType === "all") {
      Promise.all([
        getProperties({ ...query, purpose: query.purpose, category: "residential", verified_only: 1 }),
        getProperties({
          ...query,
          purpose: query.purpose,
          category: "residential",
          sort: "created_at",
          direction: "desc",
          verified_only: 1,
        }),
        getProperties({
          ...query,
          purpose: query.purpose,
          category: "commercial",
          verified_only: 1,
        }),
        getProperties({
          ...query,
          purpose: query.purpose,
          category: "commercial",
          sort: "created_at",
          direction: "desc",
          verified_only: 1,
        }),
        getOrganizations({ search: query.search }),
      ])
        .then(([propRes, newlyPropRes, comRes, newlyComRes, orgsRes]: any) => {
          if (!active) return;
          setProperties(propRes.data);
          setNewlyProperties(newlyPropRes.data);
          setCommercialProperties(comRes.data);
          setNewlyCommercialProperties(newlyComRes.data);
          setOrganizations(orgsRes.data);
          setTotal(propRes.meta?.pagination?.total ?? propRes.data.length);
        })
        .catch((reason: any) => {
          if (active) setError(reason?.message || "Unable to load results.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      const commercialStatus =
        query.transaction_status ||
        (resultType === "commercial" &&
        tab &&
        ["buy", "lease", "sold", "leased"].includes(tab.toLowerCase())
          ? (tab.toUpperCase() as "BUY" | "LEASE" | "SOLD" | "LEASED")
          : undefined);
      const request =
        resultType === "property" ||
        resultType === "commercial" ||
        resultType === "auction"
          ? Promise.all([
              getProperties({
                ...query,
                purpose: query.purpose,
                category:
                  resultType === "commercial" ? "commercial" : resultType === "property" ? "residential" : query.category,
                transaction_status: commercialStatus,
                auction_only: resultType === "auction" ? 1 : undefined,
                verified_only: 1,
              }),
              getProperties({
                ...query,
                purpose: query.purpose,
                category:
                  resultType === "commercial" ? "commercial" : resultType === "property" ? "residential" : query.category,
                transaction_status: commercialStatus,
                auction_only: resultType === "auction" ? 1 : undefined,
                sort: "created_at",
                direction: "desc",
                verified_only: 1,
              }),
            ])
          : getOrganizations({
              type: isAgents
                ? undefined
                : organizationTypeForResult(
                    resultType,
                    tab,
                    searchParams.get("agent_type") || tab,
                  ),
              search: query.search,
              service_slug: resultType === "trader" ? serviceSlug : undefined,
              sort: organizationSort(query.sort),
              direction: query.direction,
            });
      request
        .then((r: any) => {
          if (!active) return;
          if (
            resultType === "property" ||
            resultType === "commercial" ||
            resultType === "auction"
          ) {
            setProperties(r[0].data);
            if (resultType === "commercial")
              setNewlyCommercialProperties(r[1].data);
            else setNewlyProperties(r[1].data);
            setTotal(r[0].meta?.pagination?.total ?? r[0].data.length);
          } else {
            const agentOrganizations = isAgents
              ? r.data.filter(
                  (organization: PublicOrganization) =>
                    organization.type?.module === "Agents" ||
                    ["buyers-agent", "real-estate-agent"].includes(
                      organization.type?.slug || "",
                    ),
                )
              : r.data;
            setOrganizations(agentOrganizations);
          }
        })
        .catch((reason: any) => {
          if (active) setError(reason?.message || "Unable to load results.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }
    return () => {
      active = false;
    };
  }, [resultType, searchParams.toString()]);

  const builders = organizations.map(organizationToBuilder);
  const traders = organizations.map(organizationToTrader);
  const propertyCards = properties.map(propertyToCard);
  const newlyPropertyCards = newlyProperties.map(propertyToCard);

  const allTraders = organizations
    .filter(
      (o) =>
        o.type?.slug === "trades-professionals" ||
        (!o.type?.slug && !o.type?.name),
    )
    .map(organizationToTrader);
  const allAgenciesAndBuilders = organizations
    .filter((o) => o.type?.module === "Agents" || o.type?.slug === "builders")
    .map(organizationToBuilder);
  const backendAgentTypeName = organizations.find(
    (organization) => organization.type?.module === "Agents",
  )?.type?.display_name || organizations.find(
    (organization) => organization.type?.module === "Agents",
  )?.type?.label || organizations.find(
    (organization) => organization.type?.module === "Agents",
  )?.type?.name;
  const allCommercialCards = commercialProperties.map(propertyToCard);
  const newlyCommercialCards = newlyCommercialProperties.map(propertyToCard);

  const hasLoadedItems =
    resultType === "property" ||
    resultType === "commercial" ||
    resultType === "auction"
      ? properties.length > 0 || commercialProperties.length > 0
      : organizations.length > 0;
  if (loading && !hasLoadedItems)
    return <ResultsLoadingSkeleton resultType={resultType} />;
  if (error)
    return (
      <p className="rounded-2xl bg-white p-8 text-center text-red-700">
        {error}
      </p>
    );
  if (resultType === "trader" && traders.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-primary-light-brown">
        <p>No services found for the selected filters.</p>
      </div>
    );
  }
  if (
    (resultType === "property" ||
      resultType === "commercial" ||
      resultType === "auction") &&
    propertyCards.length === 0
  )
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-primary-light-brown">
        <p>No properties found for the selected filters.</p>
        <button type="button" onClick={resetFilters} className="mt-4 underline">
          Reset filters
        </button>
      </div>
    );

  return (
    <>
      {resultType === "all" && (
        <>
          <div className="space-y-6">
            <Section
              title="Popular properties"
              count={propertyCards.length}
              items={propertyCards}
              Card={PropertyGridCard}
              onViewMore={() => onViewMore("popular")}
            />
            <Section
              title="Trades and professionals"
              count={allTraders.length}
              items={allTraders}
              Card={ProfileGridCard}
              onViewMore={() => onViewMore("popular")}
            />
            <Section
              title="Agencies and builders"
              count={allAgenciesAndBuilders.length}
              items={allAgenciesAndBuilders}
              Card={ProfileGridCard}
              onViewMore={() => onViewMore("popular")}
            />
            <Section
              title="Commercial properties"
              count={allCommercialCards.length}
              items={allCommercialCards}
              Card={PropertyGridCard}
              onViewMore={() => onViewMore("popular")}
            />
          </div>
        </>
      )}
      {resultType === "trader" && (
        <>
          {" "}
          <div className="space-y-6">
            <Section
              title="Popular Professionals"
              count={traders.length}
              items={traders.slice(0, 4)}
              Card={ProfileGridCard}
              onViewMore={() => onViewMore("popular")}
            />
            {!hasSearch && <Section
              title="Newly Traders"
              count={traders.length}
              items={traders.slice(4)}
              Card={ProfileGridCard}
              onViewMore={() => onViewMore("newly")}
            />}
          </div>
        </>
      )}
      {resultType === "builder" && (
        <>
          <div className="space-y-6">
            <Section
              title={
                isAgents
                  ? backendAgentTypeName || tab || "Agents"
                  : "Popular Builders"
              }
              count={builders.length}
              items={builders.slice(0, 4)}
              Card={ProfileGridCard}
              onViewMore={() => onViewMore("popular")}
            />
            {!hasSearch && <Section
              title={
                isAgents
                  ? `Newly Listed ${backendAgentTypeName || tab || "Agents"}`
                  : "Newly Listed Builders"
              }
              count={builders.length}
              items={builders.slice(4)}
              Card={ProfileGridCard}
              onViewMore={() => onViewMore("newly")}
            />}
          </div>
        </>
      )}
      {resultType === "property" && (
        <>
          <div className="space-y-6">
            <Section
              title="Popular Real Estate"
              count={total}
              items={propertyCards.slice(0, 4)}
              Card={PropertyGridCard}
              onViewMore={() => onViewMore("popular")}
            />
            {!hasSearch && <Section
              title="Newly Listed Real Estate"
              count={newlyPropertyCards.length}
              items={newlyPropertyCards}
              Card={PropertyGridCard}
              onViewMore={() => onViewMore("newly")}
            />}
          </div>
        </>
      )}
      {resultType === "commercial" && (
        <>
          <div className="space-y-6">
            <Section
              title="Popular Commercial"
              count={total}
              items={propertyCards.slice(0, 4)}
              Card={PropertyGridCard}
              onViewMore={() => onViewMore("popular")}
            />
            {!hasSearch && <Section
              title="Newly Listed Commercial"
              count={newlyCommercialCards.length}
              items={newlyCommercialCards}
              Card={PropertyGridCard}
              onViewMore={() => onViewMore("newly")}
            />}
          </div>
        </>
      )}
      {resultType === "auction" && (
        <>
          <div className="space-y-6">
            <Section
              title="Popular Auctions"
              count={total}
              items={propertyCards.slice(0, 4)}
              Card={PropertyGridCard}
              onViewMore={() => onViewMore("popular")}
            />
            {!hasSearch && <Section
              title="Newly Listed Auctions"
              count={newlyPropertyCards.length}
              items={newlyPropertyCards}
              Card={PropertyGridCard}
              onViewMore={() => onViewMore("newly")}
            />}
          </div>
        </>
      )}
    </>
  );
}
