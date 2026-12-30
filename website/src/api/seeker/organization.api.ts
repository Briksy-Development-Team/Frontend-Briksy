import api from "../clients.api";
import type { ApiPage } from "../clients.api";

export type PublicOrganization = {
  id: string;
  generated_id?: string | null;
  display_id?: string | null;
  name: string;
  slug: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
  rating: number;
  reviews_count?: number;
  reviews?: Array<{
    id: string | number;
    author?: string;
    avatar?: string;
    context?: string;
    rating: number;
    text?: string;
  }>;
  abn?: string | null;
  is_verified: boolean;
  is_briksy_exclusive?: boolean;
  is_favourite?: boolean;
  organization?: { id?: string; name?: string | null; logo_url?: string | null } | null;
  established_year?: number | null;
  licensed_staff_seats?: number | null;
  builder_project_count?: number | null;
  contact?: { email: string | null; phone: string | null };
  type?: { name: string; label?: string; display_name?: string | null; slug: string; module?: string | null; capability_profile?: string | null } | null;
  services?: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    starting_price?: number | null;
    rate_from?: number | null;
    rate_to?: number | null;
    service_area?: string | null;
    service_area_geometry?: { type: "Polygon"; coordinates: number[][][] } | null;
    images?: { id: string; url: string }[];
    videos?: { id: string; url: string }[];
  }[];
  address?: string | null;
  state?: string | null;
  postcode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  distance_km?: number | null;
  description?: string | null;
  website?: string | null;
  google_reviews_url?: string | null;
  social_links?: Record<string, string>;
  service_areas?: string[];
  opening_hours?: Record<string, { closed?: boolean; intervals?: Array<{ open: string; close: string }> }> | null;
  service_area_geometry?: { type: "Polygon"; coordinates: number[][][] } | null;
  builder_profile?: {
    tagline?: string | null;
    short_introduction?: string | null;
    company_description?: string | null;
    specialisations?: string[];
    service_areas?: string[];
    website?: string | null;
    google_reviews_url?: string | null;
    social_links?: Record<string, string>;
    years_in_business?: number | null;
    faqs?: Array<{ question?: string; answer?: string }>;
    information_packs?: Array<{ id: string; url: string; name?: string; category?: string }>;
    verification_status?: string | null;
  } | null;
  intro_video_url?: string | null;
  reel_urls?: string[];
  shorts?: { id: string; url: string; sort_order?: number }[];
  agents?: Array<{
    id: string;
    slug: string;
    display_name?: string | null;
    designation?: string | null;
    short_introduction?: string | null;
    photo_url?: string | null;
    specialisations?: string[];
    service_areas?: string[];
    years_experience?: number | null;
    assigned_property_count?: number;
  }>;
};

export type PublicBuilderProject = {
  id: string;
  name: string;
  project_type?: string | null;
  status: string;
  description?: string | null;
  features?: string[] | null;
  location?: string | null;
  state?: string | null;
  postcode?: string | null;
  images?: { id?: string; url: string; is_primary?: boolean }[];
  videos?: { id?: string; url: string }[];
  shorts?: { id: string; url: string; sort_order?: number }[];
  organization?: { id: string; name: string; slug?: string | null; logo_url?: string | null } | null;
  creator?: { id: string; name: string; email?: string | null; mobile_number?: string | null } | null;
};

export type PublicHomeDesign = {
  id: string;
  organization_id?: string;
  name: string;
  slug?: string | null;
  reference?: string | null;
  short_description?: string | null;
  description?: string | null;
  specifications?: Record<string, unknown>;
  pricing?: Record<string, unknown>;
  service_areas?: string[];
  features?: string[];
  variants?: Array<{ id?: string; name: string; reference?: string | null; specifications?: Record<string, unknown>; pricing?: Record<string, unknown>; minimum_lot_requirements?: Record<string, unknown>; floorplans?: unknown[] }>;
  facades?: Array<{ id?: string; images?: string[]; name?: string; description?: string | null; architectural_style?: string | null; classification?: string; additional_cost?: number | string | null; is_primary?: boolean; variant_ids?: string[] }>;
  interior_options?: Array<{ id?: string; category: string; name: string; description?: string | null; additional_cost?: number | string | null; images?: string[]; is_upgrade?: boolean }>;
  inclusion_packages?: Array<{ id: string; name: string; description?: string | null; price?: number | string | null; type?: string | null }>;
  media?: PublicCatalogueMedia[];
  documents?: Array<{ id: string; url: string; name?: string; category?: string }>;
  display_homes?: Array<{ id: string; slug?: string | null; name: string; address?: string | null; suburb?: string | null; state?: string | null; postcode?: string | null }>;
  house_land_packages?: Array<{ id: string; name: string; slug?: string | null; total_price?: number | string | null; pricing_status?: string | null; suburb?: string | null; state?: string | null; postcode?: string | null }>;
  organization?: { id: string; name: string; slug?: string | null; logo_url?: string | null } | null;
};

export type PublicCatalogueMedia = {
  id: string;
  type: string;
  url: string;
  document_category?: string | null;
  is_primary?: boolean;
  sort_order?: number;
};

export type PublicDisplayHome = {
  id: string;
  name: string;
  slug?: string | null;
  address?: string | null;
  suburb?: string | null;
  state?: string | null;
  postcode?: string | null;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  opening_hours?: Record<string, unknown> | null;
  home_design?: { id: string; name: string; slug?: string | null } | null;
  variant?: { id: string; name: string; reference?: string | null } | null;
  organization?: { id: string; name: string; slug?: string | null } | null;
  images?: string[] | null;
  media?: PublicCatalogueMedia[];
};

export type PublicHouseLandPackage = {
  id: string;
  name: string;
  slug?: string | null;
  estate_name?: string | null;
  lot_number?: string | null;
  suburb?: string | null;
  state?: string | null;
  postcode?: string | null;
  land_price?: number | string | null;
  house_price?: number | string | null;
  total_price?: number | string | null;
  pricing_status?: string | null;
  description?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  home_design?: { id: string; name: string; slug?: string | null } | null;
  variant?: { id: string; name: string; reference?: string | null } | null;
  organization?: { id: string; name: string; slug?: string | null } | null;
  images?: string[] | null;
  media?: PublicCatalogueMedia[];
  land_property_listing_id?: string | null;
  land_listing?: {
    id: string;
    title?: string | null;
    status?: string | null;
    transaction_status?: string | null;
    address?: string | null;
    suburb?: string | null;
    state?: string | null;
    postcode?: string | null;
    land_area_sqm?: number | string | null;
  } | null;
};

export const getOrganizations = async (params: Record<string, string | number | boolean | undefined> = {}) => {
  const response = await api.get<ApiPage<PublicOrganization>>("/seeker/organizations", { params: { per_page: 100, ...params } });
  if (!Array.isArray(response.data?.data)) {
    throw new Error("The organizations API returned an invalid response.");
  }
  return {
    ...response.data,
    data: response.data.data
      .map((organization) => ({
        ...organization,
        id: organization.id || organization.generated_id || organization.display_id,
      }))
      .filter((organization): organization is PublicOrganization => Boolean(organization.id)),
  };
};

export const getOrganization = async (id: string): Promise<{ data: PublicOrganization }> => {
  const safeId = id?.trim();
  if (!safeId || safeId === "null" || safeId === "undefined") {
    throw new Error("An organization identifier is required.");
  }
  return (await api.get<{ data: PublicOrganization }>(`/seeker/organizations/${encodeURIComponent(safeId)}`)).data;
};

export const getBuilderProjects = async (organizationId: string): Promise<PublicBuilderProject[]> =>
  (await api.get<{ data: PublicBuilderProject[] }>(`/seeker/organizations/${organizationId}/builder-projects`)).data.data;

export const getHomeDesigns = async (organizationId: string): Promise<PublicHomeDesign[]> =>
  (await api.get<{ data: PublicHomeDesign[] }>("/seeker/organizations/" + organizationId + "/home-designs")).data.data;

export const getHomeDesign = async (homeDesignId: string): Promise<PublicHomeDesign> =>
  (await api.get<{ data: PublicHomeDesign }>("/seeker/home-designs/" + encodeURIComponent(homeDesignId))).data.data;

export const checkLandCompatibility = async (homeDesignId: string, payload: Record<string, string | number | undefined>) =>
  (await api.post<{ data: { status: string; requirements: Record<string, number | null>; provided: Record<string, number | null>; comparisons: Record<string, { provided: number; minimum: number; passes: boolean }>; disclaimer: string } }>(`/seeker/home-designs/${encodeURIComponent(homeDesignId)}/land-compatibility`, payload)).data.data;

export const searchHomeDesigns = async (params: Record<string, string | number | boolean | undefined> = {}) =>
  (await api.get<ApiPage<PublicHomeDesign>>("/seeker/home-designs", { params: { per_page: 20, ...params } })).data;

export const getDisplayHomes = async (organizationId: string): Promise<PublicDisplayHome[]> =>
  (await api.get<{ data: PublicDisplayHome[] }>("/seeker/organizations/" + organizationId + "/display-homes")).data.data;

export const getDisplayHome = async (displayHomeId: string): Promise<PublicDisplayHome> =>
  (await api.get<{ data: PublicDisplayHome }>(`/seeker/display-homes/${encodeURIComponent(displayHomeId)}`)).data.data;

export const searchDisplayHomes = async (params: Record<string, string | number | undefined> = {}) =>
  (await api.get<ApiPage<PublicDisplayHome>>('/seeker/display-homes', { params: { per_page: 20, ...params } })).data;

export const getHouseLandPackages = async (organizationId: string): Promise<PublicHouseLandPackage[]> =>
  (await api.get<{ data: PublicHouseLandPackage[] }>("/seeker/organizations/" + organizationId + "/house-land-packages")).data.data;

export const getHouseLandPackage = async (packageId: string): Promise<PublicHouseLandPackage> =>
  (await api.get<{ data: PublicHouseLandPackage }>(`/seeker/house-land-packages/${encodeURIComponent(packageId)}`)).data.data;

export const searchHouseLandPackages = async (params: Record<string, string | number | undefined> = {}) =>
  (await api.get<ApiPage<PublicHouseLandPackage>>('/seeker/house-land-packages', { params: { per_page: 20, ...params } })).data;

export const submitBuilderEnquiry = async (payload: Record<string, unknown>) =>
  (await api.post<{ message: string; data?: unknown }>("/seeker/builder-enquiries", payload)).data;

export const trackBuilderAnalytics = async (organizationId: string, payload: Record<string, unknown>) => {
  await api.post(`/seeker/organizations/${encodeURIComponent(organizationId)}/builder-analytics/events`, payload);
};

export const getBuilderProject = async (projectId: string): Promise<{ data: PublicBuilderProject }> =>
  (await api.get<{ data: PublicBuilderProject }>(`/seeker/builder-projects/${projectId}`)).data;
