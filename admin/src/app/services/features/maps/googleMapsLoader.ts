let googleMapsLoaderPromise: Promise<void> | null = null;

export const loadGoogleMapsScript = (libraries: string[] = ["places"]): Promise<void> => {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only be loaded in the browser."));
  }

  if (window.google?.maps) {
    return Promise.resolve();
  }

  if (googleMapsLoaderPromise) {
    return googleMapsLoaderPromise;
  }

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

  if (!apiKey) {
    return Promise.reject(new Error("VITE_GOOGLE_MAPS_API_KEY is missing."));
  }

  googleMapsLoaderPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById("google-maps-script") as HTMLScriptElement | null;

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          googleMapsLoaderPromise = null;
          reject(new Error("Failed to load Google Maps script."));
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.id = "google-maps-script";
    script.async = true;
    script.defer = true;
    const previousAuthFailure = (window as any).gm_authFailure;
    let authenticationFailed = false;
    (window as any).gm_authFailure = () => {
      authenticationFailed = true;
      googleMapsLoaderPromise = null;
      const message = "Google Maps API authentication failed. Check Google Cloud billing, the enabled Maps JavaScript API, and localhost/domain referrer restrictions.";
      (window as any).__briksyGoogleMapsAuthFailure = message;
      window.dispatchEvent(new CustomEvent("briksy-google-maps-auth-failure", { detail: message }));
      reject(new Error(message));
    };
    const restoreAuthFailure = () => {
      if ((window as any).gm_authFailure) {
        (window as any).gm_authFailure = previousAuthFailure;
      }
    };
    const librariesParam = libraries.length > 0 ? `&libraries=${encodeURIComponent(libraries.join(","))}` : "";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}${librariesParam}`;
    script.onload = () => {
      if (!authenticationFailed) {
        restoreAuthFailure();
        resolve();
      }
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
