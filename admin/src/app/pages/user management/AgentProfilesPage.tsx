import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { EntityTable } from "../../modules/apps/shared_table/entity-list/table/EntityTable";
import {
  EntityList,
  type Column,
  type FilterConfig,
  type QueryParams,
  type RowAction,
} from "../../modules/apps/shared_table/entity-list/EntityList";
import { ModalShell } from "../../modules/apps/component/ModalShell";
import axiosInstance from "../../services/api/axiosInstance";
import { AUSTRALIAN_STATES } from "../../utils/australianState";
import { isAustralianMobile, normalizeAustralianMobile } from "../../utils/australianMobile";

type Staff = { id: string; name?: string; display_name?: string; email?: string };
type Property = {
  id: string;
  title?: string;
  display_id?: string;
  status?: string;
  listing_purpose?: string | null;
  transaction_status?: string | null;
  suburb?: string | null;
  images?: Array<{ id?: string; url: string; is_primary?: boolean; sort_order?: number }>;
};
type AgentProfile = {
  id: string; display_id?: string | null; slug?: string | null; user_id?: string; display_name?: string | null; designation?: string | null; tagline?: string | null; short_introduction?: string | null; biography?: string | null; years_experience?: number | null; experience_years?: number | null; experience_months?: number | null; experience_total_months?: number | null; qualifications?: string[]; specialisations?: string[]; service_areas?: string[]; languages?: string[]; professional_email?: string | null; professional_phone?: string | null; website?: string | null; google_reviews_url?: string | null; social_links?: Record<string, string>; licence_number?: string | null; licence_state?: string | null; status?: string; is_visible?: boolean; assigned_property_count?: number; user?: Staff; photo_url?: string | null; cover_image_url?: string | null; updated_at?: string | null; created_at?: string | null;
};

type ProfileForm = Pick<AgentProfile, "display_name" | "designation" | "tagline" | "short_introduction" | "biography" | "experience_years" | "experience_months" | "qualifications" | "specialisations" | "service_areas" | "languages" | "professional_email" | "professional_phone" | "google_reviews_url" | "social_links" | "licence_number" | "licence_state">;
type AnalyticsSummary = { total_events?: number; by_event?: Record<string, number>; metrics?: Record<string, number | null>; period?: { from?: string; to?: string }; series?: Array<{ date: string; views?: number; enquiries?: number }> };
const emptyProfileForm: ProfileForm = { display_name: "", designation: "", tagline: "", short_introduction: "", biography: "", experience_years: null, experience_months: 0, qualifications: [], specialisations: [], service_areas: [], languages: [], professional_email: "", professional_phone: "", google_reviews_url: "", social_links: {}, licence_number: "", licence_state: "" };
const completionFields: Array<keyof ProfileForm> = ["display_name", "designation", "tagline", "short_introduction", "biography", "specialisations", "service_areas", "professional_email", "professional_phone"];
const normalizeProfessionalEmail = (value: string): string => value.replace(/\s/g, "").replace(/[^A-Za-z0-9.!#$%&'*+/=?^_`{|}~@-]/g, "").slice(0, 255);
const isProfessionalEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
const professionalEmailError = (value: string | null | undefined): string => value && !isProfessionalEmail(value)
  ? "Please enter a valid professional email address, e.g. agent@example.com."
  : "";
const professionalPhoneError = (value: string | null | undefined): string => value && !isAustralianMobile(normalizeAustralianMobile(value))
  ? "Please enter a valid Australian mobile number, e.g. 0412 345 678."
  : "";
const profileCompletion = (profile: AgentProfile) => {
  const missing = completionFields.filter((field) => { const value = profile[field]; return Array.isArray(value) ? value.length === 0 : typeof value === "string" ? !value.trim() : value === null || value === undefined; });
  return { complete: completionFields.length - missing.length, total: completionFields.length, percent: Math.round(((completionFields.length - missing.length) / completionFields.length) * 100), missing };
};

const assignmentPropertyColumns: Column<Property>[] = [
  {
    Header: "ID",
    accessor: "display_id",
    sortable: true,
    Cell: ({ row, value }: { row: Property; value: unknown }) => typeof value === "string" && value ? value : row.id,
  },
  {
    Header: "Property",
    accessor: "title",
    sortable: true,
    Cell: ({ value }: { value: unknown }) => typeof value === "string" && value ? value : "Untitled property",
  },
  {
    Header: "Status",
    accessor: "status",
    sortable: true,
    Cell: ({ value }: { value: unknown }) => typeof value === "string" && value ? value : "—",
  },
  {
    Header: "Suburb",
    accessor: "suburb",
    Cell: ({ value }: { value: unknown }) => typeof value === "string" && value ? value : "—",
  },
];

const AgentProfilesPage = () => {
  const [profiles, setProfiles] = useState<AgentProfile[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [params, setParams] = useState<QueryParams>({
    page: 1,
    per_page: 15,
    search: "",
    sort: "id",
    direction: "asc",
    filters: {},
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ownFieldErrors, setOwnFieldErrors] = useState<{ professional_email?: string; professional_phone?: string }>({});
  const [ownProfile, setOwnProfile] = useState<AgentProfile | null>(null);
  const [ownForm, setOwnForm] = useState<AgentProfile>({ id: "", display_name: "", designation: "", tagline: "", short_introduction: "", biography: "", years_experience: null, qualifications: [], specialisations: [], service_areas: [], languages: [], professional_email: "", professional_phone: "", website: "", google_reviews_url: "", social_links: {} });
  const [ownPhoto, setOwnPhoto] = useState<File | null>(null);
  const [ownDirty, setOwnDirty] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [assignmentProfile, setAssignmentProfile] = useState<string | null>(null);
  const [assignedPropertyIds, setAssignedPropertyIds] = useState<string[]>([]);
  const [editingProfile, setEditingProfile] = useState<AgentProfile | null>(null);
  const [editForm, setRawEditForm] = useState<ProfileForm>(emptyProfileForm);
  const [editFieldErrors, setEditFieldErrors] = useState<Record<string, string>>({});
  const [editPhoto, setEditPhoto] = useState<File | null>(null);
  const [previewProfile, setPreviewProfile] = useState<AgentProfile | null>(null);
  const [analyticsProfile, setAnalyticsProfile] = useState<AgentProfile | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [eventsProfile, setEventsProfile] = useState<AgentProfile | null>(null);
  const [events, setEvents] = useState<Array<{ id: string; event_type?: string; from_status?: string; to_status?: string; reason?: string; created_at?: string; user?: string }>>([]);
  const setEditForm = (updater: ProfileForm | ((current: ProfileForm) => ProfileForm)) => setRawEditForm((current) => {
    const next = typeof updater === "function" ? updater(current) : updater;
    return { ...next, professional_email: next.professional_email ? normalizeProfessionalEmail(next.professional_email) : next.professional_email, professional_phone: next.professional_phone ? normalizeAustralianMobile(next.professional_phone) : next.professional_phone };
  });

  // Keep validation feedback attached to the active control. This also covers
  // the compact form markup used by this page without promoting field errors
  // to the page-level status banner.
  useEffect(() => {
    const controls = Array.from(document.querySelectorAll<HTMLInputElement>('input[type="email"], input[type="tel"]'));
    const emailControls = controls.filter((control) => control.type === "email");
    const phoneControls = controls.filter((control) => control.type === "tel");
    const ownEmail = emailControls.find((control) => !control.closest(".modal"));
    const editEmail = emailControls.find((control) => control.closest(".modal"));
    const ownPhone = phoneControls.find((control) => !control.closest(".modal"));
    const editPhone = phoneControls.find((control) => control.closest(".modal"));
    const fields: Array<[HTMLInputElement | undefined, string | undefined]> = [
      [ownEmail, ownFieldErrors.professional_email], [ownPhone, ownFieldErrors.professional_phone],
      [editEmail, editFieldErrors.professional_email], [editPhone, editFieldErrors.professional_phone],
    ];
    fields.forEach(([control, message]) => {
      if (!control) return;
      if (control.type === "email") {
        control.setAttribute("pattern", "[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}");
        control.setAttribute("autocomplete", "email");
      }
      control.setCustomValidity(message ?? "");
      const container = control.parentElement;
      let feedback = container?.querySelector<HTMLElement>("[data-validation-error]");
      if (message && container) {
        if (!feedback) {
          feedback = document.createElement("div");
          feedback.dataset.validationError = "true";
          feedback.className = "invalid-feedback d-block";
          control.insertAdjacentElement("afterend", feedback);
        }
        feedback.textContent = message;
      } else {
        feedback?.remove();
      }
    });

    const requiredFields = new Set(completionFields);
    document.querySelectorAll<HTMLElement>(".modal .row.g-5 > div").forEach((fieldContainer) => {
      const label = fieldContainer.querySelector<HTMLElement>(".form-label");
      if (!label) return;
      const fieldName = label.textContent?.replace(/\*+\s*$/, "").trim().toLowerCase().replace(/\s+/g, "_");
      const isRequired = fieldName ? requiredFields.has(fieldName as keyof ProfileForm) : false;
      const marker = label.querySelector<HTMLElement>("[data-required-marker]");
      label.classList.toggle("required", isRequired);
      if (isRequired) label.dataset.requiredAuto = "true";
      else delete label.dataset.requiredAuto;
      if (marker) marker.remove();
      const message = fieldName ? editFieldErrors[fieldName] : undefined;
      const control = fieldContainer.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select");
      let feedback = fieldContainer.querySelector<HTMLElement>("[data-validation-error]");
      if (message && control) {
        control.classList.add("is-invalid");
        if (!feedback) {
          feedback = document.createElement("div");
          feedback.dataset.validationError = "true";
          feedback.className = "invalid-feedback d-block";
          control.insertAdjacentElement("afterend", feedback);
        }
        feedback.textContent = message;
      } else {
        control?.classList.remove("is-invalid");
        feedback?.remove();
      }
    });
  }, [ownFieldErrors, editFieldErrors]);

  useEffect(() => {
    setEditFieldErrors((current) => {
      const next = { ...current };
      Object.keys(next).forEach((field) => {
        const value = editForm[field as keyof ProfileForm];
        const filled = Array.isArray(value) ? value.length > 0 : typeof value === "string" ? value.trim().length > 0 : value !== null && value !== undefined;
        if (field === "professional_email") {
          const message = professionalEmailError(value as string | null | undefined);
          if (message) next[field] = message;
          else delete next[field];
        } else if (field === "professional_phone") {
          const message = professionalPhoneError(value as string | null | undefined);
          if (message) next[field] = message;
          else delete next[field];
        } else if (filled) {
          delete next[field];
        }
      });
      return Object.keys(next).length === Object.keys(current).length && Object.keys(next).every((key) => next[key] === current[key]) ? current : next;
    });
  }, [editForm]);

  const load = async () => {
    setLoading(true);
    try {
      const [profileResponse, staffResponse, ownResponse, propertyResponse] = await Promise.all([
        axiosInstance.get<{ data: AgentProfile[] }>("/admin/agent-profiles", { params: { per_page: 100, include_archived: 1 } }),
        axiosInstance.get<{ data: Staff[] | { data?: Staff[] } }>("/admin/staff", { params: { per_page: 100 } }),
        axiosInstance.get<{ data: AgentProfile | null }>("/admin/agent-profiles/me").catch(() => null),
        axiosInstance.get<{ data: Property[] | { data?: Property[] } }>("/admin/properties", { params: { per_page: 100 } }).catch(() => null),
      ]);
      setProfiles(profileResponse.data.data ?? []);
      // Laravel list endpoints may return either a direct array or a
      // paginator-shaped `{ data: [...] }` payload. Normalise both shapes so
      // eligible staff are available in the profile creation dropdown.
      const staffPayload = staffResponse.data.data;
      setStaff(Array.isArray(staffPayload) ? staffPayload : staffPayload?.data ?? []);
      const propertyPayload = propertyResponse?.data?.data;
      setProperties(Array.isArray(propertyPayload) ? propertyPayload : propertyPayload?.data ?? []);
      if (ownResponse?.data?.data) { setOwnProfile(ownResponse.data.data); setOwnForm(ownResponse.data.data); }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load agent profiles.");
    } finally {
      setLoading(false);
    }
  };

  const openAssignments = async (profile: AgentProfile) => {
    setAssignmentProfile(profile.id); setSaving(true);
    try { const response = await axiosInstance.get<{ data: Property[] }>(`/admin/agent-profiles/${profile.id}/properties`); setAssignedPropertyIds((response.data.data ?? []).map((property) => property.id)); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load property assignments."); } finally { setSaving(false); }
  };

  const saveAssignments = async () => { if (!assignmentProfile) return; setSaving(true); try { await axiosInstance.put(`/admin/agent-profiles/${assignmentProfile}/properties`, { property_ids: assignedPropertyIds }); setAssignmentProfile(null); await load(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to update property assignments."); } finally { setSaving(false); } };

  useEffect(() => { void load(); }, []);

  useEffect(() => {
    if (!ownDirty) return;
    const handler = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [ownDirty]);

  const updateOwn = async () => {
    const fieldErrors = { professional_email: professionalEmailError(ownForm.professional_email), professional_phone: professionalPhoneError(ownForm.professional_phone) };
    if (fieldErrors.professional_email || fieldErrors.professional_phone) { setOwnFieldErrors(fieldErrors); return; }
    setOwnFieldErrors({});
    setSaving(true); setError(null);
    try {
      const payload = { ...ownForm, qualifications: ownForm.qualifications ?? [], specialisations: ownForm.specialisations ?? [], service_areas: ownForm.service_areas ?? [], languages: ownForm.languages ?? [] };
      const response = await axiosInstance.patch<{ data: AgentProfile }>("/admin/agent-profiles/me", payload);
      setOwnProfile(response.data.data); setOwnForm(response.data.data); setOwnDirty(false);
      if (ownPhoto) {
        try { const upload = new FormData(); upload.append("photo", ownPhoto); await axiosInstance.post(`/admin/agent-profiles/${response.data.data.id}/media`, upload, { headers: { "Content-Type": "multipart/form-data" } }); setOwnPhoto(null); }
        catch (reason) { setError((reason as { response?: { data?: { message?: string } } })?.response?.data?.message || "Profile saved, but the photograph could not be uploaded."); }
      }
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to save your professional profile."); } finally { setSaving(false); }
  };

  const submitOwn = async () => { if (!ownProfile) return; setSaving(true); setError(null); try { await axiosInstance.post(`/admin/agent-profiles/${ownProfile.id}/submit`); await load(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to publish the profile."); } finally { setSaving(false); } };

  const createProfile = async () => {
    if (!selectedUser) return;
    setSaving(true); setError(null);
    try {
      await axiosInstance.post("/admin/agent-profiles", { user_id: selectedUser });
      setSelectedUser("");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create the agent profile.");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (profile: AgentProfile) => {
    setEditingProfile(profile);
    setEditFieldErrors({});
    setEditPhoto(null);
    setEditForm({ display_name: profile.display_name ?? "", designation: profile.designation ?? "", tagline: profile.tagline ?? "", short_introduction: profile.short_introduction ?? "", biography: profile.biography ?? "", experience_years: profile.experience_years ?? profile.years_experience ?? null, experience_months: profile.experience_months ?? (profile.experience_total_months != null ? profile.experience_total_months % 12 : 0), qualifications: profile.qualifications ?? [], specialisations: profile.specialisations ?? [], service_areas: profile.service_areas ?? [], languages: profile.languages ?? [], professional_email: profile.professional_email ?? "", professional_phone: profile.professional_phone ?? "", google_reviews_url: profile.google_reviews_url ?? "", social_links: profile.social_links ?? {}, licence_number: profile.licence_number ?? "", licence_state: profile.licence_state ?? "" });
  };

  const saveEdit = async () => {
    if (!editingProfile) return;
    const fieldErrors = { professional_email: professionalEmailError(editForm.professional_email), professional_phone: professionalPhoneError(editForm.professional_phone) };
    if (fieldErrors.professional_email || fieldErrors.professional_phone) { setEditFieldErrors(fieldErrors); return; }
    setEditFieldErrors({});
    setSaving(true); setError(null);
    try {
      const response = await axiosInstance.patch<{ data: AgentProfile }>(`/admin/agent-profiles/${editingProfile.id}`, editForm);
      let mediaError: string | null = null;
      if (editPhoto) {
        try { const upload = new FormData(); upload.append("photo", editPhoto); await axiosInstance.post(`/admin/agent-profiles/${editingProfile.id}/media`, upload, { headers: { "Content-Type": "multipart/form-data" } }); }
        catch (reason) { mediaError = (reason as { response?: { data?: { message?: string } } })?.response?.data?.message || "Profile saved, but the photograph could not be uploaded."; }
      }
      setEditingProfile(null); setEditPhoto(null); setProfiles((current) => current.map((profile) => profile.id === editingProfile.id ? { ...profile, ...(response.data.data ?? {}) } : profile)); await load();
      if (mediaError) setError(mediaError);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to save the agent profile."); } finally { setSaving(false); }
  };

  const submitProfile = async (profile: AgentProfile) => {
    const completion = profileCompletion(profile);
    if (completion.missing.length > 0) { openEdit(profile); setEditFieldErrors(Object.fromEntries(completion.missing.map((field) => [field, "This field is required."]))); return; }
    setSaving(true); setError(null);
    try { await axiosInstance.post(`/admin/agent-profiles/${profile.id}/submit`); await load(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to publish the profile."); } finally { setSaving(false); }
  };

  const archiveProfile = async (profile: AgentProfile, restore: boolean) => {
    setSaving(true); setError(null);
    try {
      const response = await axiosInstance.patch<{ data: AgentProfile }>(`/admin/agent-profiles/${profile.id}/${restore ? "restore" : "archive"}`);
      setProfiles((current) => current.map((item) => item.id === profile.id ? { ...item, ...(response.data.data ?? {}) } : item));
      if (restore) {
        const { status: _archivedStatus, ...remainingFilters } = params.filters ?? {};
        setParams((current) => ({ ...current, page: 1, filters: remainingFilters }));
      }
    } catch (reason) { setError(reason instanceof Error ? reason.message : `Unable to ${restore ? "restore" : "archive"} the agent profile.`); }
    finally { setSaving(false); }
  };

  const loadAnalytics = async (profile: AgentProfile) => { setAnalyticsProfile(profile); setAnalytics(null); try { const response = await axiosInstance.get<{ data: AnalyticsSummary }>(`/admin/agent-profiles/${profile.id}/analytics`); setAnalytics(response.data.data); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load agent analytics."); } };
  const loadEvents = async (profile: AgentProfile) => { setEventsProfile(profile); try { const response = await axiosInstance.get<{ data: typeof events }>(`/admin/agent-profiles/${profile.id}/events`); setEvents(response.data.data ?? []); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load approval history."); } };

  const filteredProfiles = useMemo(() => {
    const q = params.search.trim().toLowerCase();
    const statuses = (params.filters?.status as string[] | undefined) ?? [];
    const vis = params.filters?.is_visible as string | undefined;
    let list = profiles.filter((p) => {
      const st = p.status || "draft";
      if (statuses.length && !statuses.includes(st)) return false;
      if (!statuses.length && st === "archived") return false;
      if (vis === "public" && !p.is_visible) return false;
      if (vis === "private" && p.is_visible) return false;
      if (!q) return true;
      const name = p.display_name || p.user?.display_name || p.user?.name || p.user?.email || "";
      return `${p.display_id ?? p.id} ${name} ${p.designation ?? ""} ${p.user?.email ?? ""}`.toLowerCase().includes(q);
    });
    if (params.sort) {
      const dir = params.direction === "desc" ? -1 : 1;
      list = [...list].sort((a, b) =>
        String((a as Record<string, unknown>)[params.sort!] ?? "").localeCompare(
          String((b as Record<string, unknown>)[params.sort!] ?? ""),
          undefined,
          { numeric: true },
        ) * dir,
      );
    }
    return list;
  }, [profiles, params]);

  const pagedProfiles = useMemo(
    () => filteredProfiles.slice((params.page - 1) * params.per_page, params.page * params.per_page),
    [filteredProfiles, params.page, params.per_page],
  );

  const countStatus = (s: string) => profiles.filter((p) => (p.status || "draft") === s).length;
  const activeStatus = (params.filters?.status as string[] | undefined)?.[0];
  const setStatusCard = (s?: string) =>
    setParams((p) => ({ ...p, page: 1, filters: s ? { ...p.filters, status: [s] } : {} }));

  const summaryCards = [
    { id: "all", label: "All Profiles", count: profiles.length, active: !activeStatus, onClick: () => setStatusCard() },
    { id: "published", label: "Published", count: countStatus("published"), dotColor: "#1F7A4D", active: activeStatus === "published", onClick: () => setStatusCard("published") },
    { id: "pending", label: "Pending Review", count: countStatus("pending_review"), dotColor: "#8A5A00", active: activeStatus === "pending_review", onClick: () => setStatusCard("pending_review") },
    { id: "draft", label: "Draft", count: countStatus("draft"), dotColor: "#9E978E", active: activeStatus === "draft", onClick: () => setStatusCard("draft") },
    { id: "rejected", label: "Rejected", count: countStatus("rejected"), dotColor: "#B42318", active: activeStatus === "rejected", onClick: () => setStatusCard("rejected") },
  ];

  const filtersConfig: FilterConfig[] = [
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Pending Review", value: "pending_review" },
        { label: "Published", value: "published" },
        { label: "Rejected", value: "rejected" },
        { label: "Unpublished", value: "unpublished" },
        { label: "Suspended", value: "suspended" },
        { label: "Archived", value: "archived" },
      ],
    },
    {
      key: "is_visible",
      label: "Visibility",
      type: "select",
      single: true,
      options: [
        { label: "Public", value: "public" },
        { label: "Private", value: "private" },
      ],
    },
  ];

  const profileColumns: Column<AgentProfile>[] = [
    { Header: "ID", accessor: "id", sortable: true, alwaysVisible: true, Cell: ({ row }) => row.display_id || row.id },
    {
      Header: "Agent",
      accessor: "display_name",
      sortable: true,
      Cell: ({ row }) => {
        const name = row.display_name || row.user?.display_name || row.user?.name || row.user?.email || "Unnamed agent";
        return (
          <div className="d-flex align-items-center gap-3">
            {row.photo_url ? (
              <img src={row.photo_url} alt="" className="rounded-circle object-fit-cover" style={{ width: 36, height: 36 }} />
            ) : (
              <span className="briksy-avatar-initials">{name.slice(0, 2).toUpperCase()}</span>
            )}
            <div>
              <div className="fw-semibold">{name}</div>
              <div className="text-muted fs-8">{row.user?.email || ""}</div>
            </div>
          </div>
        );
      },
    },
    { Header: "Designation", accessor: "designation", sortable: true, Cell: ({ row }) => row.designation || "—" },
    {
      Header: "Completion",
      accessor: "tagline",
      Cell: ({ row }) => {
        const completion = profileCompletion(row);
        return (
          <div>
            <div className="d-flex align-items-center gap-2 min-w-125px">
              <div className="progress h-6px w-75px"><div className="progress-bar bg-primary" style={{ width: `${completion.percent}%` }} /></div>
              <span className="text-muted fs-7">{completion.percent}%</span>
            </div>
            {completion.missing.length > 0 && <div className="text-muted fs-8 mt-1">{completion.missing.length} field{completion.missing.length === 1 ? "" : "s"} missing</div>}
          </div>
        );
      },
    },
    { Header: "Status", accessor: "status", sortable: true, Cell: ({ row }) => <span className="text-capitalize">{(row.status || "draft").replace(/_/g, " ")}</span> },
    { Header: "Properties", accessor: "assigned_property_count", sortable: true, Cell: ({ row }) => row.assigned_property_count ?? 0 },
    { Header: "Visibility", accessor: "is_visible", sortable: true, Cell: ({ row }) => <span>{row.is_visible ? "◉ Public" : "🔒 Private"}</span> },
    { Header: "Last updated", accessor: "updated_at", sortable: true, Cell: ({ row }) => (row.updated_at ? new Date(row.updated_at).toLocaleDateString() : "—") },
  ];

  const rowActions: RowAction<AgentProfile>[] = [
    { label: "Edit profile", onClick: openEdit },
    { label: "Preview profile", onClick: setPreviewProfile },
    { label: "Assign properties", onClick: (row) => void openAssignments(row) },
    {
      label: "Submit for approval",
      showIf: (row) => ["draft", "rejected", "unpublished"].includes(row.status || "draft"),
      onClick: (row) => void submitProfile(row),
    },
    {
      label: "View public profile",
      showIf: (row) => row.status === "published" && Boolean(row.slug),
      onClick: (row) => { if (row.slug) window.open(`/agent/${row.slug}`, "_blank", "noopener,noreferrer"); },
    },
    { label: "View analytics", onClick: (row) => void loadAnalytics(row) },
    { label: "Approval history", onClick: (row) => void loadEvents(row) },
    { label: "Archive", className: "text-warning", showIf: (row) => row.status !== "archived", onClick: (row) => void archiveProfile(row, false) },
    { label: "Restore", className: "text-success", showIf: (row) => row.status === "archived", onClick: (row) => void archiveProfile(row, true) },
  ];

  return (
    <Content>
      <PageHeader title="Agent Profiles" subtitle="Manage professional profiles for eligible real estate staff." />
      {error && <div className="alert alert-danger">{error}</div>}
      {ownProfile && <div className="card mb-6"><div className="card-header"><h3 className="card-title">My Professional Profile</h3><span className={`badge ${ownProfile.status === "published" ? "badge-light-success" : "badge-light"} text-capitalize`}>{ownProfile.status?.replace(/_/g, " ")}</span></div><div className="card-body"><div className="alert alert-light-primary">Saving and publishing your completed profile makes it visible on the Briksy website. Super Admin can suspend or unpublish it if moderation is required.</div><div className="row g-4"><div className="col-md-6"><label className="form-label">Public display name</label><input className="form-control form-control-solid" value={ownForm.display_name ?? ""} onChange={(e) => { setOwnForm((v) => ({ ...v, display_name: e.target.value })); setOwnDirty(true); }} /></div><div className="col-md-6"><label className="form-label">Designation</label><input className="form-control form-control-solid" value={ownForm.designation ?? ""} onChange={(e) => { setOwnForm((v) => ({ ...v, designation: e.target.value })); setOwnDirty(true); }} /></div><div className="col-md-6"><label className="form-label">Years of experience</label><input type="number" min={0} max={80} step={1} className="form-control form-control-solid" value={ownForm.experience_years ?? ownForm.years_experience ?? ""} onChange={(e) => { setOwnForm((v) => ({ ...v, experience_years: e.target.value === "" ? null : Number(e.target.value) })); setOwnDirty(true); }} /></div><div className="col-md-6"><label className="form-label">Additional months</label><input type="number" min={0} max={11} step={1} className="form-control form-control-solid" value={ownForm.experience_months ?? 0} onChange={(e) => { setOwnForm((v) => ({ ...v, experience_months: e.target.value === "" ? 0 : Number(e.target.value) })); setOwnDirty(true); }} /></div><div className="col-12"><label className="form-label">Tagline</label><input className="form-control form-control-solid" value={ownForm.tagline ?? ""} onChange={(e) => { setOwnForm((v) => ({ ...v, tagline: e.target.value })); setOwnDirty(true); }} /></div><div className="col-12"><label className="form-label">Biography</label><textarea rows={5} maxLength={5000} className="form-control form-control-solid" value={ownForm.biography ?? ""} onChange={(e) => { setOwnForm((v) => ({ ...v, biography: e.target.value })); setOwnDirty(true); }} /><div className="form-text text-end">{(ownForm.biography ?? "").length}/5000</div></div><div className="col-md-6"><label className="form-label">Professional email</label><input type="email" className="form-control form-control-solid" value={ownForm.professional_email ?? ""} onChange={(e) => { setOwnForm((v) => ({ ...v, professional_email: e.target.value })); setOwnDirty(true); }} /></div><div className="col-md-6"><label className="form-label">Professional phone</label><input type="tel" inputMode="numeric" className="form-control form-control-solid" placeholder="0412 345 678" value={ownForm.professional_phone ?? ""} onChange={(e) => { setOwnForm((v) => ({ ...v, professional_phone: normalizeAustralianMobile(e.target.value) })); setOwnDirty(true); }} /></div><div className="col-md-6"><label className="form-label">Specialisations (one per line)</label><textarea rows={3} className="form-control form-control-solid" value={(ownForm.specialisations ?? []).join("\n")} onChange={(e) => { setOwnForm((v) => ({ ...v, specialisations: Array.from(new Set(e.target.value.split("\n").map((x) => x.trim()).filter(Boolean))) })); setOwnDirty(true); }} /></div><div className="col-md-6"><label className="form-label">Service areas (one per line)</label><textarea rows={3} className="form-control form-control-solid" value={(ownForm.service_areas ?? []).join("\n")} onChange={(e) => { setOwnForm((v) => ({ ...v, service_areas: Array.from(new Set(e.target.value.split("\n").map((x) => x.trim()).filter(Boolean))) })); setOwnDirty(true); }} /></div><div className="col-md-6"><label className="form-label">Profile photograph</label><input type="file" accept="image/jpeg,image/png,image/webp" className="form-control form-control-solid" onChange={(e) => { setOwnPhoto(e.target.files?.[0] ?? null); setOwnDirty(true); }} /></div></div><div className="mt-5 d-flex gap-3"><button type="button" className="btn btn-primary" disabled={saving} onClick={() => void updateOwn()}>Save and publish</button><button type="button" className="btn btn-light-primary" disabled={saving || ownProfile.status === "published"} onClick={() => void submitOwn()}>{ownProfile.status === "published" ? "Published" : "Publish profile"}</button>{ownProfile.slug && <a className="btn btn-light" href={`/agent/${ownProfile.slug}`} target="_blank" rel="noreferrer">View public profile</a>}</div></div></div>}
      <div className="card mb-6">
        <div className="card-body d-flex flex-wrap align-items-end gap-3">
          <div className="flex-grow-1">
            <label className="form-label">Create from staff member</label>
            <select className="form-select form-select-solid" value={selectedUser} onChange={(event) => setSelectedUser(event.target.value)}>
              <option value="">Select a staff member</option>
              {staff.filter((member) => !profiles.some((profile) => profile.user_id === member.id)).map((member) => <option key={member.id} value={member.id}>{member.display_name || member.name || member.email}</option>)}
            </select>
          </div>
          <button type="button" className="btn btn-primary" disabled={!selectedUser || saving} onClick={() => void createProfile()}>Create profile</button>
        </div>
      </div>

      {loading && profiles.length === 0 ? (
        <div className="card p-8 text-muted">Loading agent profiles...</div>
      ) : (
        <EntityList
          hideHeader
          data={pagedProfiles}
          total={filteredProfiles.length}
          params={params}
          onParamsChange={setParams}
          columns={profileColumns}
          filtersConfig={filtersConfig}
          summaryCards={summaryCards}
          rowActions={rowActions}
          storageKey="admin_agent_profiles_cols"
          entityName="agent profiles"
          searchPlaceholder="Search name, designation or email"
          profileType="none"
        />
      )}

      {assignmentProfile && <div className="card mt-5"><div className="card-body"><div className="d-flex justify-content-between align-items-center mb-3"><div><div className="fw-semibold">Properties represented by this agent</div><div className="text-muted fs-7">Select properties from the same view used in Property Management.</div></div><span className="badge badge-light-primary">{assignedPropertyIds.length} selected</span></div>{properties.length ? <EntityTable data={properties} columns={assignmentPropertyColumns} selectedRows={new Set(assignedPropertyIds)} onRowSelect={(id) => { const propertyId = String(id); setAssignedPropertyIds((current) => current.includes(propertyId) ? current.filter((value) => value !== propertyId) : [...current, propertyId]); }} onSelectAll={(checked) => setAssignedPropertyIds(checked ? properties.map((property) => property.id) : [])} profileType="duo" entityName="properties" /> : <div className="alert alert-light mb-0">No properties are available to assign.</div>}<div className="mt-3 d-flex gap-2"><button type="button" className="btn btn-primary" disabled={saving} onClick={() => void saveAssignments()}>Save assignments</button><button type="button" className="btn btn-light" onClick={() => setAssignmentProfile(null)}>Cancel</button></div></div></div>}
      {editingProfile && <ModalShell title={`Edit profile · ${editingProfile.display_name || "Agent"}`} onClose={() => setEditingProfile(null)} onSubmit={saveEdit} isSubmitting={saving} submitLabel="Save draft" dialogClassName="mw-900px"><div className="alert alert-light-primary mb-5">Complete the professional information below, then submit the profile for Super Admin approval. Draft and pending profiles remain private.</div><div className="row g-5">{(["display_name", "designation", "tagline", "professional_email", "professional_phone", "licence_number"] as const).map((field) => <div className="col-md-6" key={field}><label className="form-label fw-semibold text-capitalize">{field.replace(/_/g, " ")}</label><input type={field === "professional_email" ? "email" : "text"} className="form-control form-control-solid" value={String(editForm[field] ?? "")} onChange={(event) => setEditForm((current) => ({ ...current, [field]: event.target.value }))} /></div>)}<div className="col-md-6"><label className="form-label fw-semibold">Licence state</label><select className="form-select form-select-solid" value={editForm.licence_state ?? ""} onChange={(event) => setEditForm((current) => ({ ...current, licence_state: event.target.value }))}><option value="">Select state or territory</option>{AUSTRALIAN_STATES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div className="col-md-6"><label className="form-label fw-semibold">Years of experience</label><input type="number" min={0} max={80} step={1} className="form-control form-control-solid" value={editForm.experience_years ?? ""} onChange={(event) => setEditForm((current) => ({ ...current, experience_years: event.target.value === "" ? null : Number(event.target.value) }))} /></div><div className="col-md-6"><label className="form-label fw-semibold">Additional months</label><input type="number" min={0} max={11} step={1} className="form-control form-control-solid" value={editForm.experience_months ?? 0} onChange={(event) => setEditForm((current) => ({ ...current, experience_months: event.target.value === "" ? 0 : Number(event.target.value) }))} /></div><div className="col-12"><label className="form-label fw-semibold">Short introduction</label><textarea rows={3} maxLength={300} className="form-control form-control-solid" value={editForm.short_introduction ?? ""} onChange={(event) => setEditForm((current) => ({ ...current, short_introduction: event.target.value }))} /><div className="form-text text-end">{(editForm.short_introduction ?? "").length}/300</div></div><div className="col-12"><label className="form-label fw-semibold">About me</label><textarea rows={6} maxLength={5000} className="form-control form-control-solid" value={editForm.biography ?? ""} onChange={(event) => setEditForm((current) => ({ ...current, biography: event.target.value }))} /><div className="form-text text-end">{(editForm.biography ?? "").length}/5000</div></div>{(["specialisations", "service_areas", "languages", "qualifications"] as const).map((field) => <div className="col-md-6" key={field}><label className="form-label fw-semibold text-capitalize">{field}</label><textarea rows={3} className="form-control form-control-solid" value={(editForm[field] ?? []).join("\n")} onChange={(event) => setEditForm((current) => ({ ...current, [field]: Array.from(new Set(event.target.value.split("\n").map((value) => value.trim()).filter(Boolean))) }))} /><div className="form-text">One item per line.</div></div>)}<div className="col-md-6"><label className="form-label fw-semibold">Profile photograph</label><input type="file" accept="image/jpeg,image/png,image/webp" className="form-control form-control-solid" onChange={(event) => setEditPhoto(event.target.files?.[0] ?? null)} /></div></div></ModalShell>}
      {previewProfile && <ModalShell title={`Profile preview · ${previewProfile.display_name || "Agent"}`} onClose={() => setPreviewProfile(null)} onSubmit={() => setPreviewProfile(null)} submitLabel="Close" dialogClassName="mw-650px"><div className="text-center mb-5">{previewProfile.photo_url ? <img src={previewProfile.photo_url} alt="" className="rounded-circle object-fit-cover mb-3" style={{ width: 96, height: 96 }} /> : <div className="symbol symbol-75px mx-auto mb-3"><span className="symbol-label bg-light-primary text-primary fs-2 fw-bold">{(previewProfile.display_name || "A").slice(0, 2).toUpperCase()}</span></div>}<h2 className="mb-1">{previewProfile.display_name || "Unnamed agent"}</h2><div className="text-muted">{previewProfile.designation || "Real estate professional"}</div></div><div className="border rounded p-4"><p className="mb-2">{previewProfile.short_introduction || "No short introduction added yet."}</p><div className="text-muted" style={{ whiteSpace: "pre-wrap" }}>{previewProfile.biography || "No biography added yet."}</div></div><div className="alert alert-light mt-4 mb-0">This is a private preview. It does not make the profile publicly visible or record public analytics.</div></ModalShell>}
      {analyticsProfile && <ModalShell title={`Analytics · ${analyticsProfile.display_name || "Agent"}`} onClose={() => setAnalyticsProfile(null)} onSubmit={() => setAnalyticsProfile(null)} submitLabel="Close"><div className="row g-4">{Object.entries(analytics?.metrics ?? analytics?.by_event ?? {}).map(([key, value]) => <div className="col-6" key={key}><div className="border rounded p-4"><div className="text-muted text-capitalize">{key.replace(/_/g, " ")}</div><div className="fs-2 fw-bold">{value ?? 0}</div></div></div>)}{analytics?.total_events !== undefined && <div className="col-6"><div className="border rounded p-4"><div className="text-muted">Total events</div><div className="fs-2 fw-bold">{analytics.total_events}</div></div></div>}</div>{analytics?.period && <div className="text-muted mt-4">{analytics.period.from} to {analytics.period.to}</div>}{!analytics && <div className="text-muted">Loading analytics…</div>}</ModalShell>}
      {eventsProfile && <ModalShell title={`Approval history · ${eventsProfile.display_name || "Agent"}`} onClose={() => setEventsProfile(null)} onSubmit={() => setEventsProfile(null)} submitLabel="Close"><div>{events.length ? events.map((event) => <div className="border-bottom py-3" key={event.id}><div className="fw-semibold text-capitalize">{(event.event_type || "update").replace(/_/g, " ")}</div><div className="text-muted fs-7">{event.from_status || "—"} → {event.to_status || "—"}{event.created_at ? ` · ${new Date(event.created_at).toLocaleString()}` : ""}</div>{event.reason && <div className="mt-1">{event.reason}</div>}</div>) : <div className="text-muted">No approval history yet.</div>}</div></ModalShell>}
    </Content>
  );
};

export default AgentProfilesPage;
