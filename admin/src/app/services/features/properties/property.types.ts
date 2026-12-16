export type PropertyImage = {
  id?: string;
  url: string;
  is_primary?: boolean;
  sort_order?: number;
};

export type PropertyVideo = {
  id?: string;
  url: string;
  is_primary?: boolean;
  sort_order?: number;
};

export type PropertyFeature = {
  id: string;
  name: string;
  slug: string;
  group_id?: string;
  value_type?: "boolean" | "number";
  quantity?: number | null;
};

export type PropertyFeatureGroup = {
  id: string;
  name: string;
  slug: string;
  features: PropertyFeature[];
};

export type PropertyOffer = {
  id: string;
  organization_id?: string | null;
  property_listing_id?: string;
  created_by?: string | null;
  title: string;
  tag_label?: string | null;
  summary?: string | null;
  description?: string | null;
  highlights?: string[] | null;
  terms?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  is_active?: boolean;
  sort_order?: number;
  creator?: {
    id: string;
    name: string;
    email?: string;
  } | null;
  property_listing?: {
    id: string;
    generated_id?: string | null;
    title?: string | null;
    address?: string | null;
  } | null;
};

export type Property = {
  id: string;
  generated_id?: string | null;
  display_id?: string | null;

  title: string;
  description?: string | null;

  status: "Draft" | "Pending Review" | "Approved" | "Rejected" | "Published" | "Archived";
  listing_purpose?: "SELL" | "RENT" | "BOTH" | null;
  transaction_status?: "BUY" | "LEASE" | "SOLD" | "LEASED" | null;
  is_auction?: boolean;
  auction_date?: string | null;
  auction_time?: string | null;
  auction_venue?: string | null;
  auctioneer?: string | null;
  auction_contact?: string | null;
  auction_description?: string | null;
  property_category?: "residential" | "commercial" | string | null;
  price?: number | null;
  pricing_type?: "fixed" | "estimated" | null;
  price_min?: number | null;
  price_max?: number | null;
  land_area_sqm?: number | null;
  land_area_unit?: "sqm" | "sqft" | null;
  floor_area_sqm?: number | null;
  floor_area_unit?: "sqm" | "sqft" | null;
  carpet_area?: number | null;
  carpet_area_unit?: "sqm" | "sqft" | null;
  bedroom_option?: string | null;
  bathroom_option?: string | null;
  car_space_option?: string | null;
  floorplan?: PropertyImage | null;
  address?: string | null;
  address_line_1?: string | null;
  address_line_2?: string | null;
  full_address?: string | null;
  formatted_address?: string | null;
  place_id?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  suburb?: string | null;
  state?: string | null;
  postcode?: string | null;
  country?: string | null;
  location_verified?: boolean;
  submitted_at?: string | null;
  reviewed_by?: string | null;
  reviewer?: {
    id: string;
    name: string;
    email?: string;
  } | null;
  reviewed_at?: string | null;
  rejection_reason?: string | null;
  published_at?: string | null;
  location_verified_by?: string | null;
  location_verifier?: {
    id: string;
    name: string;
    email?: string;
  } | null;
  location_verified_at?: string | null;
  property_type_id?: string | null;
  property_type?: {
    id: string;
    name: string;
    slug?: string;
    category?: string | null;
  } | null;

  has_briksy_exclusive_offer?: boolean;
  briksy_exclusive_offers?: PropertyOffer[];

  rating?: number;

  images?: PropertyImage[];
  videos?: PropertyVideo[];
  shorts?: PropertyVideo[];
  features?: PropertyFeature[];

  organization?: {
    id: string;
    name: string;
    slug?: string;
    is_verified?: boolean;
  } | null;

  creator?: {
    id: string;
    name: string;
    email?: string;
  } | null;

  timeline_events?: Array<{
    id: string;
    action?: string | null;
    title?: string | null;
    description?: string | null;
    comment?: string | null;
    user_name?: string | null;
    user_role?: string | null;
    created_at?: string | null;
  }>;

  created_at?: string | null;
  updated_at?: string | null;
};

export type PropertyFormValues = {
  title: string;
  organization_id?: string;
  description?: string;

  status: "Draft" | "Pending Review" | "Approved" | "Rejected" | "Published" | "Archived";

  address?: string;
  address_line_1?: string;
  address_line_2?: string;
  full_address?: string;
  formatted_address?: string;
  place_id?: string;
  latitude?: string | number;
  longitude?: string | number;
  suburb?: string;
  state?: string;
  postcode?: string;
  country?: string;
  location_verified?: boolean;
  submitted_at?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  rejection_reason?: string;
  published_at?: string;
  location_verified_by?: string;
  location_verified_at?: string;
  property_type_id?: string;
  listing_purpose?: "SELL" | "RENT" | "BOTH";
  transaction_status?: "BUY" | "LEASE" | "SOLD" | "LEASED";
  is_auction?: boolean;
  auction_date?: string | null;
  auction_time?: string | null;
  auction_venue?: string | null;
  auctioneer?: string | null;
  auction_contact?: string | null;
  auction_description?: string | null;
  price?: string | number | null;
  pricing_type?: "fixed" | "estimated";
  price_min?: string | number | null;
  price_max?: string | number | null;
  land_area_sqm?: string | number | null;
  land_area_unit?: "sqm" | "sqft";
  floor_area_sqm?: string | number | null;
  floor_area_unit?: "sqm" | "sqft";
  carpet_area?: string | number | null;
  carpet_area_unit?: "sqm" | "sqft";
  bedroom_option?: string | number | null;
  bathroom_option?: string | number | null;
  car_space_option?: string | number | null;

  images?: (File | string)[];
  videos?: (File | string)[];
  marketing_reels?: File[];
  marketing_reel_thumbnails?: Array<File | null>;
  features?: string[];
  feature_values?: Record<string, string | number | null>;
  floorplan?: File | string | null;
};

export type PropertyList = {
  id: string;
  generated_id?: string | null;
  display_id?: string | null;

  title: string;

  status: "Draft" | "Pending Review" | "Approved" | "Rejected" | "Published" | "Archived";
  listing_purpose?: "SELL" | "RENT" | "BOTH" | null;
  transaction_status?: "BUY" | "LEASE" | "SOLD" | "LEASED" | null;
  is_auction?: boolean;
  auction_date?: string | null;
  auction_time?: string | null;
  auction_venue?: string | null;
  auctioneer?: string | null;
  auction_contact?: string | null;
  auction_description?: string | null;
  property_category?: "residential" | "commercial" | string | null;
  price?: number | null;
  pricing_type?: "fixed" | "estimated" | null;
  price_min?: number | null;
  price_max?: number | null;
  land_area_sqm?: number | null;
  land_area_unit?: "sqm" | "sqft" | null;
  floor_area_sqm?: number | null;
  floor_area_unit?: "sqm" | "sqft" | null;
  carpet_area?: number | null;
  carpet_area_unit?: "sqm" | "sqft" | null;
  bedroom_option?: string | null;
  bathroom_option?: string | null;
  car_space_option?: string | null;
  floorplan?: PropertyImage | null;

  description?: string | null;

  rating?: number;

  address?: string | null;
  address_line_1?: string | null;
  address_line_2?: string | null;
  full_address?: string | null;
  formatted_address?: string | null;
  place_id?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  suburb?: string | null;
  state?: string | null;
  postcode?: string | null;
  country?: string | null;
  location_verified?: boolean;
  submitted_at?: string | null;
  reviewed_by?: string | null;
  reviewer?: {
    id: string;
    name: string;
    email?: string;
  } | null;
  reviewed_at?: string | null;
  rejection_reason?: string | null;
  published_at?: string | null;
  location_verified_by?: string | null;
  location_verifier?: {
    id: string;
    name: string;
    email?: string;
  } | null;
  location_verified_at?: string | null;
  property_type_id?: string | null;
  property_type?: {
    id: string;
    name: string;
    slug?: string;
    category?: string | null;
  } | null;

  has_briksy_exclusive_offer?: boolean;
  briksy_exclusive_offers?: PropertyOffer[];

  images?: PropertyImage[];
  videos?: PropertyVideo[];
  features?: PropertyFeature[];

  organization?: {
    id: string;
    name: string;
    slug?: string;
    is_verified?: boolean;
  } | null;

  creator?: {
    id: string;
    name: string;
    email?: string;
  } | null;

  timeline_events?: Array<{
    id: string;
    action?: string | null;
    title?: string | null;
    description?: string | null;
    comment?: string | null;
    user_name?: string | null;
    user_role?: string | null;
    created_at?: string | null;
  }>;

  created_at?: string | null;
  updated_at?: string | null;
};

export type PropertyListParams = {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
  direction?: "asc" | "desc";
  filters?: Record<string, unknown>;
};
