import { useMemo } from "react";
import { LocationMapPreview } from "../../../../../services/features/maps/LocationMapPreview";
import type { MapSectionConfig } from "../../core/DetailTypes";

type Props<T> = {
  config: MapSectionConfig<T>;
  data: T;
};

const normalizeCoordinate = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const MapWidget = <T,>({ config, data }: Props<T>) => {
  const coordinates = useMemo(() => {
    const latitude = normalizeCoordinate(
      typeof config.latAccessor === "function" ? config.latAccessor(data) : (data as Record<string, unknown>)?.[config.latAccessor],
    );
    const longitude = normalizeCoordinate(
      typeof config.lngAccessor === "function" ? config.lngAccessor(data) : (data as Record<string, unknown>)?.[config.lngAccessor],
    );

    return { latitude, longitude };
  }, [config, data]);

  if (coordinates.latitude === null || coordinates.longitude === null) {
    return (
      <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 }} className="h-100 p-5 d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="fw-bold" style={{ fontSize: 14.5, color: "#1f160d" }}>{config.title}</span>
          <span style={{ background: "#faf7f2", border: "1px solid #e6ddd2", color: "#6b5a48", borderRadius: 999, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
            Unpinned
          </span>
        </div>
        <div
          className="d-flex flex-column align-items-center justify-content-center text-center p-4 flex-grow-1"
          style={{
            minHeight: 160,
            borderRadius: 12,
            border: "1px solid #ece4da",
            background: "repeating-linear-gradient(0deg, #faf7f2, #faf7f2 21px, #efe9e0 22px), repeating-linear-gradient(90deg, transparent, transparent 21px, #efe9e0 22px)",
            backgroundBlendMode: "multiply",
          }}
        >
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#fff", border: "1px solid #dfd6ca", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 8, color: "#5c4e41" }}>⌖</div>
          <div style={{ fontSize: 12, color: "#5c4e41" }}>No map coordinates are available for this record yet.</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e6ddd2", borderRadius: 16 }} className="h-100 p-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="fw-bold" style={{ fontSize: 14.5, color: "#1f160d" }}>{config.title}</span>
        <span style={{ background: "#e8f5ee", border: "1px solid #b8dfc8", color: "#1f7a4c", borderRadius: 999, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
          Pinned
        </span>
      </div>
      <LocationMapPreview
          latitude={coordinates.latitude}
          longitude={coordinates.longitude}
          address={undefined}
          onChange={() => {}}
          height={360}
      />
    </div>
  );
};

export default MapWidget;
