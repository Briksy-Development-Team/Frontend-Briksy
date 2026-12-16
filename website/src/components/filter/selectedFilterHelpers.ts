export type FilterChip = {
  id: string;
  key: string;
  value?: string;
  label: string;
};

const FILTER_PARAM_KEYS: Record<string, string> = {
  keyword: "q",
  priceMin: "min_price",
  priceMax: "max_price",
  carSpaces: "car_spaces",
  landSizeMin: "min_land_size",
  landSizeMax: "max_land_size",
  propertyTypes: "property_types",
  showPriceOnly: "has_price",
};

const SKIP_URL_KEYS = new Set([
  "page",
  "type",
  "tab",
  "purpose",
  "transaction_status",
  "sort",
  "direction",
  "service_slug",
  "view",
  "section",
  "agent_type",
  "location",
]);

const BOOL_LABELS: Record<string, string> = {
  verified: "Licence verified",
  accepting: "Accepting new",
  emergency: "24/7 Emergency",
  freeQuote: "Free quotes",
  showPriceOnly: "With price only",
  has_price: "With price only",
};

const formatChipLabel = (key: string, val: string): string => {
  if (BOOL_LABELS[key]) return BOOL_LABELS[key];
  if (key === "bedrooms") return `${val.replace(/\+$/, "")}+ Bed`;
  if (key === "bathrooms") return `${val.replace(/\+$/, "")}+ Bath`;
  if (key === "carSpaces" || key === "car_spaces") return `${val.replace(/\+$/, "")}+ Car`;
  if (key === "priceMin" || key === "min_price") return `Min $${Number(val).toLocaleString()}`;
  if (key === "priceMax" || key === "max_price") return `Max $${Number(val).toLocaleString()}`;
  if (key === "landSizeMin" || key === "min_land_size") return `Min ${val} m²`;
  if (key === "landSizeMax" || key === "max_land_size") return `Max ${val} m²`;
  if (key === "soldWithin") return `Sold within ${val}`;
  return val;
};

export const buildFilterQueryParams = (values: Record<string, unknown>, params: URLSearchParams) => {
  const scalarKeys = new Set(["bedrooms", "bathrooms", "carSpaces"]);
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "" || value === false || key === "propertyFor") return;
    const paramKey = FILTER_PARAM_KEYS[key] || key;
    if (Array.isArray(value)) {
      const cleaned = value.map(String).filter((v) => v && v !== "any");
      if (cleaned.length === 0) return;
      if (scalarKeys.has(key)) params.set(paramKey, cleaned[0].replace(/\+$/, ""));
      else cleaned.forEach((v) => params.append(`${paramKey}[]`, v));
    } else if (key === "showPriceOnly") {
      if (value) params.set(paramKey, "1");
    } else {
      params.set(paramKey, String(value).trim());
    }
  });
};

export const extractFilterChips = (source: Record<string, unknown> | URLSearchParams): FilterChip[] => {
  const chips: FilterChip[] = [];
  if (source instanceof URLSearchParams) {
    const seen = new Set<string>();
    source.forEach((rawVal, rawKey) => {
      const key = rawKey.replace(/\[\]$/, "");
      if (SKIP_URL_KEYS.has(key) || key === "q" || !rawVal.trim() || rawVal === "any") return;
      if (rawKey.endsWith("[]")) {
        const id = `${rawKey}:${rawVal}`;
        if (!seen.has(id)) {
          seen.add(id);
          chips.push({ id, key: rawKey, value: rawVal, label: formatChipLabel(key, rawVal) });
        }
      } else if (!seen.has(rawKey)) {
        seen.add(rawKey);
        if (rawVal === "false" || rawVal === "0") return;
        chips.push({ id: rawKey, key: rawKey, value: rawVal, label: formatChipLabel(key, rawVal) });
      }
    });
    return chips;
  }

  Object.entries(source).forEach(([key, value]) => {
    if (SKIP_URL_KEYS.has(key) || key === "propertyFor" || value == null || value === "" || value === false) return;
    if (Array.isArray(value)) {
      value.map(String).filter((v) => v && v !== "any").forEach((v) => {
        chips.push({ id: `${key}:${v}`, key, value: v, label: formatChipLabel(key, v) });
      });
    } else {
      const str = String(value).trim();
      if (str && str !== "any") chips.push({ id: key, key, value: str, label: formatChipLabel(key, str) });
    }
  });
  return chips;
};

export const removeFilterChipFromRecord = (prev: Record<string, unknown>, chip: FilterChip) => {
  const next = { ...prev };
  const cur = next[chip.key];
  if (Array.isArray(cur) && chip.value !== undefined) {
    const filtered = cur.filter((v) => String(v) !== chip.value);
    if (filtered.length > 0) next[chip.key] = filtered;
    else delete next[chip.key];
  } else {
    delete next[chip.key];
  }
  return next;
};
