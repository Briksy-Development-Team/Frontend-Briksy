export const AUSTRALIAN_STATES = [
  ["NSW", "New South Wales (NSW)"], ["VIC", "Victoria (VIC)"], ["QLD", "Queensland (QLD)"], ["WA", "Western Australia (WA)"],
  ["SA", "South Australia (SA)"], ["TAS", "Tasmania (TAS)"], ["ACT", "Australian Capital Territory (ACT)"], ["NT", "Northern Territory (NT)"],
] as const;

export const normalizeAustralianState = (value?: string | null): string => {
  const normalized = (value ?? "").trim().toUpperCase();
  const names: Record<string, string> = { "NEW SOUTH WALES": "NSW", VICTORIA: "VIC", QUEENSLAND: "QLD", "WESTERN AUSTRALIA": "WA", "SOUTH AUSTRALIA": "SA", TASMANIA: "TAS", "AUSTRALIAN CAPITAL TERRITORY": "ACT", "NORTHERN TERRITORY": "NT" };
  return names[normalized] ?? (AUSTRALIAN_STATES.some(([code]) => code === normalized) ? normalized : value ?? "");
};
