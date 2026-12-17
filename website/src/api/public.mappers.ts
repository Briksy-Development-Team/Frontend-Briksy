import type { Builder } from "../types/builder";
import type { Property } from "../types/property";
import type { Trader } from "../types/trader";
import type { PublicOrganization } from "./seeker/organization.api";
import type { PublicProperty } from "./property/property.api";
import SmallLazyPlaceholder from "../assets/lazy/smallerspacesvg.svg";
import LargeLazyPlaceholder from "../assets/lazy/largerspace.svg";
import { resolveMediaUrl } from "../utils/mediaUrl";

const BusinessPlaceholder = SmallLazyPlaceholder;
const ServicePlaceholder = SmallLazyPlaceholder;
const BuilderBackground = LargeLazyPlaceholder;
const PropertyPlaceholder = LargeLazyPlaceholder;

const locationOf = (o: PublicOrganization) => [o.address, o.state, o.postcode].filter(Boolean).join(", ") || "Australia";
const tagsOf = (o: PublicOrganization) => (o.services ?? []).slice(0, 5).map((s) => s.name);
const organizationIdentifier = (o: PublicOrganization) => o.slug || o.generated_id || o.display_id || o.id;

export const organizationToBuilder = (o: PublicOrganization): Builder => ({
  id: organizationIdentifier(o), name: o.name, tagLine: o.type?.label || o.type?.name || o.services?.[0]?.name,
  location: locationOf(o), avatar: o.logo_url || BusinessPlaceholder, bannerImage: o.banner_url || BuilderBackground,
  rating: o.rating || 0, reviews: o.reviews_count ?? 0, tags: tagsOf(o), establishedYear: 0, isFavourite: Boolean(o.is_favourite), favoriteId: o.id,
  profileType: o.type?.module === "Agents" ? "agent" : "builder", isBriksyExclusive: Boolean(o.is_briksy_exclusive),
  organizationName: o.organization?.name || undefined,
  organizationAvatar: o.organization?.logo_url || undefined,
});

export const organizationToTrader = (o: PublicOrganization): Trader => ({
  id: organizationIdentifier(o), name: o.organization?.name || o.name, tagLine: o.type?.label || o.type?.name || "Trusted property professional",
  role: o.type?.name || "Professional", category: o.type?.label || o.type?.name, location: locationOf(o),
  avatar: o.logo_url || ServicePlaceholder, bannerImage: o.banner_url || BuilderBackground, rating: o.rating || 0, reviews: 0,
  tags: tagsOf(o), isFavourite: Boolean(o.is_favourite), favoriteId: o.id, isBriksyExclusive: Boolean(o.is_briksy_exclusive),
  organizationName: o.organization?.name || undefined,
  organizationAvatar: o.organization?.logo_url || undefined,
});

export const propertyToCard = (p: PublicProperty): Property => ({
  id: p.id || p.generated_id || p.display_id || "", title: p.title || "Untitled property", address: p.full_address || p.address || "Australia",
  location: [p.location.suburb, p.location.postcode].filter(Boolean).join(", "),
  image: resolveMediaUrl(p.media?.find((m) => m.is_primary)?.url || p.media?.[0]?.url) || PropertyPlaceholder,
  price: p.price || 0, pricingType: p.pricing_type ?? "fixed", priceMin: p.price_min ?? null, priceMax: p.price_max ?? null, beds: p.bedroom_option === "studio" ? 0 : Number(p.bedroom_option?.replace("_plus", "+") || 0),
  carpetArea: p.carpet_area ?? null, carpetAreaUnit: p.carpet_area_unit ?? "sqm",
  landArea: p.land_area_sqm ?? null, landAreaUnit: p.land_area_unit ?? "sqm", floorAreaUnit: p.floor_area_unit ?? "sqm",
  areaUnit: p.floor_area_unit ?? "sqm",
  amenities: (p.features ?? []).map((feature) => ({ name: feature.name, slug: feature.slug, quantity: feature.quantity, value_type: feature.value_type })),
  baths: p.bathroom_option === "3_plus" ? 3 : Number(p.bathroom_option || 0), cars: p.car_space_option === "3_plus" ? 3 : Number(p.car_space_option || 0), sqm: p.floor_area_sqm || 0, posterName: p.organization?.name || "Briksy member",
  posterAvatar: p.organization?.logo_url || BusinessPlaceholder, badge: p.status || "Verified listing", lat: p.location.latitude || 0,
  lng: p.location.longitude || 0, isFavourite: Boolean(p.is_favourite), isBriksyExclusive: Boolean(p.is_briksy_exclusive),
  purpose: p.listing_purpose,
  transactionStatus: p.transaction_status,
  isAuction: Boolean(p.is_auction),
  propertyCategory: p.property_category ?? p.property_type?.category,
  propertyType: p.property_type?.name,
});
