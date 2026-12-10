import { useEffect, useState } from "react";
import { checkSlugAvailability, type SlugEntity } from "../services/api/slugAvailability.api";

export function useSlugAvailability(entity: SlugEntity, slug: string, ignoreId?: string, basePath = "/super-admin") {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const value = slug.trim().toLowerCase();
    if (!value) { setAvailable(null); return; }
    let active = true;
    const timer = window.setTimeout(async () => {
      setChecking(true);
      try { const result = await checkSlugAvailability(entity, value, ignoreId, basePath); if (active) setAvailable(result); }
      catch { if (active) setAvailable(null); }
      finally { if (active) setChecking(false); }
    }, 450);
    return () => { active = false; window.clearTimeout(timer); };
  }, [entity, slug, ignoreId, basePath]);

  return { available, checking };
}
