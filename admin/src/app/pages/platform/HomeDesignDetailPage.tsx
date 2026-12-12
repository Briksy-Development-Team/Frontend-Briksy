import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../../services/api/axiosInstance";
import { Content } from "../../../_metronic/layout/components/content";
import type { HomeDesign } from "../../services/features/home_designs/home_design.types";
import { getApiErrorMessage } from "../../utils/apiErrors";

const apiMediaUrl = (media: { id?: string; file_url?: string }) => {
  if (!media.id) return media.file_url ?? "";
  const configured = import.meta.env.VITE_APP_API_URL?.trim().replace(/\/$/, "");
  if (configured) return `${configured}/media/${media.id}`;
  if (typeof window !== "undefined" && /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(window.location.hostname)) {
    return `${window.location.protocol}//${window.location.hostname === "0.0.0.0" ? "localhost" : window.location.hostname}:8000/api/media/${media.id}`;
  }
  return `/api/media/${media.id}`;
};

const formatValue = (value: unknown) => value === null || value === undefined || value === "" ? "—" : String(value);
const money = (value: unknown) => value === null || value === undefined || value === "" ? "Contact builder" : `AUD $${Number(value).toLocaleString()}`;
const FileText = ({ size = 32 }: { size?: number }) => <span style={{ fontSize: size }} aria-hidden="true">📄</span>;

export default function HomeDesignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const reviewMode = window.location.pathname.startsWith("/super-admin/");
  const base = reviewMode ? "/super-admin" : "/admin";
  const [design, setDesign] = useState<HomeDesign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await axiosInstance.get<{ data: HomeDesign }>(`${base}/home-designs/${id}`);
      setDesign(response.data.data);
    } catch (reason) {
      setError(getApiErrorMessage(reason));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [id]);

  const media = useMemo(() => design?.media ?? [], [design]);
  const specs = design?.specifications ?? {};
  const pricing = design?.pricing ?? {};
  const variants = design?.variants ?? [];
  const specRows: Array<[string, unknown]> = [["Bedrooms", specs.bedrooms], ["Bathrooms", specs.bathrooms], ["Toilets", specs.toilets], ["Car spaces", specs.car_spaces], ["Storeys", specs.storeys], ["Floor area", specs.total_floor_area_sqm ? `${specs.total_floor_area_sqm} sqm` : null], ["Minimum lot area", specs.minimum_lot_area_sqm ? `${specs.minimum_lot_area_sqm} sqm` : null]];

  if (loading) return <Content><div className="card"><div className="card-body py-20 text-center text-muted">Loading home design...</div></div></Content>;
  if (error || !design) return <Content><div className="alert alert-danger">{error ?? "Home design not found."}</div><Link to={base + "/home-designs"} className="btn btn-light">← Back to Home Designs</Link></Content>;

  return (
    <Content>
      <div className="d-flex align-items-center justify-content-between gap-3 mb-5 flex-wrap">
        <Link to={base + "/home-designs"} className="btn btn-light">← Back to Home Designs</Link>
        <div className="d-flex gap-2">
          <span className="badge badge-light-primary text-capitalize px-4 py-3">{design.status.replace(/_/g, " ")}</span>
          {!reviewMode && <button type="button" className="btn btn-primary" onClick={() => navigate(`${base}/home-designs?edit=${design.id}`)}>Edit design</button>}
        </div>
      </div>

      <div className="card mb-6 overflow-hidden">
        <div className="card-body p-0">
          <div className="row g-0">
            <div className="col-lg-7 bg-light-primary d-flex align-items-center justify-content-center" style={{ minHeight: 330 }}>
              {media.find((item) => item.media_type === "image") ? <img src={apiMediaUrl(media.find((item) => item.media_type === "image")!)} alt={design.name} className="w-100 h-100 object-fit-cover" style={{ minHeight: 330, maxHeight: 460 }} /> : <div className="text-muted">No primary image uploaded</div>}
            </div>
            <div className="col-lg-5 p-8 d-flex flex-column justify-content-center">
              <div className="text-muted text-uppercase fs-8 fw-bold mb-2">{design.category || "Home design"}</div>
              <h1 className="fs-1 fw-bold mb-2">{design.name}</h1>
              {design.reference && <div className="text-muted mb-4">Reference: {design.reference}</div>}
              <p className="text-gray-700 mb-5">{design.short_description || design.description || "Reusable home design catalogue entry."}</p>
              <div className="fs-2 fw-bold text-primary">{pricing.type === "contact_builder" ? "Contact builder for pricing" : money(pricing.starting_price ?? pricing.base_price)}</div>
              {design.service_areas?.length ? <div className="d-flex align-items-center gap-2 text-muted mt-4">⌖ {design.service_areas.join(", ")}</div> : null}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-6 mb-6">
        <section className="col-lg-8"><div className="card h-100"><div className="card-body p-7"><h2 className="fs-2 fw-bold mb-5">Design overview</h2><p className="text-gray-700 white-space-pre-wrap">{design.description || "No detailed description has been added."}</p><div className="row g-4 mt-3">{specRows.map(([label, value]) => <div className="col-sm-4" key={label}><div className="text-muted fs-7">{label}</div><div className="fs-4 fw-semibold mt-1">{formatValue(value)}</div></div>)}</div>{design.features?.length ? <div className="mt-6"><h3 className="fs-5 fw-bold mb-3">Features</h3><div className="d-flex flex-wrap gap-2">{design.features.map((feature) => <span className="badge badge-light-secondary px-3 py-2" key={feature}>{feature}</span>)}</div></div> : null}</div></div></section>
        <aside className="col-lg-4"><div className="card h-100"><div className="card-body p-7"><h2 className="fs-2 fw-bold mb-5">Pricing</h2><div className="text-muted fs-7">Pricing model</div><div className="fs-4 fw-semibold text-capitalize mb-5">{String(pricing.type ?? "contact_builder").replace(/_/g, " ")}</div><div className="d-flex justify-content-between border-bottom py-3"><span className="text-muted">Base price</span><strong>{money(pricing.base_price)}</strong></div><div className="d-flex justify-content-between py-3"><span className="text-muted">Starting price</span><strong>{money(pricing.starting_price)}</strong></div>{design.inclusion_packages?.length ? <div className="mt-6"><h3 className="fs-5 fw-bold mb-3">Included packages</h3>{design.inclusion_packages.map((item) => <div className="d-flex justify-content-between py-2" key={item.id}><span>{item.name}</span><span className="text-muted text-capitalize">{item.type ?? "included"}</span></div>)}</div> : null}</div></div></aside>
      </div>

      <section className="card mb-6"><div className="card-body p-7"><div className="d-flex justify-content-between align-items-center mb-5"><h2 className="fs-2 fw-bold mb-0">Media and documents</h2><span className="text-muted">{media.length} files</span></div>{media.length ? <div className="row g-4">{media.map((item) => { const url = apiMediaUrl(item); const pdf = /\.pdf(?:$|\?)/i.test(item.file_url ?? ""); return <div className="col-sm-6 col-xl-3" key={item.id ?? item.file_url}><div className="border rounded p-3 h-100">{item.media_type === "video" ? <video src={url} controls className="w-100 rounded" style={{ height: 150, objectFit: "cover" }} /> : pdf || item.media_type === "document" ? <a href={url} target="_blank" rel="noreferrer" className="d-flex flex-column align-items-center justify-content-center bg-light rounded text-primary" style={{ height: 150 }}><FileText size={32} /><span className="mt-2">Open document</span></a> : <img src={url} alt={item.media_type} className="w-100 rounded" style={{ height: 150, objectFit: "cover" }} />}</div></div>; })}</div> : <div className="text-muted">No media or documents uploaded.</div>}</div></section>

      <div className="row g-6 mb-6"><section className="col-lg-7"><div className="card h-100"><div className="card-body p-7"><h2 className="fs-2 fw-bold mb-5">Design variants <span className="text-muted fs-6">({variants.length})</span></h2>{variants.length ? <div className="table-responsive"><table className="table table-row-dashed align-middle"><thead><tr><th>Name</th><th>Reference</th><th>Bedrooms</th><th>Bathrooms</th><th>Base price</th></tr></thead><tbody>{variants.map((variant) => <tr key={variant.id ?? variant.name}><td className="fw-semibold">{variant.name}</td><td>{formatValue(variant.reference)}</td><td>{formatValue(variant.specifications?.bedrooms)}</td><td>{formatValue(variant.specifications?.bathrooms)}</td><td>{money(variant.pricing?.base_price)}</td></tr>)}</tbody></table></div> : <div className="text-muted">No variants configured.</div>}</div></div></section><section className="col-lg-5"><div className="card h-100"><div className="card-body p-7"><h2 className="fs-2 fw-bold mb-5">Service areas</h2>{design.service_areas?.length ? design.service_areas.map((area) => <div className="d-flex align-items-center gap-3 border-bottom py-3" key={area}>⌖ {area}</div>) : <div className="text-muted">No service areas configured.</div>}</div></div></section></div>

      <div className="row g-6"><section className="col-lg-6"><div className="card"><div className="card-body p-7"><h2 className="fs-2 fw-bold mb-5">Approved facades</h2>{design.facades?.length ? design.facades.map((facade) => <div className="border-bottom py-3" key={facade.id ?? facade.name}><div className="fw-semibold">{facade.name}{facade.is_primary ? <span className="badge badge-light-success ms-2">Primary</span> : null}</div><div className="text-muted fs-7">{facade.architectural_style || "Standard facade"} · {facade.classification || "standard"}</div></div>) : <div className="text-muted">No facades configured.</div>}</div></div></section><section className="col-lg-6"><div className="card"><div className="card-body p-7"><h2 className="fs-2 fw-bold mb-5">Interior options</h2>{design.interior_options?.length ? design.interior_options.map((option) => <div className="border-bottom py-3" key={option.id ?? option.name}><div className="fw-semibold">{option.name}</div><div className="text-muted fs-7">{option.category} · {option.is_upgrade ? "Upgrade" : "Included option"}</div></div>) : <div className="text-muted">No interior options configured.</div>}</div></div></section></div>
    </Content>
  );
}
