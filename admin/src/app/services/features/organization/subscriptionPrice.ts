type SubscriptionPriceSource = {
  amount?: number | string | null;
  monthly_rate?: number | string | null;
  billing_cycle?: string | null;
} | null | undefined;

const isYearly = (sub: SubscriptionPriceSource) => ["yearly", "annual"].includes(sub?.billing_cycle ?? "");

/** The price actually billed each cycle: the full yearly amount for yearly plans. */
export const formatSubscriptionPrice = (sub: SubscriptionPriceSource): string => {
  const raw = isYearly(sub) ? sub?.amount : sub?.amount ?? sub?.monthly_rate;
  if (raw == null || raw === "") return "—";
  const value = Number(raw);
  return Number.isFinite(value)
    ? `$${value.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : "—";
};

export const getSubscriptionPlanLabel = (sub: SubscriptionPriceSource) => (isYearly(sub) ? "Yearly plan" : "Monthly plan");
export const getSubscriptionRateLabel = (sub: SubscriptionPriceSource) => (isYearly(sub) ? "Yearly rate" : "Monthly rate");
export const getSubscriptionRateSuffix = (sub: SubscriptionPriceSource) => (isYearly(sub) ? "/yr" : "/mo");
