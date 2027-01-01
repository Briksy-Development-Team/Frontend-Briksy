import api from "../clients.api";

export type PublicPlan = {
  id: string;
  name: string;
  plan_family: string;
  description?: string | null;
  monthly_price?: number | null;
  yearly_price?: number | null;
  currency?: string;
  billing_enabled?: boolean;
  show_price?: boolean;
  popular?: boolean;
  features: { name: string; enabled: boolean; value: number | null }[];
  addons?: PublicAddon[];
};

export type PublicAddon = {
  id: string;
  name: string;
  description?: string | null;
  pricing_type: string;
  monthly_price?: number | null;
  yearly_price?: number | null;
  one_time_price?: number | null;
  currency?: string;
};

/** Must match Addon::priceForBillingCycle in the backend, which sets the charged amount. */
export const getAddonCyclePrice = (
  addon: Pick<PublicAddon, "pricing_type" | "monthly_price" | "yearly_price" | "one_time_price">,
  cycle: "monthly" | "yearly",
): number => {
  const { pricing_type, monthly_price: monthly, yearly_price: yearly, one_time_price: oneTime } = addon;
  if (pricing_type === "one_time") return oneTime ?? 0;
  const price =
    cycle === "yearly"
      ? (yearly ?? (monthly != null ? monthly * 12 : null))
      : (monthly ?? (yearly != null ? yearly / 12 : null));
  return Math.round((price ?? oneTime ?? 0) * 100) / 100;
};

export const getPublicPlans = async (): Promise<PublicPlan[]> => {
  const response = await api.get<{ data: PublicPlan[] }>("/plans/public");
  return response.data.data ?? [];
};

export type PricingInquiryPayload = {
  plan_id: string;
  name: string;
  email: string;
  phone: string;
  company_name: string;
  abn: string;
  message: string;
};

export const createPricingInquiry = async (payload: PricingInquiryPayload) => {
  const response = await api.post('/pricing-inquiries', payload);
  return response.data;
};

export type PricingInquiryAbnVerification = {
  valid: boolean;
  entityName?: string | null;
  message?: string | null;
};

export const verifyPricingInquiryAbn = async (abn: string): Promise<PricingInquiryAbnVerification> => {
  const response = await api.post<PricingInquiryAbnVerification>('/auth/verify-abn', { abn });
  return response.data;
};

export type DirectCheckoutPayload = {
  plan_id: string;
  billing_cycle: 'monthly' | 'yearly';
  name: string;
  email: string;
  phone: string;
  company_name: string;
  service_category_id?: string;
  business_type: string;
  abn_number: string;
  address: string;
  state: string;
  postcode: string;
  password: string;
  password_confirmation: string;
  addons: { addon_id: string; quantity: number }[];
};

export const createDirectCheckout = async (payload: DirectCheckoutPayload) => {
  const response = await api.post<{ data: { checkout_url: string } }>('/checkout', payload);
  return response.data.data;
};
