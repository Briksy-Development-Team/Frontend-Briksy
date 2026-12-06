import { useEffect, useMemo, useRef, useState } from "react";
import { loadGoogleMapsScript } from "./googleMapsLoader";
import type { LocationSelection } from "./LocationAutocomplete";

type Props = {
  latitude?: number | string | null;
  longitude?: number | string | null;
  address?: string;
  onChange: (selection: LocationSelection) => void;
  height?: number;
};

const DEFAULT_CENTER = { lat: -25.2744, lng: 133.7751 };

const buildEmbedUrl = (coordinates: { lat: number; lng: number } | null, address?: string) => {
  const query = coordinates ? `${coordinates.lat},${coordinates.lng}` : address?.trim();
  return query
    ? `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`
    : "https://www.google.com/maps?q=Australia&output=embed";
};

const normalizeNumber = (value?: number | string | null) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const extractComponent = (components: any[] | undefined, type: string) =>
  components?.find((component) => component.types.includes(type))?.long_name ?? "";

const getFriendlyGoogleMapsError = (error: unknown) => {
  const message = error instanceof Error ? error.message : "Google Maps could not be loaded.";
  if (/apikey|key/i.test(message)) {
    return "Google Maps API key is missing or invalid.";
  }
  if (/quota|billing|over/i.test(message)) {
    return "Google Maps quota or billing limits were reached. Please try again later.";
  }
  return message;
};

const isConfigurationError = (message: string | null) =>
  Boolean(message && /apikey|key|quota|billing|unavailable/i.test(message));

const waitForVisibleContainer = (element: HTMLDivElement, attempts = 12): Promise<void> =>
  new Promise((resolve, reject) => {
    const check = (remainingAttempts: number) => {
      if (element.getBoundingClientRect().width > 0 && element.getBoundingClientRect().height > 0) {
        resolve();
        return;
      }

      if (remainingAttempts <= 0) {
        reject(new Error("Map container has no visible dimensions."));
        return;
      }

      window.requestAnimationFrame(() => check(remainingAttempts - 1));
    };

    check(attempts);
  });

const LocationMapPreview = ({ latitude, longitude, address, onChange, height = 280 }: Props) => {
  const [loadState, setLoadState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const markerRef = useRef<any>(null);
  const geocoderRef = useRef<any>(null);
  const listenersAttachedRef = useRef(false);
  const onChangeRef = useRef(onChange);
  const refreshTimerRef = useRef<number | null>(null);
  const lat = normalizeNumber(latitude);
  const lng = normalizeNumber(longitude);

  const coordinates = useMemo(() => (lat !== null && lng !== null ? { lat, lng } : null), [lat, lng]);
  const mapCenter = coordinates ?? DEFAULT_CENTER;

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let active = true;

    setLoadState("loading");
    setError(null);

    if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim()) {
      setError("Map preview is unavailable. You can still enter the address and save the location manually.");
      setLoadState("error");
      return () => {
        active = false;
      };
    }

    loadGoogleMapsScript()
      .then(() => {
        if (!active) {
          return;
        }

        const element = mapContainerRef.current;
        if (!element || !window.google?.maps) {
          setError("Map container not found.");
          setLoadState("error");
          return;
        }

        const initializeMap = async () => {
          await waitForVisibleContainer(element);

          if (!active || !window.google?.maps) {
            return;
          }

          if (!mapRef.current) {
            mapRef.current = new window.google.maps.Map(element, {
              center: mapCenter,
              zoom: 15,
              mapTypeControl: false,
              streetViewControl: false,
              fullscreenControl: false,
            });
          } else {
            mapRef.current.setCenter(mapCenter);
          }

          if (refreshTimerRef.current) {
            window.clearTimeout(refreshTimerRef.current);
          }

          refreshTimerRef.current = window.setTimeout(() => {
            if (!active || !mapRef.current || !window.google?.maps) {
              return;
            }

            window.google.maps.event.trigger(mapRef.current, "resize");
            mapRef.current.setCenter(mapCenter);
          }, 150);

          if (!markerRef.current) {
            markerRef.current = new window.google.maps.Marker({
              map: mapRef.current,
              position: mapCenter,
              draggable: true,
            });
          } else {
            markerRef.current.setMap(mapRef.current);
            markerRef.current.setPosition(mapCenter);
          }

          geocoderRef.current = geocoderRef.current ?? new window.google.maps.Geocoder();

          const updateLocationFromPoint = (position: { lat: number; lng: number }) => {
            // Store coordinates immediately. Reverse geocoding only enriches the
            // address and must not block the user from getting a usable pin.
            onChangeRef.current({
              latitude: position.lat,
              longitude: position.lng,
              location_verified: false,
            });
            setError(null);

            geocoderRef.current.geocode({ location: position }, (results: any[], status: string) => {
              if (status !== "OK" || !results?.[0]) {
                setError("The pin moved, but the address could not be read back. The coordinates have still been saved.");
                return;
              }

              const place = results[0];
              const components = place.address_components ?? [];
              const streetNumber = extractComponent(components, "street_number");
              const route = extractComponent(components, "route");
              const locality = extractComponent(components, "locality") || extractComponent(components, "sublocality");
              const state = extractComponent(components, "administrative_area_level_1");
              const postcode = extractComponent(components, "postal_code");
              const country = extractComponent(components, "country") || "Australia";
              const formattedAddress = place.formatted_address ?? address ?? "";
              const addressLine1 = [streetNumber, route].filter(Boolean).join(" ").trim() || formattedAddress;

              onChangeRef.current({
                address_line_1: addressLine1,
                address: addressLine1,
                full_address: formattedAddress,
                formatted_address: formattedAddress,
                place_id: place.place_id,
                latitude: position.lat,
                longitude: position.lng,
                suburb: locality,
                state,
                postcode,
                country,
                location_verified: true,
              });
              setError(null);
            });
          };

          // If the user typed an address but did not select an autocomplete
          // result, geocode it here so the map and coordinates still update.
          if (!coordinates && address?.trim()) {
            geocoderRef.current.geocode({ address: address.trim(), region: "AU" }, (results: any[], status: string) => {
              if (!active || status !== "OK" || !results?.[0]?.geometry?.location) {
                return;
              }

              const location = results[0].geometry.location;
              const position = { lat: location.lat(), lng: location.lng() };
              mapRef.current?.setCenter(position);
              mapRef.current?.setZoom(17);
              markerRef.current?.setPosition(position);
              updateLocationFromPoint(position);
            });
          }

          if (!listenersAttachedRef.current) {
            markerRef.current.addListener("dragend", () => {
              const position = markerRef.current?.getPosition();
              if (!position) {
                return;
              }

              updateLocationFromPoint({
                lat: position.lat(),
                lng: position.lng(),
              });
            });

            mapRef.current.addListener("click", (event: any) => {
              if (!event?.latLng) {
                return;
              }

              const position = {
                lat: event.latLng.lat(),
                lng: event.latLng.lng(),
              };
              markerRef.current?.setPosition(position);
              updateLocationFromPoint(position);
            });

            listenersAttachedRef.current = true;
          }

          setLoadState("ready");
        };

        void initializeMap();
      })
      .catch((err: unknown) => {
        setError(getFriendlyGoogleMapsError(err));
        setLoadState("error");
      });

    return () => {
      active = false;
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
      if (window.google?.maps?.event) {
        if (markerRef.current) {
          window.google.maps.event.clearInstanceListeners(markerRef.current);
        }
        if (mapRef.current) {
          window.google.maps.event.clearInstanceListeners(mapRef.current);
        }
      }
      listenersAttachedRef.current = false;
    };
  }, [address]);

  // Keep the existing map instance alive while the form updates coordinates.
  // Recreating the map on every drag detaches Google controls and listeners.
  useEffect(() => {
    if (loadState !== "ready" || !mapRef.current) {
      return;
    }

    mapRef.current.setCenter(mapCenter);
    markerRef.current?.setPosition(mapCenter);
  }, [coordinates, loadState, mapCenter]);

  return (
    <div className="position-relative rounded-4 overflow-hidden border bg-light">
      {error ? (
        <div className="position-absolute top-0 start-0 w-100 p-3" style={{ zIndex: 2 }}>
        <div className={`${isConfigurationError(error) ? "alert alert-light" : "alert alert-warning"} mb-0`} style={{ pointerEvents: "none" }}>
            {isConfigurationError(error)
              ? "Map preview is unavailable. You can still enter the address and save the location manually."
              : error}
          </div>
        </div>
      ) : null}
      {!coordinates && !error ? (
        <div className="position-absolute top-0 start-0 w-100 p-3" style={{ zIndex: 2 }}>
          <div className="alert alert-light mb-0">Select a project address or click the map to set the location.</div>
        </div>
      ) : null}
      {loadState !== "ready" && loadState !== "error" ? (
        <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ minHeight: height, zIndex: 1 }}>
          <div className="w-100 h-100 p-4">
            <div className="placeholder-glow h-100 d-flex flex-column gap-3">
              <span className="placeholder col-12 rounded-3 flex-grow-1" />
              <span className="placeholder col-8 rounded-3" style={{ height: 16 }} />
              <span className="placeholder col-6 rounded-3" style={{ height: 16 }} />
            </div>
          </div>
        </div>
      ) : null}
      {loadState === "error" ? (
        <iframe
          title="Location map preview"
          src={buildEmbedUrl(coordinates, address)}
          style={{ width: "100%", height, minHeight: height, border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div ref={mapContainerRef} style={{ width: "100%", height, minHeight: height }} />
      )}
      {loadState === "ready" ? (
        <div className="position-absolute top-0 end-0 m-3 d-flex flex-column gap-2" style={{ zIndex: 3 }}>
          <button
            type="button"
            className="btn btn-light shadow-sm rounded-circle p-0"
            style={{ width: 42, height: 42 }}
            aria-label="Zoom in"
            onClick={() => mapRef.current?.setZoom((mapRef.current?.getZoom?.() ?? 15) + 1)}
          >
            <span aria-hidden="true" className="fs-2">+</span>
          </button>
          <button
            type="button"
            className="btn btn-light shadow-sm rounded-circle p-0"
            style={{ width: 42, height: 42 }}
            aria-label="Zoom out"
            onClick={() => mapRef.current?.setZoom(Math.max((mapRef.current?.getZoom?.() ?? 15) - 1, 2))}
          >
            <span aria-hidden="true" className="fs-2">−</span>
          </button>
        </div>
      ) : null}
    </div>
  );
};

export { LocationMapPreview };
