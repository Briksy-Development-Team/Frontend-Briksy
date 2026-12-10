import axiosInstance from "../../api/axiosInstance";
import { getAuth } from "../../../modules/auth/core/AuthHelpers";
import type { MarketingReelItem } from "../../../components/marketing/MarketingReelsSection";

export type MarketingReelEntity = "organization" | "property" | "builder-project" | "service";

const marketingReelBase = () => {
  const isSuperAdmin = typeof window !== "undefined" && window.location.pathname.startsWith("/super-admin/")
    || getAuth()?.abilities?.some((ability) => ["super_admin", "super_admin_employee"].includes(ability));
  return isSuperAdmin ? "/super-admin" : "/admin";
};

export const uploadMarketingReelsApi = async (entity: MarketingReelEntity, entityId: string, files: File[], thumbnails: Array<File | null> = []) => {
  const formData = new FormData();
  files.forEach((file) => formData.append("reels[]", file));
  const response = await axiosInstance.post<{ data: { items: MarketingReelItem[] } }>(`${marketingReelBase()}/marketing-reels/${entity}/${entityId}`, formData);
  const items = response.data.data.items;
  await Promise.all(items.map((item, index) => item.id && thumbnails[index]
    ? updateMarketingReelThumbnailApi(item.id, thumbnails[index] as File)
    : Promise.resolve()));
  return items.map((item, index) => thumbnails[index] && item.id
    ? { ...item, thumbnail_url: `/api/marketing-reels/${item.id}/thumbnail` }
    : item);
};

export const updateMarketingReelThumbnailApi = async (id: string, thumbnail: File) => {
  const formData = new FormData();
  formData.append("thumbnail", thumbnail);
  const response = await axiosInstance.post<{ data: MarketingReelItem }>(`${marketingReelBase()}/marketing-reels/${id}/thumbnail`, formData);
  return response.data.data;
};

export const deleteMarketingReelApi = async (id: string) => {
  await axiosInstance.delete(`${marketingReelBase()}/marketing-reels/${id}`);
};
