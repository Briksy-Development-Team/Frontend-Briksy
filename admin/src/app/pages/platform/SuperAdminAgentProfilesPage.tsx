import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import {
  EntityList,
  type Column,
  type FilterConfig,
  type QueryParams,
  type RowAction,
} from "../../modules/apps/shared_table/entity-list/EntityList";
import axiosInstance from "../../services/api/axiosInstance";
import { useToast } from "../../services/ui/toast/useToast";
import { ModalShell } from "../../modules/apps/component/ModalShell";

type Profile = {
  id: string;
  display_id?: string | null;
  display_name?: string;
  designation?: string;
  biography?: string | null;
  short_introduction?: string | null;
  licence_number?: string | null;
  licence_state?: string | null;
  status?: string;
  professional_email?: string | null;
  professional_phone?: string | null;
  photo_url?: string | null;
  specialisations?: string[];
  service_areas?: string[];
  languages?: string[];
  qualifications?: string[];
  organization?: { name?: string };
  agent_type?: { name?: string };
};

const listValue = (value?: string[]) => (value?.length ? value.join(", ") : "—");

const STATUS_OPTS = [
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
  { label: "Revoked", value: "suspended" },
  { label: "Archived", value: "archived" },
];

const REVOKED_STATUSES = ["suspended", "unpublished", "rejected"];
const isRevoked = (profile: Profile) => REVOKED_STATUSES.includes(profile.status ?? "");

const filtersConfig: FilterConfig[] = [
  { key: "status", label: "Status", type: "select", options: STATUS_OPTS },
];

export default function SuperAdminAgentProfilesPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selected, setSelected] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<Profile | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const [params, setParams] = useState<QueryParams>({
    page: 1,
    per_page: 15,
    search: "",
    sort: "id",
    direction: "asc",
    filters: {},
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    axiosInstance
      .get<{ data: Profile[] | { data?: Profile[] } }>("/super-admin/agent-profiles", { params: { per_page: 100, include_archived: 1 } })
      .then((res) => {
        if (!active) return;
        const payload = res.data.data;
        setProfiles(Array.isArray(payload) ? payload : payload?.data ?? []);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Unable to load agent profiles.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = params.search.trim().toLowerCase();
    const statuses = (params.filters?.status as string[] | undefined) ?? [];
    let list = profiles.filter((p) => {
      if (statuses.length && !statuses.includes(p.status ?? "")) return false;
      if (!statuses.length && p.status === "archived") return false;
      if (!q) return true;
      return `${p.display_id ?? p.id} ${p.display_name ?? ""} ${p.designation ?? ""} ${p.organization?.name ?? ""} ${p.agent_type?.name ?? ""}`
        .toLowerCase()
        .includes(q);
    });
    if (params.sort) {
      const dir = params.direction === "desc" ? -1 : 1;
      const getVal = (p: Profile) => {
        if (params.sort === "organization.name") return p.organization?.name ?? "";
        if (params.sort === "agent_type.name") return p.agent_type?.name ?? "";
        return String((p as Record<string, unknown>)[params.sort!] ?? "");
      };
      list = [...list].sort((a, b) => getVal(a).localeCompare(getVal(b), undefined, { numeric: true }) * dir);
    }
    return list;
  }, [profiles, params]);

  const paged = useMemo(
    () => filtered.slice((params.page - 1) * params.per_page, params.page * params.per_page),
    [filtered, params.page, params.per_page],
  );

  const countByStatus = (s: string) => profiles.filter((p) => p.status === s).length;
  const activeStatus = (params.filters?.status as string[] | undefined)?.[0];
  const setStatusCard = (s?: string) =>
    setParams((p) => ({ ...p, page: 1, filters: s ? { ...p.filters, status: [s] } : {} }));

  const summaryCards = [
    { id: "all", label: "All Profiles", count: profiles.length, active: !activeStatus, onClick: () => setStatusCard() },
    { id: "published", label: "Published", count: countByStatus("published"), dotColor: "#1F7A4D", active: activeStatus === "published", onClick: () => setStatusCard("published") },
    { id: "draft", label: "Draft", count: countByStatus("draft"), dotColor: "#9E978E", active: activeStatus === "draft", onClick: () => setStatusCard("draft") },
    { id: "revoked", label: "Revoked", count: countByStatus("suspended"), dotColor: "#B42318", active: activeStatus === "suspended", onClick: () => setStatusCard("suspended") },
  ];

  const columns: Column<Profile>[] = [
    { Header: "ID", accessor: "id", sortable: true, alwaysVisible: true, Cell: ({ row }) => row.display_id || row.id },
    {
      Header: "Agent",
      accessor: "display_name",
      sortable: true,
      Cell: ({ row }) => (
        <div className="d-flex align-items-center gap-3">
          {row.photo_url ? (
            <img src={row.photo_url} alt="" className="rounded-circle object-fit-cover" style={{ width: 36, height: 36 }} />
          ) : (
            <span className="briksy-avatar-initials">{(row.display_name || "A").slice(0, 2).toUpperCase()}</span>
          )}
          <div>
            <div className="fw-semibold">{row.display_name || "Unnamed agent"}</div>
            <div className="text-muted fs-8">{row.designation || "—"}</div>
          </div>
        </div>
      ),
    },
    { Header: "Organisation", accessor: "organization.name", sortable: true, Cell: ({ row }) => row.organization?.name || "—" },
    { Header: "Type", accessor: "agent_type.name", sortable: true, Cell: ({ row }) => row.agent_type?.name || "—" },
    {
      Header: "Status",
      accessor: "status",
      sortable: true,
      statusLabel: (row) => isRevoked(row) ? "Revoked" : (row.status ?? "draft").replace(/_/g, " "),
      Cell: ({ row }) => (
        <span className="text-capitalize">{isRevoked(row) ? "Revoked" : row.status?.replace(/_/g, " ") || "—"}</span>
      ),
    },
  ];

  const updateAccess = async (profile: Profile, action: "revoke" | "reinstate", note?: string) => {
    setSaving(true); setError(null);
    try {
      const response = await axiosInstance.patch<{ data: Profile }>(`/super-admin/agent-profiles/${profile.id}/${action}`, { reason: note?.trim() || null });
      setProfiles((current) => current.map((item) => item.id === profile.id ? { ...item, ...(response.data.data ?? {}) } : item));
      toast.success(action === "revoke" ? "Agent profile revoked. It is no longer on the website."
        : response.data.data?.status === "published" ? "Agent profile reinstated. It is live again."
          : "Agent profile reinstated as a draft, because some required fields are empty.");
    } finally { setSaving(false); }
  };

  const rowActions: RowAction<Profile>[] = [
    { label: "View details", onClick: (row) => setSelected(row) },
    { label: "Revoke", className: "text-danger", showIf: (row) => !isRevoked(row), onClick: (row) => { setReason(""); setRevoking(row); } },
    { label: "Reinstate", className: "text-success", showIf: isRevoked, onClick: (row) => void updateAccess(row, "reinstate").catch((e) => setError(e instanceof Error ? e.message : "Unable to reinstate the agent profile.")) },
  ];

  return (
    <Content>
      {error && <div className="alert alert-danger mb-5">{error}</div>}
      {loading && profiles.length === 0 ? (
        <div className="card p-8 text-muted">Loading agent profiles...</div>
      ) : (
        <EntityList
          title="Agent Profiles"
          subtitle="Profiles go live without approval. Revoke one at any time to take it off the website."
          breadcrumbs={["Super Admin", "Agent Profiles"]}
          data={paged}
          total={filtered.length}
          params={params}
          onParamsChange={setParams}
          columns={columns}
          filtersConfig={filtersConfig}
          summaryCards={summaryCards}
          rowActions={rowActions}
          storageKey="super_admin_agent_profiles_cols"
          entityName="agent profiles"
          searchPlaceholder="Search agent, organisation, type..."
          profileType="none"
        />
      )}

      {revoking && (
        <ModalShell
          title={`Revoke ${revoking.display_name || "agent profile"}?`}
          onClose={() => setRevoking(null)}
          onSubmit={() => updateAccess(revoking, "revoke", reason)}
          isSubmitting={saving}
          submitLabel="Revoke profile"
        >
          <p>This takes the profile off the website immediately. The business cannot undo it; only a super admin can reinstate it.</p>
          <label className="form-label" htmlFor="revoke-reason">Reason (optional, shared with the business)</label>
          <textarea id="revoke-reason" rows={3} maxLength={2000} className="form-control form-control-solid" value={reason} onChange={(event) => setReason(event.target.value)} />
        </ModalShell>
      )}

      {selected && (
        <div className="card mt-6">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h3 className="card-title">{selected.display_name || "Agent profile"}</h3>
            <button className="btn btn-light" onClick={() => setSelected(null)}>Close</button>
          </div>
          <div className="card-body">
            <div className="row g-4">
              <div className="col-md-6"><strong>Designation</strong><div>{selected.designation || "—"}</div></div>
              <div className="col-md-6"><strong>Organisation</strong><div>{selected.organization?.name || "—"}</div></div>
              <div className="col-md-6"><strong>Professional email</strong><div>{selected.professional_email || "—"}</div></div>
              <div className="col-md-6"><strong>Professional phone</strong><div>{selected.professional_phone || "—"}</div></div>
              <div className="col-md-6"><strong>Licence number</strong><div>{selected.licence_number || "—"}</div></div>
              <div className="col-md-6"><strong>Licence state</strong><div>{selected.licence_state || "—"}</div></div>
              <div className="col-12"><strong>Short introduction</strong><div>{selected.short_introduction || "—"}</div></div>
              <div className="col-12"><strong>About me</strong><div style={{ whiteSpace: "pre-wrap" }}>{selected.biography || "—"}</div></div>
              <div className="col-md-6"><strong>Specialisations</strong><div>{listValue(selected.specialisations)}</div></div>
              <div className="col-md-6"><strong>Service areas</strong><div>{listValue(selected.service_areas)}</div></div>
              <div className="col-md-6"><strong>Languages</strong><div>{listValue(selected.languages)}</div></div>
              <div className="col-md-6"><strong>Qualifications</strong><div>{listValue(selected.qualifications)}</div></div>
            </div>
          </div>
        </div>
      )}
    </Content>
  );
}
