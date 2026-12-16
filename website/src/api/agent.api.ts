import api from "./clients.api";
import type { ApiPage } from "./clients.api";

export type PublicAgentProfile = {
  id: string;
  slug: string;
  display_name?: string | null;
  designation?: string | null;
  tagline?: string | null;
  short_introduction?: string | null;
  biography?: string | null;
  years_experience?: number | null;
  experience_years?: number | null;
  experience_months?: number | null;
  specialisations?: string[];
  service_areas?: string[];
  languages?: string[];
  professional_email?: string | null;
  professional_phone?: string | null;
  google_reviews_url?: string | null;
  social_links?: Record<string, string>;
  photo_url?: string | null;
  cover_image_url?: string | null;
  assigned_property_count?: number;
  organization?: { id: string; name: string; slug?: string | null; logo_url?: string | null } | null;
  agent_type?: { id: string; slug: string; name: string; label?: string } | null;
};

export const getAgentProfile = async (id: string): Promise<PublicAgentProfile> => {
  const response = await api.get<{ data: PublicAgentProfile }>(`/seeker/agents/${encodeURIComponent(id)}`);
  return response.data.data;
};

export const getAgentProfiles = async (params: Record<string, string | number | undefined> = {}) =>
  (await api.get<ApiPage<PublicAgentProfile>>("/seeker/agents", { params: { per_page: 20, ...params } })).data;

export const trackAgentAnalytics = async (
  agentProfileId: string,
  eventType: string,
  metadata: Record<string, unknown> = {},
) => api.post(`/seeker/agents/${encodeURIComponent(agentProfileId)}/analytics/events`, {
  event_type: eventType,
  metadata,
});
