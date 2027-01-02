import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import { EntityList, type Column, type RowAction } from "../../modules/apps/shared_table/entity-list/EntityList";
import { useServerListing } from "../../modules/apps/shared_table/hooks/useServerListing";
import { ModalShell } from "../../modules/apps/component/ModalShell";
import axiosInstance from "../../services/api/axiosInstance";
import { useToast } from "../../services/ui/toast/useToast";
import { checkImages } from "../../utils/checkImages";
import { getApiErrorMessage } from "../../utils/apiErrors";
import type { HomeDesign } from "../../services/features/home_designs/home_design.types";
import { useAuth } from "../../modules/auth";
import { mediaAllowance } from "../../modules/subscription/mediaEntitlements";
import MediaAllowanceSummary from "../../components/marketing/MediaAllowanceSummary";
import AustralianServiceAreaSelect from "../../components/forms/AustralianServiceAreaSelect";

type Form = {
  name: string; reference: string; slug: string; category: string; collection: string;
  short_description: string; description: string; bedrooms: string; bathrooms: string;
  toilets: string; car_spaces: string; storeys: string; total_floor_area_sqm: string;
  minimum_lot_area_sqm: string; pricing_type: string; base_price: string;
  starting_price: string; features: string; service_areas: string; inclusion_package_ids: string[];
  variants: VariantForm[]; facades: FacadeForm[]; interior_options: InteriorOptionForm[];
};

type VariantForm = { id?: string; name: string; reference: string; bedrooms: string; bathrooms: string; car_spaces: string; storeys: string; total_floor_area_sqm: string; minimum_lot_width_m: string; minimum_lot_depth_m: string; minimum_lot_area_sqm: string; base_price: string };
type FacadeForm = { id?: string; name: string; description: string; architectural_style: string; classification: string; additional_cost: string; images: string; is_primary: boolean };
type InteriorOptionForm = { id?: string; category: string; name: string; description: string; additional_cost: string; images: string; is_upgrade: boolean };

const AUSTRALIAN_SERVICE_AREAS = [
  "Australia-wide",
  "Australian Capital Territory",
  "New South Wales",
  "Northern Territory",
  "Queensland",
  "South Australia",
  "Tasmania",
  "Victoria",
  "Western Australia",
];

const LEGACY_SERVICE_AREA_MAP: Record<string, string> = {
  melbourne: "Victoria",
  victoria: "Victoria",
  sydney: "New South Wales",
  nsw: "New South Wales",
  brisbane: "Queensland",
  queensland: "Queensland",
  perth: "Western Australia",
  wa: "Western Australia",
  adelaide: "South Australia",
  tasmania: "Tasmania",
  darwin: "Northern Territory",
  act: "Australian Capital Territory",
};

const normalizeServiceAreas = (areas: string[] = []) => Array.from(new Set(areas
  .map((area) => LEGACY_SERVICE_AREA_MAP[area.trim().toLowerCase()] ?? area.trim())
  .filter((area) => AUSTRALIAN_SERVICE_AREAS.includes(area))));

const homeDesignMediaUrl = (media: { id?: string; file_url?: string }) => {
  if (!media.id) return media.file_url ?? "";
  const configuredApi = import.meta.env.VITE_APP_API_URL?.trim().replace(/\/$/, "");
  if (configuredApi) return `${configuredApi}/media/${media.id}`;
  if (typeof window !== "undefined" && /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(window.location.hostname)) {
    return `${window.location.protocol}//${window.location.hostname === "0.0.0.0" ? "localhost" : window.location.hostname}:8000/api/media/${media.id}`;
  }
  return `/api/media/${media.id}`;
};

const emptyVariant = (): VariantForm => ({ name: "", reference: "", bedrooms: "", bathrooms: "", car_spaces: "", storeys: "", total_floor_area_sqm: "", minimum_lot_width_m: "", minimum_lot_depth_m: "", minimum_lot_area_sqm: "", base_price: "" });
const emptyFacade = (): FacadeForm => ({ name: "", description: "", architectural_style: "", classification: "standard", additional_cost: "", images: "", is_primary: false });
const emptyInteriorOption = (): InteriorOptionForm => ({ category: "", name: "", description: "", additional_cost: "", images: "", is_upgrade: false });

const emptyForm: Form = {
  name: "", reference: "", slug: "", category: "", collection: "", short_description: "", description: "",
  bedrooms: "", bathrooms: "", toilets: "", car_spaces: "", storeys: "", total_floor_area_sqm: "",
  minimum_lot_area_sqm: "", pricing_type: "contact_builder", base_price: "", starting_price: "",
  features: "", service_areas: "", inclusion_package_ids: [], variants: [], facades: [], interior_options: [],
};

const HomeDesignPage = () => {
  const { entitlements } = useAuth();
  const allowance = mediaAllowance(entitlements);
  const location = useLocation();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const reviewMode = location.pathname.startsWith("/super-admin/");
  const endpoint = reviewMode ? "/super-admin/home-designs" : "/admin/home-designs";
  const { rows, total, params, handleParamsChange, loading, error, reload } = useServerListing<HomeDesign>(endpoint);
  const [editing, setEditing] = useState<HomeDesign | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lifecycleConfirmation, setLifecycleConfirmation] = useState<{ design: HomeDesign; action: "archive" | "restore" } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [inclusionPackages, setInclusionPackages] = useState<Array<{ id: string; name: string; type?: string | null }>>([]);
  const [mediaFiles, setMediaFiles] = useState<{ images: File[]; videos: File[]; floorplans: File[]; documents: File[] }>({ images: [], videos: [], floorplans: [], documents: [] });
  const [documentCategory, setDocumentCategory] = useState("general");
  const [historyDesign, setHistoryDesign] = useState<HomeDesign | null>(null);
  const existingImageCount = (editing?.media ?? []).filter((item) => item.media_type === "image" || item.media_type === "floorplan").length;
  const existingVideoCount = (editing?.media ?? []).filter((item) => item.media_type === "video").length;

  const setSelectedMedia = (kind: "images" | "videos" | "floorplans" | "documents", files: File[]) => {
    const imageCount = kind === "images" || kind === "floorplans"
      ? existingImageCount + mediaFiles.images.length + mediaFiles.floorplans.length - (mediaFiles[kind]?.length ?? 0) + files.length
      : existingImageCount + mediaFiles.images.length + mediaFiles.floorplans.length;
    const videoCount = kind === "videos"
      ? existingVideoCount + mediaFiles.videos.length - mediaFiles.videos.length + files.length
      : existingVideoCount + mediaFiles.videos.length;
    if ((kind === "images" || kind === "floorplans") && allowance.images !== null && imageCount > allowance.images) {
      setFormError(`This plan allows up to ${allowance.images} images/floorplans per home design.`);
      return;
    }
    if (kind === "videos" && allowance.videos !== null && videoCount > allowance.videos) {
      setFormError(`This plan allows up to ${allowance.videos} videos per home design.`);
      return;
    }
    setFormError(null);
    setMediaFiles((current) => ({ ...current, [kind]: files }));
  };

  useEffect(() => {
    if (reviewMode) return;
    void axiosInstance.get<{ data: { data?: Array<{ id: string; name: string; type?: string | null }> } }>("/admin/inclusion-packages", { params: { per_page: 100 } })
      .then((response) => setInclusionPackages(response.data.data?.data ?? []))
      .catch(() => setInclusionPackages([]));
  }, [reviewMode]);

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setFormError(null);
    if (searchParams.has("edit")) {
      const next = new URLSearchParams(searchParams);
      next.delete("edit");
      setSearchParams(next, { replace: true });
    }
  };

  const openCreate = () => { closeModal(); setForm(emptyForm); setMediaFiles({ images: [], videos: [], floorplans: [], documents: [] }); setDocumentCategory("general"); setModalOpen(true); };
  const openEdit = async (design: HomeDesign) => {
    let source = design;
    try {
      const response = await axiosInstance.get<{ data: HomeDesign }>((reviewMode ? "/super-admin" : "/admin") + "/home-designs/" + design.id);
      source = response.data.data ?? design;
    } catch {
      // The upload API remains authoritative if the detail request is unavailable.
    }
    const specs = source.specifications ?? {};
    const pricing = source.pricing ?? {};
    setEditing(source);
    setForm({
      name: source.name, reference: source.reference ?? "", slug: source.slug ?? "",
      category: source.category ?? "", collection: source.collection ?? "",
      short_description: source.short_description ?? "", description: source.description ?? "",
      bedrooms: String(specs.bedrooms ?? ""), bathrooms: String(specs.bathrooms ?? ""),
      toilets: String(specs.toilets ?? ""), car_spaces: String(specs.car_spaces ?? ""),
      storeys: String(specs.storeys ?? ""), total_floor_area_sqm: String(specs.total_floor_area_sqm ?? ""),
      minimum_lot_area_sqm: String(specs.minimum_lot_area_sqm ?? ""),
      pricing_type: String(pricing.type ?? "contact_builder"), base_price: pricing.type === "contact_builder" ? "" : String(pricing.base_price ?? ""),
      starting_price: pricing.type === "contact_builder" ? "" : String(pricing.starting_price ?? ""), features: (design.features ?? []).join(", "),
      service_areas: (design.service_areas ?? []).join(", "),
      inclusion_package_ids: (design.inclusion_packages ?? []).map((item) => item.id),
      variants: (design.variants ?? []).map((item) => {
        const specs = item.specifications ?? {};
        const pricingData = item.pricing ?? {};
        const lot = item.minimum_lot_requirements ?? {};
        return { id: item.id, name: item.name, reference: item.reference ?? "", bedrooms: String(specs.bedrooms ?? ""), bathrooms: String(specs.bathrooms ?? ""), car_spaces: String(specs.car_spaces ?? ""), storeys: String(specs.storeys ?? ""), total_floor_area_sqm: String(specs.total_floor_area_sqm ?? ""), minimum_lot_width_m: String(lot.width_m ?? ""), minimum_lot_depth_m: String(lot.depth_m ?? ""), minimum_lot_area_sqm: String(lot.area_sqm ?? ""), base_price: String(pricingData.base_price ?? "") };
      }),
      facades: (source.facades ?? []).map((item) => ({ id: item.id, name: item.name, description: item.description ?? "", architectural_style: item.architectural_style ?? "", classification: item.classification ?? "standard", additional_cost: String(item.additional_cost ?? ""), images: (item.images ?? []).join(", "), is_primary: Boolean(item.is_primary) })),
      interior_options: (source.interior_options ?? []).map((item) => ({ id: item.id, category: item.category, name: item.name, description: item.description ?? "", additional_cost: String(item.additional_cost ?? ""), images: (item.images ?? []).join(", "), is_upgrade: Boolean(item.is_upgrade) })),
    });
    setMediaFiles({ images: [], videos: [], floorplans: [], documents: [] }); setDocumentCategory("general"); setFormError(null); setModalOpen(true);
  };
  useEffect(() => {
    const requestedId = searchParams.get("edit");
    const target = requestedId ? rows.find((item) => item.id === requestedId) : null;
    if (target && !modalOpen) void openEdit(target);
  }, [rows, searchParams, modalOpen]);
  const setField = (key: keyof Form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const setPricingType = (value: string) => setForm((current) => ({
    ...current,
    pricing_type: value,
    ...(value === "contact_builder" ? { base_price: "", starting_price: "" } : {}),
  }));
  const selectedServiceAreas = form.service_areas.split(",").map((area) => area.trim()).filter(Boolean);
  const addServiceArea = (area: string) => {
    if (!area || selectedServiceAreas.includes(area)) return;
    setField("service_areas", [...selectedServiceAreas, area].join(", "));
  };
  const removeServiceArea = (area: string) => setField("service_areas", selectedServiceAreas.filter((item) => item !== area).join(", "));
  const updateVariant = (index: number, patch: Partial<VariantForm>) => setForm((current) => ({ ...current, variants: current.variants.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));
  const updateFacade = (index: number, patch: Partial<FacadeForm>) => setForm((current) => ({ ...current, facades: current.facades.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));
  const updateInteriorOption = (index: number, patch: Partial<InteriorOptionForm>) => setForm((current) => ({ ...current, interior_options: current.interior_options.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }));
  const deleteExistingMedia = async (media: NonNullable<HomeDesign["media"]>[number]) => {
    if (!media.id || !window.confirm("Remove this media file?")) return;
    try {
      await axiosInstance.delete(`/media/${media.id}`);
      setEditing((current) => current ? { ...current, media: current.media?.filter((item) => item.id !== media.id) } : current);
    } catch (reason) {
      setFormError(getApiErrorMessage(reason));
    }
  };

  const save = async () => {
    setFormError(null);
    if (!form.name.trim()) { setFormError("Home design name is required."); return; }
    setSaving(true);
    const numberOrNull = (value: string) => value.trim() === "" ? null : Number(value);
    try {
      await checkImages([...mediaFiles.images, ...mediaFiles.floorplans]);
      const payload = {
        name: form.name.trim(), reference: form.reference || null, slug: form.slug || null,
        category: form.category || null, collection: form.collection || null,
        short_description: form.short_description || null, description: form.description || null,
        specifications: {
          bedrooms: numberOrNull(form.bedrooms), bathrooms: numberOrNull(form.bathrooms),
          toilets: numberOrNull(form.toilets), car_spaces: numberOrNull(form.car_spaces),
          storeys: numberOrNull(form.storeys), total_floor_area_sqm: numberOrNull(form.total_floor_area_sqm),
          minimum_lot_area_sqm: numberOrNull(form.minimum_lot_area_sqm),
        },
        pricing: { type: form.pricing_type, base_price: form.pricing_type === "contact_builder" ? null : numberOrNull(form.base_price), starting_price: form.pricing_type === "contact_builder" ? null : numberOrNull(form.starting_price), currency: "AUD" },
        features: form.features.split(",").map((value) => value.trim()).filter(Boolean),
        service_areas: form.service_areas.split(",").map((value) => value.trim()).filter(Boolean),
        inclusion_package_ids: form.inclusion_package_ids,
        variants: form.variants.filter((item) => item.name.trim()).map((item) => ({
          id: item.id, name: item.name.trim(), reference: item.reference || null,
          specifications: { bedrooms: numberOrNull(item.bedrooms), bathrooms: numberOrNull(item.bathrooms), car_spaces: numberOrNull(item.car_spaces), storeys: numberOrNull(item.storeys), total_floor_area_sqm: numberOrNull(item.total_floor_area_sqm) },
          pricing: { base_price: form.pricing_type === "contact_builder" ? null : numberOrNull(item.base_price), currency: "AUD" },
          minimum_lot_requirements: { width_m: numberOrNull(item.minimum_lot_width_m), depth_m: numberOrNull(item.minimum_lot_depth_m), area_sqm: numberOrNull(item.minimum_lot_area_sqm) },
        })),
        facades: form.facades.filter((item) => item.name.trim()).map((item) => ({ ...item, id: item.id, name: item.name.trim(), additional_cost: numberOrNull(item.additional_cost), images: item.images.split(",").map((value) => value.trim()).filter(Boolean) })),
        interior_options: form.interior_options.filter((item) => item.category.trim() && item.name.trim()).map((item) => ({ ...item, id: item.id, category: item.category.trim(), name: item.name.trim(), additional_cost: numberOrNull(item.additional_cost), images: item.images.split(",").map((value) => value.trim()).filter(Boolean) })),
      };
      const response = editing ? await axiosInstance.put("/admin/home-designs/" + editing.id, payload) : await axiosInstance.post("/admin/home-designs", payload);
      const designId = editing?.id || response.data?.data?.id;
      if (designId && Object.values(mediaFiles).some((files) => files.length > 0)) {
        const upload = new FormData();
        mediaFiles.images.forEach((file) => upload.append("images[]", file));
        mediaFiles.videos.forEach((file) => upload.append("videos[]", file));
        mediaFiles.floorplans.forEach((file) => upload.append("floorplans[]", file));
        mediaFiles.documents.forEach((file) => upload.append("documents[]", file));
        upload.append("document_category", documentCategory);
        // Let Axios/browser set the multipart boundary automatically.
        try {
          await axiosInstance.post("/admin/home-designs/" + designId + "/media", upload);
        } catch (reason) {
          // The design exists now, so the next attempt must update it instead of adding a copy.
          if (!editing) { setEditing(response.data.data); void reload(); }
          throw new Error(`The details were saved, but the files were not uploaded. ${getApiErrorMessage(reason)}`);
        }
      }
      closeModal();
      toast.success(`Home design ${editing ? "updated" : "added"}.`);
      await reload();
    } catch (reason) { setFormError(getApiErrorMessage(reason)); } finally { setSaving(false); }
  };

  const updateStatus = async (design: HomeDesign, action: "submit" | "archive" | "restore" | "approve" | "reject") => {
    setFormError(null);
    setSaving(true);
    try {
      if (action === "submit") await axiosInstance.post("/admin/home-designs/" + design.id + "/submit");
      else if (action === "approve" || action === "reject") {
        const rejectionReason = action === "reject" ? window.prompt("Reason for rejecting this home design:") ?? "" : undefined;
        if (action === "reject" && !(rejectionReason ?? "").trim()) return;
        await axiosInstance.patch("/super-admin/home-designs/" + design.id + "/" + action, rejectionReason ? { rejection_reason: rejectionReason } : undefined);
      } else {
        await axiosInstance.patch((reviewMode ? "/super-admin" : "/admin") + "/home-designs/" + design.id + "/" + action);
      }
      toast.success({ submit: "Home design submitted.", archive: "Home design archived.", restore: "Home design restored.", approve: "Home design approved.", reject: "Home design rejected." }[action]);
      if (action === "restore") {
        const { status: _archivedStatus, ...remainingFilters } = params.filters ?? {};
        handleParamsChange({ ...params, page: 1, filters: remainingFilters });
      } else {
        await reload();
      }
    } catch (reason) { setFormError(getApiErrorMessage(reason)); }
    finally { setSaving(false); }
  };

  const requestLifecycleChange = (design: HomeDesign, action: "archive" | "restore") => {
    setLifecycleConfirmation({ design, action });
  };

  const openHistory = async (design: HomeDesign) => {
    setFormError(null);
    try {
      const response = await axiosInstance.get<{ data: HomeDesign }>((reviewMode ? "/super-admin" : "/admin") + "/home-designs/" + design.id);
      setHistoryDesign(response.data.data);
    } catch (reason) { setFormError(getApiErrorMessage(reason)); }
  };

  const columns = useMemo<Column<HomeDesign>[]>(() => [
    { Header: "Design", accessor: "name", Cell: ({ row }: { row: HomeDesign | { original: HomeDesign } }) => {
      const item = "original" in row ? row.original : row;
      return <div><div className="fw-bold">{item.name}</div><div className="text-muted fs-7">{item.reference || item.slug || "No reference"}</div></div>;
    }},
    { Header: "Category", accessor: "category", Cell: ({ value }: { value: unknown }) => String(value || "—") },
    { Header: "Variants", accessor: "variants_count", Cell: ({ value }: { value: unknown }) => String(value ?? 0) },
    { Header: "Status", accessor: "status", Cell: ({ value }: { value: unknown }) => <span className="badge badge-light-primary text-capitalize">{String(value || "").replace(/_/g, " ")}</span> },
    ...(reviewMode ? [{ Header: "Builder", accessor: "organization", Cell: ({ row }: { row: HomeDesign | { original: HomeDesign } }) => {
      const item = "original" in row ? row.original : row;
      return item.organization?.name || "—";
    }} as Column<HomeDesign>] : []),
  ], [reviewMode]);

  const rowActions: RowAction<HomeDesign>[] = reviewMode
    ? [
      { label: "View approval history", className: "text-info", onClick: (design) => void openHistory(design) },
      { label: "Approve & Publish", className: "text-success", onClick: (design) => void updateStatus(design, "approve") },
      { label: "Reject", className: "text-danger", onClick: (design) => void updateStatus(design, "reject") },
      { label: "Archive", className: "text-warning", showIf: (design) => design.status !== "archived", onClick: (design) => requestLifecycleChange(design, "archive") },
      { label: "Restore", className: "text-success", showIf: (design) => design.status === "archived", onClick: (design) => requestLifecycleChange(design, "restore") },
    ]
    : [
      { label: "Edit", onClick: openEdit },
      { label: "Duplicate as draft", className: "text-info", onClick: async (design) => { setFormError(null); try { await axiosInstance.post("/admin/home-designs/" + design.id + "/duplicate"); await reload(); } catch (reason) { setFormError(getApiErrorMessage(reason)); } } },
      { label: "Submit for review", className: "text-primary", onClick: (design) => void updateStatus(design, "submit") },
      { label: "Archive", className: "text-warning", showIf: (design) => design.status !== "archived", onClick: (design) => requestLifecycleChange(design, "archive") },
      { label: "Restore", className: "text-success", showIf: (design) => design.status === "archived", onClick: (design) => requestLifecycleChange(design, "restore") },
    ];

  const textFields: Array<[keyof Form, string, string, boolean]> = [
    ["name", "Design name", "e.g. Horizon 24", true], ["reference", "Design reference", "e.g. HRZ-24", false],
    ["slug", "URL slug", "horizon-24", false], ["category", "Design category", "Single-storey homes", false],
    ["collection", "Collection / range", "Contemporary range", false],
  ];
  const numberFields: Array<[keyof Form, string]> = [
    ["bedrooms", "Bedrooms"], ["bathrooms", "Bathrooms"], ["toilets", "Toilets"], ["car_spaces", "Car spaces"],
    ["storeys", "Storeys"], ["total_floor_area_sqm", "Total floor area (sqm)"], ["minimum_lot_area_sqm", "Minimum lot area (sqm)"],
  ];

  return (
    <Content>
      {error && <div className="alert alert-danger mb-4">{error}</div>}
      {formError && !modalOpen && <div className="alert alert-danger mb-4">{formError}</div>}
      {!reviewMode && <div className="alert alert-light-primary d-flex justify-content-between align-items-center mb-4"><span><strong>Home design usage</strong> · {total} of {entitlements?.limits?.home_designs === null || entitlements?.limits?.home_designs === undefined ? "unlimited" : entitlements.limits.home_designs} used</span><span className="text-muted">Images: {allowance.images === null ? "unlimited" : allowance.images} · Videos: {allowance.videos === null ? "unlimited" : allowance.videos} per design</span></div>}
      {loading && <div className="text-muted mb-2">Loading home designs...</div>}
      <EntityList
        title={reviewMode ? "Home Design Reviews" : "Home Designs"}
        subtitle={reviewMode ? "Review builder designs before publication." : "Manage reusable Australian home designs, variants and customer-facing pricing."}
        entityName="home designs" profileType="none" data={rows} total={total} params={params} onParamsChange={handleParamsChange}
        columns={columns} enableRowClick getRowLink={(design) => `${reviewMode ? "/super-admin" : "/admin"}/home-designs/${design.id}`} filtersConfig={[{ key: "status", label: "Status", type: "select", options: [
          { label: "Draft", value: "draft" }, { label: "Pending Review", value: "Pending Review" },
          { label: "Published", value: "Published" }, { label: "Archived", value: "archived" },
        ] }]} rowActions={rowActions}
        headerActions={reviewMode ? [] : [{ label: "Add Home Design", permission: "project.create", onClick: openCreate }]}
      />
      {lifecycleConfirmation && (
        <ModalShell
          title={`${lifecycleConfirmation.action === "archive" ? "Archive" : "Restore"} Home Design?`}
          onClose={() => setLifecycleConfirmation(null)}
          onSubmit={async () => {
            const confirmation = lifecycleConfirmation;
            setLifecycleConfirmation(null);
            await updateStatus(confirmation.design, confirmation.action);
          }}
          isSubmitting={saving}
          submitLabel={lifecycleConfirmation.action === "archive" ? "Archive Home Design" : "Restore Home Design"}
          isValid
        >
          <p className="text-gray-700 fs-5">
            {lifecycleConfirmation.action === "archive"
              ? "This Home Design will no longer appear on the public website. Its information and history will be preserved and it can be restored later."
              : "This Home Design will return to your active management records. Public availability will still depend on approval and subscription requirements."}
          </p>
        </ModalShell>
      )}
      {modalOpen && (
        <ModalShell title={editing ? "Edit Home Design" : "Add Home Design"} onClose={closeModal} onSubmit={save} closeOnSubmit={false} isSubmitting={saving} submitLabel={editing ? "Update Design" : "Save Draft"} isValid={Boolean(form.name.trim())} dialogClassName="mw-900px">
          {formError && <div className="alert alert-danger mb-5" role="alert">{formError}</div>}
          <div className="row g-4">
            <div className="col-md-6"><label className="form-label">Document category for uploaded documents</label><select className="form-select form-select-solid" value={documentCategory} onChange={(event) => setDocumentCategory(event.target.value)}><option value="general">General document</option><option value="information_pack">Information pack</option><option value="design_brochure">Design brochure</option><option value="collection_brochure">Collection brochure</option><option value="standard_inclusions">Standard inclusions</option><option value="upgrade_package">Upgrade package</option><option value="technical_specification">Technical specification</option></select><div className="text-muted fs-7 mt-1">Applied to new brochure/document uploads only.</div></div>
            {textFields.map(([key, label, placeholder, required]) => <div className="col-md-4" key={key}><label className={"form-label " + (required ? "required" : "")}>{label}</label><input className="form-control form-control-solid" required={required} placeholder={placeholder} value={String(form[key] ?? "")} onChange={(event) => setField(key, event.target.value)} /></div>)}
            <div className="col-12"><label className="form-label">Short description</label><input className="form-control form-control-solid" value={form.short_description} onChange={(event) => setField("short_description", event.target.value)} /></div>
            <div className="col-12"><label className="form-label">Detailed description</label><textarea rows={4} className="form-control form-control-solid" value={form.description} onChange={(event) => setField("description", event.target.value)} /></div>
            <div className="col-12"><h5 className="mb-0">Architectural specifications</h5></div>
            {numberFields.map(([key, label]) => <div className="col-md-3" key={key}><label className="form-label">{label}</label><input type="number" min="0" step="any" className="form-control form-control-solid" value={String(form[key] ?? "")} onChange={(event) => setField(key, event.target.value)} /></div>)}
            <div className="col-12"><h5 className="mb-0">Pricing</h5></div>
            <div className="col-md-4"><label className="form-label">Pricing model</label><select className="form-select form-select-solid" value={form.pricing_type} onChange={(event) => { const value = event.target.value; setForm((current) => ({ ...current, pricing_type: value, ...(value === "contact_builder" ? { base_price: "", starting_price: "", variants: current.variants.map((item) => ({ ...item, base_price: "" })) } : {}) })); }}><option value="fixed">Fixed base price</option><option value="starting_from">Starting from</option><option value="range">Price range</option><option value="contact_builder">Contact builder for pricing</option></select></div>
            {form.pricing_type !== "contact_builder" && <><div className="col-md-4"><label className="form-label">Base price (AUD)</label><input type="number" min="0" step="0.01" className="form-control form-control-solid" value={form.base_price} onChange={(event) => setField("base_price", event.target.value)} /></div>
            <div className="col-md-4"><label className="form-label">Starting price (AUD)</label><input type="number" min="0" step="0.01" className="form-control form-control-solid" value={form.starting_price} onChange={(event) => setField("starting_price", event.target.value)} /></div></>}
            <div className="col-12"><label className="form-label">Features</label><input className="form-control form-control-solid" placeholder="Open-plan living, Alfresco, Walk-in pantry" value={form.features} onChange={(event) => setField("features", event.target.value)} /><div className="text-muted fs-7 mt-1">Separate features with commas.</div></div>
            <div className="col-12"><AustralianServiceAreaSelect value={form.service_areas} onChange={(value) => setField("service_areas", value)} /></div>
            <div className="col-12"><div className="d-flex justify-content-between align-items-center"><h5 className="mb-0">Design variants</h5><button type="button" className="btn btn-sm btn-light-primary" onClick={() => setForm((current) => ({ ...current, variants: [...current.variants, emptyVariant()] }))}>Add variant</button></div><div className="text-muted fs-7 mt-1">Use variants for approved size or configuration changes of this reusable design.</div></div>
            {form.variants.map((item, index) => <div className="col-12 border rounded p-4" key={`variant-${index}`}><div className="d-flex justify-content-between"><strong>Variant {index + 1}</strong><button type="button" className="btn btn-sm btn-light-danger" onClick={() => setForm((current) => ({ ...current, variants: current.variants.filter((_, itemIndex) => itemIndex !== index) }))}>Remove</button></div><div className="row g-3 mt-1"><div className="col-md-4"><label className="form-label required">Name</label><input className="form-control form-control-solid" value={item.name} onChange={(event) => updateVariant(index, { name: event.target.value })} /></div><div className="col-md-4"><label className="form-label">Reference</label><input className="form-control form-control-solid" value={item.reference} onChange={(event) => updateVariant(index, { reference: event.target.value })} /></div>{form.pricing_type !== "contact_builder" && <div className="col-md-4"><label className="form-label">Base price (AUD)</label><input type="number" step="0.01" min="0" className="form-control form-control-solid" value={item.base_price} onChange={(event) => updateVariant(index, { base_price: event.target.value })} /></div>}{([['bedrooms', 'Bedrooms'], ['bathrooms', 'Bathrooms'], ['car_spaces', 'Car spaces'], ['storeys', 'Storeys'], ['total_floor_area_sqm', 'Floor area (sqm)'], ['minimum_lot_width_m', 'Min lot width (m)'], ['minimum_lot_depth_m', 'Min lot depth (m)'], ['minimum_lot_area_sqm', 'Min lot area (sqm)']] as Array<[keyof VariantForm, string]>).map(([key, label]) => <div className="col-md-3" key={key}><label className="form-label">{label}</label><input type="number" min="0" step="any" className="form-control form-control-solid" value={item[key]} onChange={(event) => updateVariant(index, { [key]: event.target.value })} /></div>)}</div></div>)}
            <div className="col-12"><h5 className="mb-0">Media and documents</h5><MediaAllowanceSummary allowance={allowance} imageCount={existingImageCount + mediaFiles.images.length + mediaFiles.floorplans.length} videoCount={existingVideoCount + mediaFiles.videos.length} /><div className="row g-3 mt-1"><div className="col-md-3"><label className="form-label">Exterior and interior images</label><input type="file" multiple accept="image/jpeg,image/png,image/webp" className="form-control form-control-solid" onChange={(event) => setSelectedMedia("images", Array.from(event.target.files ?? []))} /></div><div className="col-md-3"><label className="form-label">Videos</label><input type="file" multiple accept="video/mp4,video/quicktime,video/webm" className="form-control form-control-solid" onChange={(event) => setSelectedMedia("videos", Array.from(event.target.files ?? []))} /></div><div className="col-md-3"><label className="form-label">Floorplans (image or PDF)</label><input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" className="form-control form-control-solid" onChange={(event) => setSelectedMedia("floorplans", Array.from(event.target.files ?? []))} /></div><div className="col-md-3"><label className="form-label">Brochures / documents</label><input type="file" multiple accept="application/pdf,.doc,.docx" className="form-control form-control-solid" onChange={(event) => setMediaFiles((current) => ({ ...current, documents: Array.from(event.target.files ?? []) }))} /></div></div><div className="text-muted fs-7 mt-2">Existing media is retained. New files are uploaded after the design is saved and remain subject to the organisation plan limits.</div></div>
            <div className="col-12"><div className="d-flex justify-content-between align-items-center"><h5 className="mb-0">Approved facades</h5><button type="button" className="btn btn-sm btn-light-primary" onClick={() => setForm((current) => ({ ...current, facades: [...current.facades, emptyFacade()] }))}>Add facade</button></div><div className="text-muted fs-7 mt-1">Customers can select only facades configured here.</div></div>
            {form.facades.map((item, index) => <div className="col-12 border rounded p-4" key={`facade-${index}`}><div className="d-flex justify-content-between"><strong>Facade {index + 1}</strong><button type="button" className="btn btn-sm btn-light-danger" onClick={() => setForm((current) => ({ ...current, facades: current.facades.filter((_, itemIndex) => itemIndex !== index) }))}>Remove</button></div><div className="row g-3 mt-1"><div className="col-md-4"><label className="form-label required">Name</label><input className="form-control form-control-solid" value={item.name} onChange={(event) => updateFacade(index, { name: event.target.value })} /></div><div className="col-md-4"><label className="form-label">Architectural style</label><input className="form-control form-control-solid" value={item.architectural_style} onChange={(event) => updateFacade(index, { architectural_style: event.target.value })} /></div><div className="col-md-2"><label className="form-label">Type</label><select className="form-select form-select-solid" value={item.classification} onChange={(event) => updateFacade(index, { classification: event.target.value })}><option value="standard">Standard</option><option value="premium">Premium</option></select></div><div className="col-md-2"><label className="form-label">Extra (AUD)</label><input type="number" step="0.01" min="0" className="form-control form-control-solid" value={item.additional_cost} onChange={(event) => updateFacade(index, { additional_cost: event.target.value })} /></div><div className="col-12"><label className="form-label">Description</label><input className="form-control form-control-solid" value={item.description} onChange={(event) => updateFacade(index, { description: event.target.value })} /></div><div className="col-12"><label className="form-label">Image URLs</label><input className="form-control form-control-solid" placeholder="Comma-separated URLs" value={item.images} onChange={(event) => updateFacade(index, { images: event.target.value })} /></div><label className="col-12 d-flex align-items-center gap-2"><input type="checkbox" checked={item.is_primary} onChange={(event) => updateFacade(index, { is_primary: event.target.checked })} /> Use as primary facade</label></div></div>)}
            <div className="col-12"><div className="d-flex justify-content-between align-items-center"><h5 className="mb-0">Interior customisation options</h5><button type="button" className="btn btn-sm btn-light-primary" onClick={() => setForm((current) => ({ ...current, interior_options: [...current.interior_options, emptyInteriorOption()] }))}>Add option</button></div><div className="text-muted fs-7 mt-1">Selections remain subject to builder confirmation.</div></div>
            {form.interior_options.map((item, index) => <div className="col-12 border rounded p-4" key={`interior-${index}`}><div className="d-flex justify-content-between"><strong>Interior option {index + 1}</strong><button type="button" className="btn btn-sm btn-light-danger" onClick={() => setForm((current) => ({ ...current, interior_options: current.interior_options.filter((_, itemIndex) => itemIndex !== index) }))}>Remove</button></div><div className="row g-3 mt-1"><div className="col-md-3"><label className="form-label required">Category</label><input className="form-control form-control-solid" placeholder="Kitchen" value={item.category} onChange={(event) => updateInteriorOption(index, { category: event.target.value })} /></div><div className="col-md-4"><label className="form-label required">Option name</label><input className="form-control form-control-solid" value={item.name} onChange={(event) => updateInteriorOption(index, { name: event.target.value })} /></div><div className="col-md-3"><label className="form-label">Extra (AUD)</label><input type="number" step="0.01" min="0" className="form-control form-control-solid" value={item.additional_cost} onChange={(event) => updateInteriorOption(index, { additional_cost: event.target.value })} /></div><div className="col-md-2 d-flex align-items-end"><label className="d-flex align-items-center gap-2 mb-3"><input type="checkbox" checked={item.is_upgrade} onChange={(event) => updateInteriorOption(index, { is_upgrade: event.target.checked })} /> Upgrade</label></div><div className="col-md-8"><label className="form-label">Description</label><input className="form-control form-control-solid" value={item.description} onChange={(event) => updateInteriorOption(index, { description: event.target.value })} /></div><div className="col-md-4"><label className="form-label">Image URLs</label><input className="form-control form-control-solid" placeholder="Comma-separated URLs" value={item.images} onChange={(event) => updateInteriorOption(index, { images: event.target.value })} /></div></div></div>)}
            {inclusionPackages.length > 0 && <div className="col-12"><label className="form-label">Standard inclusions and upgrades</label><div className="row g-3">{inclusionPackages.map((item) => <label className="col-md-6 d-flex align-items-center gap-2" key={item.id}><input type="checkbox" checked={form.inclusion_package_ids.includes(item.id)} onChange={(event) => setForm((current) => ({ ...current, inclusion_package_ids: event.target.checked ? [...current.inclusion_package_ids, item.id] : current.inclusion_package_ids.filter((id) => id !== item.id) }))} /><span>{item.name}{item.type ? ` · ${item.type}` : ""}</span></label>)}</div></div>}
          </div>
        </ModalShell>
      )}
      {historyDesign && <ModalShell title={`Approval history · ${historyDesign.name}`} onClose={() => setHistoryDesign(null)} onSubmit={() => setHistoryDesign(null)} submitLabel="Close" dialogClassName="mw-700px"><div className="mb-4"><div className="text-muted">Current status</div><div className="fw-bold text-capitalize">{historyDesign.status.replace(/_/g, " ")}</div></div>{historyDesign.approval_events?.length ? <div className="border rounded p-4">{historyDesign.approval_events.map((event) => <div className="border-bottom py-3" key={event.id}><div className="fw-bold text-capitalize">{event.action.replace(/_/g, " ")}</div><div className="text-muted fs-7">{event.created_at ? new Date(event.created_at).toLocaleString("en-AU") : ""}{event.user ? ` · ${event.user.display_name || event.user.name || "Staff"}` : ""}</div><div className="text-muted fs-7">{event.from_status || "—"} → {event.to_status || "—"}</div>{event.reason && <div className="mt-2">{event.reason}</div>}</div>)}</div> : <div className="text-muted">No approval events recorded yet.</div>}</ModalShell>}
    </Content>
  );
};

export default HomeDesignPage;
