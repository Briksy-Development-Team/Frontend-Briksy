import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import { EntityList, type Column, type RowAction } from "../../modules/apps/shared_table/entity-list/EntityList";
import { SearchFilterBar } from "../../modules/apps/shared_table/entity-list/components/header/SearchFilterBar";
import { useServerListing } from "../../modules/apps/shared_table/hooks/useServerListing";
import { ModalShell } from "../../modules/apps/component/ModalShell";
import axiosInstance from "../../services/api/axiosInstance";
import { getApiErrorMessage } from "../../utils/apiErrors";
import { AustralianStateSelect } from "../../components/forms/AustralianStateSelect";
import { normalizeAustralianState } from "../../utils/australianState";

type EnquiryEvent = { id: string; event_type?: string; from_status?: string | null; to_status?: string | null; note?: string | null; created_at?: string | null; user?: { name?: string; display_name?: string } | null };
type EnquiryCommunication = { id: string; channel?: string; direction?: string; subject?: string | null; body?: string; occurred_at?: string | null; user?: { name?: string; display_name?: string } | null };
type ApprovalEvent = { id: string; action?: string; from_status?: string | null; to_status?: string | null; reason?: string | null; created_at?: string | null; user?: { name?: string; display_name?: string } | null };

type Resource = { id: string; name: string; slug?: string | null; status?: string; home_design_id?: string | null; variant_id?: string | null; land_property_listing_id?: string | null; approval_events?: ApprovalEvent[]; enquiry_type?: string | null; assigned_to?: string | null; internal_notes?: string | null; follow_up_at?: string | null; suburb?: string | null; state?: string | null; postcode?: string | null; address?: string | null; description?: string | null; display_village?: string | null; appointment_required?: boolean; contact_phone?: string | null; accessibility_information?: string | null; availability_status?: string | null; pricing_status?: string | null; estate_name?: string | null; lot_number?: string | null; land_area_sqm?: string | number | null; house_area_sqm?: string | number | null; construction_status?: string | null; estimated_additional_costs?: string | number | null; land_price?: string | number | null; house_price?: string | number | null; total_price?: string | number | null; images?: string[] | null; email?: string; mobile_number?: string | null; preferred_contact_method?: string | null; privacy_acknowledged?: boolean; message?: string | null; land_status?: string | null; budget?: string | number | null; timeline?: string | null; preferences?: Record<string, unknown> | null; selection_snapshot?: Record<string, unknown> | null; events?: EnquiryEvent[]; communications?: EnquiryCommunication[]; home_design?: { id?: string; name?: string; slug?: string | null } | null; display_home?: { name?: string } | null; house_land_package?: { name?: string } | null };
type StaffOption = { id: string; name?: string; display_name?: string; email?: string };
type DesignOption = { id: string; name: string; reference?: string | null };
type FaqItem = { question: string; answer: string };
type Profile = { tagline: string; short_introduction: string; company_description: string; website: string; abn: string; acn: string; licence_number: string; years_in_business: string; specialisations: string; service_areas: string; brand_colours: string; social_links: string; faqs: string; verification_status?: string; is_published?: boolean; information_packs?: Array<{ id: string; name?: string; url: string }> };

const emptyProfile: Profile = { tagline: "", short_introduction: "", company_description: "", website: "", abn: "", acn: "", licence_number: "", years_in_business: "", specialisations: "", service_areas: "", brand_colours: "", social_links: "", faqs: "", verification_status: "unverified", is_published: false };

const BuilderMarketplacePage = () => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const segment = location.pathname.split("/").filter(Boolean).pop() || "";
  const reviewMode = location.pathname.includes("/super-admin/");
  const basePath = reviewMode ? "/super-admin" : "/admin";
  const isProfile = segment === "builder-profile";
  const resource = segment === "display-homes" ? "display-homes" : "house-land-packages";
  const title = resource === "display-homes" ? "Display Homes" : "House & Land Packages";
  const endpoint = basePath + "/" + resource;
  const listing = useServerListing<Resource>(isProfile || segment === "builder-enquiries" ? undefined : endpoint);
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [items, setItems] = useState<Resource[]>([]);
  const [editing, setEditing] = useState<Resource | null>(null);
  const [historyResource, setHistoryResource] = useState<Resource | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [designs, setDesigns] = useState<DesignOption[]>([]);
  const [mediaFiles, setMediaFiles] = useState<{ images: File[]; videos: File[]; floorplans: File[]; documents: File[] }>({ images: [], videos: [], floorplans: [], documents: [] });
  const [documentCategory, setDocumentCategory] = useState("general");
  const [profileDocuments, setProfileDocuments] = useState<File[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Resource | null>(null);
  const [enquiryStatus, setEnquiryStatus] = useState("new");
  const [enquiryAssignment, setEnquiryAssignment] = useState({ assigned_to: "", internal_notes: "", follow_up_at: "" });
  const [communicationForm, setCommunicationForm] = useState({ channel: "email", direction: "outbound", subject: "", body: "", occurred_at: "" });
  const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
  const [enquirySearch, setEnquirySearch] = useState("");
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState("");
  const [enquiryTypeFilter, setEnquiryTypeFilter] = useState("");
  const [enquiryDraft, setEnquiryDraft] = useState<Record<string, string>>({ search: "", status: "", enquiry_type: "" });

  useEffect(() => {
    if (isProfile || segment === "builder-enquiries") return;
    void axiosInstance.get<{ data: { data?: DesignOption[] } }>("/admin/home-designs", { params: { per_page: 100 } })
      .then((response) => setDesigns(response.data.data?.data ?? []))
      .catch(() => setDesigns([]));
  }, [isProfile, segment]);

  useEffect(() => {
    if (!isProfile) return;
    void axiosInstance.get("/admin/builder-profile").then((response) => {
      const value = response.data?.data ?? {};
      setProfile({
        tagline: value.tagline ?? "", short_introduction: value.short_introduction ?? "",
        company_description: value.company_description ?? "", website: value.website ?? "",
        abn: value.abn ?? "", acn: value.acn ?? "", licence_number: value.licence_number ?? "",
        years_in_business: String(value.years_in_business ?? ""),
        specialisations: (value.specialisations ?? []).join(", "),
        service_areas: (value.service_areas ?? []).join(", "),
        brand_colours: JSON.stringify(value.brand_colours ?? {}, null, 2),
        social_links: JSON.stringify(value.social_links ?? {}, null, 2),
        faqs: JSON.stringify(value.faqs ?? [], null, 2),
        verification_status: value.verification_status ?? "unverified", is_published: Boolean(value.is_published),
        information_packs: value.information_packs ?? [],
      });
      setFaqs(Array.isArray(value.faqs) ? value.faqs.map((faq: Partial<FaqItem>) => ({ question: faq.question ?? "", answer: faq.answer ?? "" })) : []);
    }).catch((reason) => setError(getApiErrorMessage(reason)));
  }, [isProfile]);

  const loadEnquiries = async () => {
    if (segment !== "builder-enquiries") return;
    try {
      const response = await axiosInstance.get<{ data: { data?: Resource[] } }>(basePath + "/builder-enquiries", { params: { per_page: 100, search: enquirySearch || undefined, status: enquiryStatusFilter || undefined, enquiry_type: enquiryTypeFilter || undefined } });
      setItems(response.data.data?.data ?? []);
    } catch (reason) {
      setError(getApiErrorMessage(reason));
    }
  };

  useEffect(() => {
    if (segment !== "builder-enquiries") return;
    void loadEnquiries();
    void axiosInstance.get<{ data: { data?: StaffOption[] } }>(basePath + "/staff", { params: { per_page: 100 } })
      .then((response) => setStaffOptions(response.data.data?.data ?? []))
      .catch(() => setStaffOptions([]));
  }, [segment, basePath, enquirySearch, enquiryStatusFilter, enquiryTypeFilter]);

  const openCreate = () => {
    setEditing(null);
    setMediaFiles({ images: [], videos: [], floorplans: [], documents: [] });
    setDocumentCategory("general");
    setForm(resource === "display-homes" ? { name: "", slug: "", home_design_id: "", variant_id: "", address: "", suburb: "", state: "", postcode: "", display_village: "", appointment_required: "0", contact_phone: "", accessibility_information: "", availability_status: "available", images: "", description: "" } : { name: "", slug: "", home_design_id: "", variant_id: "", land_property_listing_id: "", address: "", suburb: "", state: "", postcode: "", estate_name: "", lot_number: "", land_area_sqm: "", house_area_sqm: "", images: "", land_price: "", house_price: "", total_price: "", estimated_additional_costs: "", construction_status: "proposed", availability_status: "available", pricing_status: "contact_builder", description: "" });
    setModalOpen(true);
  };
  const openEdit = (item: Resource) => {
    setEditing(item);
    setMediaFiles({ images: [], videos: [], floorplans: [], documents: [] });
    setDocumentCategory("general");
    setForm(resource === "display-homes" ? { name: item.name, slug: item.slug ?? "", home_design_id: item.home_design_id ?? item.home_design?.id ?? "", variant_id: item.variant_id ?? "", address: item.address ?? "", suburb: item.suburb ?? "", state: normalizeAustralianState(item.state), postcode: item.postcode ?? "", display_village: String((item as Resource & { display_village?: string }).display_village ?? ""), appointment_required: String(Number(Boolean((item as Resource & { appointment_required?: boolean }).appointment_required))), contact_phone: String((item as Resource & { contact_phone?: string }).contact_phone ?? ""), accessibility_information: String((item as Resource & { accessibility_information?: string }).accessibility_information ?? ""), availability_status: String((item as Resource & { availability_status?: string }).availability_status ?? "available"), images: (item.images ?? []).join("\n"), description: item.description ?? "" } : { name: item.name, slug: item.slug ?? "", home_design_id: item.home_design_id ?? item.home_design?.id ?? "", variant_id: item.variant_id ?? "", land_property_listing_id: item.land_property_listing_id ?? "", address: item.address ?? "", suburb: item.suburb ?? "", state: normalizeAustralianState(item.state), postcode: item.postcode ?? "", estate_name: String((item as Resource & { estate_name?: string }).estate_name ?? ""), lot_number: String((item as Resource & { lot_number?: string }).lot_number ?? ""), land_area_sqm: String((item as Resource & { land_area_sqm?: string }).land_area_sqm ?? ""), house_area_sqm: String((item as Resource & { house_area_sqm?: string }).house_area_sqm ?? ""), images: (item.images ?? []).join("\n"), land_price: item.pricing_status === "contact_builder" ? "" : String(item.land_price ?? ""), house_price: item.pricing_status === "contact_builder" ? "" : String(item.house_price ?? ""), total_price: item.pricing_status === "contact_builder" ? "" : String(item.total_price ?? ""), estimated_additional_costs: String((item as Resource & { estimated_additional_costs?: string }).estimated_additional_costs ?? ""), construction_status: String((item as Resource & { construction_status?: string }).construction_status ?? "proposed"), availability_status: String((item as Resource & { availability_status?: string }).availability_status ?? "available"), pricing_status: item.pricing_status ?? "contact_builder", description: item.description ?? "" });
    setModalOpen(true);
  };
  useEffect(() => {
    const requestedId = searchParams.get("edit");
    const target = requestedId ? listing.rows.find((item) => item.id === requestedId) : null;
    if (target && !modalOpen) openEdit(target);
  }, [listing.rows, searchParams, modalOpen]);
  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    if (searchParams.has("edit")) {
      const next = new URLSearchParams(searchParams);
      next.delete("edit");
      setSearchParams(next, { replace: true });
    }
  };
  const setField = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    setSaving(true); setError(null);
    try {
      const contactPricing = resource === "house-land-packages" && form.pricing_status === "contact_builder";
      const payload = { ...form, ...(contactPricing ? { land_price: null, house_price: null, total_price: null } : {}), images: (form.images ?? "").split(/[\n,]/).map((value) => value.trim()).filter(Boolean) };
      const response = editing ? await axiosInstance.put(endpoint + "/" + editing.id, payload) : await axiosInstance.post(endpoint, payload);
      const resourceId = editing?.id || response.data?.data?.id;
      if (resourceId && Object.values(mediaFiles).some((files) => files.length > 0)) {
        const upload = new FormData();
        mediaFiles.images.forEach((file) => upload.append("images[]", file));
        mediaFiles.videos.forEach((file) => upload.append("videos[]", file));
        mediaFiles.floorplans.forEach((file) => upload.append("floorplans[]", file));
        mediaFiles.documents.forEach((file) => upload.append("documents[]", file));
        upload.append("document_category", documentCategory);
        await axiosInstance.post(endpoint + "/" + resourceId + "/media", upload, { headers: { "Content-Type": "multipart/form-data" } });
      }
      closeModal(); await listing.reload();
    } catch (reason) { setError(getApiErrorMessage(reason)); } finally { setSaving(false); }
  };
  const archive = async (item: Resource) => {
    try { await axiosInstance.patch(endpoint + "/" + item.id + "/" + (reviewMode ? (item.status === "published" ? "archive" : "approve") : (item.status === "draft" ? "publish" : item.status === "archived" ? "restore" : "archive"))); await listing.reload(); }
    catch (reason) { setError(getApiErrorMessage(reason)); }
  };
  const reject = async (item: Resource) => {
    const rejectionReason = window.prompt("Reason for rejecting this catalogue record:") ?? "";
    if (!rejectionReason.trim()) return;
    try {
      await axiosInstance.patch(endpoint + "/" + item.id + "/reject", { rejection_reason: rejectionReason.trim() });
      await listing.reload();
    } catch (reason) { setError(getApiErrorMessage(reason)); }
  };

  const profileSave = async () => {
    setSaving(true); setError(null);
    try {
      const parseJson = (value: string, fallback: unknown) => { try { return value.trim() ? JSON.parse(value) : fallback; } catch { throw new Error("Brand colours and social links must contain valid JSON."); } };
      await axiosInstance.put("/admin/builder-profile", {
        ...profile,
        years_in_business: profile.years_in_business ? Number(profile.years_in_business) : null,
        specialisations: profile.specialisations.split(",").map((v) => v.trim()).filter(Boolean),
        service_areas: profile.service_areas.split(",").map((v) => v.trim()).filter(Boolean),
        brand_colours: parseJson(profile.brand_colours, {}),
        social_links: parseJson(profile.social_links, {}),
        faqs,
      });
      if (profileDocuments.length > 0) {
        const upload = new FormData();
        profileDocuments.forEach((file) => upload.append("documents[]", file));
        await axiosInstance.post("/admin/builder-profile/documents", upload, { headers: { "Content-Type": "multipart/form-data" } });
        setProfileDocuments([]);
      }
    } catch (reason) { setError(getApiErrorMessage(reason)); } finally { setSaving(false); }
  };
  const submitProfile = async () => {
    setSaving(true); setError(null);
    try { await axiosInstance.post("/admin/builder-profile/submit"); setProfile((current) => ({ ...current, verification_status: "pending", is_published: false })); }
    catch (reason) { setError(getApiErrorMessage(reason)); } finally { setSaving(false); }
  };
  const updateEnquiry = async () => {
    if (!selectedEnquiry) return;
    setSaving(true); setError(null);
    try {
      const response = await axiosInstance.patch<{ data: Resource }>(basePath + "/builder-enquiries/" + selectedEnquiry.id, { status: enquiryStatus, ...enquiryAssignment, assigned_to: enquiryAssignment.assigned_to || null, follow_up_at: enquiryAssignment.follow_up_at || null });
      setItems((current) => current.map((item) => item.id === selectedEnquiry.id ? { ...item, ...(response.data.data ?? {}), status: enquiryStatus } : item));
      setSelectedEnquiry(null);
    } catch (reason) { setError(getApiErrorMessage(reason)); } finally { setSaving(false); }
  };

  const logCommunication = async () => {
    if (!selectedEnquiry || !communicationForm.body.trim()) return;
    setSaving(true); setError(null);
    try {
      const response = await axiosInstance.post<{ data: EnquiryCommunication }>(basePath + "/builder-enquiries/" + selectedEnquiry.id + "/communications", {
        ...communicationForm,
        occurred_at: communicationForm.occurred_at || null,
      });
      setSelectedEnquiry((current) => current ? { ...current, communications: [response.data.data, ...(current.communications ?? [])] } : current);
      setCommunicationForm({ channel: "email", direction: "outbound", subject: "", body: "", occurred_at: "" });
    } catch (reason) { setError(getApiErrorMessage(reason)); } finally { setSaving(false); }
  };

  const downloadEnquiries = async () => {
    try {
      const response = await axiosInstance.get<Blob>(basePath + "/builder-enquiries/export", { params: { search: enquirySearch || undefined, status: enquiryStatusFilter || undefined, enquiry_type: enquiryTypeFilter || undefined }, responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "builder-enquiries.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (reason) {
      setError(getApiErrorMessage(reason));
    }
  };

  const columns = useMemo<Column<Resource>[]>(() => [
    { Header: "Name", accessor: "name" },
    { Header: "Location", accessor: "suburb", Cell: ({ row }: { row: Resource }) => [row.suburb, row.state, row.postcode].filter(Boolean).join(", ") || "—" },
    { Header: "Status", accessor: "status" },
    ...(resource === "house-land-packages" ? [{ Header: "Total price", accessor: "total_price", Cell: ({ value }: { value: unknown }) => value ? "$" + Number(value).toLocaleString() : "Contact builder" } as Column<Resource>] : []),
  ], [resource]);

  if (isProfile) return (
    <Content>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-4 mb-8">
        <div><h1 className="fw-bold mb-2">Builder Profile</h1><p className="text-muted mb-0">Manage the public builder storefront and Australian service areas.</p></div>
        <div className="d-flex align-items-center gap-3"><span className="badge badge-light-primary text-capitalize">{profile.verification_status}</span><button type="button" className="btn btn-primary" disabled={saving} onClick={() => void profileSave()}>{saving ? "Saving…" : "Save changes"}</button></div>
      </div>
      {error && <div className="alert alert-danger d-flex align-items-center mb-6" role="alert"><span>{error}</span></div>}
      <div className="card card-flush mb-6"><div className="card-header"><h3 className="card-title">Company details</h3><div className="card-toolbar"><span className="text-muted fs-7">These details appear on your public builder profile.</span></div></div><div className="card-body"><div className="row g-5">
        {(["tagline", "website", "abn", "acn", "licence_number", "years_in_business"] as const).map((key) => <div className="col-md-6" key={key}><label className="form-label fw-semibold text-capitalize">{key.replace(/_/g, " ")}</label><input type={key === "years_in_business" ? "number" : key === "website" ? "url" : "text"} className="form-control form-control-solid" value={profile[key]} onChange={(event) => setProfile((current) => ({ ...current, [key]: event.target.value }))} /></div>)}
        <div className="col-12"><label className="form-label fw-semibold">Short introduction</label><textarea rows={3} className="form-control form-control-solid" value={profile.short_introduction} onChange={(event) => setProfile((current) => ({ ...current, short_introduction: event.target.value }))} /></div>
        <div className="col-12"><label className="form-label fw-semibold">Company description</label><textarea rows={6} className="form-control form-control-solid" value={profile.company_description} onChange={(event) => setProfile((current) => ({ ...current, company_description: event.target.value }))} /></div>
      </div></div></div>
      <div className="card card-flush mb-6"><div className="card-header"><h3 className="card-title">Public profile settings</h3></div><div className="card-body"><div className="row g-5">
        <div className="col-md-6"><label className="form-label fw-semibold">Specialisations</label><input className="form-control form-control-solid" placeholder="Luxury homes, Knockdown rebuild" value={profile.specialisations} onChange={(event) => setProfile((current) => ({ ...current, specialisations: event.target.value }))} /><div className="form-text">Separate items with commas.</div></div>
        <div className="col-md-6"><label className="form-label fw-semibold">Service areas</label><input className="form-control form-control-solid" placeholder="Melbourne, Geelong, Regional Victoria" value={profile.service_areas} onChange={(event) => setProfile((current) => ({ ...current, service_areas: event.target.value }))} /><div className="form-text">Separate locations with commas.</div></div>
        <div className="col-md-6"><label className="form-label fw-semibold">Brand colours <span className="text-muted fw-normal">(JSON)</span></label><textarea rows={5} className="form-control form-control-solid" placeholder={'{"primary":"#342511"}'} value={profile.brand_colours} onChange={(event) => setProfile((current) => ({ ...current, brand_colours: event.target.value }))} /></div>
        <div className="col-md-6"><label className="form-label fw-semibold">Social links <span className="text-muted fw-normal">(JSON)</span></label><textarea rows={5} className="form-control form-control-solid" placeholder={'{"facebook":"https://..."}'} value={profile.social_links} onChange={(event) => setProfile((current) => ({ ...current, social_links: event.target.value }))} /></div>
      </div></div></div>
      <div className="card card-flush mb-6"><div className="card-header"><h3 className="card-title">Frequently asked questions</h3></div><div className="card-body">{faqs.map((faq, index) => <div className="border border-gray-300 rounded p-4 mb-4" key={index}><input className="form-control form-control-solid mb-3" placeholder="Question" value={faq.question} onChange={(event) => setFaqs((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, question: event.target.value } : item))} /><textarea rows={3} className="form-control form-control-solid" placeholder="Answer" value={faq.answer} onChange={(event) => setFaqs((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, answer: event.target.value } : item))} /><div className="d-flex flex-wrap gap-2 mt-3"><button type="button" className="btn btn-sm btn-light" disabled={index === 0} onClick={() => setFaqs((current) => { const next = [...current]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next; })}>Move up</button><button type="button" className="btn btn-sm btn-light" disabled={index === faqs.length - 1} onClick={() => setFaqs((current) => { const next = [...current]; [next[index], next[index + 1]] = [next[index + 1], next[index]]; return next; })}>Move down</button><button type="button" className="btn btn-sm btn-light-danger" onClick={() => setFaqs((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></div></div>)}<button type="button" className="btn btn-light-primary" onClick={() => setFaqs((current) => [...current, { question: "", answer: "" }])}>Add FAQ</button><div className="form-text mt-2">FAQs appear publicly in this order.</div></div></div>
      <div className="card card-flush mb-6"><div className="card-header"><h3 className="card-title">Information packs and brochures</h3></div><div className="card-body"><input type="file" multiple accept="application/pdf,.doc,.docx" className="form-control form-control-solid" onChange={(event) => setProfileDocuments(Array.from(event.target.files ?? []))} /><div className="form-text">Upload public builder documents customers can request or download.</div>{(profile.information_packs ?? []).map((document) => <a key={document.id} href={document.url} target="_blank" rel="noreferrer" className="d-block mt-3">{document.name || "Open information pack"}</a>)}</div></div>
      <div className="card card-flush"><div className="card-body d-flex flex-wrap align-items-center gap-3"><button type="button" className="btn btn-primary" disabled={saving} onClick={() => void profileSave()}>{saving ? "Saving…" : "Save changes"}</button><button type="button" className="btn btn-light-primary" disabled={saving || profile.verification_status === "pending" || profile.is_published} onClick={() => void submitProfile()}>{profile.is_published ? "Published" : profile.verification_status === "pending" ? "Pending review" : "Submit for review"}</button><span className="text-muted ms-md-2">Status: <span className="text-capitalize">{profile.verification_status}</span></span></div></div>
    </Content>
  );

  if (segment === "builder-enquiries") {
    const columns: Column<Resource>[] = [
      { Header: "Name", accessor: "name" }, { Header: "Email", accessor: "email" },
      { Header: "Mobile", accessor: "mobile_number" }, { Header: "Source", accessor: "home_design", Cell: ({ row }: { row: Resource }) => row.home_design?.name || row.display_home?.name || row.house_land_package?.name || "General enquiry" },
      { Header: "Type", accessor: "enquiry_type" }, { Header: "Land status", accessor: "land_status" }, { Header: "Budget", accessor: "budget" }, { Header: "Timeline", accessor: "timeline" }, { Header: "Status", accessor: "status" },
    ];
    const ENQ_STATUS = ["new", "contacted", "consultation_scheduled", "quotation_in_progress", "quotation_provided", "qualified", "converted", "closed", "lost"].map((v) => ({ value: v, label: v.replace(/_/g, " ") }));
    const ENQ_TYPE = ["general_builder", "home_design", "request_quotation", "display_home", "display_home_appointment", "house_land_package", "information_pack", "customisation_consultation", "knockdown_rebuild"].map((v) => ({ value: v, label: v.replace(/_/g, " ") }));
    return <Content><h1 className="mb-2">Builder Enquiries</h1><p className="text-muted mb-6">Manage customer enquiries for designs, display homes and packages.</p>{error && <div className="alert alert-danger">{error}</div>}<SearchFilterBar values={enquiryDraft} onChange={setEnquiryDraft} onApply={() => { setEnquirySearch(enquiryDraft.search ?? ""); setEnquiryStatusFilter(enquiryDraft.status ?? ""); setEnquiryTypeFilter(enquiryDraft.enquiry_type ?? ""); }} onReset={() => { const empty = { search: "", status: "", enquiry_type: "" }; setEnquiryDraft(empty); setEnquirySearch(""); setEnquiryStatusFilter(""); setEnquiryTypeFilter(""); }} extraActions={<button type="button" className="briksy-popover-btn-reset" onClick={() => void downloadEnquiries()}>Download CSV</button>} fields={[{ key: "search", label: "Search", type: "search", span: 2, placeholder: "Name, email or mobile..." }, { key: "status", label: "Status", type: "select", options: [{ label: "All statuses", value: "" }, ...ENQ_STATUS] }, { key: "enquiry_type", label: "Type", type: "select", options: [{ label: "All types", value: "" }, ...ENQ_TYPE] }]} /><EntityList title="Builder Enquiries" entityName="enquiries" profileType="none" data={items} total={items.length} params={{ page: 1, per_page: 20, search: enquirySearch }} onParamsChange={() => undefined} columns={columns} rowActions={[{ label: "View / update", onClick: (item) => { setSelectedEnquiry(item); setEnquiryStatus(item.status || "new"); setEnquiryAssignment({ assigned_to: item.assigned_to || "", internal_notes: item.internal_notes || "", follow_up_at: item.follow_up_at ? item.follow_up_at.slice(0, 16) : "" }); setCommunicationForm({ channel: "email", direction: "outbound", subject: "", body: "", occurred_at: "" }); } }]} />{selectedEnquiry && <ModalShell title="Builder enquiry" onClose={() => setSelectedEnquiry(null)} onSubmit={updateEnquiry} isSubmitting={saving} submitLabel="Update enquiry"><div className="mb-4"><strong>{selectedEnquiry.name}</strong><div className="text-muted">{selectedEnquiry.email} · {selectedEnquiry.mobile_number || "No mobile"}</div></div><div className="row g-4"><div className="col-md-6"><label className="form-label">Status</label><select className="form-select form-select-solid" value={enquiryStatus} onChange={(event) => setEnquiryStatus(event.target.value)}>{["new", "contacted", "consultation_scheduled", "quotation_in_progress", "quotation_provided", "qualified", "converted", "closed", "lost"].map((value) => <option key={value} value={value}>{value.replace(/_/g, " ")}</option>)}</select></div><div className="col-md-6"><label className="form-label">Assign to staff</label><select className="form-select form-select-solid" value={enquiryAssignment.assigned_to} onChange={(event) => setEnquiryAssignment((current) => ({ ...current, assigned_to: event.target.value }))}><option value="">Unassigned</option>{staffOptions.map((staff) => <option key={staff.id} value={staff.id}>{staff.display_name || staff.name || staff.email || staff.id}</option>)}</select></div><div className="col-md-6"><label className="form-label">Follow-up date</label><input type="datetime-local" className="form-control form-control-solid" value={enquiryAssignment.follow_up_at} onChange={(event) => setEnquiryAssignment((current) => ({ ...current, follow_up_at: event.target.value }))} /></div><div className="col-md-6"><label className="form-label">Land status</label><div className="form-control form-control-solid">{selectedEnquiry.land_status || "—"}</div></div><div className="col-md-6"><label className="form-label">Budget</label><div className="form-control form-control-solid">{selectedEnquiry.budget || "—"}</div></div><div className="col-md-6"><label className="form-label">Timeline</label><div className="form-control form-control-solid">{selectedEnquiry.timeline || "—"}</div></div><div className="col-12"><label className="form-label">Internal notes</label><textarea rows={3} className="form-control form-control-solid" value={enquiryAssignment.internal_notes} onChange={(event) => setEnquiryAssignment((current) => ({ ...current, internal_notes: event.target.value }))} /></div><div className="col-12"><label className="form-label">Message</label><div className="form-control form-control-solid" style={{ minHeight: 80, whiteSpace: "pre-wrap" }}>{selectedEnquiry.message || "—"}</div></div><div className="col-12"><label className="form-label">Selection snapshot</label><pre className="bg-light rounded p-3 mb-0" style={{ maxHeight: 220, overflow: "auto" }}>{JSON.stringify(selectedEnquiry.selection_snapshot || selectedEnquiry.preferences || {}, null, 2)}</pre></div><div className="col-12"><label className="form-label">Status history</label>{selectedEnquiry.events?.length ? <div className="border rounded p-3">{selectedEnquiry.events.map((event) => <div className="border-bottom py-2" key={event.id}><div className="fw-semibold">{(event.to_status || event.event_type || "Update").replace(/_/g, " ")}</div><div className="text-muted fs-7">{event.created_at ? new Date(event.created_at).toLocaleString() : ""}{event.user ? " · " + (event.user.display_name || event.user.name || "Staff") : ""}</div>{event.note && <div className="mt-1">{event.note}</div>}</div>)}</div> : <span className="text-muted">No status history yet.</span>}</div><div className="col-12"><label className="form-label">Communication history</label>{selectedEnquiry.communications?.length ? <div className="border rounded p-3 mb-3">{selectedEnquiry.communications.map((communication) => <div className="border-bottom py-2" key={communication.id}><div className="fw-semibold">{communication.channel || "note"} · {communication.direction || "internal"}{communication.subject ? " · " + communication.subject : ""}</div><div className="text-muted fs-7">{communication.occurred_at ? new Date(communication.occurred_at).toLocaleString() : ""}{communication.user ? " · " + (communication.user.display_name || communication.user.name || "Staff") : ""}</div><div className="mt-1" style={{ whiteSpace: "pre-wrap" }}>{communication.body}</div></div>)}</div> : <div className="text-muted mb-3">No communications logged yet.</div>}<div className="row g-3"><div className="col-md-3"><select className="form-select form-select-solid" value={communicationForm.channel} onChange={(event) => setCommunicationForm((current) => ({ ...current, channel: event.target.value }))}><option value="email">Email</option><option value="phone">Phone</option><option value="sms">SMS</option><option value="meeting">Meeting</option><option value="note">Note</option></select></div><div className="col-md-3"><select className="form-select form-select-solid" value={communicationForm.direction} onChange={(event) => setCommunicationForm((current) => ({ ...current, direction: event.target.value }))}><option value="outbound">Outbound</option><option value="inbound">Inbound</option><option value="internal">Internal</option></select></div><div className="col-md-6"><input className="form-control form-control-solid" placeholder="Subject (optional)" value={communicationForm.subject} onChange={(event) => setCommunicationForm((current) => ({ ...current, subject: event.target.value }))} /></div><div className="col-md-6"><input type="datetime-local" className="form-control form-control-solid" value={communicationForm.occurred_at} onChange={(event) => setCommunicationForm((current) => ({ ...current, occurred_at: event.target.value }))} /></div><div className="col-md-6"><button type="button" className="btn btn-light-primary w-100" disabled={saving || !communicationForm.body.trim()} onClick={() => void logCommunication()}>Log communication</button></div><div className="col-12"><textarea rows={3} className="form-control form-control-solid" placeholder="Record the customer interaction or internal communication" value={communicationForm.body} onChange={(event) => setCommunicationForm((current) => ({ ...current, body: event.target.value }))} /></div></div></div></div></ModalShell>}</Content>;
  }

  if (reviewMode && historyResource) return <Content><ModalShell title={`Approval history · ${historyResource.name}`} onClose={() => setHistoryResource(null)} onSubmit={() => setHistoryResource(null)} submitLabel="Close"><div className="text-muted mb-4">Publication transitions for this catalogue record.</div>{historyResource.approval_events?.length ? <div className="border rounded p-4">{historyResource.approval_events.map((event) => <div className="border-bottom py-3" key={event.id}><div className="fw-semibold text-capitalize">{(event.action || "update").replace(/_/g, " ")}</div><div className="text-muted fs-7">{event.created_at ? new Date(event.created_at).toLocaleString() : ""}{event.user ? ` · ${event.user.display_name || event.user.name || "Staff"}` : ""}</div><div className="text-muted fs-7">{event.from_status || "—"} → {event.to_status || "—"}</div>{event.reason && <div className="mt-2">{event.reason}</div>}</div>)}</div> : <div className="text-muted">No approval events recorded yet.</div>}</ModalShell></Content>;

  const rowActions: RowAction<Resource>[] = reviewMode ? [{ label: "View approval history", className: "text-info", onClick: (item) => setHistoryResource(item) }, { label: "Approve / Archive", className: "text-warning", onClick: (item) => void archive(item) }, { label: "Reject", className: "text-danger", onClick: (item) => void reject(item) }] : [{ label: "Edit", onClick: openEdit }, { label: "Publish / Archive / Restore", className: "text-warning", onClick: (item) => void archive(item) }];
  return <Content>{error && <div className="alert alert-danger">{error}</div>}<EntityList title={title} subtitle={reviewMode ? "Review builder catalogue records across the platform." : resource === "display-homes" ? "Manage physical display locations customers can visit." : "Manage builder-defined house and land offerings."} entityName={title.toLowerCase()} profileType="none" data={listing.rows} total={listing.total} params={listing.params} onParamsChange={listing.handleParamsChange} columns={columns} rowActions={rowActions} enableRowClick getRowLink={(item) => `${basePath}/${resource}/${item.id}`} headerActions={reviewMode ? [] : [{ label: "Add " + (resource === "display-homes" ? "Display Home" : "Package"), permission: "project.create", onClick: openCreate }]} />{modalOpen && !reviewMode && <ModalShell title={editing ? "Edit " + title.slice(0, -1) : "Add " + title.slice(0, -1)} onClose={closeModal} onSubmit={save} isSubmitting={saving} submitLabel={editing ? "Update" : "Save"} isValid={Boolean(form.name?.trim())}><div className="row g-4">{designs.length > 0 && <div className="col-12"><label className="form-label">Home design</label><select className="form-select form-select-solid" value={form.home_design_id ?? ""} onChange={(event) => setField("home_design_id", event.target.value)}><option value="">No linked design</option>{designs.map((design) => <option key={design.id} value={design.id}>{design.name}{design.reference ? " (" + design.reference + ")" : ""}</option>)}</select></div>}{["name", "address", "suburb", "postcode"].map((key) => <div className="col-md-6" key={key}><label className="form-label text-capitalize">{key}</label><input className="form-control form-control-solid" value={form[key] ?? ""} onChange={(event) => setField(key, event.target.value)} /></div>)}<div className="col-md-6"><AustralianStateSelect value={form.state} onChange={(value) => setField("state", value)} /></div>{resource === "house-land-packages" && <div className="col-12"><label className="form-label">Existing land listing ID (optional)</label><input className="form-control form-control-solid" placeholder="Paste the published Briksy land listing ID" value={form.land_property_listing_id ?? ""} onChange={(event) => setField("land_property_listing_id", event.target.value)} /><div className="form-text">The listing must belong to this organisation and remain published and available. Its land details stay linked instead of duplicated.</div></div>}<div className="col-12"><label className="form-label">Image URLs</label><textarea rows={3} className="form-control form-control-solid" placeholder="One image URL per line" value={form.images ?? ""} onChange={(event) => setField("images", event.target.value)} /></div>{resource === "house-land-packages" && ["land_price", "house_price", "total_price"].map((key) => <div className="col-md-4" key={key}><label className="form-label text-capitalize">{key.replace(/_/g, " ")}</label><input type="number" min="0" className="form-control form-control-solid" value={form[key] ?? ""} onChange={(event) => setField(key, event.target.value)} /></div>)}<div className="col-12"><label className="form-label">Description</label><textarea rows={4} className="form-control form-control-solid" value={form.description ?? ""} onChange={(event) => setField("description", event.target.value)} /></div><div className="col-12"><label className="form-label fw-semibold">Additional media</label><div className="alert alert-light-info py-3 mb-4">Upload photos, videos, floor plans and brochures in the separate rows below. Existing media is retained when editing.</div><div className="d-flex flex-column gap-4"><div className="border rounded p-4"><label className="form-label mb-1">Photos</label><div className="form-text mb-3">Exterior, interior and lifestyle images. JPG, PNG or WebP.</div><input type="file" multiple accept="image/jpeg,image/png,image/webp" className="form-control form-control-solid" onChange={(event) => setMediaFiles((current) => ({ ...current, images: Array.from(event.target.files ?? []) }))} />{mediaFiles.images.length > 0 && <div className="text-muted fs-7 mt-2">{mediaFiles.images.length} selected.</div>}</div><div className="border rounded p-4"><label className="form-label mb-1">Walk-through or promotional videos</label><div className="form-text mb-3">Video tours, construction updates or promotional videos. MP4, MOV or WebM.</div><input type="file" multiple accept="video/mp4,video/quicktime,video/webm" className="form-control form-control-solid" onChange={(event) => setMediaFiles((current) => ({ ...current, videos: Array.from(event.target.files ?? []) }))} />{mediaFiles.videos.length > 0 && <div className="text-muted fs-7 mt-2">{mediaFiles.videos.length} selected.</div>}</div><div className="border rounded p-4"><label className="form-label mb-1">Floor plans</label><div className="form-text mb-3">Floor plan or layout files. JPG, PNG or PDF.</div><input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" className="form-control form-control-solid" onChange={(event) => setMediaFiles((current) => ({ ...current, floorplans: Array.from(event.target.files ?? []) }))} />{mediaFiles.floorplans.length > 0 && <div className="text-muted fs-7 mt-2">{mediaFiles.floorplans.length} selected.</div>}</div><div className="border rounded p-4"><label className="form-label mb-1">Brochures and customer documents</label><div className="form-text mb-3">Brochures, specifications and information packs. PDF, DOC or DOCX.</div><input type="file" multiple accept="application/pdf,.doc,.docx" className="form-control form-control-solid" onChange={(event) => setMediaFiles((current) => ({ ...current, documents: Array.from(event.target.files ?? []) }))} />{mediaFiles.documents.length > 0 && <div className="text-muted fs-7 mt-2">{mediaFiles.documents.length} selected.</div>}</div></div><div className="form-text mt-3">Uploads follow your current plan limits and are added after the display home is saved.</div></div></div></ModalShell>}</Content>;
};

export default BuilderMarketplacePage;
