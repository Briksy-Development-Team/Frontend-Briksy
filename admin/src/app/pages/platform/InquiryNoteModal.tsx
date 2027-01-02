import { useState } from "react";
import { ModalShell } from "../../modules/apps/component/ModalShell";
import { addInquiryNoteApi, type InquiryNote } from "../../services/features/inquiries/inquiry.notes.api";

type Props = { inquiry: any; onClose: () => void; onAdded: (note: InquiryNote) => void };

export const InquiryNoteModal = ({ inquiry, onClose, onAdded }: Props) => {
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const notes = Array.isArray(inquiry.notes) ? inquiry.notes : [];

  const save = async () => {
    if (!body.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const note = await addInquiryNoteApi(inquiry.id, body.trim());
      onAdded(note);
      setBody("");
      onClose();
    } catch (reason: any) {
      setError(reason?.message ?? "Unable to add enquiry note.");
    } finally {
      setSaving(false);
    }
  };

  return <ModalShell title={`Notes · ${inquiry.subject || "Enquiry"}`} onClose={onClose} onSubmit={save} closeOnSubmit={false} isSubmitting={saving} submitLabel="Add note" isValid={Boolean(body.trim())}>
    {error && <div className="alert alert-danger">{error}</div>}
    <label className="form-label">Add a follow-up note</label>
    <textarea className="form-control form-control-solid" rows={4} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Record the next action, call details, or follow-up reminder..." />
    <div className="mt-5"><div className="form-label">Note history</div>{notes.length === 0 ? <div className="text-muted">No notes yet.</div> : notes.map((note: InquiryNote) => <div className="border rounded p-3 mb-2" key={note.id}><div style={{ whiteSpace: "pre-wrap" }}>{note.body}</div><div className="text-muted fs-7 mt-2">{note.user || "Admin"}{note.created_at ? ` · ${new Date(note.created_at).toLocaleString("en-AU")}` : ""}</div></div>)}</div>
  </ModalShell>;
};
