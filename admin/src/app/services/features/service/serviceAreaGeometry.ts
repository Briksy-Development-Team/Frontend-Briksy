export type ServiceAreaGeometry = {
  type: "Polygon";
  coordinates: number[][][];
};

export type LatLngLiteral = {
  lat: number;
  lng: number;
};

type ServiceAreaLocation = LatLngLiteral & { state: string };

// The service-area selector intentionally uses a small, stable set of
// Australian states and suburbs. These representative coordinates let us
// create an initial coverage area immediately, without waiting for a map
// geocoding request. Users can still redraw or edit the polygon afterward.
const STATE_CENTRES: Record<string, LatLngLiteral> = {
  "Australian Capital Territory": { lat: -35.2809, lng: 149.13 },
  "New South Wales": { lat: -33.8688, lng: 151.2093 },
  "Northern Territory": { lat: -12.4634, lng: 130.8456 },
  Queensland: { lat: -27.4698, lng: 153.0251 },
  "South Australia": { lat: -34.9285, lng: 138.6007 },
  Tasmania: { lat: -42.8821, lng: 147.3272 },
  Victoria: { lat: -37.8136, lng: 144.9631 },
  "Western Australia": { lat: -31.9505, lng: 115.8605 },
};

const SUBURB_LOCATIONS: Record<string, ServiceAreaLocation> = {
  "Sydney — New South Wales": { lat: -33.8688, lng: 151.2093, state: "New South Wales" },
  "Parramatta — New South Wales": { lat: -33.815, lng: 151.0011, state: "New South Wales" },
  "Bondi — New South Wales": { lat: -33.8915, lng: 151.2767, state: "New South Wales" },
  "Chatswood — New South Wales": { lat: -33.7969, lng: 151.1838, state: "New South Wales" },
  "Manly — New South Wales": { lat: -33.7969, lng: 151.2847, state: "New South Wales" },
  "Wollongong — New South Wales": { lat: -34.4278, lng: 150.8931, state: "New South Wales" },
  "Newcastle — New South Wales": { lat: -32.9283, lng: 151.7817, state: "New South Wales" },
  "Penrith — New South Wales": { lat: -33.7511, lng: 150.6942, state: "New South Wales" },
  "Cronulla — New South Wales": { lat: -34.0523, lng: 151.1511, state: "New South Wales" },
  "Gungahlin — Australian Capital Territory": { lat: -35.1867, lng: 149.1367, state: "Australian Capital Territory" },
  "Tuggeranong — Australian Capital Territory": { lat: -35.4244, lng: 149.0888, state: "Australian Capital Territory" },
  "Palmerston — Northern Territory": { lat: -12.486, lng: 130.983, state: "Northern Territory" },
  "Alice Springs — Northern Territory": { lat: -23.698, lng: 133.8807, state: "Northern Territory" },
  "Canberra — Australian Capital Territory": { lat: -35.2809, lng: 149.13, state: "Australian Capital Territory" },
  "Brisbane — Queensland": { lat: -27.4698, lng: 153.0251, state: "Queensland" },
  "Gold Coast — Queensland": { lat: -28.0167, lng: 153.4, state: "Queensland" },
  "Sunshine Coast — Queensland": { lat: -26.65, lng: 153.0667, state: "Queensland" },
  "Cairns — Queensland": { lat: -16.9186, lng: 145.7781, state: "Queensland" },
  "Toowoomba — Queensland": { lat: -27.5598, lng: 151.9507, state: "Queensland" },
  "Townsville — Queensland": { lat: -19.2589, lng: 146.8169, state: "Queensland" },
  "Ipswich — Queensland": { lat: -27.6167, lng: 152.7667, state: "Queensland" },
  "Logan — Queensland": { lat: -27.6392, lng: 153.1094, state: "Queensland" },
  "Mooloolaba — Queensland": { lat: -26.6816, lng: 153.1183, state: "Queensland" },
  "Adelaide — South Australia": { lat: -34.9285, lng: 138.6007, state: "South Australia" },
  "Glenelg — South Australia": { lat: -34.9808, lng: 138.515, state: "South Australia" },
  "Norwood — South Australia": { lat: -34.921, lng: 138.636, state: "South Australia" },
  "Mawson Lakes — South Australia": { lat: -34.811, lng: 138.607, state: "South Australia" },
  "Port Adelaide — South Australia": { lat: -34.846, lng: 138.503, state: "South Australia" },
  "Salisbury — South Australia": { lat: -34.766, lng: 138.645, state: "South Australia" },
  "Mount Gambier — South Australia": { lat: -37.8284, lng: 140.7828, state: "South Australia" },
  "Hobart — Tasmania": { lat: -42.8821, lng: 147.3272, state: "Tasmania" },
  "Launceston — Tasmania": { lat: -41.4332, lng: 147.1441, state: "Tasmania" },
  "Devonport — Tasmania": { lat: -41.1769, lng: 146.3515, state: "Tasmania" },
  "Burnie — Tasmania": { lat: -41.052, lng: 145.906, state: "Tasmania" },
  "Kingston — Tasmania": { lat: -42.976, lng: 147.308, state: "Tasmania" },
  "Melbourne — Victoria": { lat: -37.8136, lng: 144.9631, state: "Victoria" },
  "Geelong — Victoria": { lat: -38.1499, lng: 144.3617, state: "Victoria" },
  "Ballarat — Victoria": { lat: -37.5622, lng: 143.8503, state: "Victoria" },
  "Bendigo — Victoria": { lat: -36.757, lng: 144.2794, state: "Victoria" },
  "Richmond — Victoria": { lat: -37.818, lng: 145.001, state: "Victoria" },
  "Brunswick — Victoria": { lat: -37.766, lng: 144.961, state: "Victoria" },
  "Dandenong — Victoria": { lat: -37.9877, lng: 145.2148, state: "Victoria" },
  "Southbank — Victoria": { lat: -37.825, lng: 144.965, state: "Victoria" },
  "Werribee — Victoria": { lat: -37.9, lng: 144.662, state: "Victoria" },
  "Perth — Western Australia": { lat: -31.9505, lng: 115.8605, state: "Western Australia" },
  "Fremantle — Western Australia": { lat: -32.0569, lng: 115.7439, state: "Western Australia" },
  "Joondalup — Western Australia": { lat: -31.7444, lng: 115.7664, state: "Western Australia" },
  "Mandurah — Western Australia": { lat: -32.5269, lng: 115.7217, state: "Western Australia" },
  "Scarborough — Western Australia": { lat: -31.895, lng: 115.758, state: "Western Australia" },
  "Osborne Park — Western Australia": { lat: -31.9, lng: 115.81, state: "Western Australia" },
  "Rockingham — Western Australia": { lat: -32.276, lng: 115.729, state: "Western Australia" },
  "Bunbury — Western Australia": { lat: -33.3271, lng: 115.6414, state: "Western Australia" },
  "Darwin — Northern Territory": { lat: -12.4634, lng: 130.8456, state: "Northern Territory" },
};

const makeRectangle = (points: LatLngLiteral[], padding: number): ServiceAreaGeometry | null => {
  if (points.length === 0) return null;

  const minLat = Math.min(...points.map((point) => point.lat)) - padding;
  const maxLat = Math.max(...points.map((point) => point.lat)) + padding;
  const minLng = Math.min(...points.map((point) => point.lng)) - padding;
  const maxLng = Math.max(...points.map((point) => point.lng)) + padding;

  return pathToGeometry([
    { lat: minLat, lng: minLng },
    { lat: minLat, lng: maxLng },
    { lat: maxLat, lng: maxLng },
    { lat: maxLat, lng: minLng },
  ]);
};

export const serviceAreaGeometryFromSelections = (value: string): ServiceAreaGeometry | null => {
  const selections = value.split(",").map((item) => item.trim()).filter(Boolean);
  if (selections.length === 0) return null;

  if (selections.includes("Australia-wide")) {
    return makeRectangle([{ lat: -43.7, lng: 112.5 }, { lat: -10.5, lng: 154.5 }], 0);
  }

  const suburbPoints = selections
    .map((selection) => SUBURB_LOCATIONS[selection])
    .filter((location): location is ServiceAreaLocation => Boolean(location));

  if (suburbPoints.length > 0) {
    return makeRectangle(suburbPoints, suburbPoints.length === 1 ? 0.08 : 0.05);
  }

  const statePoints = selections
    .map((selection) => STATE_CENTRES[selection])
    .filter((location): location is LatLngLiteral => Boolean(location));

  return makeRectangle(statePoints, statePoints.length === 1 ? 1.2 : 0.8);
};

export const isServiceAreaGeometry = (value: unknown): value is ServiceAreaGeometry => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const geometry = value as ServiceAreaGeometry;

  return (
    geometry.type === "Polygon" &&
    Array.isArray(geometry.coordinates) &&
    Array.isArray(geometry.coordinates[0]) &&
    Array.isArray(geometry.coordinates[0][0])
  );
};

export const geometryToPath = (geometry?: ServiceAreaGeometry | null): LatLngLiteral[] => {
  if (!geometry || !Array.isArray(geometry.coordinates?.[0])) {
    return [];
  }

  return geometry.coordinates[0]
    .map((point) => {
      const [lng, lat] = point;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null;
      }

      return { lat, lng } satisfies LatLngLiteral;
    })
    .filter((point): point is LatLngLiteral => point !== null);
};

export const pathToGeometry = (path: LatLngLiteral[]): ServiceAreaGeometry | null => {
  const cleanedPath = path.filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng));

  if (cleanedPath.length < 3) {
    return null;
  }

  const ring: number[][] = cleanedPath.map((point) => [point.lng, point.lat]);
  const first = ring[0];
  const last = ring[ring.length - 1];

  if (!first || !last || first[0] !== last[0] || first[1] !== last[1]) {
    ring.push([...first]);
  }

  return {
    type: "Polygon",
    coordinates: [ring],
  };
};
