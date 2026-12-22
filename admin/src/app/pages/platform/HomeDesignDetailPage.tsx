import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../../services/api/axiosInstance";
import { Content } from "../../../_metronic/layout/components/content";
import type { HomeDesign } from "../../services/features/home_designs/home_design.types";
import { getApiErrorMessage } from "../../utils/apiErrors";
import DynamicWorkspace from "../../modules/apps/shared_detail/DynamicWorkspace";
import type { DetailConfig } from "../../modules/apps/shared_detail/core/DetailTypes";
import { getDisplayId } from "../../services/utils/displayId";

type WorkspaceDesign = Omit<HomeDesign, "images"> & {
  images: Array<{ url: string }>;
  videos: Array<{ url: string }>;
};

const apiMediaUrl = (media: { id?: string; file_url?: string }) => {
  if (!media.id) return media.file_url ?? "";
  const configured = import.meta.env.VITE_APP_API_URL?.trim().replace(/\/$/, "");
  if (configured) return `${configured}/media/${media.id}`;
  if (typeof window !== "undefined" && /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(window.location.hostname)) {
    return `${window.location.protocol}//${window.location.hostname === "0.0.0.0" ? "localhost" : window.location.hostname}:8000/api/media/${media.id}`;
  }
  return `/api/media/${media.id}`;
};

const formatValue = (value: unknown) => (value === null || value === undefined || value === "" ? "—" : String(value));
const money = (value: unknown) => (value === null || value === undefined || value === "" ? "Contact builder" : `AUD $${Number(value).toLocaleString()}`);
const SUB_CARD = { background: "#faf7f2", border: "1px solid #ece4da", borderRadius: 14, padding: 16 };
const TILE = { background: "#ffffff", border: "1px solid #ece4da", borderRadius: 12, padding: "10px 14px" };

export default function HomeDesignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const reviewMode = window.location.pathname.startsWith("/super-admin/");
  const base = reviewMode ? "/super-admin" : "/admin";
  const [design, setDesign] = useState<HomeDesign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    void axiosInstance
      .get<{ data: HomeDesign }>(`${base}/home-designs/${id}`)
      .then((response) => { if (active) setDesign(response.data.data); })
      .catch((reason) => { if (active) setError(getApiErrorMessage(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [base, id]);

  const workspaceData = useMemo<WorkspaceDesign | null>(() => {
    if (!design) return null;
    const media = design.media ?? [];
    return {
      ...design,
      images: media.filter((m) => m.media_type === "image").map((m) => ({ url: apiMediaUrl(m) })),
      videos: media.filter((m) => m.media_type === "video").map((m) => ({ url: apiMediaUrl(m) })),
    };
  }, [design]);

  const config = useMemo<DetailConfig<WorkspaceDesign>>(() => ({
    header: {
      titleAccessor: "name",
      idAccessor: (d) => d.reference || getDisplayId(d),
      coverAccessor: (d) => d?.images?.[0]?.url ?? null,
      eyebrowAccessor: (d) => ["HOME DESIGN", d?.category].filter(Boolean).map((s) => String(s).toUpperCase()).join(" · "),
      subtitleAccessor: (d) => d?.short_description || d?.description || "Reusable home design catalogue entry",
      badges: [
        {
          label: (d) => String(d?.status ?? "draft").replace(/_/g, " "),
          color: (d) => (d?.status === "published" ? "success" : d?.status === "rejected" ? "danger" : "warning"),
        },
      ],
      priceAccessor: (d) => ({
        label: "Starting Price",
        value: d?.pricing?.type === "contact_builder" ? "Contact builder" : money(d?.pricing?.starting_price ?? d?.pricing?.base_price),
      }),
    },
    tabs: [
      { id: "overview", label: "Overview", sections: ["design_info", "pricing_info"] },
      { id: "gallery", label: "Gallery", sections: ["design_gallery"] },
      { id: "variants", label: "Variants & Options", sections: ["variants_section"] },
    ],
    sections: [
      {
        id: "design_info",
        type: "info",
        title: "Design Specifications",
        gridColumnSpan: 8,
        fields: [
          { label: "Reference", accessor: (d) => d.reference || "—", colSpan: 6 },
          { label: "Category", accessor: (d) => d.category || "—", colSpan: 6 },
          { label: "Bedrooms", accessor: (d) => formatValue(d.specifications?.bedrooms), colSpan: 4 },
          { label: "Bathrooms", accessor: (d) => formatValue(d.specifications?.bathrooms), colSpan: 4 },
          { label: "Toilets", accessor: (d) => formatValue(d.specifications?.toilets), colSpan: 4 },
          { label: "Car Spaces", accessor: (d) => formatValue(d.specifications?.car_spaces), colSpan: 4 },
          { label: "Storeys", accessor: (d) => formatValue(d.specifications?.storeys), colSpan: 4 },
          { label: "Floor Area", accessor: (d) => (d.specifications?.total_floor_area_sqm ? `${d.specifications.total_floor_area_sqm} sqm` : null), colSpan: 4 },
          { label: "Minimum Lot Area", accessor: (d) => (d.specifications?.minimum_lot_area_sqm ? `${d.specifications.minimum_lot_area_sqm} sqm` : null), colSpan: 6 },
          { label: "Features", accessor: (d) => (d.features?.length ? d.features.join(", ") : null), colSpan: 6 },
          { label: "Description", accessor: (d) => d.description || null, colSpan: 12 },
        ],
      },
      {
        id: "pricing_info",
        type: "info",
        title: "Pricing & Areas",
        gridColumnSpan: 4,
        fields: [
          { label: "Pricing Model", accessor: (d) => String(d.pricing?.type ?? "contact_builder").replace(/_/g, " "), colSpan: 12 },
          { label: "Base Price", accessor: (d) => money(d.pricing?.base_price), colSpan: 12 },
          { label: "Starting Price", accessor: (d) => money(d.pricing?.starting_price), colSpan: 12 },
          { label: "Service Areas", accessor: (d) => (d.service_areas?.length ? d.service_areas.join(", ") : null), colSpan: 12 },
          { label: "Included Packages", accessor: (d) => (d.inclusion_packages?.length ? d.inclusion_packages.map((p) => p.name).join(", ") : null), colSpan: 12 },
        ],
      },
      {
        id: "design_gallery",
        type: "gallery",
        title: "Media & Documents",
        gridColumnSpan: 12,
        imagesAccessor: (d) => (d?.images ?? []).map((img) => img?.url).filter(Boolean),
      },
      {
        id: "variants_section",
        type: "custom",
        title: "Variants, Facades & Interior Options",
        gridColumnSpan: 12,
        component: ({ data: d }) => {
          const variants = d?.variants ?? [];
          const facades = d?.facades ?? [];
          const interiors = d?.interior_options ?? [];
          return (
            <div className="d-flex flex-column gap-4">
              <div style={SUB_CARD}>
                <div className="fw-semibold mb-3" style={{ fontSize: 13 }}>Design Variants ({variants.length})</div>
                {variants.length ? (
                  <div className="row g-3">
                    {variants.map((v) => (
                      <div key={v.id ?? v.name} className="col-md-4">
                        <div style={TILE}>
                          <div className="fw-semibold" style={{ fontSize: 13.5 }}>{v.name}</div>
                          <div style={{ fontSize: 11.5, color: "#7a6b5d" }}>Ref: {formatValue(v.reference)} · {money(v.pricing?.base_price)}</div>
                          <div style={{ fontSize: 11.5, color: "#5c4e41", marginTop: 4 }}>
                            {formatValue(v.specifications?.bedrooms)} Bed · {formatValue(v.specifications?.bathrooms)} Bath
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>No variants configured.</div>
                )}
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <div style={SUB_CARD} className="h-100">
                    <div className="fw-semibold mb-3" style={{ fontSize: 13 }}>Approved Facades ({facades.length})</div>
                    {facades.length ? facades.map((f) => (
                      <div key={f.id ?? f.name} style={TILE} className="mb-2">
                        <div className="fw-semibold" style={{ fontSize: 13 }}>{f.name}{f.is_primary ? " · Primary" : ""}</div>
                        <div style={{ fontSize: 11.5, color: "#7a6b5d" }}>{f.architectural_style || "Standard facade"} · {f.classification || "standard"}</div>
                      </div>
                    )) : <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>No facades configured.</div>}
                  </div>
                </div>
                <div className="col-md-6">
                  <div style={SUB_CARD} className="h-100">
                    <div className="fw-semibold mb-3" style={{ fontSize: 13 }}>Interior Options ({interiors.length})</div>
                    {interiors.length ? interiors.map((o) => (
                      <div key={o.id ?? o.name} style={TILE} className="mb-2">
                        <div className="fw-semibold" style={{ fontSize: 13 }}>{o.name}</div>
                        <div style={{ fontSize: 11.5, color: "#7a6b5d" }}>{o.category} · {o.is_upgrade ? "Upgrade" : "Included option"}</div>
                      </div>
                    )) : <div style={{ fontSize: 12.5, color: "#7a6b5d" }}>No interior options configured.</div>}
                  </div>
                </div>
              </div>
            </div>
          );
        },
      },
    ],
  }), []);

  const rowActions = !reviewMode && design
    ? [{ label: "Edit", onClick: () => navigate(`${base}/home-designs?edit=${design.id}`) }]
    : [];

  return (
    <Content>
      <DynamicWorkspace
        config={config}
        data={workspaceData}
        isLoading={loading}
        error={error}
        rowActions={rowActions}
      />
    </Content>
  );
}
