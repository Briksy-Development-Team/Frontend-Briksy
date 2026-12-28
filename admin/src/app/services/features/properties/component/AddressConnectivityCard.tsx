import type { Property } from "../property.types";

type AddressEntry = string | { full_address?: string | null; address?: string | null; label?: string | null };

type ConnectivityProperty = Property & {
  nbn_availability?: string | null;
  nbn_type?: string | null;
  addresses?: AddressEntry[] | null;
};

export default function AddressConnectivityCard({ data }: { data: ConnectivityProperty }) {
  const primaryAddress = data?.address_line_1 || data?.address || "";
  const seenAddresses = new Set(primaryAddress.trim() ? [primaryAddress.trim().toLowerCase()] : []);
  const extraAddresses: Array<{ label: string; value: string }> = [];

  const pushUnique = (label: string, raw?: string | null) => {
    const val = raw?.trim();
    if (!val) return;
    const key = val.toLowerCase();
    if (seenAddresses.has(key)) return;
    seenAddresses.add(key);
    extraAddresses.push({ label, value: val });
  };

  pushUnique("Alternate address", data?.address);
  pushUnique("Full address", data?.full_address);
  pushUnique("Formatted address", data?.formatted_address);
  (data?.addresses ?? []).forEach((entry, idx) => {
    if (typeof entry === "string") {
      pushUnique(`Additional address ${idx + 1}`, entry);
    } else if (entry) {
      pushUnique(entry.label || `Additional address ${idx + 1}`, entry.full_address || entry.address);
    }
  });

  const fields = [
    ["Street address", primaryAddress || "—"],
    ["Unit", data?.address_line_2 || "—"],
    ["Suburb", data?.suburb || "—"],
    ["State", data?.state || "—"],
    ["Postcode", data?.postcode || "—"],
    ["Country", data?.country || "—"],
    ["Verified address", data?.location_verified ? "Yes" : "No"],
    ["Place reference", data?.place_id || "—"],
    ...(data?.latitude != null && data?.longitude != null
      ? [["Coordinates", `${Number(data.latitude).toFixed(5)}, ${Number(data.longitude).toFixed(5)}`] as const]
      : []),
  ] as const;

  const nbnValue = data?.nbn_availability || data?.nbn_type || "—";

  return (
    <div className="briksy-d-card h-100 d-flex flex-column">
      <div className="briksy-d-card-head briksy-d-card-head--divided">
        <span className="briksy-d-card-title">Address &amp; connectivity</span>
      </div>

      <div className="briksy-d-fields-3-eq mb-4" style={{ rowGap: 22 }}>
        {fields.map(([label, val]) => (
          <div key={label}>
            <div className="briksy-d-label">{label}</div>
            <div className="briksy-d-val">{val}</div>
          </div>
        ))}
      </div>

      {extraAddresses.length > 0 && (
        <div className="pt-3 mb-4 d-flex flex-column gap-3" style={{ borderTop: "1px solid #f0eae1" }}>
          {extraAddresses.map((addr) => (
            <div key={addr.label}>
              <div className="briksy-d-label">{addr.label}</div>
              <div className="briksy-d-val">{addr.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-auto pt-3" style={{ borderTop: "1px solid #f0eae1" }}>
        <div className="briksy-d-kv" style={{ padding: "2px 0" }}>
          <span style={{ color: "#7a6b5d" }}>NBN availability</span>
          <span className="fw-semibold text-end">{nbnValue}</span>
        </div>
      </div>
    </div>
  );
}
