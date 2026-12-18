import { useEffect, useMemo, useState } from "react";
import { fetchPropertyNearbyPlacesApi, type AdminNearbyPlace } from "../property.api";

type Props = { data: { id?: string } };

const categories = ["Schools", "Child care"];

const NearbyPlacesPanel = ({ data }: Props) => {
  const [places, setPlaces] = useState<AdminNearbyPlace[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!data?.id) return;
    let active = true;
    setLoading(true);
    void fetchPropertyNearbyPlacesApi(data.id)
      .then((items) => { if (active) setPlaces(items); })
      .catch(() => { if (active) setPlaces([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [data?.id]);

  const grouped = useMemo(
    () => categories.map((category) => ({ category, places: places.filter((place) => place.category === category) })),
    [places],
  );

  if (loading) return <div className="text-muted">Finding nearby schools and child care…</div>;
  if (!places.length) return <div className="text-muted">No nearby schools or child care places were found.</div>;

  return (
    <div className="d-flex flex-column gap-5">
      {grouped.filter((group) => group.places.length > 0).map((group) => (
        <div key={group.category}>
          <h4 className="fs-6 fw-bold text-gray-900 mb-3">{group.category}</h4>
          <div className="table-responsive">
            <table className="table table-row-dashed align-middle mb-0">
              <thead><tr><th>Name</th><th>Address</th><th className="text-end">Distance</th></tr></thead>
              <tbody>
                {group.places.map((place) => (
                  <tr key={place.id}>
                    <td><a href={place.google_maps_uri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}`} target="_blank" rel="noreferrer" className="fw-semibold text-gray-800 text-hover-primary">{place.name}</a></td>
                    <td className="text-muted">{place.address || "—"}</td>
                    <td className="text-end text-muted">{Number(place.distance_km).toFixed(2)} km</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <div className="text-muted fs-8">Places and distances provided by Google.</div>
    </div>
  );
};

export default NearbyPlacesPanel;
