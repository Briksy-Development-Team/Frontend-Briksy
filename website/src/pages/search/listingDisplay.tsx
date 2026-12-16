import type { ResultType } from "../../types/search";
import ProfileGridCard from "../../components/cards/ProfileGridCard";
import PropertyGridCard from "../../components/cards/property/PropertyGridCard";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const LISTING_DISPLAY: Record<
  ResultType,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { popularTitle: string; newlyTitle: string; Card: React.ComponentType<{ item: any }> }
> = {
  all: {
    popularTitle: "Popular Listings",
    newlyTitle: "Newly Listed Listings",
    Card: PropertyGridCard,
  },
  trader: {
    popularTitle: "Popular Professionals",
    newlyTitle: "Newly Listed Professionals",
    Card: ProfileGridCard,
  },
  builder: {
    popularTitle: "Popular Builders",
    newlyTitle: "Newly Listed Builders",
    Card: ProfileGridCard,
  },
  commercial: {
    popularTitle: "Popular Commercial",
    newlyTitle: "Newly Listed Commercial",
    Card: PropertyGridCard,
  },
  property: {
    popularTitle: "Popular Real Estate",
    newlyTitle: "Newly Listed Real Estate",
    Card: PropertyGridCard,
  },
  auction: {
    popularTitle: "Popular Auctions",
    newlyTitle: "Newly Listed Auctions",
    Card: PropertyGridCard,
  },
};
