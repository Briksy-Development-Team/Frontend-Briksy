import Imagereal from "../assets/navbar/realestate/imageone.svg";
import Pricings from "../assets/navbar/pricings.svg";
import Imagecom from "../assets/navbar/comercail/imagecomercail.svg";
import Imagerservice from "../assets/navbar/service/imageservice.svg";
import Imageragents from "../assets/navbar/agent/imageagent.svg";


import { useAgentTypes, useServiceCategories } from "./useTaxonomy";
import { agentTypeSlugForTab, SEARCH_CATEGORIES } from "../constants/categories";

export type NavLink = { label: string; to: string };
export type NavCard = NavLink & { bg: string };
export type NavItem = NavLink & { children: NavLink[]; cards: NavCard[] };

const realEstateLinks: NavLink[] = (SEARCH_CATEGORIES.find((c) => c.id === "real-estate")?.propTypes ?? []).map((p) => ({
  label: p.label,
  to: p.id === "all" ? "/result?type=real-estate" : `/${encodeURIComponent(p.id)}`,
}));
const commercialLinks: NavLink[] = (SEARCH_CATEGORIES.find((c) => c.id === "commercial")?.propTypes ?? []).map((p) => ({
  label: p.label,
  to: p.id === "all" ? "/commercials" : `/commercials?tab=${encodeURIComponent(p.id)}`,
}));

const item = (label: string, to: string, children: NavLink[] = [], cards: NavCard[] = []): NavItem => ({
  label,
  to,
  children,
  cards,
});

export const useNavMenu = (): NavItem[] => {
  const { data: agentTypes = [] } = useAgentTypes();
  const { data: categories = [] } = useServiceCategories();

  return [
    item("Real Estate", "/result?type=real-estate", realEstateLinks, [
      { label: "Find Your Next Home", to: "/result?type=real-estate", bg: Imagereal },
      { label: "View Subscription Plan", to: "/subs", bg: Pricings },
    ]),
    item(
      "Agencies",
      "/agents",
      [
        { label: "All", to: "/agents" },
        ...agentTypes.map((t) => ({
          label: t.label,
          to: `/agents?tab=${encodeURIComponent(agentTypeSlugForTab(t.slug) === "buyers-agent" ? "buyer" : t.slug === "real-estate-agent" ? "real-estate" : t.slug)}`,
        })),
      ],
      [
        { label: "Connect with Agencies", to: "/agents", bg: Imageragents },
        { label: "View Subscription Plan", to: "/subs", bg: Pricings },
      ],
    ),
    item("Builders", "/builders"),
    item(
      "Trades & Professionals",
      "/professionals",
      [
        { label: "All", to: "/professionals" },
        ...categories.map((c) => ({
          label: c.label,
          to: `/professionals?tab=${encodeURIComponent(c.slug)}&service_slug=${encodeURIComponent(c.slug)}`,
        })),
      ],
      [
        { label: "Connect With Experts", to: "/professionals", bg: Imagerservice },
        { label: "View Subscription Plan", to: "/subs", bg: Pricings },
      ],
    ),
    item("Commercial", "/commercials", commercialLinks, [
      { label: "Find Commercial Spaces", to: "/commercials", bg: Imagecom },
      { label: "View Subscription Plan", to: "/subs", bg: Pricings },
    ]),
  ];
};
