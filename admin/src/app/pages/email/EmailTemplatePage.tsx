import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import Pagination from "../../modules/apps/shared_table/entity-list/components/Pagination";
import { SummaryFilters } from "../../modules/apps/shared_table/entity-list/components/header/SummaryFilters";
import { useListingSummary } from "../../modules/apps/shared_table/hooks/useListingSummary";
import { useServerListing } from "../../modules/apps/shared_table/hooks/useServerListing";
import { listingSummaries } from "../../modules/apps/shared_table/listingSummaries";
import "../../modules/apps/shared_table/entity-list/EntityList.css";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { KTCard, KTIcon } from "../../../_metronic/helpers";
import { ModalShell } from "../../modules/apps/component/ModalShell";
import { DeleteConfirmModal } from "../../modules/apps/component/DeleteConfirmModal";
import { useRoleAccess } from "../../modules/auth";
import { getAuth } from "../../modules/auth/core/AuthHelpers";
import type { EmailTemplate, EmailTemplateFormValues } from "../../services/features/email_template/email-template.types";
import {
  createEmailTemplateApi,
  deleteEmailTemplateApi,
  fetchEmailTemplatesApi,
  previewEmailTemplateApi,
  sendTestEmailTemplateApi,
  updateEmailTemplateApi,
} from "../../services/features/email_template/email-template.api";
import { getApiErrorMessage } from "../../utils/apiErrors";
import { useSlugAvailability } from "../../hooks/useSlugAvailability";

const emptyForm: EmailTemplateFormValues = {
  key: "",
  slug: "",
  name: "",
  subject: "",
  body: "",
  variables: [],
  status: "active",
  is_active: true,
  module: "",
  event_key: "",
};

const EmailTemplatePage = () => {
  const { isSuperAdmin } = useRoleAccess();
  const scope = isSuperAdmin ? "super-admin" : "admin";
  const auth = getAuth();
  const abilities = auth?.abilities ?? [];
  const canCreate = abilities.includes("email_template.create");
  const canUpdate = abilities.includes("email_template.update");
  const canDelete = abilities.includes("email_template.delete");
  const [adminItems, setItems] = useState<EmailTemplate[]>([]);
  const [adminLoading, setLoading] = useState(true);
  const [adminError, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<EmailTemplate | null>(null);
  const [deleting, setDeleting] = useState<EmailTemplate | null>(null);
  const [previewItem, setPreviewItem] = useState<EmailTemplate | null>(null);
  const [previewJson, setPreviewJson] = useState("{\"name\":\"Jane\",\"order_number\":\"ORD-001\"}");
  const [previewResult, setPreviewResult] = useState<{ subject?: string; body?: string } | null>(null);
  const [sendTestItem, setSendTestItem] = useState<EmailTemplate | null>(null);
  const [sendTestEmail, setSendTestEmail] = useState("");
  const [sendTestVariables, setSendTestVariables] = useState("{\"name\":\"Jane\"}");
  const [sendTestMessage, setSendTestMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [sendTestLoading, setSendTestLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<EmailTemplateFormValues>(emptyForm);
  const { available: slugAvailable, checking: checkingSlug } = useSlugAvailability("email_template", form.slug ?? form.key ?? "", editing?.id, isSuperAdmin ? "/super-admin" : "/admin");

  const summary = isSuperAdmin ? listingSummaries.emailTemplates : undefined;
  const server = useServerListing<EmailTemplate>(summary?.endpoint, { sort: "created_at", direction: "desc" });
  const items = isSuperAdmin ? server.rows : adminItems;
  const loading = isSuperAdmin ? server.loading : adminLoading;
  const error = isSuperAdmin ? server.error : adminError;
  const summaryCards = useListingSummary(summary, server.params, items, "templates");

  useEffect(() => {
    if (isSuperAdmin) return;
    let active = true;
    setLoading(true);
    fetchEmailTemplatesApi(scope)
      .then((data) => {
        if (active) {
          setItems(data);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load email templates");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isSuperAdmin, scope]);

  const title = useMemo(() => "Email Templates", []);

  const submit = async () => {
    setFormError(null);
    if (slugAvailable === false) { setFormError("This slug is already taken."); return; }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        key: form.key || form.slug || "",
        slug: form.slug || form.key || "",
        variables: Array.isArray(form.variables) ? form.variables : [],
        is_active: form.is_active ?? form.status === "active",
      };
      const saved = editing
        ? await updateEmailTemplateApi(scope, editing.id, payload)
        : await createEmailTemplateApi(scope, payload);
      if (isSuperAdmin) server.reload();
      else setItems((current) => {
        const idx = current.findIndex((item) => item.id === saved.id);
        if (idx === -1) {
          return [saved, ...current];
        }
        const next = [...current];
        next[idx] = saved;
        return next;
      });
      setEditing(null);
      setIsModalOpen(false);
      setForm(emptyForm);
    } catch (reason) { setFormError(getApiErrorMessage(reason)); } finally {
      setSubmitting(false);
    }
  };

  const preview = async () => {
    if (!previewItem) {
      return;
    }

    setPreviewLoading(true);
    try {
      const variables = JSON.parse(previewJson || "{}");
      const result = await previewEmailTemplateApi(scope, previewItem.id, { variables });
      setPreviewResult(result);
    } catch (error) {
      setPreviewResult({ subject: error instanceof Error ? error.message : "Invalid preview JSON" });
    } finally {
      setPreviewLoading(false);
    }
  };

  const sendTest = async () => {
    if (!sendTestItem || !sendTestEmail.trim()) {
      return;
    }

    setSendTestLoading(true);
    try {
      const variables = JSON.parse(sendTestVariables || "{}");
      const result = await sendTestEmailTemplateApi(scope, sendTestItem.id, {
        email: sendTestEmail.trim(),
        variables,
      });
      setSendTestMessage(`Test email sent to ${result.email}.`);
    } catch (error) {
      setSendTestMessage(error instanceof Error ? error.message : "Failed to send test email.");
    } finally {
      setSendTestLoading(false);
    }
  };

  const remove = async () => {
    if (!deleting) {
      return;
    }

    await deleteEmailTemplateApi(scope, deleting.id);
    if (isSuperAdmin) server.reload();
    else setItems((current) => current.filter((item) => item.id !== deleting.id));
    setDeleting(null);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const openEdit = (item: EmailTemplate) => {
    setEditing(item);
    setForm({
      key: item.key ?? item.slug ?? "",
      slug: item.slug ?? item.key ?? "",
      name: item.name,
      subject: item.subject,
      body: item.body,
      variables: item.variables ?? [],
      status: item.status ?? (item.is_active ? "active" : "inactive"),
      is_active: item.is_active ?? item.status === "active",
      module: item.module ?? "",
      event_key: item.event_key ?? "",
    });
    setIsModalOpen(true);
  };

  const openSendTest = (item: EmailTemplate) => {
    setSendTestItem(item);
    setSendTestEmail("");
    setSendTestVariables(JSON.stringify({ name: "Jane" }, null, 2));
    setSendTestMessage(null);
  };

  return (
    <Content>
      <PageHeader title={title} subtitle="Manage automated emails and preview rendered messages." />

      <KTCard>
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-5">
            <div>
              <h3 className="fw-bold mb-1">{title}</h3>
              {!isSuperAdmin && <div className="text-muted">{items.length} templates configured</div>}
            </div>
            <button className="btn btn-primary" onClick={openCreate} disabled={!canCreate}>
              <KTIcon iconName="plus" className="fs-2 me-2" />
              Add Template
            </button>
          </div>

          {summaryCards && (
            <SummaryFilters cards={summaryCards} params={server.params} onParamsChange={server.handleParamsChange} />
          )}

          {loading && <div className="alert alert-light">Loading templates...</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          {!loading && !error && items.length === 0 && (
            <div className="alert alert-info">No templates found.</div>
          )}

          <div className="row g-5">
            {items.map((item) => (
              <div className="col-xl-4 col-md-6" key={item.id}>
                <div className="card h-100 border">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between mb-3">
                      <span className={`badge badge-light-${(item.is_active ?? item.status === "active") ? "success" : "danger"}`}>
                        {(item.is_active ?? item.status === "active") ? "active" : "inactive"}
                      </span>
                      <div className="d-flex gap-2">
                        <button className="btn btn-icon btn-sm btn-light" onClick={() => setPreviewItem(item)}>
                          <KTIcon iconName="eye" className="fs-4" />
                        </button>
                        <button className="btn btn-icon btn-sm btn-light-warning" onClick={() => openSendTest(item)} disabled={!canUpdate}>
                          <KTIcon iconName="send" className="fs-4" />
                        </button>
                        <button className="btn btn-icon btn-sm btn-light-primary" onClick={() => openEdit(item)} disabled={!canUpdate}>
                          <KTIcon iconName="pencil" className="fs-4" />
                        </button>
                        <button className="btn btn-icon btn-sm btn-light-danger" onClick={() => setDeleting(item)} disabled={!canDelete}>
                          <KTIcon iconName="trash" className="fs-4" />
                        </button>
                      </div>
                    </div>
                    <h4 className="fw-bold mb-2">{item.name}</h4>
                    <div className="text-muted fs-7 mb-2">{item.slug ?? item.key}</div>
                    <div className="fw-semibold mb-3">{item.subject}</div>
                    <div className="text-muted fs-7 flex-grow-1" style={{ whiteSpace: "pre-wrap" }}>
                      {item.body}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {isSuperAdmin && (
            <Pagination
              page={server.params.page}
              per_page={server.params.per_page}
              total={server.total}
              maxPageSize={100}
              entityName="templates"
              onChange={(page) => server.handleParamsChange({ ...server.params, page })}
              onPageSizeChange={(per_page) => server.handleParamsChange({ ...server.params, per_page, page: 1 })}
            />
          )}
        </div>
      </KTCard>

      {isModalOpen && (
        <ModalShell
          title={editing ? "Edit Email Template" : "Add Email Template"}
          onClose={() => {
            setFormError(null);
            setEditing(null);
            setForm(emptyForm);
            setIsModalOpen(false);
          }}
          onSubmit={submit}
          isSubmitting={submitting}
          submitLabel={editing ? "Update" : "Create"}
          isValid={(
            (form.slug ?? form.key).trim().length > 0 &&
            form.name.trim().length > 0 &&
            form.subject.trim().length > 0 &&
            form.body.trim().length > 0 && slugAvailable !== false
          )}
        >
          {formError && <div className="alert alert-danger py-3">{formError}</div>}
          <div className="fv-row mb-4">
            <label className="form-label required">Slug / Key</label>
            <input className={`form-control form-control-solid ${slugAvailable === false ? "is-invalid" : slugAvailable === true ? "is-valid" : ""}`} value={form.slug ?? form.key} onChange={(e) => setForm((current) => ({ ...current, slug: e.target.value, key: e.target.value }))} />
            {checkingSlug && <div className="form-text">Checking slug...</div>}{slugAvailable === false && <div className="invalid-feedback d-block">This slug is already taken.</div>}{slugAvailable === true && <div className="text-success fs-7 mt-1">Slug is available.</div>}
          </div>
          <div className="fv-row mb-4">
            <label className="form-label required">Name</label>
            <input className="form-control form-control-solid" value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))} />
          </div>
          <div className="fv-row mb-4">
            <label className="form-label">Module</label>
            <input className="form-control form-control-solid" value={form.module ?? ""} onChange={(e) => setForm((current) => ({ ...current, module: e.target.value }))} />
          </div>
          <div className="fv-row mb-4">
            <label className="form-label">Event Key</label>
            <input className="form-control form-control-solid" value={form.event_key ?? ""} onChange={(e) => setForm((current) => ({ ...current, event_key: e.target.value }))} />
          </div>
          <div className="fv-row mb-4">
            <label className="form-label required">Subject</label>
            <input className="form-control form-control-solid" value={form.subject} onChange={(e) => setForm((current) => ({ ...current, subject: e.target.value }))} />
          </div>
          <div className="fv-row mb-4">
            <label className="form-label required">Body</label>
            <textarea className="form-control form-control-solid" rows={8} value={form.body} onChange={(e) => setForm((current) => ({ ...current, body: e.target.value }))} />
          </div>
          <div className="fv-row mb-4">
            <label className="form-label">Variables</label>
            <input
              className="form-control form-control-solid"
              value={form.variables.join(", ")}
              onChange={(e) => setForm((current) => ({ ...current, variables: e.target.value.split(",").map((value) => value.trim()).filter(Boolean) }))}
            />
          </div>
          <div className="fv-row mb-4">
            <label className="form-check form-check-custom form-check-solid form-switch d-flex align-items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="form-check-input"
                checked={form.is_active ?? form.status === "active"}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    is_active: e.target.checked,
                    status: e.target.checked ? "active" : "inactive",
                  }))
                }
              />
              <span className="fw-bold fs-6">Active</span>
            </label>
          </div>
          <div className="alert alert-light border border-dashed">
            <div className="fw-bold mb-2">Available placeholders</div>
            <div className="d-flex flex-wrap gap-2">
              {["{{company_name}}", "{{user_name}}", "{{plan_name}}", "{{amount}}", "{{billing_cycle}}", "{{renewal_date}}", "{{app_name}}"].map((placeholder) => (
                <span key={placeholder} className="badge badge-light-primary">
                  {placeholder}
                </span>
              ))}
            </div>
          </div>
        </ModalShell>
      )}

      {previewItem && (
        <ModalShell
          title={`Preview: ${previewItem.name}`}
          onClose={() => {
            setPreviewItem(null);
            setPreviewResult(null);
          }}
          onSubmit={preview}
          isSubmitting={previewLoading}
          submitLabel="Render Preview"
          isValid={true}
        >
          <div className="fv-row mb-4">
            <label className="form-label">Variables JSON</label>
            <textarea className="form-control form-control-solid" rows={6} value={previewJson} onChange={(e) => setPreviewJson(e.target.value)} />
          </div>
          {previewResult && (
            <div className="alert alert-light">
              <div className="fw-bold mb-2">{previewResult.subject}</div>
              <div style={{ whiteSpace: "pre-wrap" }}>{previewResult.body}</div>
            </div>
          )}
        </ModalShell>
      )}

      {sendTestItem && (
        <ModalShell
          title={`Send Test: ${sendTestItem.name}`}
          onClose={() => {
            setSendTestItem(null);
            setSendTestMessage(null);
          }}
          onSubmit={sendTest}
          isSubmitting={sendTestLoading}
          submitLabel="Send Test Email"
          isValid={sendTestEmail.trim().length > 0}
        >
          <div className="fv-row mb-4">
            <label className="form-label required">Recipient Email</label>
            <input
              className="form-control form-control-solid"
              type="email"
              value={sendTestEmail}
              onChange={(e) => setSendTestEmail(e.target.value)}
            />
          </div>
          <div className="fv-row mb-4">
            <label className="form-label">Variables JSON</label>
            <textarea
              className="form-control form-control-solid"
              rows={6}
              value={sendTestVariables}
              onChange={(e) => setSendTestVariables(e.target.value)}
            />
          </div>
          {sendTestMessage && <div className="alert alert-info">{sendTestMessage}</div>}
          <div className="alert alert-light border border-dashed">
            <div className="fw-bold mb-2">Available placeholders</div>
            <div className="d-flex flex-wrap gap-2">
              {["{{company_name}}", "{{user_name}}", "{{plan_name}}", "{{amount}}", "{{billing_cycle}}", "{{renewal_date}}", "{{app_name}}"].map((placeholder) => (
                <span key={placeholder} className="badge badge-light-primary">
                  {placeholder}
                </span>
              ))}
            </div>
          </div>
        </ModalShell>
      )}

      {deleting && (
        <DeleteConfirmModal
          title="Delete Email Template"
          message={`Delete ${deleting.name}?`}
          onClose={() => setDeleting(null)}
          onConfirm={remove}
        />
      )}
    </Content>
  );
};

export default EmailTemplatePage;
