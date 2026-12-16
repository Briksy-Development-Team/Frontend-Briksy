import axiosInstance from "../../api/axiosInstance";

export type PropertyAnalytics = {
  period: { from: string; to: string };
  coverage_start?: string | null;
  metrics: Record<string, number | null>;
  breakdowns: { traffic_source: Record<string, number>; device_type: Record<string, number> };
  series: Array<{ date: string; impressions: number; views: number; enquiries: number; saves: number; shares: number }>;
};

export const fetchPropertyAnalyticsApi = async (id: string, from?: string, to?: string) => {
  const base = window.location.pathname.startsWith("/super-admin") ? "/super-admin" : "/admin";
  const response = await axiosInstance.get<{ data: PropertyAnalytics }>(`${base}/properties/${id}/analytics`, {
    params: { from, to },
  });
  return response.data.data;
};
