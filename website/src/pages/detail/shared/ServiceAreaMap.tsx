import { useEffect, useMemo, useRef, useState } from "react";
import { loadGoogleMapsScript } from "../../../utils/googleMapsLoader";
import { buildGoogleMapsEmbedUrl } from "../../../utils/googleMaps";

export type ServiceAreaGeometry = { type: "Polygon"; coordinates: number[][][] };

export type ServiceAreaMapLocation = {
  geometry?: ServiceAreaGeometry | null;
  serviceArea?: string | null;
  lat?: number | null;
  lng?: number | null;
  address?: string | null;
};

type GoogleMapInstance = {
  setCenter: (pos: unknown) => void;
  fitBounds: (bounds: unknown) => void;
};

type GoogleMapsApi = {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => GoogleMapInstance;
  Polygon: new (opts: Record<string, unknown>) => { setMap: (map: unknown) => void };
  Marker: new (opts: Record<string, unknown>) => { setMap: (map: unknown) => void };
  LatLngBounds: new () => { extend: (pt: { lat: number; lng: number }) => void };
  Geocoder: new () => {
    geocode: (
      req: { address: string },
      cb: (results: Array<{ geometry?: { location?: unknown } }>, status: string) => void,
    ) => void;
  };
};

const geometryToPath = (geometry?: ServiceAreaGeometry | null) =>
  (geometry?.coordinates?.[0] ?? [])
    .map(([lng, lat]) =>
      Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null,
    )
    .filter((point): point is { lat: number; lng: number } => point !== null);

export function ServiceAreaMap({ location }: { location: ServiceAreaMapLocation }) {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<GoogleMapInstance | null>(null);
  const polygonRef = useRef<{ setMap: (map: unknown) => void } | null>(null);
  const markerRef = useRef<{ setMap: (map: unknown) => void } | null>(null);
  const [mapUnavailable, setMapUnavailable] = useState(false);
  const hasGoogleMapsKey = Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim());
  const polygonPath = useMemo(
    () => geometryToPath(location.geometry),
    [location.geometry],
  );
  const hasPolygon = polygonPath.length >= 3;

  useEffect(() => {
    let active = true;

    // Standard builder/agent locations do not need the JavaScript SDK. Use the
    // embeddable map for these cases so public detail pages remain reliable on
    // static hosting even when a browser key/referrer restriction is wrong.
    // Polygon service areas still use the SDK because they need a custom shape.
    if (!hasPolygon) {
      setMapUnavailable(false);
      return () => {
        active = false;
      };
    }

    if (!hasGoogleMapsKey) {
      setMapUnavailable(true);
      return () => {
        active = false;
      };
    }

    loadGoogleMapsScript()
      .then(() => {
        const googleMaps = (window as unknown as { google?: { maps?: GoogleMapsApi } }).google?.maps;
        if (!active || !mapElementRef.current || !googleMaps)
          return;
        const lat = location.lat != null ? Number(location.lat) : NaN;
        const lng = location.lng != null ? Number(location.lng) : NaN;
        const hasCoords =
          Number.isFinite(lat) &&
          Number.isFinite(lng) &&
          !(lat === 0 && lng === 0);
        const center = polygonPath[0] || (hasCoords ? { lat, lng } : { lat: -25.2744, lng: 133.7751 });
        const map = new googleMaps.Map(mapElementRef.current, {
          center,
          zoom: polygonPath.length >= 3 ? 10 : 12,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });
        mapRef.current = map;

        if (polygonPath.length >= 3) {
          const mapCoral = getComputedStyle(document.documentElement)
            .getPropertyValue("--color-map-coral")
            .trim();
          polygonRef.current = new googleMaps.Polygon({
            paths: polygonPath,
            map,
            fillColor: mapCoral,
            fillOpacity: 0.22,
            strokeColor: mapCoral,
            strokeOpacity: 0.9,
            strokeWeight: 2,
          });
          const bounds = new googleMaps.LatLngBounds();
          polygonPath.forEach((point: { lat: number; lng: number }) =>
            bounds.extend(point),
          );
          map.fitBounds(bounds);
          return;
        }

        if (hasCoords) {
          markerRef.current = new googleMaps.Marker({
            map,
            position: center,
          });
          return;
        }

        const geocodeTarget = location.serviceArea || location.address;
        if (geocodeTarget) {
          const geocoder = new googleMaps.Geocoder();
          geocoder.geocode(
            { address: geocodeTarget },
            (results, status) => {
              if (
                !active ||
                status !== "OK" ||
                !results?.[0]?.geometry?.location
              )
                return;
              const position = results[0].geometry.location;
              map.setCenter(position);
              markerRef.current = new googleMaps.Marker({
                map,
                position,
              });
            },
          );
        }
      })
      .catch(() => {
        if (active) setMapUnavailable(true);
      });

    return () => {
      active = false;
      polygonRef.current?.setMap(null);
      markerRef.current?.setMap(null);
      mapRef.current = null;
    };
  }, [hasGoogleMapsKey, hasPolygon, location.address, location.lat, location.lng, location.serviceArea, polygonPath]);

  if (!hasPolygon || mapUnavailable) {
    return (
      <iframe
        src={buildGoogleMapsEmbedUrl({
          lat: location.lat,
          lng: location.lng,
          address: location.serviceArea || location.address,
        })}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Service area map"
      />
    );
  }

  return <div ref={mapElementRef} className="h-full w-full" />;
}
