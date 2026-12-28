import { useEffect, useState } from "react";
import { fetchPropertyNearbyPlacesApi, type AdminNearbyPlace } from "../property.api";

type Props = {
  data: {
    id?: string;
    latitude?: number | string | null;
    longitude?: number | string | null;
  };
};

const PAGE_SIZE = 5;

const hasCoordinate = (val?: number | string | null) =>
  val !== null && val !== undefined && val !== "" && Number.isFinite(Number(val));

const NearbyPlacesPanel = ({ data }: Props) => {
  const [places, setPlaces] = useState<AdminNearbyPlace[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const isPinned = hasCoordinate(data?.latitude) && hasCoordinate(data?.longitude);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    if (!data?.id || !isPinned) {
      setPlaces([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    void fetchPropertyNearbyPlacesApi(data.id)
      .then((items) => { if (active) setPlaces(items); })
      .catch(() => { if (active) setPlaces([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [data?.id, isPinned]);

  const visiblePlaces = places.slice(0, visibleCount);
  const hasMore = visibleCount < places.length;
  const canShowLess = visibleCount > PAGE_SIZE && places.length > PAGE_SIZE;
  const toggleBtnStyle = {
    background: "#ffffff",
    border: "1px solid #e2d9ce",
    borderRadius: 8,
    padding: "5px 12px",
    fontSize: 12,
    fontWeight: 500,
    color: "#1f160d",
    cursor: "pointer",
  } as const;

  return (
    <div className="briksy-d-card">
      <div className="briksy-d-card-head briksy-d-card-head--divided">
        <span className="briksy-d-card-title">Nearby services</span>
        {places.length > 0 && (
          <span style={{ fontSize: 11.5, color: "#7a6b5d", fontFamily: "ui-monospace, monospace" }}>
            Showing {visiblePlaces.length} of {places.length}
          </span>
        )}
      </div>

      {loading ? (
        <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>Finding nearby services...</div>
      ) : !isPinned ? (
        <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>
          Pin property coordinates to load nearby schools, childcare, and local services.
        </div>
      ) : places.length === 0 ? (
        <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>No nearby services found for this location.</div>
      ) : (
        <>
          <div>
            {visiblePlaces.map((place) => {
              const rightSummary = [
                place.address,
                Number.isFinite(Number(place.distance_km)) ? `${Number(place.distance_km).toFixed(1)} km` : null,
              ]
                .filter(Boolean)
                .join(" · ");
              const mapsHref =
                place.google_maps_uri ||
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}`;

              return (
                <div
                  key={place.id}
                  className="d-flex flex-wrap justify-content-between align-items-center gap-3"
                  style={{ padding: "12px 0", borderBottom: "1px solid #f0eae1", fontSize: 13 }}
                >
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "#7a6b5d", textDecoration: "none", fontWeight: 400 }}
                  >
                    {place.name}
                  </a>
                  <span style={{ color: "#1f160d", fontWeight: 500 }} className="text-end">
                    {rightSummary || "—"}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-3">
            <span style={{ fontSize: 11.5, color: "#7a6b5d" }}>
              Places and distances provided by Google.
            </span>
            {(canShowLess || hasMore) && (
              <div className="d-flex align-items-center gap-2">
                {canShowLess && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount(PAGE_SIZE)}
                    style={toggleBtnStyle}
                  >
                    Show less
                  </button>
                )}
                {hasMore && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    style={toggleBtnStyle}
                  >
                    Show more
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NearbyPlacesPanel;
