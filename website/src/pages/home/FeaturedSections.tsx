import { SwiperSection, type SubCategory } from "../../components/swiper";
import BuilderGridCard from "../../components/cards/builder/BuilderGridCard";
import PropertyGridCard from "../../components/cards/property/PropertyGridCard";
import TraderGridCard from "../../components/cards/trader/TraderGridCard";
import { getOrganizations, type PublicOrganization } from "../../api/seeker/organization.api";
import { getProperties, type PublicProperty } from "../../api/property/property.api";
import { organizationToBuilder, organizationToTrader, propertyToCard } from "../../api/public.mappers";
import { useAgentTypes, useServiceCategories } from "../../hooks/useTaxonomy";

type SectionFadeProps = { fadeColor?: string };

export const BuilderListSection = ({ fadeColor }: SectionFadeProps) => (
  <SwiperSection<PublicOrganization>
    className="-mt-10 md:mt-0 "
    title="Featured Builders"
    subtitle="Meet trusted builders bringing quality homes and projects to life"
    viewAllHref="/builders"
    fadeColor={fadeColor}
    fetchItems={() => getOrganizations({ type: "builders", verified_only: 1 }).then((r) => r.data)}
    renderItem={(item) => <BuilderGridCard item={organizationToBuilder(item)} />}
  />
);

export const PropertyListSection = ({ fadeColor }: SectionFadeProps) => (
  <SwiperSection<PublicProperty>
    title="Featured Properties"
    subtitle="Explore homes and spaces that feel right for you"
    viewAllHref="/buy"
    fadeColor={fadeColor}
    fetchItems={() => getProperties({ verified_only: 1, sort: "rating" }).then((r) => (r.data || []).slice(0, 5))}
    renderItem={(item) => <PropertyGridCard item={propertyToCard(item)} />}
  />
);

export const AgentListSection = ({ fadeColor }: SectionFadeProps) => {
  const { data: agentTypes = [] } = useAgentTypes();

  const fetchAgents = async (category?: SubCategory) => {
    let orgs: PublicOrganization[] = [];
    try {
      const res = await getOrganizations({
        type: category?.slug || "real-estate-agent",
        verified_only: 1,
      });
      orgs = res.data || [];
    } catch {
      // fallback if specific type endpoint fails
    }
    if (orgs.length === 0) {
      const all = await getOrganizations({ verified_only: 1 });
      orgs = (all.data || []).filter((o) =>
        category?.slug
          ? o.type?.slug === category.slug || o.type?.name?.toLowerCase().includes(category.label.toLowerCase())
          : o.type?.module === "Agents" || o.type?.slug?.includes("agent")
      );
    }
    return orgs;
  };

  return (
    <SwiperSection<PublicOrganization>
      title="Featured Agents"
      subtitle="Find trusted experts to help you buy, sell, or rent with confidence"
      viewAllHref="/agents"
      fadeColor={fadeColor}
      categories={agentTypes}
      fetchItems={fetchAgents}
      renderItem={(item) => (
        <BuilderGridCard
          item={{
            ...organizationToBuilder(item),
            profileType: "agent",
          }}
        />
      )}
    />
  );
};

export const ServiceListSection = ({ fadeColor }: SectionFadeProps) => {
  const { data: categories = [] } = useServiceCategories();

  return (
    <SwiperSection<PublicOrganization>
      title="Trades & Professionals"
      subtitle="Connect with skilled professionals for all your home help and maintenance needs"
      viewAllHref="/professionals"
      fadeColor={fadeColor}
      categories={categories}
      fetchItems={(category) =>
        getOrganizations({
          type: "trades-professionals",
          service_slug: category?.slug,
          verified_only: 1,
        }).then((r) => r.data)
      }
      renderItem={(item) => <TraderGridCard item={organizationToTrader(item)} />}
    />
  );
};
