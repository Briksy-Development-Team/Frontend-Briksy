import { useEffect, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import axiosInstance from "../../services/api/axiosInstance";

type Profile = {
  id: string;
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

const listValue = (value?: string[]) => value?.length ? value.join(", ") : "—";

export default function SuperAdminAgentProfilesPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get<{ data: Profile[] | { data?: Profile[] } }>("/super-admin/agent-profiles", { params: { status: status || undefined, search: search || undefined, per_page: 100 } });
      const payload = response.data.data;
      setProfiles(Array.isArray(payload) ? payload : payload?.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load agent profiles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [status, search]);

  return (
    <Content>
      <PageHeader title="Agent Profiles" subtitle="View all professional agent profiles and their details." />
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="card mb-6"><div className="card-body d-flex gap-3"><input className="form-control form-control-solid" placeholder="Search agent name" value={search} onChange={(e) => setSearch(e.target.value)} /><select className="form-select form-control-solid" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option value="draft">Draft</option><option value="pending_review">Pending review</option><option value="published">Published</option><option value="rejected">Rejected</option><option value="suspended">Suspended</option><option value="unpublished">Unpublished</option></select></div></div>
      <div className="card"><div className="card-body">{loading ? <div className="text-muted">Loading profiles...</div> : <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Agent</th><th>Organisation</th><th>Type</th><th>Status</th><th /></tr></thead><tbody>{profiles.map((profile) => <tr key={profile.id}><td><div className="d-flex align-items-center gap-3">{profile.photo_url ? <img src={profile.photo_url} alt="" className="rounded-circle object-fit-cover" style={{ width: 40, height: 40 }} /> : <span className="symbol symbol-40px bg-light" />}<span><span className="fw-semibold d-block">{profile.display_name || "Unnamed agent"}</span><span className="text-muted">{profile.designation || "—"}</span></span></div></td><td>{profile.organization?.name || "—"}</td><td>{profile.agent_type?.name || "—"}</td><td className="text-capitalize">{profile.status?.replace(/_/g, " ") || "—"}</td><td><button className="btn btn-sm btn-light-primary" onClick={() => setSelected(profile)}>View details</button></td></tr>)}</tbody></table></div>}{profiles.length === 0 && !loading && <div className="text-muted">No matching profiles.</div>}</div></div>
      {selected && <div className="card mt-6"><div className="card-header d-flex justify-content-between align-items-center"><h3 className="card-title">{selected.display_name || "Agent profile"}</h3><button className="btn btn-light" onClick={() => setSelected(null)}>Close</button></div><div className="card-body"><div className="row g-4"><div className="col-md-6"><strong>Designation</strong><div>{selected.designation || "—"}</div></div><div className="col-md-6"><strong>Organisation</strong><div>{selected.organization?.name || "—"}</div></div><div className="col-md-6"><strong>Professional email</strong><div>{selected.professional_email || "—"}</div></div><div className="col-md-6"><strong>Professional phone</strong><div>{selected.professional_phone || "—"}</div></div><div className="col-md-6"><strong>Licence number</strong><div>{selected.licence_number || "—"}</div></div><div className="col-md-6"><strong>Licence state</strong><div>{selected.licence_state || "—"}</div></div><div className="col-12"><strong>Short introduction</strong><div>{selected.short_introduction || "—"}</div></div><div className="col-12"><strong>About me</strong><div style={{ whiteSpace: "pre-wrap" }}>{selected.biography || "—"}</div></div><div className="col-md-6"><strong>Specialisations</strong><div>{listValue(selected.specialisations)}</div></div><div className="col-md-6"><strong>Service areas</strong><div>{listValue(selected.service_areas)}</div></div><div className="col-md-6"><strong>Languages</strong><div>{listValue(selected.languages)}</div></div><div className="col-md-6"><strong>Qualifications</strong><div>{listValue(selected.qualifications)}</div></div></div></div></div>}
    </Content>
  );
}
