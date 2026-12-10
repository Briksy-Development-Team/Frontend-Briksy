import { useEffect, useMemo, useRef, useState } from "react";
import { loadGoogleMapsScript } from "../../../../utils/googleMapsLoader";
import { buildGoogleMapsEmbedUrl } from "../../../../utils/googleMaps";
import type { PublicDisplayHome } from "../../../../api/seeker/organization.api";

type GoogleMarker = { setMap: (map: unknown) => void; addListener: (event: string, handler: () => void) => void };
type GoogleMap = { fitBounds: (bounds: unknown, padding?: number) => void };
type GoogleMapsApi = {
  Map: new (element: HTMLElement, options: Record<string, unknown>) => GoogleMap;
  Marker: new (options: Record<string, unknown>) => GoogleMarker;
  LatLngBounds: new () => { extend: (point: { lat: number; lng: number }) => void };
  event?: { clearInstanceListeners: (marker: GoogleMarker) => void };
};

const getGoogleMaps = () => (window as unknown as { google?: { maps?: GoogleMapsApi } }).google?.maps;

export function BuilderDisplayHomesMap({ homes }: { homes: PublicDisplayHome[] }) {
  const mapElement = useRef<HTMLDivElement | null>(null);
  const markers = useRef<GoogleMarker[]>([]);
  const [failed, setFailed] = useState(false);
  const hasKey = Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim());
  const locatedHomes = useMemo(() => homes.filter((home) => Number.isFinite(Number(home.latitude)) && Number.isFinite(Number(home.longitude)) && Number(home.latitude) !== 0 && Number(home.longitude) !== 0), [homes]);
  const fallback = locatedHomes[0] ?? homes[0];

  useEffect(() => {
    if (!hasKey || locatedHomes.length === 0) return;
    let active = true;
    loadGoogleMapsScript()
      .then(() => {
        const maps = getGoogleMaps();
        if (!active || !maps || !mapElement.current) return;
        const map = new maps.Map(mapElement.current, { center: { lat: -25.2744, lng: 133.7751 }, zoom: 5, mapTypeControl: true, streetViewControl: false, fullscreenControl: true });
        markers.current = locatedHomes.map((home) => {
          const marker = new maps.Marker({ map, position: { lat: Number(home.latitude), lng: Number(home.longitude) }, title: home.name });
          marker.addListener("click", () => { window.location.href = "/display-home/" + (home.slug || home.id); });
          return marker;
        });
        const bounds = new maps.LatLngBounds();
        locatedHomes.forEach((home) => bounds.extend({ lat: Number(home.latitude), lng: Number(home.longitude) }));
        map.fitBounds(bounds, 48);
      })
      .catch(() => { if (active) setFailed(true); });
    return () => {
      active = false;
      markers.current.forEach((marker) => { marker.setMap(null); getGoogleMaps()?.event?.clearInstanceListeners(marker); });
      markers.current = [];
    };
  }, [hasKey, locatedHomes]);

  if (!fallback || failed || !hasKey || locatedHomes.length === 0) {
    return <iframe src={buildGoogleMapsEmbedUrl({ lat: Number(fallback?.latitude), lng: Number(fallback?.longitude), address: [fallback?.address, fallback?.suburb, fallback?.state, fallback?.postcode].filter(Boolean).join(", ") })} title="Display home locations map" className="h-80 w-full border-0" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />;
  }

  return <div ref={mapElement} className="h-80 w-full" aria-label="Display home locations map" />;
}
