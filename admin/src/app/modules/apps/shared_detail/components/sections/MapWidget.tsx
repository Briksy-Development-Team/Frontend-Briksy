import { useEffect, useState, type ReactNode } from "react";
import { LocationMapPreview } from "../../../../../services/features/maps/LocationMapPreview";
import type { MapSectionConfig } from "../../core/DetailTypes";

type LocationMapCardProps = {
  title?: string;
  latitude?: unknown;
  longitude?: unknown;
  address?: string | null;
  shortLocation?: string | null;
  record?: Record<string, unknown> | null;
  targetLabel?: string | null;
  isPinned?: boolean;
  pinnedContent?: ReactNode;
  mapHeight?: number;
  onEdit?: () => void;
};

const MAP_HEIGHT = 195;
const MONO = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const formatShortLocation = (rec?: Record<string, unknown> | null) => {
  const str = (k: string) => (typeof rec?.[k] === "string" ? (rec[k] as string) : "");
  const street = str("address_line_1") || str("address") || str("location") || str("name") || str("title");
  const suburb = str("suburb");
  const area = [suburb, str("state"), str("postcode")].filter(Boolean).join(" ");
  const hasSuburb = Boolean(suburb && street.toLowerCase().includes(suburb.toLowerCase()));
  return area && !hasSuburb ? [street, area].filter(Boolean).join(", ") : street || area;
};

const normalizeCoordinate = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

export function LocationMapCard({
  title = "Property location",
  latitude,
  longitude,
  address,
  shortLocation,
  record,
  targetLabel,
  isPinned,
  pinnedContent,
  mapHeight = MAP_HEIGHT,
  onEdit,
}: LocationMapCardProps) {
  const [mapFailed, setMapFailed] = useState(false);
  const lat = normalizeCoordinate(latitude);
  const lng = normalizeCoordinate(longitude);
  const hasCoords = lat !== null && lng !== null;
  const pinned = isPinned ?? hasCoords;
  const hasApiKey = Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim());
  const canRenderLiveMap = Boolean(pinnedContent || (hasCoords && hasApiKey && !mapFailed));
  const displayAddr = shortLocation || formatShortLocation(record) || address || targetLabel || "No address provided";

  useEffect(() => {
    setMapFailed(false);
  }, [lat, lng, address]);

  return (
    <div className="briksy-d-card h-100 d-flex flex-column">
      <div className="briksy-d-card-head briksy-d-card-head--divided">
        <span className="briksy-d-card-title">{title}</span>
      </div>

      {pinned && canRenderLiveMap ? (
        <div style={{ height: mapHeight, maxHeight: mapHeight, overflow: "hidden", borderRadius: 12, border: "1px solid #e2dbd0" }}>
          {pinnedContent ?? (
            <LocationMapPreview
              latitude={lat}
              longitude={lng}
              address={address ?? ""}
              height={mapHeight}
              onChange={() => {}}
              onError={() => setMapFailed(true)}
            />
          )}
        </div>
      ) : (
        <div
          className="d-flex flex-column align-items-center justify-content-center text-center p-3"
          style={{
            height: mapHeight,
            maxHeight: mapHeight,
            position: "relative",
            borderRadius: 12,
            border: "1px solid #e2dbd0",
            backgroundColor: "#f8f6f1",
            backgroundImage:
              "linear-gradient(to right, #ede9e0 1px, transparent 1px), linear-gradient(to bottom, #ede9e0 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            overflow: "hidden",
          }}
        >
          <svg
            viewBox="0 0 320 195"
            preserveAspectRatio="none"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          >
            <path d="M 106 0 Q 130 95 120 195" fill="none" stroke="rgba(255, 255, 255, 0.92)" strokeWidth="4" />
            <path d="M 0 146 Q 155 108 320 132" fill="none" stroke="rgba(255, 255, 255, 0.92)" strokeWidth="4" />
          </svg>

          <div
            style={{
              position: "relative",
              zIndex: 1,
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "#291e14",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 6px rgba(31, 22, 13, 0.16)",
              marginBottom: 10,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>

          <span
            className="text-truncate"
            style={{
              position: "relative",
              zIndex: 1,
              background: "#ffffff",
              border: "1px solid #dfd8ce",
              borderRadius: 4,
              padding: "6px 14px",
              fontSize: 12,
              fontWeight: 500,
              color: "#1f160d",
              boxShadow: "0 1px 2px rgba(31, 22, 13, 0.04)",
              maxWidth: "88%",
              marginBottom: 8,
            }}
          >
            {displayAddr}
          </span>

          <span
            style={{
              position: "relative",
              zIndex: 1,
              background: "rgba(255, 255, 255, 0.94)",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 11,
              color: "#7a6b5d",
            }}
          >
            {pinned ? "Pinned coordinates ready" : "Illustrative location preview"}
          </span>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mt-auto pt-4">
        <span
          style={{
            background: pinned ? "#e8f5ee" : "#f1ece3",
            color: pinned ? "#1f7a4c" : "#6b5a48",
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 11.5,
            fontWeight: 500,
            fontFamily: MONO,
          }}
        >
          {pinned ? "Pinned" : "Unpinned"}
        </span>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              fontSize: 11.5,
              fontWeight: 500,
              fontFamily: MONO,
              color: "#1f160d",
              cursor: "pointer",
            }}
          >
            Locate address
          </button>
        )}
      </div>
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

  return (
    <LocationMapCard
      title={config.title || "Location"}
      latitude={latitude}
      longitude={longitude}
      address={str("full_address") || str("address") || str("location")}
      shortLocation={formatShortLocation(record)}
      targetLabel={str("suburb") || str("location") || str("address") || str("name") || str("title")}
      mapHeight={config.mapHeight}
      onEdit={onTriggerAction ? () => onTriggerAction("Edit") : undefined}
    />
  );
};

export default MapWidget;
