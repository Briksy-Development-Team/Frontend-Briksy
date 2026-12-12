import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import axiosInstance from "../../services/api/axiosInstance";
import { getApiErrorMessage } from "../../utils/apiErrors";

type Catalogue = Record<string, any> & {
  id: string;
  name: string;
  status?: string | null;
  images?: string[] | null;
  media?: Array<{ id?: string; file_url?: string; media_type?: string }>;
  organization?: { name?: string } | null;
  home_design?: { name?: string; reference?: string | null } | null;
  variant?: { name?: string; reference?: string | null } | null;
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
  if (typeof value === "object") return "View details below";
  return String(value);
};

const BuilderCatalogueDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const reviewMode = location.pathname.startsWith("/super-admin/");
  const segment = location.pathname.split("/").filter(Boolean).at(-2) ?? "";
  const config = useMemo(() => {
    if (segment === "inclusion-packages") return { title: "Inclusion & Upgrade Package", plural: "Inclusion & Upgrade Packages", endpoint: "inclusion-packages", listPath: "inclusion-packages" };
    if (segment === "display-homes") return { title: "Display Home", plural: "Display Homes", endpoint: "display-homes", listPath: "display-homes" };
    return { title: "House & Land Package", plural: "House & Land Packages", endpoint: "house-land-packages", listPath: "house-land-packages" };
  }, [segment]);
  const base = reviewMode ? "/super-admin" : "/admin";
  const [item, setItem] = useState<Catalogue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void axiosInstance.get<{ data: Catalogue }>(`${base}/${config.endpoint}/${id}`)
      .then((response) => { if (active) setItem(response.data.data); })
      .catch((reason) => { if (active) setError(getApiErrorMessage(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [base, config.endpoint, id]);

  const gallery = useMemo(() => {
    const configured = (item?.images ?? []).filter(Boolean).map((value: string) => mediaUrl(value));
    const uploaded = (item?.media ?? []).filter((media) => media.media_type === "image" || media.media_type === "floorplan").map((media) => media.file_url ? mediaUrl(media.file_url) : "").filter(Boolean);
    return Array.from(new Set([...configured, ...uploaded]));
  }, [item]);

  const detailFields = useMemo(() => {
    if (!item) return [];
    const excluded = new Set(["id", "images", "media", "organization", "home_design", "variant", "approval_events", "created_at", "updated_at", "deleted_at", "description", "name", "status", "slug"]);
    return Object.entries(item).filter(([key, value]) => !excluded.has(key) && value !== null && value !== undefined && value !== "" && typeof value !== "object");
  }, [item]);

  if (loading) return <Content><div className="card"><div className="card-body py-20 text-center text-muted">Loading {config.title.toLowerCase()}…</div></div></Content>;
  if (error || !item) return <Content><div className="alert alert-danger">{error ?? `${config.title} not found.`}</div><Link to={`${base}/${config.listPath}`} className="btn btn-light">Back to {config.plural}</Link></Content>;

  return <Content>
    <div className="d-flex align-items-center gap-3 mb-6">
      <button type="button" className="btn btn-light" onClick={() => navigate(-1)}>← Back</button>
      <div><div className="text-muted fs-7">Builder catalogue</div><h1 className="mb-0">{item.name}</h1></div>
      <span className={`badge ms-auto ${item.status === "published" ? "badge-light-success" : item.status === "rejected" ? "badge-light-danger" : "badge-light-warning"}`}>{item.status ?? "draft"}</span>
      {!reviewMode && <Link to={`${base}/${config.listPath}?edit=${item.id}`} className="btn btn-primary">Edit {config.title}</Link>}
    </div>

    <div className="row g-6">
      <div className="col-xl-8">
        {gallery.length > 0 ? <div className="card card-flush mb-6"><div className="card-body"><div className="row g-3">{gallery.map((url, index) => <div className={index === 0 ? "col-12" : "col-md-6"} key={`${url}-${index}`}><img src={url} alt={`${item.name} ${index + 1}`} className="w-100 rounded" style={{ height: index === 0 ? 360 : 180, objectFit: "cover" }} /></div>)}</div></div></div> : <div className="card card-flush mb-6"><div className="card-body py-16 text-center text-muted">No images have been uploaded.</div></div>}
        <div className="card card-flush mb-6"><div className="card-header"><h3 className="card-title">Overview</h3></div><div className="card-body"><div className="row g-5">{detailFields.map(([key, value]) => <div className="col-md-6" key={key}><div className="text-muted fs-7 mb-1">{formatLabel(key)}</div><div className="fw-semibold text-capitalize">{formatValue(value)}</div></div>)}</div>{item.description && <div className="mt-7"><div className="text-muted fs-7 mb-1">Description</div><div className="text-gray-800" style={{ whiteSpace: "pre-wrap" }}>{item.description}</div></div>}</div></div>
        {item.media?.some((media) => media.media_type === "video" || media.media_type === "document") && <div className="card card-flush mb-6"><div className="card-header"><h3 className="card-title">Videos and documents</h3></div><div className="card-body"><div className="row g-4">{item.media.filter((media) => media.media_type === "video" || media.media_type === "document").map((media, index) => { const url = media.file_url ? mediaUrl(media.file_url) : ""; return <div className="col-md-6" key={media.id ?? index}>{media.media_type === "video" ? <video src={url} controls className="w-100 rounded" /> : <a href={url} target="_blank" rel="noreferrer" className="btn btn-light-primary w-100 py-8">Open document</a>}</div>; })}</div></div></div>}
      </div>
      <div className="col-xl-4">
        <div className="card card-flush mb-6"><div className="card-header"><h3 className="card-title">Record details</h3></div><div className="card-body"><div className="mb-5"><div className="text-muted fs-7">Builder</div><div className="fw-semibold">{item.organization?.name ?? "—"}</div></div><div className="mb-5"><div className="text-muted fs-7">Slug</div><div className="fw-semibold">{item.slug ?? "—"}</div></div>{item.home_design && <div className="mb-5"><div className="text-muted fs-7">Home design</div><div className="fw-semibold">{item.home_design.name}{item.home_design.reference ? ` · ${item.home_design.reference}` : ""}</div></div>}{item.variant && <div><div className="text-muted fs-7">Variant</div><div className="fw-semibold">{item.variant.name}{item.variant.reference ? ` · ${item.variant.reference}` : ""}</div></div>}</div></div>
        {item.home_designs && <div className="card card-flush mb-6"><div className="card-header"><h3 className="card-title">Used by home designs</h3></div><div className="card-body">{item.home_designs.length ? item.home_designs.map((design: Catalogue) => <div className="border-bottom py-3" key={design.id}>{design.name}</div>) : <div className="text-muted">Not linked to a home design.</div>}</div></div>}
        {item.approval_events?.length > 0 && <div className="card card-flush"><div className="card-header"><h3 className="card-title">Approval history</h3></div><div className="card-body">{item.approval_events.map((event: Catalogue) => <div className="border-bottom py-3" key={event.id}><div className="fw-semibold text-capitalize">{formatLabel(event.action ?? "update")}</div><div className="text-muted fs-7">{event.created_at ? new Date(event.created_at).toLocaleString() : ""}</div>{event.reason && <div className="mt-1">{event.reason}</div>}</div>)}</div></div>}
      </div>
    </div>
  </Content>;
};

export default BuilderCatalogueDetailPage;
