import axiosInstance from "../../api/axiosInstance";
import { getAuth } from "../../../modules/auth/core/AuthHelpers";
import type {
  Addon,
  BillingCheckoutAddonSelection,
  BillingCheckoutResponse,
  CompanySubscription,
  BillingCheckoutVerificationResponse,
  DynamicIdSetting,
  SubscriptionPlanBilling,
  BillingInvoice,
} from "./billing.types";
import { buildApiParams } from "../../utils/buildApiParams";

const getBasePath = () => {
  const auth = getAuth();
  const abilities = auth?.abilities ?? [];

  return abilities.some((role) => role === "super_admin" || role === "super_admin_employee") ? "/super-admin" : "/admin";
};

export const fetchSuperAdminDynamicIdSettingsApi = async (): Promise<DynamicIdSetting[]> => {
  const response = await axiosInstance.get(`${getBasePath()}/dynamic-id-settings`);
  const raw = response.data?.data;
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.data)) return raw.data;
  return [];
};

export const saveSuperAdminDynamicIdSettingApi = async (
  payload: Partial<DynamicIdSetting> & { entity_type: string },
  id?: string,
): Promise<DynamicIdSetting> => {
  const response = id
    ? await axiosInstance.put(`${getBasePath()}/dynamic-id-settings/${id}`, payload)
    : await axiosInstance.post(`${getBasePath()}/dynamic-id-settings`, payload);

  return response.data.data as DynamicIdSetting;
};

export const deleteSuperAdminDynamicIdSettingApi = async (id: string) => {
  await axiosInstance.delete(`${getBasePath()}/dynamic-id-settings/${id}`);
};

export const fetchSuperAdminAddonsApi = async (): Promise<Addon[]> => {
  const response = await axiosInstance.get(`${getBasePath()}/addons`);
  const raw = response.data?.data;
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.data)) return raw.data;
  return [];
};

export const saveSuperAdminAddonApi = async (
  payload: Partial<Addon>,
  id?: string,
): Promise<Addon> => {
  const response = id
    ? await axiosInstance.put(`${getBasePath()}/addons/${id}`, payload)
    : await axiosInstance.post(`${getBasePath()}/addons`, payload);

  return response.data.data as Addon;
};

export const attachAddonToPlanApi = async (
  planId: string,
  addonId: string,
  payload: { included_quantity?: number | null; is_included?: boolean } = {},
) => {
  const response = await axiosInstance.post(`${getBasePath()}/plans/${planId}/addons`, {
    addon_id: addonId,
    ...payload,
  });

  return response.data.data as SubscriptionPlanBilling;
};

export const detachAddonFromPlanApi = async (planId: string, addonId: string) => {
  const response = await axiosInstance.delete(`${getBasePath()}/plans/${planId}/addons/${addonId}`);
  return response.data.data as SubscriptionPlanBilling;
};

export const deleteSuperAdminAddonApi = async (id: string) => {
  await axiosInstance.delete(`${getBasePath()}/addons/${id}`);
};

export const toggleSuperAdminAddonApi = async (id: string, is_active: boolean) => {
  const response = await axiosInstance.patch(`${getBasePath()}/addons/${id}/toggle`, { is_active });
  return response.data.data as Addon;
};

export const fetchSuperAdminSubscriptionsApi = async (params?: Record<string, string>): Promise<CompanySubscription[]> => {
  const response = await axiosInstance.get(`${getBasePath()}/subscriptions`, {
    params: buildApiParams({
      search: params?.search,
      filters: {
        organization_id: params?.organization_id,
        plan_id: params?.plan_id,
        status: params?.status,
        billing_cycle: params?.billing_cycle,
      },
    }),
  });
  const raw = response.data?.data;
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.data)) return raw.data;
  return [];
};

export const fetchBillingCurrentSubscriptionApi = async (): Promise<CompanySubscription | null> => {
  const response = await axiosInstance.get("/admin/billing/current-subscription");
  return response.data.data?.subscription ?? null;
};

export const fetchBillingPlansApi = async (): Promise<SubscriptionPlanBilling[]> => {
  const response = await axiosInstance.get("/admin/billing/plans");
  return response.data.data?.plans ?? [];
};

export const fetchBillingAddonsApi = async (): Promise<Addon[]> => {
  const response = await axiosInstance.get("/admin/billing/addons");
  return response.data.data?.addons ?? [];
};

export const fetchBillingSubscriptionsApi = async (): Promise<CompanySubscription[]> => {
  const response = await axiosInstance.get("/admin/billing/subscriptions");
  return response.data.data?.subscriptions ?? [];
};

export const fetchBillingInvoicesApi = async (): Promise<BillingInvoice[]> => {
  const response = await axiosInstance.get("/admin/billing/invoices");
  return response.data.data?.invoices ?? [];
};

export const fetchOrganizationInvoicesApi = async (organizationId: string): Promise<BillingInvoice[]> => {
  const response = await axiosInstance.get(`/super-admin/organizations/${organizationId}/invoices`);
  return response.data.data?.invoices ?? [];
};

export const purchaseBillingAddonsApi = async (addons: BillingCheckoutAddonSelection[]): Promise<{ checkout_url?: string | null }> => {
  const response = await axiosInstance.post("/admin/billing/addons/purchase", { addons });
  return response.data.data ?? {};
};

export const createBillingCheckoutApi = async (payload: {
  plan_id: string;
  billing_cycle: "monthly" | "yearly";
  addons?: BillingCheckoutAddonSelection[];
}): Promise<BillingCheckoutResponse> => {
  const response = await axiosInstance.post("/admin/billing/checkout", payload);
  return response.data.data ?? {};
};

export const verifyBillingCheckoutSessionApi = async (
  checkoutSessionId: string,
): Promise<BillingCheckoutVerificationResponse> => {
  const response = await axiosInstance.get(`/admin/billing/checkout/${checkoutSessionId}`);
  return response.data.data ?? {};
};
