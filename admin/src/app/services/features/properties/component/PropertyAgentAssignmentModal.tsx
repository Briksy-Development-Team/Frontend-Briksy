import { useEffect, useState } from "react";
import { ModalShell } from "../../../../modules/apps/component/ModalShell";
import axiosInstance from "../../../api/axiosInstance";

type Agent = {
  id: string;
  display_name?: string | null;
  designation?: string | null;
  status?: string | null;
  is_visible?: boolean;
  user?: { name?: string | null; email?: string | null } | null;
};

type Props = {
  propertyId: string;
  selectedAgents?: Agent[];
  onClose: () => void;
  onSaved: (agents: Agent[]) => void;
};

const labelFor = (agent: Agent) => agent.display_name || agent.user?.name || agent.user?.email || "Unnamed agent";

export default function PropertyAgentAssignmentModal({ propertyId, selectedAgents = [], onClose, onSaved }: Props) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selected, setSelected] = useState<string[]>(selectedAgents.map((agent) => agent.id));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void axiosInstance.get<{ data: Agent[] }>("/admin/agent-profiles", { params: { per_page: 100 } })
      .then((response) => {
        if (active) setAgents(response.data.data ?? []);
      })
      .catch(() => {
        if (active) setError("Unable to load agent profiles.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const response = await axiosInstance.put<{ data: Agent[] }>(`/admin/properties/${propertyId}/agents`, {
        agent_profile_ids: selected,
      });
      onSaved(response.data.data ?? []);
      onClose();
    } catch (reason: any) {
      setError(reason?.response?.data?.message ?? "Unable to update property agents.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title="Assign agents to property" onClose={onClose} onSubmit={() => void save()} isSubmitting={saving} submitLabel="Save assignments" dialogClassName="mw-650px">
      <p className="text-muted mb-5">Select the agents who should appear under Listed by for this property.</p>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? <div className="text-muted">Loading agent profiles…</div> : agents.length === 0 ? <div className="alert alert-light">No agent profiles are available for this organisation.</div> : (
        <div className="d-flex flex-column gap-3">
          {agents.map((agent) => (
            <label key={agent.id} className="border rounded p-3 d-flex align-items-center gap-3 cursor-pointer">
              <input type="checkbox" className="form-check-input" checked={selected.includes(agent.id)} onChange={() => setSelected((current) => current.includes(agent.id) ? current.filter((id) => id !== agent.id) : [...current, agent.id])} />
              <span className="flex-grow-1">
                <span className="fw-semibold d-block">{labelFor(agent)}</span>
                <span className="text-muted fs-7">{agent.designation || "Real estate agent"} · {agent.status || "draft"}</span>
              </span>
              {agent.is_visible && <span className="badge badge-light-success">Visible</span>}
            </label>
          ))}
        </div>
      )}
    </ModalShell>
  );
}
