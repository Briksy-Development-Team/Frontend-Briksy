import { useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { EntityList, type Column, type RowAction } from "../../modules/apps/shared_table/entity-list/EntityList";
import { useServerListing } from "../../modules/apps/shared_table/hooks/useServerListing";
import axiosInstance from "../../services/api/axiosInstance";
import { getApiErrorMessage } from "../../utils/apiErrors";

type ApprovalEvent = {
  id: string;
  action?: string | null;
  from_status?: string | null;
  to_status?: string | null;
  reason?: string | null;
  created_at?: string | null;
  user?: { display_name?: string | null; name?: string | null; email?: string | null } | null;
};

type Profile = {
  id: string;
  tagline?: string | null;
  verification_status?: string;
  is_published?: boolean;
  organization?: { name?: string } | null;
  approvalEvents?: ApprovalEvent[];
};

export default function BuilderProfileReviewPage() {
  const { rows, total, params, handleParamsChange, reload } = useServerListing<Profile>("/super-admin/builder-profiles");
  const [error, setError] = useState<string | null>(null);
  const [historyProfile, setHistoryProfile] = useState<Profile | null>(null);
  const review = async (profile: Profile, action: "approve" | "reject") => {
    try {
      const rejection_reason = action === "reject" ? window.prompt("Reason for rejecting this builder profile:") ?? "" : undefined;
      if (action === "reject" && !(rejection_reason ?? "").trim()) return;
      await axiosInstance.patch(`/super-admin/builder-profiles/${profile.id}/${action}`, rejection_reason ? { rejection_reason } : undefined);
      await reload();
    } catch (reason) { setError(getApiErrorMessage(reason)); }
  };
  const columns = useMemo<Column<Profile>[]>(() => [
    { Header: "Builder", accessor: "organization", Cell: ({ row }: { row: Profile }) => row.organization?.name || "—" },
    { Header: "Tagline", accessor: "tagline" },
    { Header: "Status", accessor: "verification_status", Cell: ({ value }: { value: unknown }) => <span className="badge badge-light-primary text-capitalize">{String(value || "unverified")}</span> },
    { Header: "Published", accessor: "is_published", Cell: ({ value }: { value: unknown }) => value ? "Yes" : "No" },
  ], []);
  const actions: RowAction<Profile>[] = [
    { label: "View approval history", onClick: (profile) => setHistoryProfile(profile) },
    { label: "Approve & Publish", className: "text-success", onClick: (profile) => void review(profile, "approve") },
    { label: "Reject", className: "text-danger", onClick: (profile) => void review(profile, "reject") },
  ];
  const history = historyProfile?.approvalEvents ?? [];
  return <Content>
    {error && <div className="alert alert-danger">{error}</div>}
    <EntityList title="Builder Profile Reviews" subtitle="Approve public builder storefront content before publication." entityName="builder profiles" profileType="none" data={rows} total={total} params={params} onParamsChange={handleParamsChange} columns={columns} rowActions={actions} />
    {historyProfile && <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,0.6)" }} role="dialog" aria-modal="true" onClick={() => setHistoryProfile(null)}>
      <div className="modal-dialog modal-dialog-centered mw-700px" onClick={(event) => event.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header">
            <h2 className="fw-bolder mb-0">Approval history</h2>
            <button type="button" className="btn btn-sm p-0 border-0 bg-transparent" style={{ width: 32, height: 32, color: "#172033", fontSize: 28, lineHeight: 1 }} aria-label="Close approval history" onClick={() => setHistoryProfile(null)}><span aria-hidden="true">×</span></button>
          </div>
          <div className="modal-body scroll-y" style={{ maxHeight: "65vh" }}>
            <div className="text-muted mb-5">{historyProfile.organization?.name || "Builder profile"}</div>
            {history.length === 0 ? <div className="text-muted">No approval decisions have been recorded.</div> : <div className="timeline">
              {history.map((event) => <div className="border rounded p-4 mb-3" key={event.id}>
                <div className="d-flex justify-content-between gap-3 flex-wrap">
                  <strong className="text-capitalize">{(event.action || "updated").replace(/_/g, " ")}</strong>
                  <span className="text-muted">{event.created_at ? new Date(event.created_at).toLocaleString("en-AU") : "—"}</span>
                </div>
                <div className="text-muted mt-2">{event.from_status || "—"} → {event.to_status || "—"}</div>
                <div className="mt-2">By: {event.user?.display_name || event.user?.name || event.user?.email || "System"}</div>
                {event.reason && <div className="mt-2"><span className="fw-semibold">Reason:</span> {event.reason}</div>}
              </div>)}
            </div>}
          </div>
          <div className="modal-footer"><button type="button" className="btn btn-light" onClick={() => setHistoryProfile(null)}>Close</button></div>
        </div>
      </div>
    </div>}
  </Content>;
}
