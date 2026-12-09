import api from "../clients.api";
import type { ApiPage } from "../clients.api";

export type PublicService = {
  id: string;
  generated_id?: string;
  display_id?: string;
  name: string;
  title?: string | null;
  category?: string | null;
  slug?: string | null;
  description?: string | null;
  service_area?: string | null;
  service_area_geometry?: { type: "Polygon"; coordinates: number[][][] } | null;
  rate_from?: number | null;
  rate_to?: number | null;
  organization?: {
    id: string;
    name: string;
    slug?: string | null;
    is_verified: boolean;
    contact_email?: string | null;
    contact_phone?: string | null;
    address?: string | null;
    state?: string | null;
    postcode?: string | null;
    logo_url?: string | null;
    banner_url?: string | null;
  } | null;
  images: { id: string; url: string; is_primary: boolean; sort_order: number }[];
  videos: { id: string; url: string; is_primary: boolean; sort_order: number }[];
  shorts?: { id: string; url: string; sort_order?: number }[];
};

export const getServices = async (params: Record<string, string | number | undefined> = {}) =>
  {
    const response = (await api.get<ApiPage<PublicService>>("/seeker/services", { params: { per_page: 24, ...params } })).data;
    return {
      ...response,
      data: response.data
        .map((service) => ({
          ...service,
          id: service.id || service.generated_id || service.display_id,
        }))
        .filter((service): service is PublicService => Boolean(service.id)),
    };
  };

export const getService = async (id: string): Promise<{ data: PublicService }> => {
  const safeId = id?.trim();
  if (!safeId || safeId === "null" || safeId === "undefined") {
    throw new Error("A service identifier is required.");
  }
  return (await api.get<{ data: PublicService }>(`/seeker/services/${encodeURIComponent(safeId)}`)).data;
};
