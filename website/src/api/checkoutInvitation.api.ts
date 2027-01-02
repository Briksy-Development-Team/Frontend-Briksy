import api from './clients.api';

export type CheckoutInvitation = {
  token: string;
  expires_at: string;
  status: string;
  plan: { id: string; name: string; description?: string | null; monthly_price: number; yearly_price: number | null; currency: string; billing_cycle: string; features?: { name: string; enabled: boolean; value?: number | null }[] };
  customer: { name?: string | null; email?: string | null; phone?: string | null; company_name?: string | null; abn?: string | null };
};

export const getCheckoutInvitation = async (token: string): Promise<CheckoutInvitation> => {
  const response = await api.get<{ data: CheckoutInvitation }>(`/checkout/${encodeURIComponent(token)}`);
  return response.data.data;
};

export const payCheckoutInvitation = async (token: string, payload: Record<string, string>) => {
  const response = await api.post<{ data: { checkout_url: string; auth?: { api_token: string; token_type?: string; abilities?: string[] } } }>(`/checkout/${encodeURIComponent(token)}/payment`, payload);
  return response.data.data;
};

export type CheckoutAbnVerification = {
  valid: boolean;
  entityName?: string | null;
  entityType?: string | null;
  message?: string | null;
};

export const verifyCheckoutAbn = async (abn: string, business_type?: string): Promise<CheckoutAbnVerification> => {
  const response = await api.post<CheckoutAbnVerification>("/auth/verify-abn", { abn, business_type });
  return response.data;
};

export const checkCheckoutMobile = async (mobile_number: string, email?: string): Promise<{ available: boolean }> => {
  const response = await api.post<{ available: boolean }>("/auth/check-mobile", { mobile_number, email: email || undefined });
  return response.data;
};

export const checkCheckoutPlan = async (email: string, plan_id: string): Promise<{ available: boolean; message?: string | null; requires_password?: boolean }> => {
  const response = await api.post<{ available: boolean; message?: string | null; requires_password?: boolean }>("/auth/check-plan", { email, plan_id });
  return response.data;
};

export const checkCheckoutAbn = async (abn: string, email?: string): Promise<{ available: boolean }> => {
  const response = await api.post<{ available: boolean }>("/auth/check-abn", { abn, email: email || undefined });
  return response.data;
};
