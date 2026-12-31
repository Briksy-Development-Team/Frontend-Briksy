import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { EntityList, type Column, type QueryParams, type SummaryCardItem } from "../../modules/apps/shared_table/entity-list/EntityList";
import { useAuth } from "../../modules/auth";
import type { Organization } from "../../services/features/organization/organization.types";
import {
  fetchCurrentOrganizationApi,
  updateOrganizationApi,
  uploadOrganizationMediaApi,
} from "../../services/features/organization/organization.api";
import { fetchAdminDashboardSummary, type AdminDashboardSummary } from "../../services/features/dashboard/dashboard.api";
import BuyerBriefListPage from "./BuyerBriefListPage";
import MarketingReelsSection from "../../components/marketing/MarketingReelsSection";
import { deleteMarketingReelApi, uploadMarketingReelsApi } from "../../services/features/marketing/marketingReels.api";
import { mediaAllowance } from "../../modules/subscription/mediaEntitlements";
import OpeningHoursEditor, { type OpeningHours } from "../../components/organization/OpeningHoursEditor";
import { normalizeAustralianMobile } from "../../utils/australianMobile";
import AustralianServiceAreaSelect from "../../components/forms/AustralianServiceAreaSelect";

const emptyProfile = {
  name: "", contact_email: "", contact_phone: "", address: "", description: "", website: "", google_reviews_url: "",
  service_areas: "", instagram: "", facebook: "", linkedin: "", intro_video_url: "", reel_urls: "",
};

const BuyerAgentProfilePage = () => {
  const { entitlements } = useAuth();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [form, setForm] = useState(emptyProfile);
  const [logo, setLogo] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [marketingReels, setMarketingReels] = useState<File[]>([]);
  const [openingHours, setOpeningHours] = useState<OpeningHours | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [listingParams, setListingParams] = useState<QueryParams>({ page: 1, per_page: 10, search: "", filters: {} });

  useEffect(() => {
    Promise.all([fetchCurrentOrganizationApi(), fetchAdminDashboardSummary()])
      .then(([profile, dashboard]) => {
        setOrganization(profile);
        setMarketingReels([]);
        setOpeningHours(profile?.opening_hours ?? null);
        setSummary(dashboard);
        setForm({
          name: profile?.name ?? "",
          contact_email: profile?.contact_email ?? "",
          contact_phone: profile?.contact_phone ?? "",
          address: profile?.address ?? "",
          description: profile?.description ?? "",
          website: profile?.website ?? "",
          google_reviews_url: profile?.google_reviews_url ?? "",
          service_areas: (profile?.service_areas ?? []).join(", "),
          instagram: profile?.social_links?.instagram ?? "",
          facebook: profile?.social_links?.facebook ?? "",
          linkedin: profile?.social_links?.linkedin ?? "",
          intro_video_url: profile?.intro_video_url ?? "",
          reel_urls: (profile?.reel_urls ?? []).join("\n"),
        });
      })
      .catch(() => setError("Your Buyers Agent profile could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const update = (key: keyof typeof emptyProfile, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const serviceAreaLimit = entitlements?.limits?.service_areas ?? null;
  const mediaEnabled = entitlements?.features?.business_profile?.enabled ?? false;
  const introVideoEnabled = (entitlements?.limits?.videos ?? 0) > 0;
  const reelLimit = entitlements?.limits?.reels ?? 0;
  const reelAllowance = mediaAllowance(entitlements);
  const listedOrganizations = organization && (!listingParams.search || [organization.name ?? "", organization.contact_email ?? "", organization.generated_id ?? "", organization.display_id ?? ""].some((value) => String(value).toLowerCase().includes(listingParams.search.toLowerCase()))) ? [organization] : [];
  const profilePublished = Boolean(organization?.is_verified);
  const profileRejected = organization?.business_verification_status === "rejected";
  const summaryCards: SummaryCardItem[] = [
    { id: "all", label: "All agencies", count: organization ? 1 : 0, subtitle: "Showing all records", dotColor: "#342511", active: !listingParams.filters?.status },
    { id: "published", label: "Published", count: profilePublished ? 1 : 0, subtitle: organization ? `${profilePublished ? 100 : 0}% of agencies` : "No published profile", dotColor: "#208653" },
    { id: "pending", label: "Pending", count: organization && !profilePublished && !profileRejected ? 1 : 0, subtitle: "Needs an admin decision", dotColor: "#a56b00" },
    { id: "rejected", label: "Rejected", count: profileRejected ? 1 : 0, subtitle: "Can re-apply after fixing", dotColor: "#c52a24" },
  ];
  const agencyColumns: Column<Organization>[] = [
    { Header: "Agency", accessor: "name", sortable: true, Cell: ({ row }) => { const name = row.name || "Unnamed agency"; return <div className="d-flex align-items-center gap-3"><div className="symbol symbol-40px">{row.logo_url ? <img src={row.logo_url} alt="" className="object-fit-cover" /> : <span className="symbol-label bg-light-primary text-primary fw-bold">{name.slice(0, 2).toUpperCase()}</span>}</div><div><span className="fw-semibold d-block">{name}</span><span className="text-muted fs-7">{row.type?.label || "Buyer Agents"}</span></div></div>; } },
    { Header: "Email", accessor: "contact_email", Cell: ({ row }) => <><div>{row.contact_email || "—"}</div><div className="text-muted fs-7">{row.contact_phone || "No phone"}</div></> },
    { Header: "Status", accessor: "business_verification_status", Cell: ({ row }) => <span className={`badge ${row.is_verified ? "badge-light-success" : row.business_verification_status === "rejected" ? "badge-light-danger" : "badge-light-warning"}`}>{row.is_verified ? "published" : row.business_verification_status || "pending"}</span> },
    { Header: "Coverage", accessor: "service_areas", Cell: ({ row }) => `${row.service_areas?.length ?? 0} suburbs` },
    { Header: "Created at", accessor: "created_at", sortable: true, Cell: ({ row }) => row.created_at ? new Date(row.created_at).toLocaleDateString() : "—" },
  ];

  const save = async () => {
    if (!organization || !form.name.trim()) return;
    setSaving(true); setMessage(null); setError(null);
    try {
      const updated = await updateOrganizationApi(organization.id, {
        name: form.name.trim(), contact_email: form.contact_email || undefined, contact_phone: form.contact_phone || undefined,
        address: form.address || undefined, description: form.description || undefined, website: form.website || undefined,
        google_reviews_url: form.google_reviews_url || undefined,
        service_areas: form.service_areas.split(",").map((item) => item.trim()).filter(Boolean).slice(0, serviceAreaLimit ?? 50),
        social_links: { instagram: form.instagram, facebook: form.facebook, linkedin: form.linkedin },
        intro_video_url: form.intro_video_url || undefined,
        reel_urls: form.reel_urls.split("\n").map((item) => item.trim()).filter(Boolean).slice(0, reelLimit),
        opening_hours: openingHours,
      });
      let profile = updated;
      if (logo || banner) profile = await uploadOrganizationMediaApi(organization.id, { profile_image: logo ?? undefined, banner_image: banner ?? undefined });
      if (marketingReels.length) {
        const uploaded = await uploadMarketingReelsApi("organization", organization.id, marketingReels);
        profile = { ...profile, shorts: [...(profile.shorts ?? []), ...uploaded] };
      }
      setOrganization(profile); setLogo(null); setBanner(null); setMarketingReels([]); setMessage("Buyers Agent profile saved successfully."); setShowEditor(false);
    } catch (requestError: unknown) {
      const response = (requestError as { response?: { data?: { message?: string } } }).response;
      setError(response?.data?.message ?? "The profile could not be saved.");
    } finally { setSaving(false); }
  };

  const field = (key: keyof typeof emptyProfile, label: string, type = "text") => (
    <div className="fv-row mb-5"><label className={`form-label${key === "name" ? " required" : ""}`}>{label}</label><input type={type} required={key === "name"} className="form-control form-control-solid" value={form[key]} onChange={(event) => update(key, event.target.value)} /></div>
  );

  if (loading) return <Content><PageHeader title="Buyers Agent Profile" subtitle="Manage how your agency appears on Briksy" /><div className="alert alert-light">Loading profile...</div></Content>;

  return <Content>
    <PageHeader title="Buyers Agent Profile" subtitle="Manage your agency profile, coverage, media, and performance" />
    {error && <div className="alert alert-danger">{error}</div>}{message && <div className="alert alert-success">{message}</div>}
    {organization ? false && !showEditor && <>
      <div className="row g-4 mb-6">
        {[["Leads", summary?.metrics.inquiries ?? 0], ["New leads", summary?.metrics.new_inquiries ?? 0], ["Team members", summary?.metrics.team_members ?? 0], ["Lead conversion", `${summary?.lead_conversion_rate ?? 0}%`]].map(([label, value]) => <div className="col-6 col-xl-3" key={String(label)}><div className="card card-flush h-100"><div className="card-body"><div className="text-muted fs-7">{label}</div><div className="fs-2 fw-bold mt-2">{value}</div></div></div></div>)}
      </div>
      <div className="card card-flush mb-6">
        <div className="card-header align-items-center"><div><h2 className="card-title mb-1">Agency profiles</h2><div className="text-muted fs-7">Manage the agency profile shown to customers on Briksy.</div></div><button type="button" className="btn btn-primary" disabled={Boolean(organization)} title={organization ? "An agency profile has already been added. Use Edit profile to make changes." : "Add agency profile"} onClick={() => { setMessage(null); setError(null); setShowEditor(true); }}>{organization ? "Profile added" : "Add agency profile"}</button></div>
        <div className="card-body p-0">
          {/* @ts-expect-error Legacy markup is disabled; the shared EntityList below is the active listing. */}
          {organization ? <div className="table-responsive"><table className="table align-middle table-row-dashed mb-0"><thead><tr><th>Agency</th><th>Contact</th><th>Coverage</th><th>Status</th><th>Updated</th><th className="text-end">Actions</th></tr></thead><tbody><tr><td><div className="d-flex align-items-center gap-3"><div className="symbol symbol-40px">{organization.logo_url ? <img src={organization.logo_url} alt="" className="object-fit-cover" /> : <span className="symbol-label bg-light-primary text-primary fw-bold">{organization.name.slice(0, 2).toUpperCase()}</span>}</div><div><span className="fw-semibold d-block">{organization.name}</span><span className="text-muted fs-7">{organization.type?.label || "Buyer Agents"}</span></div></div></td><td><div>{organization.contact_email || "—"}</div><div className="text-muted fs-7">{organization.contact_phone || "No phone"}</div></td><td>{organization.service_areas?.length ?? 0} suburbs</td><td><span className={`badge ${organization.is_verified ? "badge-light-success" : "badge-light-warning"}`}>{organization.is_verified ? "Verified" : "Pending"}</span></td><td className="text-muted">{organization.created_at ? new Date(organization.created_at).toLocaleDateString() : "—"}</td><td className="text-end"><button type="button" className="btn btn-sm btn-light-primary" onClick={() => { setMessage(null); setError(null); setShowEditor(true); }}>Edit profile</button></td></tr></tbody></table></div> : <div className="p-8 text-center text-muted">No agency profile has been added yet.</div>}
        </div>
      </div>
    </> : null}
    {!showEditor && <EntityList data={listedOrganizations} total={listedOrganizations.length} params={listingParams} onParamsChange={setListingParams} columns={agencyColumns} summaryCards={summaryCards} entityName="agencies" searchPlaceholder="Search name, ID or email" profileType="none" headerActions={!organization ? [{ label: "Add Agency Profile", onClick: () => { setMessage(null); setError(null); setShowEditor(true); } }] : []} rowActions={organization ? [{ label: "Edit profile", onClick: () => { setMessage(null); setError(null); setShowEditor(true); } }] : []} />}
    {showEditor && <form className="card card-flush" onSubmit={(event) => { event.preventDefault(); void save(); }} noValidate>
      <div className="card-header align-items-center">
        <div>
          <h2 className="card-title mb-1">Agency profile form</h2>
          <div className="text-muted fs-7">These details are used on your public Buyer Agents profile.</div>
        </div>
        <span className="badge badge-light-primary">{organization ? "Edit profile" : "Add profile"}</span>
      </div>
      <div className="card-body">
        <div className="border-bottom pb-6 mb-7">
          <h3 className="fw-bold mb-2">About your agency</h3>
          <div className="text-muted fs-7">Required business information and contact details.</div>
        </div>
        <div className="row"><div className="col-md-6">{field("name", "Agency name")}</div><div className="col-md-6">{field("website", "Website", "url")}</div><div className="col-md-6">{field("google_reviews_url", "Google reviews profile link", "url")}</div><div className="col-md-6">{field("contact_email", "Email", "email")}</div><div className="col-md-6"><label className="form-label">Phone</label><input type="tel" inputMode="numeric" placeholder="+61 400 000 000" className="form-control form-control-solid" value={form.contact_phone} onChange={(event) => update("contact_phone", normalizeAustralianMobile(event.target.value))} /></div></div>
        <div className="fv-row mb-5"><label className="form-label">Agency description <span className="text-muted">(max 1,500 characters)</span></label><textarea className="form-control form-control-solid" rows={5} maxLength={1500} value={form.description} onChange={(event) => update("description", event.target.value)} /></div>
        {field("address", "Office location")}

        <div className="border-bottom pb-6 mb-7 mt-10"><h3 className="fw-bold mb-2">Service areas</h3><div className="text-muted fs-7">Tell customers where your agency operates.</div></div>
        <div className="mb-6">
          <AustralianServiceAreaSelect
            value={form.service_areas}
            onChange={(value) => update("service_areas", value)}
            limit={serviceAreaLimit ?? 50}
            label={`Suburbs covered${serviceAreaLimit ? ` (up to ${serviceAreaLimit})` : ""}`}
          />
          <div className="form-text">Your plan determines the maximum coverage.</div>
        </div>

        <div className="border-bottom pb-6 mb-7 mt-10"><h3 className="fw-bold mb-2">Opening hours</h3><div className="text-muted fs-7">Optional hours shown on your public profile.</div></div>
        <OpeningHoursEditor value={openingHours} onChange={setOpeningHours} />

        <div className="border-bottom pb-6 mb-7 mt-10"><h3 className="fw-bold mb-2">Social links</h3><div className="text-muted fs-7">Connect customers with your agency channels.</div></div>
        <div className="row"><div className="col-md-4">{field("instagram", "Instagram", "url")}</div><div className="col-md-4">{field("facebook", "Facebook", "url")}</div><div className="col-md-4">{field("linkedin", "LinkedIn", "url")}</div></div>

        <div className="border-bottom pb-6 mb-7 mt-10"><h3 className="fw-bold mb-2">Media</h3><div className="text-muted fs-7">Upload the images and video links included in your plan.</div></div>
        <div className="alert alert-light-info">Your plan controls which profile media is publicly available. Images are uploaded here; video and reel links are optional.</div>
        <div className="row"><div className="col-md-6 fv-row mb-5"><label className="form-label">Agency logo</label><input className="form-control form-control-solid" type="file" accept="image/jpeg,image/png,image/webp" disabled={!mediaEnabled} onChange={(event) => setLogo(event.target.files?.[0] ?? null)} /></div><div className="col-md-6 fv-row mb-5"><label className="form-label">Cover image</label><input className="form-control form-control-solid" type="file" accept="image/jpeg,image/png,image/webp" disabled={!mediaEnabled} onChange={(event) => setBanner(event.target.files?.[0] ?? null)} /></div></div>
        <div className="fv-row mb-5"><label className="form-label">Intro video URL</label><input type="url" className="form-control form-control-solid" disabled={!introVideoEnabled} value={form.intro_video_url} onChange={(event) => update("intro_video_url", event.target.value)} /></div>
        <div className="fv-row mb-5"><label className="form-label">Reel URLs <span className="text-muted">(one per line, max {reelLimit})</span></label><textarea className="form-control form-control-solid" rows={3} disabled={!reelLimit} value={form.reel_urls} onChange={(event) => update("reel_urls", event.target.value)} /></div>
        <MarketingReelsSection existing={[...(organization?.shorts ?? []), ...(organization?.reel_urls ?? []).map((url, index) => ({ id: `url-${index}`, url }))]} selected={marketingReels} limit={reelAllowance.reels} included={reelAllowance.reelsIncluded} onChange={setMarketingReels} onDelete={async (id) => { if (id.startsWith("url-")) return; await deleteMarketingReelApi(id); setOrganization((current) => current ? { ...current, shorts: current.shorts?.filter((item) => item.id !== id) } : current); }} />

        <div className="border-top pt-6 mt-10 d-flex align-items-center justify-content-between gap-4 flex-wrap"><button type="button" className="btn btn-light" disabled={saving} onClick={() => setShowEditor(false)}>Cancel</button><div className="d-flex align-items-center gap-4"><span className="text-muted fs-7">Changes are published after they are saved.</span><button type="submit" className="btn btn-primary" disabled={saving || !form.name.trim()}>{saving ? "Saving..." : "Save profile"}</button></div></div>
      </div>
    </form>}
  </Content>;
};

const BuyerBriefPage = () => (
  <Routes>
    <Route index element={<BuyerBriefListPage />} />
    <Route path="profile" element={<BuyerAgentProfilePage />} />
    <Route path=":id" element={<BuyerBriefListPage />} />
  </Routes>
);

export default BuyerBriefPage;
