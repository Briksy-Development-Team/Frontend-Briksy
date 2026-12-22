import { useEffect, useMemo, useRef, useState } from "react";
import type { Property } from "../../types/property";
import { MapPropertyCard } from "./MapListingCard";
import { loadGoogleMapsScript } from "../../utils/googleMapsLoader";
import { buildGoogleMapsEmbedUrl } from "../../utils/googleMaps";

type Props = {
  properties: Property[];
};

type GoogleMap = {
  fitBounds: (bounds: GoogleLatLngBounds, padding?: number) => void;
};

type GoogleMarker = {
  setMap: (map: GoogleMap | null) => void;
  addListener: (event: string, handler: () => void) => void;
};

type GoogleLatLngBounds = {
  extend: (position: { lat: number; lng: number }) => void;
};

type GoogleMapsApi = {
  maps: {
    Map: new (element: HTMLElement, options: Record<string, unknown>) => GoogleMap;
    Marker: new (options: Record<string, unknown>) => GoogleMarker;
    LatLngBounds: new () => GoogleLatLngBounds;
    event?: { clearInstanceListeners: (instance: GoogleMarker) => void };
  };
};

const getGoogleMaps = () => (window as unknown as { google?: GoogleMapsApi }).google;

const PropertyResultsMap = ({ properties }: Props) => {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<GoogleMap | null>(null);
  const markersRef = useRef<GoogleMarker[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const locatedProperties = useMemo(
    () => properties.filter((property) => Number.isFinite(property.lat) && Number.isFinite(property.lng) && property.lat !== 0 && property.lng !== 0),
    [properties],
  );

  useEffect(() => {
    let active = true;

    loadGoogleMapsScript([])
      .then(() => {
        const googleMaps = getGoogleMaps();
        if (!active || !mapElementRef.current || !googleMaps?.maps) return;

        mapRef.current = new googleMaps.maps.Map(mapElementRef.current, {
          center: { lat: -25.2744, lng: 133.7751 },
          zoom: 4,
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
        });
        setMapReady(true);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Google Maps could not be loaded.");
      });

    return () => {
      active = false;
      markersRef.current.forEach((marker) => getGoogleMaps()?.maps?.event?.clearInstanceListeners(marker));
      markersRef.current = [];
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const googleMaps = getGoogleMaps();
    if (!map || !googleMaps?.maps) return;

    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = locatedProperties.map((property) => {
      const marker = new googleMaps.maps.Marker({
        map,
        position: { lat: property.lat, lng: property.lng },
        title: property.title,
      });
      marker.addListener("click", () => setSelectedProperty(property));
      return marker;
    });

    if (locatedProperties.length > 0) {
      const bounds = new googleMaps.maps.LatLngBounds();
      locatedProperties.forEach((property) => bounds.extend({ lat: property.lat, lng: property.lng }));
      map.fitBounds(bounds, 48);
    }

    return () => markersRef.current.forEach((marker) => marker.setMap(null));
  }, [locatedProperties, mapReady]);

  if (error) {
    const fallbackProperty = locatedProperties[0];
    return (
      <iframe
        src={buildGoogleMapsEmbedUrl({
          lat: fallbackProperty?.lat,
          lng: fallbackProperty?.lng,
          address: fallbackProperty?.address,
        })}
        title="Property locations map"
        className="h-full min-h-[420px] w-full border-0"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }

  return (
    <div className="relative h-full min-h-[420px] w-full">
      <div ref={mapElementRef} className="h-full min-h-[420px] w-full" aria-label="Property map" />
      {selectedProperty && (
        <div className="absolute bottom-3 left-3 right-3 z-10 md:bottom-auto md:left-auto md:right-4 md:top-4 md:w-[25rem]">
          <MapPropertyCard item={selectedProperty} onClose={() => setSelectedProperty(null)} />
        </div>
      )}
    </div>
  );
};

export default PropertyResultsMap;
