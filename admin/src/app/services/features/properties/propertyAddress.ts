type AddressSource = {
  address_line_1?: string | null;
  address_line_2?: string | null;
  address?: string | null;
  full_address?: string | null;
  formatted_address?: string | null;
  suburb?: string | null;
  state?: string | null;
  postcode?: string | null;
};

const value = (input?: string | null) => input?.trim() || "";

export const formatPropertyAddress = (source: AddressSource, fallback = "Untitled Property Draft") => {
  let line1 = value(source.address_line_1) || value(source.address);
  const line2 = value(source.address_line_2);
  const full = value(source.formatted_address) || value(source.full_address);

  if (full && !value(source.suburb) && !value(source.state) && !value(source.postcode)) return full.replace(/\s+/g, " ").replace(/\s*,\s*,+/g, ",").trim().replace(/^,|,$/g, "");
  if (line2 && line1 && /^\d+[A-Za-z]?$/.test(line2) && /^\d+[A-Za-z]?\s+/.test(line1)) line1 = `${line2}/${line1}`;
  else if (line2) line1 = line1 ? `${line2}, ${line1}` : line2;

  const locality = [value(source.state), value(source.postcode)].filter(Boolean).join(" ");
  const parts = [line1, value(source.suburb), locality].filter(Boolean);
  return parts.join(", ") || full || fallback;
};
