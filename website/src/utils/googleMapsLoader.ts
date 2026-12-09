let googleMapsLoaderPromise: Promise<void> | null = null;

export const loadGoogleMapsScript = (libraries: string[] = []): Promise<void> => {
  if (typeof window === "undefined") return Promise.reject(new Error("Google Maps can only be loaded in the browser."));
  const mapsWindow = window as unknown as {
    google?: { maps?: unknown };
    gm_authFailure?: () => void;
    __briksyGoogleMapsAuthFailed?: boolean;
  };
  if (mapsWindow.__briksyGoogleMapsAuthFailed) {
    return Promise.reject(new Error("Google Maps API authentication failed."));
  }
  if (mapsWindow.google?.maps) return Promise.resolve();
  if (googleMapsLoaderPromise) return googleMapsLoaderPromise;

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
  if (!apiKey) return Promise.reject(new Error("VITE_GOOGLE_MAPS_API_KEY is missing."));

  googleMapsLoaderPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById("google-maps-script") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => { googleMapsLoaderPromise = null; reject(new Error("Failed to load Google Maps script.")); }, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "google-maps-script";
    script.async = true;
    script.defer = true;
    const previousAuthFailure = mapsWindow.gm_authFailure;
    let authenticationFailed = false;
    mapsWindow.gm_authFailure = () => {
      authenticationFailed = true;
      mapsWindow.__briksyGoogleMapsAuthFailed = true;
      googleMapsLoaderPromise = null;
      reject(new Error("Google Maps API authentication failed. Check key restrictions, enabled APIs, and billing."));
    };
    const restoreAuthFailure = () => {
      if (mapsWindow.gm_authFailure) mapsWindow.gm_authFailure = previousAuthFailure;
    };
    const librariesParam = libraries.length > 0 ? `&libraries=${encodeURIComponent(libraries.join(","))}` : "";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}${librariesParam}`;
    script.onload = () => {
      if (!authenticationFailed) resolve();
    };
    script.onerror = () => {
      restoreAuthFailure();
      googleMapsLoaderPromise = null;
      reject(new Error("Failed to load Google Maps script."));
    };
    document.head.appendChild(script);
  });

  return googleMapsLoaderPromise;
};
