import { useState } from "react";
import { ModalShell } from "../../modules/apps/component/ModalShell";
import { updateInquiryStatusApi } from "../../services/features/inquiries/inquiry.actions.api";

export const InquiryStatusModal = ({ inquiry, onClose, onUpdated }: { inquiry: any; onClose: () => void; onUpdated?: () => void }) => {
  const [status, setStatus] = useState(inquiry.status ?? "new");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await updateInquiryStatusApi(inquiry.id, status);
      onUpdated?.();
      onClose();
    } catch (reason: any) {
      setError(reason?.response?.data?.message ?? "Unable to update inquiry status.");
      throw reason;
    } finally {
      setSaving(false);
    }
  };
  return <ModalShell title="Update inquiry status" onClose={onClose} onSubmit={save} isSubmitting={saving}><label className="form-label">Status</label><select className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}>{["new", "contacted", "in_discussion", "checkout_sent", "payment_pending", "paid", "closed", "expired"].map((value) => <option key={value} value={value}>{value.replace(/_/g, " ")}</option>)}</select>{error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}</ModalShell>;
};
