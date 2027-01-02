import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { SummaryFilters, type SummaryCardItem } from "../../modules/apps/shared_table/entity-list/components/header/SummaryFilters";
import { EntityTable, type RowAction } from "../../modules/apps/shared_table/entity-list/table/EntityTable";
import type { Column, QueryParams } from "../../modules/apps/shared_table/entity-list/types";
import { ModalShell } from "../../modules/apps/component/ModalShell";
import axiosInstance from "../../services/api/axiosInstance";
import { getApiErrorMessage } from "../../utils/apiErrors";
import { useSlugAvailability } from "../../hooks/useSlugAvailability";

type Amenity = { id: string; group_id: string; name: string; slug: string; sort_order: number; is_active: boolean; value_type: "boolean" | "number" };
type Group = { id: string; name: string; slug: string; sort_order: number; is_active: boolean; features: Amenity[] };
type Envelope = { data: Group[] };
const blank = { group_id: "", name: "", slug: "", sort_order: 0, is_active: true, value_type: "boolean" as "boolean" | "number" };
const blankCategory = { name: "", slug: "", sort_order: 0, is_active: true };
const getAmenity = (row: Amenity) => ("original" in row ? (row as unknown as { original: Amenity }).original : row);
const noopParams: QueryParams = { page: 1, per_page: 25, search: "" };
const noopSetParams = () => {};

const PropertyAmenitiesPage = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string>("all");
  const [editing, setEditing] = useState<Amenity | null>(null);
  const [form, setForm] = useState(blank);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [categoryForm, setCategoryForm] = useState(blankCategory);
  const [categorySaving, setCategorySaving] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const { available: slugAvailable, checking: checkingSlug } = useSlugAvailability("property_amenity", form.slug, editing?.id);
  const { available: categorySlugAvailable, checking: checkingCategorySlug } = useSlugAvailability("property_amenity_category", categoryForm.slug, editingGroup?.id);

  const load = async () => {
    setLoading(true);
    try { const response = await axiosInstance.get<Envelope>("/super-admin/property-amenities"); setGroups(response.data.data ?? []); setError(null); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load property amenities."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const groupNames = useMemo(
    () => Object.fromEntries(groups.map((g) => [g.id, g.name])),
    [groups],
  );

  const activeGroup = useMemo(
    () => (activeGroupId === "all" ? null : groups.find((g) => g.id === activeGroupId) ?? null),
    [groups, activeGroupId],
  );

  const visibleAmenities = useMemo(
    () => (activeGroup ? activeGroup.features : groups.flatMap((g) => g.features)),
    [groups, activeGroup],
  );

  const summaryCards = useMemo<SummaryCardItem[]>(() => {
    const total = groups.reduce((sum, g) => sum + g.features.length, 0);
    return [
      {
        id: "all",
        label: "All amenities",
        count: total,
        dotColor: "#342511",
        active: activeGroupId === "all",
        onClick: () => setActiveGroupId("all"),
      },
      ...groups.map((group, idx) => ({
        id: group.id,
        label: group.name,
        count: group.features.length,
        dotColor: ["#1F7A4D", "#8A5A00", "#1D4ED8", "#7C3AED"][idx % 4],
        active: activeGroupId === group.id,
        onClick: () => setActiveGroupId(group.id),
      })),
    ];
  }, [groups, activeGroupId]);

  const amenityColumns = useMemo<Column<Amenity>[]>(() => [
    { Header: "Name", accessor: "name" },
    {
      Header: "Category",
      accessor: "group_id",
      Cell: ({ row }) => groupNames[getAmenity(row).group_id] ?? "—",
    },
    { Header: "Slug", accessor: "slug" },
    {
      Header: "Status",
      accessor: "is_active",
      Cell: ({ row }) => {
        const amenity = getAmenity(row);
        return (
          <span className={`badge ${amenity.is_active ? "badge-light-success" : "badge-light-secondary"}`}>
            {amenity.is_active ? "Active" : "Inactive"}
          </span>
        );
      },
    },
    { Header: "Order", accessor: "sort_order" },
  ], [groupNames]);

  const openCreate = (groupId = activeGroup?.id ?? groups[0]?.id ?? "") => { setEditing(null); setForm({ ...blank, group_id: groupId }); setOpen(true); };
  const openEdit = (amenity: Amenity) => { setEditing(amenity); setForm({ group_id: amenity.group_id, name: amenity.name, slug: amenity.slug, sort_order: amenity.sort_order, is_active: amenity.is_active, value_type: amenity.value_type ?? "boolean" }); setOpen(true); };
  const openCategory = (group?: Group) => { setEditingGroup(group ?? null); setCategoryForm(group ? { name: group.name, slug: group.slug, sort_order: group.sort_order, is_active: group.is_active } : blankCategory); setCategoryError(null); setCategoryOpen(true); };
  const saveCategory = async () => { setCategoryError(null); if (categorySlugAvailable === false) { setCategoryError("This slug is already taken."); return; } setCategorySaving(true); try { const payload = { ...categoryForm, sort_order: Number(categoryForm.sort_order) || 0 }; if (editingGroup) await axiosInstance.put(`/super-admin/property-amenity-groups/${editingGroup.id}`, payload); else await axiosInstance.post("/super-admin/property-amenity-groups", payload); setCategoryOpen(false); await load(); } catch (reason) { setCategoryError(getApiErrorMessage(reason)); } finally { setCategorySaving(false); } };
  const save = async () => { setFormError(null); if (slugAvailable === false) { setFormError("This slug is already taken."); return; } setSaving(true); try { const payload = { ...form, sort_order: Number(form.sort_order) || 0 }; if (editing) await axiosInstance.put(`/super-admin/property-amenities/${editing.id}`, payload); else await axiosInstance.post("/super-admin/property-amenities", payload); setOpen(false); await load(); } catch (reason) { setFormError(getApiErrorMessage(reason)); } finally { setSaving(false); } };
  const remove = async (amenity: Amenity) => { if (!window.confirm(`Delete or deactivate ${amenity.name}?`)) return; await axiosInstance.delete(`/super-admin/property-amenities/${amenity.id}`); await load(); };

  const amenityActions: RowAction<Amenity>[] = [
    { label: "Edit", onClick: openEdit },
    { label: "Delete", className: "text-danger", onClick: (amenity) => void remove(amenity) },
  ];

  return <Content>
    <PageHeader
      title="Property Amenities / Facilities"
      subtitle="Manage the active amenity options available to property teams."
      actions={[{ label: "Add amenity", onClick: () => openCreate() }]}
    />
    {!loading && groups.length > 0 && (
      <SummaryFilters cards={summaryCards} params={noopParams} onParamsChange={noopSetParams} />
    )}
    <div className="briksy-table-card">
      <div className="d-flex justify-content-between align-items-center px-6 py-4 border-bottom" style={{ borderColor: "var(--briksy-border)" }}>
        <h4 className="mb-0 fw-semibold">{activeGroup ? activeGroup.name : "All Amenities"}</h4>
        {activeGroup && (
          <button className="briksy-btn-secondary" type="button" style={{ height: 36 }} onClick={() => openCreate(activeGroup.id)}>
            Add to {activeGroup.name}
          </button>
        )}
      </div>
      {error && <div className="alert alert-danger m-6">{error}</div>}
      {loading ? (
        <div className="p-6 text-muted">Loading amenities...</div>
      ) : (
        <EntityTable<Amenity>
          data={visibleAmenities}
          columns={amenityColumns}
          rowActions={amenityActions}
          profileType="none"
          storageKey="property-amenities"
        />
      )}
    </div>
    {open && <ModalShell title={editing ? "Edit property amenity" : "Add property amenity"} onClose={() => setOpen(false)} onSubmit={save} closeOnSubmit={false} isSubmitting={saving} isValid={Boolean(form.group_id && form.name.trim())}>
      <div className="mb-5"><label className="form-label">Category</label><select className="form-select" value={form.group_id} onChange={(event) => setForm({ ...form, group_id: event.target.value })}>{groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}</select></div>
      <div className="mb-5"><label className="form-label">Name</label><input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
      <div className="row"><div className="col-md-6 mb-5"><label className="form-label">Slug <span className="text-muted">(optional)</span></label><input className={`form-control ${slugAvailable === false ? "is-invalid" : slugAvailable === true ? "is-valid" : ""}`} value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} />{checkingSlug && <div className="form-text">Checking slug...</div>}{slugAvailable === false && <div className="invalid-feedback d-block">This slug is already taken.</div>}{slugAvailable === true && <div className="text-success fs-7 mt-1">Slug is available.</div>}</div><div className="col-md-6 mb-5"><label className="form-label">Sort order</label><input type="number" min="0" className="form-control" value={form.sort_order} onChange={(event) => setForm({ ...form, sort_order: Number(event.target.value) })} /></div></div>
      <div className="mb-5"><label className="form-label">Input type</label><select className="form-select" value={form.value_type} onChange={(event) => setForm({ ...form, value_type: event.target.value as "boolean" | "number" })}><option value="boolean">Checkbox</option><option value="number">Quantity</option></select></div>
      <label className="form-check form-switch form-check-custom form-check-solid"><input className="form-check-input" type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} /><span className="form-check-label">Active</span></label>
    </ModalShell>}
  </Content>;
};

export default PropertyAmenitiesPage;
