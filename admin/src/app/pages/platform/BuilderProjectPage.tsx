import { buildApiParams } from "../../services/utils/buildApiParams";
import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import { useCallback, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import axiosInstance from "../../services/api/axiosInstance";
import { EntityList } from "../../modules/apps/shared_table/entity-list/EntityList";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { Content } from "../../../_metronic/layout/components/content";
import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage";
import { builderProjectConfig } from "../../services/features/builder_projects/builder_project.config";
import type { BuilderProject } from "../../services/features/builder_projects/builder_project.types";
import {
  BuilderProjectModal,
  type ProjectFormValues,
} from "../../services/features/builder_projects/component/BuilderProjectModal";
import { useEntityTable } from "../../modules/apps/shared_table/hooks/useEntityTable";
import { uploadMarketingReelsApi, deleteMarketingReelApi } from "../../services/features/marketing/marketingReels.api";
import { useAuth } from "../../modules/auth";

const apiErrorMessage = (reason: any, fallback: string) => {
  const response = reason?.response;
  const data = response?.data;
  const fieldErrors = Object.entries(data?.errors ?? {})
    .flatMap(([field, messages]) => (Array.isArray(messages) ? messages : [messages]).map((message) => `${field}: ${String(message)}`))
    .join(" ");
  // Laravel uses a generic `message` alongside the useful field-level
  // validation payload. Prefer the field errors so the user can fix the
  // actual invalid upload/field instead of only seeing "Validation failed.".
  return fieldErrors || data?.error || data?.message || (response?.status ? `${fallback} (HTTP ${response.status}).` : fallback);
};

export default function BuilderProjectPage() {
  const { entitlements } = useAuth();
  const location = useLocation();
  const isDetailPage = location.pathname.split("/").filter(Boolean).length > 2;
  const reviewMode = location.pathname.startsWith("/super-admin/");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [savingProject, setSavingProject] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState<BuilderProject | null>(null);
  const [data, setData] = useState<BuilderProject[]>([]);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const listRequest = useRef(0);
  const fetchProjects = useCallback(async (params?: any) => {
    const request = ++listRequest.current;
    setError(null);
    try {
      const response = await axiosInstance.get<{ data: { data: BuilderProject[]; total?: number }; meta?: { pagination?: { total: number } } }>(
        reviewMode ? "/super-admin/builder-projects" : "/admin/builder-projects",
        { params: reviewMode ? buildApiParams(params ?? {}) : params }
      );
      if (request !== listRequest.current) return;
      const payload: any = response.data.data;
      const items = Array.isArray(payload)
        ? payload
        : payload?.data ?? payload?.items ?? [];
      setData(items);
      setTotal(response.data.meta?.pagination?.total ?? payload?.total ?? items.length);
    } catch {
      if (request === listRequest.current) setError("Builder projects could not be loaded.");
    }
  }, [reviewMode]);

  const { params, handleParamsChange } = useEntityTable(fetchProjects);


  const saveProject = async (values: ProjectFormValues) => {
    setSavingProject(true);
    setError(null);
    setNotice(null);
    try {
      if (editingProject) {
        await axiosInstance.post(`/admin/builder-projects/${editingProject.id}`, toProjectFormData(values, true));
        if (values.marketing_reels.length) await uploadMarketingReelsApi("builder-project", editingProject.id, values.marketing_reels);
      } else {
        const response = await axiosInstance.post<{ data?: { id?: string } }>("/admin/builder-projects", toProjectFormData(values));
        const id = response.data?.data?.id;
        if (id && values.marketing_reels.length) await uploadMarketingReelsApi("builder-project", id, values.marketing_reels);
      }
      setShowProjectModal(false);
      setEditingProject(null);
      setRefreshKey((k) => k + 1);
      setNotice(editingProject
        ? "Project updated successfully. It will be reviewed again before publication."
        : "Project submitted successfully. It will be published after Super Admin review.");
      await fetchProjects(params);
    } catch (reason: any) {
      console.error("Builder project save failed", reason?.response?.data ?? reason);
      throw new Error(apiErrorMessage(reason, editingProject ? "Unable to update this project." : "Unable to add this project."));
    } finally {
      setSavingProject(false);
    }
  };

  const archiveProject = async (id: string, archived: boolean) => {
    if (!window.confirm(`${archived ? "Restore" : "Archive"} this builder project?`)) return;

    setError(null);
    setNotice(null);
    try {
      const basePath = reviewMode ? "/super-admin" : "/admin";
      await axiosInstance.patch(`${basePath}/builder-projects/${id}/${archived ? "restore" : "archive"}`);
      setNotice(`Project ${archived ? "restored" : "archived"} successfully.`);
      if (archived) {
        const { status: _archivedStatus, ...remainingFilters } = params.filters ?? {};
        handleParamsChange({ ...params, page: 1, filters: remainingFilters });
      } else {
        await fetchProjects(params);
      }
    } catch (reason: any) {
      setError(apiErrorMessage(reason, "Unable to update this project."));
    }
  };

  const deleteProjectMedia = async (mediaId: string) => {
    if (!window.confirm("Delete this project media?")) return;
    await axiosInstance.delete(`/media/${mediaId}`);
    setEditingProject((current) => current ? {
      ...current,
      images: current.images?.filter((media) => media.id !== mediaId),
      videos: current.videos?.filter((media) => media.id !== mediaId),
    } : current);
  };

  const deleteProjectReel = async (mediaId: string) => {
    await deleteMarketingReelApi(mediaId);
    setEditingProject((current) => current ? { ...current, shorts: current.shorts?.filter((media) => media.id !== mediaId) } : current);
  };

  const openProjectEditor = async (row: BuilderProject) => {
    setNotice(null);
    try {
      const response = await axiosInstance.get<{ data: BuilderProject }>(`/admin/builder-projects/${row.id}`);
      setEditingProject(response.data.data ?? row);
    } catch {
      setEditingProject(row);
    }
    setShowProjectModal(true);
  };

  const reviewProject = async (id: string, action: "approve" | "reject") => {
    const rejection_reason = action === "reject"
      ? window.prompt("Reason for rejecting this project:") ?? ""
      : undefined;
    if (action === "reject" && !rejection_reason?.trim()) return;

    setError(null);
    try {
      const response = await axiosInstance.patch("/super-admin/builder-projects/" + id + "/" + action, rejection_reason
        ? { rejection_reason }
        : undefined);
      setNotice(action === "approve" ? "Project approved and published." : "Project rejected.");
      setRefreshKey((k) => k + 1);
      await fetchProjects(params);
      return response.data?.data;
    } catch (reason: any) {
      setError(apiErrorMessage(reason, "Unable to update this project."));
    }
  };

  if (isDetailPage) {
    const detailActions = reviewMode ? [
      {
        label: "Approve & Publish",
        className: "text-success",
        onClick: (row: BuilderProject) => reviewProject(row.id, "approve"),
      },
      {
        label: "Reject",
        className: "text-danger",
        onClick: (row: BuilderProject) => reviewProject(row.id, "reject"),
      },
    ] : [
      {
        label: "Edit",
        permission: "project.update",
        onClick: (row: BuilderProject) => void openProjectEditor(row),
      },
      {
        label: "Archive",
        className: "text-warning",
        permission: "project.update",
        showIf: (row: BuilderProject) => row.status !== "Archived",
        onClick: (row: BuilderProject) => void archiveProject(row.id, false),
      },
      {
        label: "Restore",
        className: "text-success",
        permission: "project.update",
        showIf: (row: BuilderProject) => row.status === "Archived",
        onClick: (row: BuilderProject) => void archiveProject(row.id, true),
      },
    ];

    return (
      <>
        {error && <div className="alert alert-danger mx-4 mt-4 mb-0" role="alert">{error}</div>}
        {notice && <div className="alert alert-success mx-4 mt-4 mb-0" role="status">{notice}</div>}
        <GenericDetailPage rowActions={detailActions} refreshKey={refreshKey} />
        {showProjectModal && (
          <BuilderProjectModal
            initialValues={editingProject}
            isSubmitting={savingProject}
            onClose={() => {
              setShowProjectModal(false);
              setEditingProject(null);
            }}
            onSubmit={saveProject}
            onDeleteMedia={deleteProjectMedia}
            onDeleteReel={deleteProjectReel}
          />
        )}
      </>
    );
  }

  return (
    <Content>
      <PageHeader
        title={reviewMode ? "Builder Project Reviews" : "Builder Projects"}
        subtitle={reviewMode ? "Review projects submitted by builders" : "Manage and view residential and commercial developments"}
      />
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}
      {!reviewMode && <div className="alert alert-light-primary d-flex justify-content-between align-items-center mb-4"><span><strong>Project usage</strong> · {total} of {entitlements?.limits?.projects === null || entitlements?.limits?.projects === undefined ? "unlimited" : entitlements.limits.projects} used</span><span className="text-muted">Images: {entitlements?.limits?.images === null || entitlements?.limits?.images === undefined ? "unlimited" : entitlements.limits.images} · Videos: {entitlements?.limits?.videos === null || entitlements?.limits?.videos === undefined ? "unlimited" : entitlements.limits.videos} per project</span></div>}

      <EntityList
        listingSummary={reviewMode ? listingSummaries.projects : undefined}
        entityName="projects"
        data={data}
        total={total}
        params={params}
        onParamsChange={handleParamsChange}
        columns={builderProjectConfig.columns}
        filtersConfig={builderProjectConfig.filters}
        enableRowClick={!reviewMode}
        getRowLink={(row) => `${reviewMode ? "/super-admin" : "/admin"}/builder-projects/${row.id}`}
        storageKey="builderProjectsColumns"
        headerActions={reviewMode ? [] : [
          {
            label: "Add Project",
            permission: "project.create",
            onClick: () => {
              setNotice(null);
              setEditingProject(null);
              setShowProjectModal(true);
            },
          },
        ]}
        rowActions={reviewMode ? [
          {
            label: "Approve & Publish",
            className: "text-success",
            onClick: (row: BuilderProject) => void reviewProject(row.id, "approve"),
          },
          {
            label: "Reject",
            className: "text-danger",
            onClick: (row: BuilderProject) => void reviewProject(row.id, "reject"),
          },
        ] : [
          {
            label: "Edit",
            permission: "project.update",
            onClick: (row: BuilderProject) => void openProjectEditor(row),
          },
          {
            label: "Archive",
            className: "text-warning",
            permission: "project.update",
            showIf: (row: BuilderProject) => row.status !== "Archived",
            onClick: (row: BuilderProject) => void archiveProject(row.id, false),
          },
          {
            label: "Restore",
            className: "text-success",
            permission: "project.update",
            showIf: (row: BuilderProject) => row.status === "Archived",
            onClick: (row: BuilderProject) => void archiveProject(row.id, true),
          },
        ]}
      />

      {showProjectModal && (
        <BuilderProjectModal
          initialValues={editingProject}
          isSubmitting={savingProject}
          onClose={() => {
            setShowProjectModal(false);
            setEditingProject(null);
          }}
          onSubmit={saveProject}
          onDeleteMedia={deleteProjectMedia}
          onDeleteReel={deleteProjectReel}
        />
      )}
    </Content>
  );
}

const toProjectFormData = (payload: ProjectFormValues, methodOverride = false) => {
  const formData = new FormData();
  formData.append("name", payload.name);
  if (payload.project_type) formData.append("project_type", payload.project_type);
  if (payload.status) formData.append("status", payload.status);
  if (payload.location) formData.append("location", payload.location);
  if (payload.state) formData.append("state", payload.state);
  if (payload.postcode) formData.append("postcode", payload.postcode);
  if (payload.description) formData.append("description", payload.description);
  if (payload.latitude !== "" && payload.latitude !== null && payload.latitude !== undefined) formData.append("latitude", String(payload.latitude));
  if (payload.longitude !== "" && payload.longitude !== null && payload.longitude !== undefined) formData.append("longitude", String(payload.longitude));
  payload.images.forEach((file) => formData.append("images[]", file));
  payload.videos.forEach((file) => formData.append("videos[]", file));
  if (methodOverride) formData.append("_method", "PUT");
  return formData;
};
