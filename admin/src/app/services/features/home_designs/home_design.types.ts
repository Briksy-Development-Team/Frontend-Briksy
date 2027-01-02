export type HomeDesignVariant = {
  id?: string;
  name: string;
  reference?: string | null;
  status?: string;
  specifications?: Record<string, unknown>;
  pricing?: Record<string, unknown>;
  minimum_lot_requirements?: Record<string, unknown>;
  floorplans?: unknown[];
};

export type HomeDesignFacade = {
  id?: string;
  name: string;
  description?: string | null;
  architectural_style?: string | null;
  classification?: string;
  additional_cost?: number | string | null;
  images?: string[];
  is_primary?: boolean;
};

export type HomeDesignInteriorOption = {
  id?: string;
  category: string;
  name: string;
  description?: string | null;
  additional_cost?: number | string | null;
  images?: string[];
  is_upgrade?: boolean;
};

export type HomeDesign = {
  id: string;
  name: string;
  reference?: string | null;
  slug?: string | null;
  category?: string | null;
  collection?: string | null;
  status: string;
  is_featured?: boolean;
  short_description?: string | null;
  description?: string | null;
  specifications?: Record<string, unknown>;
  features?: string[];
  pricing?: Record<string, unknown>;
  service_areas?: string[];
  variants?: HomeDesignVariant[];
  facades?: HomeDesignFacade[];
  interior_options?: HomeDesignInteriorOption[];
  variants_count?: number;
  submitted_at?: string | null;
  published_at?: string | null;
  rejection_reason?: string | null;
  organization?: { id: string; name: string } | null;
  inclusion_packages?: Array<{ id: string; name: string; type?: string | null }>;
  approval_events?: Array<{ id: string; action: string; from_status?: string | null; to_status?: string | null; reason?: string | null; created_at?: string | null; user?: { name?: string; display_name?: string } | null }>;
  media?: Array<{ id?: string; media_type: string; file_url?: string; url?: string | null; is_primary?: boolean }>;
};
