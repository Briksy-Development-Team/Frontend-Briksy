import api from "./clients.api";

export type PublicServiceCategory = {
  id?: string;
  slug: string;
  name?: string;
  label: string;
};

export const getServiceCategories = async (): Promise<PublicServiceCategory[]> => {
  const response = await api.get<{
    data: PublicServiceCategory[] | { categories?: PublicServiceCategory[] };
  }>("/service-categories", { params: { active_only: 1 } });
  const payload = response.data.data;

  return Array.isArray(payload) ? payload : payload?.categories ?? [];
};
