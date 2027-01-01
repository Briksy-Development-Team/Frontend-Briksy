import type { Addon } from "./billing.types";

/** Must match Addon::priceForBillingCycle in the backend, which sets the charged amount. */
export const getAddonCyclePrice = (
  addon: Pick<Addon, "pricing_type" | "monthly_price" | "yearly_price" | "one_time_price">,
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
