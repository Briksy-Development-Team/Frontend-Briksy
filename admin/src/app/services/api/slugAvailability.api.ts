import axiosInstance from "./axiosInstance";

export type SlugEntity = "property_amenity" | "property_amenity_category" | "service_category" | "agent_type" | "addon" | "email_template";

export async function checkSlugAvailability(entity: SlugEntity, slug: string, ignoreId?: string, basePath = "/super-admin"): Promise<boolean> {
  const response = await axiosInstance.get<{ data?: { available?: boolean } }>(`${basePath}/slug-availability`, {
    params: { entity, slug, ignore_id: ignoreId || undefined },
  });
  return response.data.data?.available !== false;
}
