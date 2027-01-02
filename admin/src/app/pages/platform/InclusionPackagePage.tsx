import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import { EntityList, type Column, type RowAction } from "../../modules/apps/shared_table/entity-list/EntityList";
import { useServerListing } from "../../modules/apps/shared_table/hooks/useServerListing";
import { ModalShell } from "../../modules/apps/component/ModalShell";
import axiosInstance from "../../services/api/axiosInstance";
import { useToast } from "../../services/ui/toast/useToast";
import { getApiErrorMessage } from "../../utils/apiErrors";

type Package = { id: string; name: string; type?: string | null; description?: string | null; price?: string | number | null; status?: string; organization_id?: string; organization?: { name?: string } | null };
type Form = { name: string; type: string; description: string; price: string; organization_id: string };
const empty: Form = { name: "", type: "", description: "", price: "", organization_id: "" };

export default function InclusionPackagePage() {
  const reviewMode = useLocation().pathname.startsWith("/super-admin/");
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const endpoint = reviewMode ? "/super-admin/inclusion-packages" : "/admin/inclusion-packages";
  const { rows, total, params, handleParamsChange, reload } = useServerListing<Package>(endpoint);
  const [editing, setEditing] = useState<Package | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (key: keyof Form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const start = (item?: Package) => { setEditing(item ?? null); setForm(item ? { name: item.name, type: item.type ?? "", description: item.description ?? "", price: String(item.price ?? ""), organization_id: item.organization_id ?? "" } : empty); setError(null); setOpen(true); };
  useEffect(() => {
    const requestedId = searchParams.get("edit");
    const target = requestedId ? rows.find((item) => item.id === requestedId) : null;
    if (target && !open) start(target);
  }, [rows, searchParams, open]);
  const closeModal = () => {
    setOpen(false);
    setEditing(null);
    if (searchParams.has("edit")) {
      const next = new URLSearchParams(searchParams);
      next.delete("edit");
      setSearchParams(next, { replace: true });
    }
  };
  const save = async () => { setSaving(true); setError(null); try { const payload = { ...form, price: form.price ? Number(form.price) : null }; if (editing) await axiosInstance.put(`${endpoint}/${editing.id}`, payload); else await axiosInstance.post(endpoint, payload); closeModal(); toast.success(`Inclusion package ${editing ? "updated" : "added"}.`); await reload(); } finally { setSaving(false); } };
  const toggle = async (item: Package) => { try { await axiosInstance.patch(`${endpoint}/${item.id}/archive`); toast.success(`Inclusion package ${item.status === "archived" ? "restored" : "archived"}.`); await reload(); } catch (reason) { setError(getApiErrorMessage(reason)); } };
  const columns = useMemo<Column<Package>[]>(() => [{ Header: "Package", accessor: "name" }, ...(reviewMode ? [{ Header: "Builder", accessor: "organization", Cell: ({ row }: { row: Package }) => row.organization?.name || "—" } as Column<Package>] : []), { Header: "Type", accessor: "type" }, { Header: "Price", accessor: "price", Cell: ({ value }: { value: unknown }) => value ? `$${Number(value).toLocaleString()} AUD` : "Included / contact builder" }, { Header: "Status", accessor: "status" }], [reviewMode]);
  const actions: RowAction<Package>[] = [
    { label: "Edit", onClick: start },
    {
      label: "Archive",
      className: "text-warning",
      showIf: (item) => String(item.status ?? "").toLowerCase() !== "archived",
      onClick: (item) => void toggle(item),
    },
    {
      label: "Restore",
      className: "text-success",
      showIf: (item) => String(item.status ?? "").toLowerCase() === "archived",
      onClick: (item) => void toggle(item),
    },
  ];
  return <Content>{error && <div className="alert alert-danger">{error}</div>}<EntityList title="Inclusion & Upgrade Packages" subtitle={reviewMode ? "Manage inclusion packages across builder organisations." : "Create reusable standard inclusions and upgrades for Home Designs."} entityName="packages" profileType="none" data={rows} total={total} params={params} onParamsChange={handleParamsChange} columns={columns} rowActions={actions} enableRowClick getRowLink={(item) => `${reviewMode ? "/super-admin" : "/admin"}/inclusion-packages/${item.id}`} headerActions={[{ label: "Add Package", permission: "project.create", onClick: () => start() }]} />{open && <ModalShell title={editing ? "Edit Inclusion Package" : "Add Inclusion Package"} onClose={closeModal} onSubmit={save} isSubmitting={saving} submitLabel={editing ? "Update" : "Save"} isValid={Boolean(form.name.trim() && (!reviewMode || form.organization_id.trim()))}><div className="row g-4">{reviewMode && <div className="col-12"><label className="form-label required">Builder organisation ID</label><input className="form-control form-control-solid" placeholder="UUID of the builder organisation" value={form.organization_id} onChange={(event) => set("organization_id", event.target.value)} /></div>}<div className="col-md-6"><label className="form-label required">Name</label><input className="form-control form-control-solid" value={form.name} onChange={(event) => set("name", event.target.value)} /></div><div className="col-md-6"><label className="form-label">Type</label><input className="form-control form-control-solid" placeholder="Energy efficiency, Kitchen upgrade" value={form.type} onChange={(event) => set("type", event.target.value)} /></div><div className="col-md-6"><label className="form-label">Price (AUD)</label><input type="number" min="0" step="0.01" className="form-control form-control-solid" value={form.price} onChange={(event) => set("price", event.target.value)} /></div><div className="col-12"><label className="form-label">Description</label><textarea rows={4} className="form-control form-control-solid" value={form.description} onChange={(event) => set("description", event.target.value)} /></div></div></ModalShell>}</Content>;
}
