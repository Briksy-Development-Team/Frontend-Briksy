import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import axiosInstance from "../../services/api/axiosInstance";
import { getApiErrorMessage } from "../../utils/apiErrors";
import DynamicWorkspace from "../../modules/apps/shared_detail/DynamicWorkspace";
import type { DetailConfig } from "../../modules/apps/shared_detail/core/DetailTypes";
import { getDisplayId } from "../../services/utils/displayId";

type ApprovalEvent = { id: string; action?: string; created_at?: string; reason?: string };

type Catalogue = {
  id: string;
  generated_id?: string | null;
  display_id?: string | null;
  name: string;
  slug?: string | null;
  description?: string | null;
  status?: string | null;
  images?: string[] | null;
  media?: Array<{ id?: string; file_url?: string; media_type?: string }>;
  organization?: { name?: string } | null;
  home_design?: { name?: string; reference?: string | null } | null;
  variant?: { name?: string; reference?: string | null } | null;
  approval_events?: ApprovalEvent[];
};

type WorkspaceCatalogue = Omit<Catalogue, "images"> & {
  images: Array<{ url: string }>;
  videos: Array<{ url: string }>;
};

const mediaUrl = (value: string) => {
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  if (typeof window !== "undefined" && /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(window.location.hostname)) {
    return `${window.location.protocol}//${window.location.hostname === "0.0.0.0" ? "localhost" : window.location.hostname}:8000/${value.replace(/^\//, "")}`;
  }
  return `/${value.replace(/^\//, "")}`;
};

const formatLabel = (key: string) => key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const formatValue = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  if (typeof value === "object") return "View details";
  return String(value);
};

const BuilderCatalogueDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const reviewMode = location.pathname.startsWith("/super-admin/");
  const segment = location.pathname.split("/").filter(Boolean).at(-2) ?? "";
  const pageConfig = useMemo(() => {
    if (segment === "inclusion-packages") return { title: "Inclusion & Upgrade Package", endpoint: "inclusion-packages", listPath: "inclusion-packages" };
    if (segment === "display-homes") return { title: "Display Home", endpoint: "display-homes", listPath: "display-homes" };
    return { title: "House & Land Package", endpoint: "house-land-packages", listPath: "house-land-packages" };
  }, [segment]);
  const base = reviewMode ? "/super-admin" : "/admin";
  const [item, setItem] = useState<Catalogue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void axiosInstance
      .get<{ data: Catalogue }>(`${base}/${pageConfig.endpoint}/${id}`)
      .then((response) => { if (active) setItem(response.data.data); })
      .catch((reason) => { if (active) setError(getApiErrorMessage(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [base, pageConfig.endpoint, id]);

  const workspaceData = useMemo(() => {
    if (!item) return null;
    const configured = (item.images ?? []).filter(Boolean).map((value) => mediaUrl(value));
    const uploaded = (item.media ?? [])
      .filter((m) => m.media_type === "image" || m.media_type === "floorplan")
      .map((m) => (m.file_url ? mediaUrl(m.file_url) : ""))
      .filter(Boolean);
    const allImages = Array.from(new Set([...configured, ...uploaded]));
    const videos = (item.media ?? [])
      .filter((m) => m.media_type === "video" && m.file_url)
      .map((m) => ({ url: mediaUrl(m.file_url!) }));
    return {
      ...item,
      images: allImages.map((url) => ({ url })),
      videos,
    };
  }, [item]);

  const detailFields = useMemo(() => {
    if (!item) return [];
    const excluded = new Set(["id", "images", "media", "organization", "home_design", "variant", "approval_events", "created_at", "updated_at", "deleted_at", "description", "name", "status", "slug"]);
    return Object.entries(item as Record<string, unknown>)
      .filter(([key, value]) => !excluded.has(key) && value !== null && value !== undefined && value !== "" && typeof value !== "object")
      .map(([key, value]) => ({ label: formatLabel(key), accessor: () => formatValue(value), colSpan: 6 }));
  }, [item]);

  const detailConfig = useMemo<DetailConfig<WorkspaceCatalogue>>(() => ({
    header: {
      titleAccessor: "name",
      idAccessor: (d) => getDisplayId(d),
      coverAccessor: (d) => d?.images?.[0]?.url ?? null,
      eyebrowAccessor: () => pageConfig.title.toUpperCase(),
      subtitleAccessor: (d) => d?.organization?.name ?? d?.slug ?? pageConfig.title,
      badges: [
        {
          label: (d) => String(d?.status ?? "draft").replace(/_/g, " "),
          color: (d) => (d?.status === "published" ? "success" : d?.status === "rejected" ? "danger" : "warning"),
        },
      ],
    },
    tabs: [
      { id: "overview", label: "Overview", sections: ["catalogue_info", "catalogue_meta"] },
      { id: "gallery", label: "Gallery", sections: ["catalogue_gallery"] },
      {
        id: "activity",
        label: "Activity",
        sections: ["approval_history"],
        showIf: (d) => Array.isArray(d?.approval_events) && d.approval_events.length > 0,
      },
    ],
    sections: [
      {
        id: "catalogue_info",
        type: "info",
        title: `${pageConfig.title} Information`,
        gridColumnSpan: 8,
        fields: [
          ...detailFields,
          { label: "Description", accessor: (d) => d.description || null, colSpan: 12 },
        ],
      },
      {
        id: "catalogue_meta",
        type: "info",
        title: "Record & Linked Assets",
        gridColumnSpan: 4,
        fields: [
          { label: "Builder", accessor: (d) => d.organization?.name ?? "—", colSpan: 12 },
          { label: "Slug", accessor: (d) => d.slug ?? "—", colSpan: 12 },
          { label: "Home Design", accessor: (d) => (d.home_design ? `${d.home_design.name}${d.home_design.reference ? ` · ${d.home_design.reference}` : ""}` : null), colSpan: 12 },
          { label: "Variant", accessor: (d) => (d.variant ? `${d.variant.name}${d.variant.reference ? ` · ${d.variant.reference}` : ""}` : null), colSpan: 12 },
        ],
      },
      {
        id: "catalogue_gallery",
        type: "gallery",
        title: "Media Gallery",
        gridColumnSpan: 12,
        imagesAccessor: (d) => (d?.images ?? []).map((img) => img?.url).filter(Boolean),
      },
      {
        id: "approval_history",
        type: "custom",
        title: "Approval History",
        gridColumnSpan: 12,
        showIf: (d) => Array.isArray(d?.approval_events) && d.approval_events.length > 0,
        component: ({ data: d }) => (
          <div className="d-flex flex-column gap-2">
            {(d?.approval_events ?? []).map((event: ApprovalEvent) => (
              <div key={event.id} style={{ background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 12, padding: "12px 14px" }}>
                <div className="fw-semibold text-capitalize" style={{ fontSize: 13 }}>{formatLabel(event.action ?? "update")}</div>
                <div style={{ fontSize: 11.5, color: "#7a6b5d" }}>{event.created_at ? new Date(event.created_at).toLocaleString() : ""}</div>
                {event.reason && <div style={{ fontSize: 12.5, marginTop: 4 }}>{event.reason}</div>}
              </div>
            ))}
          </div>
        ),
      },
    ],
  }), [detailFields, pageConfig.title]);

  const rowActions = !reviewMode && item
    ? [{ label: "Edit", onClick: () => navigate(`${base}/${pageConfig.listPath}?edit=${item.id}`) }]
    : [];

  return (
    <Content>
      <DynamicWorkspace
        config={detailConfig}
        data={workspaceData}
        isLoading={loading}
        error={error}
        rowActions={rowActions}
      />
    </Content>
  );
};

export default BuilderCatalogueDetailPage;
