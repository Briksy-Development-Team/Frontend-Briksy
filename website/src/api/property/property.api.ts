import api from "../clients.api";
import type { ApiPage } from "../clients.api";

type PropertyAnalyticsEvent =
  | "property_impression"
  | "property_share"
  | "property_phone_reveal"
  | "property_email_click"
  | "property_gallery_open"
  | "property_floorplan_view"
  | "property_video_play"
  | "property_inspection_view"
  | "property_inspection_registered";

const getStoredId = (storage: Storage, key: string) => {
  const existing = storage.getItem(key);
  if (existing) return existing;
  const value = typeof crypto?.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  storage.setItem(key, value);
  return value;
};

export const recordPropertyAnalyticsEvent = (
  propertyId: string,
  eventType: PropertyAnalyticsEvent,
  metadata: Record<string, unknown> = {},
) => {
  if (!propertyId || typeof window === "undefined") return;

  void api.post(
    `/seeker/properties/${encodeURIComponent(propertyId)}/analytics/events`,
    { event_type: eventType, metadata },
    {
      headers: {
        "X-Briksy-Visitor": getStoredId(window.localStorage, "briksy_visitor_id"),
        "X-Briksy-Session": getStoredId(window.sessionStorage, "briksy_session_id"),
        "Idempotency-Key": `${propertyId}:${eventType}:${Date.now()}:${Math.random()}`,
      },
    },
  ).catch(() => {
    // Analytics must never block the property detail experience.
  });
};

export type PublicProperty = {
  id: string;
  generated_id?: string;
  display_id?: string;
  title: string;
  description: string | null;
  address: string | null;
  full_address: string | null;
  status: string | null;
  is_favourite?: boolean;
  is_briksy_exclusive?: boolean;
  listing_purpose?: "SELL" | "RENT" | "BOTH" | null;
  transaction_status?: "BUY" | "LEASE" | "SOLD" | "LEASED" | null;
  is_auction?: boolean;
  auction_details?: {
    date?: string;
    time?: string;
    venue?: string;
    auctioneer?: string;
    contact?: string;
    description?: string;
  } | null;
  property_category?: string | null;
  price?: number | null;
  pricing_type?: "fixed" | "estimated" | null;
  price_min?: number | null;
  price_max?: number | null;

  property_type?: {
    name: string;
    slug?: string;
    category?: string | null;
  } | null;

  land_area_sqm?: number | null;
  land_area_unit?: "sqm" | "sqft" | null;
  car_space_option?: string | null;

  features?: {
    name: string;
    slug: string;
    id?: string;
    value_type?: "boolean" | "number";
    quantity?: number | null;
    category?: string | null;
    category_slug?: string | null;
  }[];

  rating: number;
  distance_km?: number | null;
  bedroom_option?: string | null;
  bathroom_option?: string | null;
  floor_area_sqm?: number | null;
  floor_area_unit?: "sqm" | "sqft" | null;
  carpet_area?: number | null;
  carpet_area_unit?: "sqm" | "sqft" | null;

  location: {
    suburb: string | null;
    postcode: string | null;
    latitude: number | null;
    longitude: number | null;
    state?: string | null;
  };

  organization?: {
    id: string | null;
    name: string | null;
    slug?: string | null;
    logo_url?: string | null;
    banner_url?: string | null;
    is_verified: boolean;
    established_year?: number | null;
  } | null;
  creator?: {
    id: string;
    name: string;
    email?: string | null;
    mobile_number?: string | null;
  } | null;
  agents?: {
    id: string;
    slug?: string | null;
    name?: string | null;
    display_name?: string | null;
    designation?: string | null;
    phone?: string | null;
    email?: string | null;
    professional_email?: string | null;
    professional_phone?: string | null;
    photo_url?: string | null;
    organization?: { id?: string | null; name?: string | null; slug?: string | null } | null;
  }[];

  media?: {
    id?: string;
    url: string | null;
    type: "image" | "video";
    is_primary: boolean;
  }[];

  images?: {
    url: string | null;
    is_primary: boolean;
  }[];

  videos?: {
    url: string | null;
    is_primary: boolean;
  }[];
  shorts?: { id?: string; url: string; sort_order?: number }[];
  floorplan?: { id?: string; url: string | null } | null;
};

export const getProperties = async (
  params: Record<string, string | number | boolean | string[] | undefined> = {},
) => {
  const response = await api.get<ApiPage<PublicProperty>>(
    "/seeker/properties",
    {
      params: {
        per_page: 24,
        ...params,
      },
    },
  );

  if (!response.data || !Array.isArray(response.data.data)) {
    throw new Error(
      "The properties request returned a non-API response. Check that VITE_APP_API_URL points to the deployed Laravel API (including /api) and that hosting routes /api requests to Laravel.",
    );
  }

  return {
    ...response.data,
    // Older API responses may omit the UUID while still returning the public
    // generated/display identifier. Keep cards navigable in either format.
    data: response.data.data
      .map((property) => ({
        ...property,
        id: property.id || property.generated_id || property.display_id,
      }))
      .filter((property): property is PublicProperty => Boolean(property.id)),
  };
};

export const getProperty = async (
  id: string,
): Promise<{ data: PublicProperty }> => {
  const safeId = id?.trim();
  if (!safeId || safeId === "null" || safeId === "undefined") {
    throw new Error("A property identifier is required.");
  }

  const response = await api.get<{ data: PublicProperty }>(
    `/seeker/properties/${encodeURIComponent(safeId)}`,
  );


  return response.data;
};

export type NearbyPlace = {
  id: string;
  name: string;
  address?: string | null;
  category: string;
  type?: string;
  distance_km: number;
  google_maps_uri?: string | null;
};

export const getNearbyPlaces = async (id: string): Promise<NearbyPlace[]> => {
  const response = await api.get<{ data: NearbyPlace[] }>(
    `/seeker/properties/${encodeURIComponent(id)}/nearby-places`,
  );

  return Array.isArray(response.data?.data) ? response.data.data : [];
};
