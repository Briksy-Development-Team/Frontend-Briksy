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
  type?: { name: string; label?: string; slug: string; module?: string | null; capability_profile?: string | null } | null;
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
  social_links?: Record<string, string>;
  service_areas?: string[];
  opening_hours?: Record<string, { closed?: boolean; intervals?: Array<{ open: string; close: string }> }> | null;
  service_area_geometry?: { type: "Polygon"; coordinates: number[][][] } | null;
  intro_video_url?: string | null;
  reel_urls?: string[];
  shorts?: { id: string; url: string; sort_order?: number }[];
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

export const getBuilderProject = async (projectId: string): Promise<{ data: PublicBuilderProject }> =>
  (await api.get<{ data: PublicBuilderProject }>(`/seeker/builder-projects/${projectId}`)).data;
