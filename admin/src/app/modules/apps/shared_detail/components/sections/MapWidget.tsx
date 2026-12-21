import { type ReactNode } from "react";
import { LocationMapPreview } from "../../../../../services/features/maps/LocationMapPreview";
import type { MapSectionConfig } from "../../core/DetailTypes";

type LocationMapCardProps = {
  title?: string;
  latitude?: unknown;
  longitude?: unknown;
  address?: string | null;
  shortLocation?: string | null;
  targetLabel?: string | null;
  isPinned?: boolean;
  pinnedContent?: ReactNode;
  onEdit?: () => void;
};

const MAP_HEIGHT = 250;

const normalizeCoordinate = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

export function LocationMapCard({
  title = "Location Map",
  latitude,
  longitude,
  address,
  shortLocation,
  targetLabel,
  isPinned,
  pinnedContent,
  onEdit,
}: LocationMapCardProps) {
  const lat = normalizeCoordinate(latitude);
  const lng = normalizeCoordinate(longitude);
  const hasCoords = lat !== null && lng !== null;
  const pinned = isPinned ?? hasCoords;

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 }} className="p-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="fw-semibold" style={{ fontSize: 14.5, color: "#1f160d" }}>{title}</span>
        <span
          style={{
            background: pinned ? "#e8f5ee" : "#faf7f2",
            border: `1px solid ${pinned ? "#b8dfc8" : "#e6ddd2"}`,
            color: pinned ? "#1f7a4c" : "#6b5a48",
            borderRadius: 999,
            padding: "2px 10px",
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          {pinned ? "Pinned" : "Unpinned"}
        </span>
      </div>

      {pinned ? (
        <div style={{ height: MAP_HEIGHT, maxHeight: MAP_HEIGHT, overflow: "hidden", borderRadius: 12 }}>
          {pinnedContent ?? (
            <LocationMapPreview latitude={lat} longitude={lng} address={address ?? ""} height={MAP_HEIGHT} onChange={() => {}} />
          )}
        </div>
      ) : (
        <div
          className="d-flex flex-column align-items-center justify-content-center text-center p-4"
          style={{
            height: MAP_HEIGHT,
            maxHeight: MAP_HEIGHT,
            position: "relative",
            borderRadius: 12,
            border: "1px solid #ece4da",
            background: "repeating-linear-gradient(0deg, #faf7f2, #faf7f2 21px, #efe9e0 22px), repeating-linear-gradient(90deg, transparent, transparent 21px, #efe9e0 22px)",
            backgroundBlendMode: "multiply",
            overflow: "hidden",
          }}
        >
          {shortLocation && (
            <span
              style={{
                position: "absolute",
                top: 10,
                left: 10,
                background: "#fff",
                border: "1px solid #e6ddd2",
                borderRadius: 999,
                padding: "3px 9px",
                fontSize: 10.5,
                fontWeight: 600,
                color: "#4a3d31",
                maxWidth: "calc(100% - 20px)",
                zIndex: 1,
              }}
              className="text-truncate"
            >
              ⌖ {shortLocation}
            </span>
          )}
          <svg viewBox="0 0 320 180" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
            <path d="M 0 135 Q 160 90 320 140" fill="none" stroke="#dfd6ca" strokeWidth="2.5" />
            <path d="M 110 0 Q 150 90 130 180" fill="none" stroke="#e8e0d6" strokeWidth="1.5" />
          </svg>
          <div style={{ position: "relative", zIndex: 1, width: 28, height: 28, borderRadius: "50%", background: "#fff", border: "1px solid #dfd6ca", display: "flex", alignItems: "center", justifyContent: "center", marginTop: 18, marginBottom: 8, color: "#5c4e41" }}>⌖</div>
          <div style={{ position: "relative", zIndex: 1, fontSize: 11.5, color: "#5c4e41", marginBottom: onEdit ? 10 : 0 }} className="text-truncate mw-100 px-2">
            Pin coordinates for <strong>{targetLabel || "address"}</strong>
          </div>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              style={{ position: "relative", zIndex: 1, background: "#2e2214", color: "#fff", border: "none", borderRadius: 999, padding: "6px 14px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}
            >
              ⌖ Auto-locate Address
            </button>
          )}
        </div>
      )}
    </div>
  );
}

type Props<T> = {
  config: MapSectionConfig<T>;
  data: T;
  onTriggerAction?: (labelMatch: string) => void;
};

const MapWidget = <T,>({ config, data, onTriggerAction }: Props<T>) => {
  const record = (data ?? {}) as Record<string, unknown>;
  const latitude = typeof config.latAccessor === "function" ? config.latAccessor(data) : record?.[config.latAccessor];
  const longitude = typeof config.lngAccessor === "function" ? config.lngAccessor(data) : record?.[config.lngAccessor];

  const str = (k: string) => (typeof record[k] === "string" ? (record[k] as string) : "");
  const shortLocation = [str("address_line_1") || str("address") || str("location") || str("name") || str("title"), [str("state"), str("postcode")].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(" · ");

  return (
    <LocationMapCard
      title={config.title || "Location Map"}
      latitude={latitude}
      longitude={longitude}
      address={str("full_address") || str("address") || str("location")}
      shortLocation={shortLocation}
      targetLabel={str("suburb") || str("location") || str("address") || str("name") || str("title")}
      onEdit={onTriggerAction ? () => onTriggerAction("Edit") : undefined}
    />
  );
};

export default MapWidget;
