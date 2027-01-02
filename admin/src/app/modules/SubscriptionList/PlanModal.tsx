import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { ModalShell, ModalSection } from "../apps/component/ModalShell";
import { KTIcon } from "../../../_metronic/helpers";
import type { PermissionGroup } from "../../services/features/permissions/permission.types";
import type { Addon } from "../../services/features/billing/billing.types";
import {
  DEFAULT_FEATURES,
  type PlanFamily,
  type Plan,
  type PlanFeature,
  type PlanFormValues,
} from "../../services/features/subscriptions/plan.types";

type Props = {
  initialValues?: Plan | null;
  onClose: () => void;
  onSubmit: (values: PlanFormValues) => void;
  isSubmitting?: boolean;
  permissionGroups?: PermissionGroup[];
  availableAddons?: Addon[];
  defaultFamily?: PlanFamily;
};

const mediaFeatureNames = (family: PlanFamily) =>
  family === "trades_professional"
    ? ["Portfolio Photos", "Portfolio Videos"]
    : family === "property_owner"
      ? ["Property Images", "Property Videos"]
      : family === "builders"
        ? ["Images", "Videos"]
      : [];

const defaultFeatureList = (family: PlanFamily): PlanFeature[] =>
  DEFAULT_FEATURES
    .filter((feature) => !feature.name.includes("Images") && !feature.name.includes("Videos") && !feature.name.includes("Photos") && feature.name !== "Reels")
    .concat(DEFAULT_FEATURES.filter((feature) => mediaFeatureNames(family).includes(feature.name) || feature.name === "Reels"))
    .map((feature) => ({
    name: feature.name,
    enabled: false,
    value: feature.numeric ? 0 : undefined,
  }));

const normalizeFeatureList = (features: PlanFeature[] | undefined, family: PlanFamily) => {
  if (!features?.length) {
    return defaultFeatureList(family);
  }

  // Keep the last occurrence so legacy duplicate feature rows preserve the
  // value shown and edited by the plan administrator.
  const normalized = features.reduce<PlanFeature[]>((result, feature) => {
    const next = {
      name: feature.name,
      enabled: feature.enabled,
      value: feature.value ?? undefined,
    };
    const existingIndex = result.findIndex(
      (item) => item.name.toLowerCase() === next.name.toLowerCase(),
    );
    if (existingIndex >= 0) result.splice(existingIndex, 1);
    result.push(next);
    return result;
  }, []);

  const existing = new Set(normalized.map((feature) => feature.name.toLowerCase()));
  const familyFeatures = family === "builders"
    ? ["Properties", "Home Designs", "Projects"]
    : [];
  [...familyFeatures, ...mediaFeatureNames(family), "Reels"].forEach((name) => {
    if (!existing.has(name.toLowerCase())) {
      const numeric = DEFAULT_FEATURES.find((feature) => feature.name.toLowerCase() === name.toLowerCase())?.numeric;
      normalized.push({ name, enabled: false, ...(numeric ? { value: 0 } : {}) });
    }
  });

  return normalized;
};

const featureDisplayName = (name: string) => {
  if (["Property Images", "Portfolio Photos", "Images"].includes(name)) return "Images Limit";
  if (["Property Videos", "Portfolio Videos", "Videos"].includes(name)) return "Videos Limit";
  return name;
};

const PlanModal = ({
  initialValues,
  onClose,
  onSubmit,
  isSubmitting,
  permissionGroups = [],
  availableAddons = [],
  defaultFamily = "property_owner",
}: Props) => {
  const isEdit = !!initialValues;

  const [form, setForm] = useState<PlanFormValues>({
    plan_family: defaultFamily,
    name: "",
    description: "",
    price: 0,
    monthly_price: null,
    yearly_price: null,
    currency: "AUD",
    billing_enabled: true,
    show_price: true,
    is_private: false,
    trial_days: null,
    propertyLimit: 0,
    popular: false,
    features: defaultFeatureList(defaultFamily),
    permissions: [],
    addon_ids: [],
  });

  const [newFeatureName, setNewFeatureName] = useState("");
  const [newFeatureNumeric, setNewFeatureNumeric] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editNumeric, setEditNumeric] = useState(false);
  const [touched, setTouched] = useState({ name: false, price: false, propertyLimit: false, features: false });
  const [permissionSearch, setPermissionSearch] = useState("");

  useEffect(() => {
    if (!initialValues) {
      setPermissionSearch("");
      setForm((current) => ({
        ...current,
        plan_family: defaultFamily,
      }));
      return;
    }

    setForm({
      plan_family: initialValues.plan_family ?? defaultFamily,
      name: initialValues.name,
      description: initialValues.description ?? "",
      price: initialValues.price,
      monthly_price: initialValues.monthly_price ?? null,
      yearly_price: initialValues.yearly_price ?? null,
      currency: initialValues.currency ?? "AUD",
      billing_enabled: initialValues.billing_enabled ?? true,
      show_price: initialValues.show_price ?? true,
      is_private: initialValues.is_private ?? false,
      trial_days: initialValues.trial_days ?? null,
      propertyLimit: initialValues.propertyLimit ?? 0,
      popular: initialValues.popular,
      features: normalizeFeatureList(initialValues.features, initialValues.plan_family ?? defaultFamily),
      permissions: initialValues.permissions ?? [],
      addon_ids: initialValues.addons?.map((addon) => addon.id) ?? [],
    });
    setPermissionSearch("");
  }, [defaultFamily, initialValues]);

  const isValid = useMemo(
    () =>
      form.plan_family.length > 0 &&
      form.name.trim().length > 0 &&
      form.price >= 0 &&
      form.propertyLimit >= 0 &&
      form.features.every((feature) => feature.value === undefined || feature.value === null || (Number.isInteger(feature.value) && feature.value >= 0)),
    [form.features, form.name, form.plan_family, form.price, form.propertyLimit],
  );

  const filteredPermissionGroups = useMemo(() => {
    const query = permissionSearch.trim().toLowerCase();

    if (!query) {
      return permissionGroups;
    }

    return permissionGroups
      .map((group) => ({
        ...group,
        permissions: group.permissions.filter((permission) => {
          const haystack = [
            group.module,
            permission.name,
            permission.display_name ?? "",
            permission.action,
          ]
            .join(" ")
            .toLowerCase();

          return haystack.includes(query);
        }),
      }))
      .filter((group) => group.permissions.length > 0);
  }, [permissionGroups, permissionSearch]);

  const selectedPermissionsCount = form.permissions.length;
  const totalPermissionsCount = permissionGroups.reduce(
    (count, group) => count + group.permissions.length,
    0,
  );

  const nameError = touched.name && !form.name ? "Name is required" : "";
  const priceError = touched.price && form.price < 0 ? "Price cannot be negative" : "";
  const propertyLimitError =
    touched.propertyLimit && form.propertyLimit < 0 ? "Property limit cannot be negative" : "";
  const featureError = (feature: PlanFeature) =>
    touched.features && feature.value !== undefined && feature.value !== null &&
    (!Number.isInteger(feature.value) || feature.value < 0)
      ? "Enter a whole number 0 or greater."
      : "";

  const handleSubmit = () => {
    setTouched({ name: true, price: true, propertyLimit: true, features: true });

    if (!isValid) throw new Error("Please fix the highlighted fields.");

    return onSubmit(form);
  };

  const isNumeric = (feature: PlanFeature) => feature.value !== undefined;

  const toggleFeature = (index: number) =>
    setForm((current) => ({
      ...current,
      features: current.features.map((feature, featureIndex) =>
        featureIndex === index
          ? { ...feature, enabled: !feature.enabled }
          : feature,
      ),
    }));

  const updateFeatureValue = (index: number, value: string) =>
    setForm((current) => ({
      ...current,
      features: current.features.map((feature, featureIndex) =>
        featureIndex === index
          ? { ...feature, value: value === "" ? 0 : Number(value) }
          : feature,
      ),
    }));

  const removeFeature = (index: number) =>
    setForm((current) => ({
      ...current,
      features: current.features.filter((_, featureIndex) => featureIndex !== index),
    }));

  const addFeature = () => {
    const name = newFeatureName.trim();
    if (!name) {
      return;
    }

    if (form.features.some((feature) => feature.name.toLowerCase() === name.toLowerCase())) {
      setNewFeatureName("");
      setNewFeatureNumeric(false);
      return;
    }

    setForm((current) => ({
      ...current,
      features: [
        ...current.features,
        { name, enabled: true, value: newFeatureNumeric ? 0 : undefined },
      ],
    }));
    setNewFeatureName("");
    setNewFeatureNumeric(false);
  };

  const startEdit = (index: number) => {
    const feature = form.features[index];
    setEditingIndex(index);
    setEditName(feature.name);
    setEditNumeric(isNumeric(feature));
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditName("");
    setEditNumeric(false);
  };

  const saveEdit = () => {
    if (editingIndex === null) {
      return;
    }

    const trimmed = editName.trim();
    if (!trimmed) {
      return;
    }

    const duplicate = form.features.some(
      (feature, featureIndex) =>
        featureIndex !== editingIndex &&
        feature.name.toLowerCase() === trimmed.toLowerCase(),
    );

    if (duplicate) {
      return;
    }

    setForm((current) => ({
      ...current,
      features: current.features.map((feature, featureIndex) => {
        if (featureIndex !== editingIndex) {
          return feature;
        }

        return {
          ...feature,
          name: trimmed,
          value: editNumeric ? (feature.value ?? 0) : undefined,
        };
      }),
    }));
    cancelEdit();
  };

  const togglePermission = (permissionName: string) =>
    setForm((current) => ({
      ...current,
      permissions: current.permissions.includes(permissionName)
        ? current.permissions.filter((value) => value !== permissionName)
        : [...current.permissions, permissionName],
    }));

  const setModulePermissions = (group: PermissionGroup, enabled: boolean) =>
    setForm((current) => {
      const modulePermissions = group.permissions.map((permission) => permission.name);
      const nextPermissions = enabled
        ? Array.from(new Set([...current.permissions, ...modulePermissions]))
        : current.permissions.filter((permission) => !modulePermissions.includes(permission));

      return {
        ...current,
        permissions: nextPermissions,
      };
    });

  const toggleAddon = (addonId: string) =>
    setForm((current) => ({
      ...current,
      addon_ids: current.addon_ids?.includes(addonId)
        ? current.addon_ids.filter((value) => value !== addonId)
        : [...(current.addon_ids ?? []), addonId],
    }));

  return (
    <ModalShell
      title={isEdit ? "Edit Plan" : "Add Plan"}
      badge="Subscription"
      dialogClassName="mw-900px"
      onClose={onClose}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitLabel={isEdit ? "Update Plan" : "Create Plan"}
      isValid={isValid}
    >
      <ModalSection
        title="1. Plan Basics & Pricing"
        description="Define the plan category, display name, billing cycle rates, and visibility rules."
      >
      <div className="fv-row mb-7">
        <label className="fw-bold fs-6 mb-2">Category</label>
        <select
          className="form-select form-select-solid"
          value={form.plan_family}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              plan_family: event.target.value as PlanFamily,
              features: normalizeFeatureList(current.features, event.target.value as PlanFamily),
            }))
          }
        >
          <option value="property_owner">Real Estate</option>
          <option value="trades_professional">Trades & Professionals</option>
          <option value="buyers_agent">Buyers Agent</option>
          <option value="builders">Builders</option>
        </select>
      </div>

      <div className="fv-row mb-7">
        <label className="required fw-bold fs-6 mb-2">Plan Name</label>
        <input
          type="text"
          className={clsx("form-control form-control-solid", {
            "is-invalid": !!nameError,
          })}
          placeholder="e.g. Gold"
          value={form.name}
          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          onBlur={() => setTouched((current) => ({ ...current, name: true }))}
        />
        {nameError ? (
          <div className="fv-plugins-message-container">
            <span className="fv-help-block">{nameError}</span>
          </div>
        ) : null}
      </div>

      <div className="row g-5 mb-7">
        <div className="col-12">
          <label className="fw-bold fs-6 mb-2">Description</label>
          <textarea
            className="form-control form-control-solid"
            rows={3}
            placeholder="Describe the plan"
            value={form.description ?? ""}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
          />
        </div>
      </div>

      <div className="row g-5 mb-7">
        <div className="col-md-4">
          <label className="fw-bold fs-6 mb-2">Monthly Price</label>
          <input
            type="number" step="0.01"
            className="form-control form-control-solid"
            placeholder="e.g. 49"
            value={form.monthly_price ?? ""}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                monthly_price: event.target.value === "" ? null : Number(event.target.value),
              }))
            }
          />
        </div>
        <div className="col-md-4">
          <label className="fw-bold fs-6 mb-2">Yearly Price</label>
          <input
            type="number" step="0.01"
            className="form-control form-control-solid"
            placeholder="e.g. 490"
            value={form.yearly_price ?? ""}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                yearly_price: event.target.value === "" ? null : Number(event.target.value),
              }))
            }
          />
        </div>
        <div className="col-md-4">
          <label className="fw-bold fs-6 mb-2">Currency</label>
          <input
            type="text"
            className="form-control form-control-solid"
            placeholder="AUD"
            value={form.currency ?? "AUD"}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                currency: event.target.value.toUpperCase(),
              }))
            }
          />
        </div>
      </div>

      <div className="row g-5 mb-7">
        <div className="col-md-6">
          <label className="fw-bold fs-6 mb-2">Trial Days</label>
          <input
            type="number"
            className="form-control form-control-solid"
            placeholder="e.g. 14"
            value={form.trial_days ?? ""}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                trial_days: event.target.value === "" ? null : Number(event.target.value),
              }))
            }
          />
        </div>
        <div className="col-md-6 d-flex align-items-end">
          <label className="form-check form-check-custom form-check-solid d-flex align-items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="form-check-input"
              checked={form.billing_enabled ?? true}
              onChange={(event) =>
                setForm((current) => ({ ...current, billing_enabled: event.target.checked }))
              }
            />
            <span className="fw-bold fs-6">Enable Billing Cycle Pricing</span>
          </label>
        </div>
      </div>

      <div className="fv-row mb-7">
        <label className="form-check form-check-custom form-check-solid d-flex align-items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            className="form-check-input"
            checked={form.show_price ?? true}
            onChange={(event) =>
              setForm((current) => ({ ...current, show_price: event.target.checked }))
            }
          />
          <span>
            <span className="fw-bold fs-6 d-block">Show price on website</span>
            <span className="text-muted fs-7">Turn this off to show “Contact us” instead of the plan price on /subs.</span>
          </span>
        </label>
      </div>

      <div className="fv-row mb-7">
        <label className="form-check form-check-custom form-check-solid d-flex align-items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            className="form-check-input"
            checked={form.is_private ?? false}
            onChange={(event) =>
              setForm((current) => ({ ...current, is_private: event.target.checked }))
            }
          />
          <span>
            <span className="fw-bold fs-6 d-block">Private plan</span>
            <span className="text-muted fs-7">Never shown on the website. Use it for custom or negotiated plans and send it to the customer with a checkout link.</span>
          </span>
        </label>
      </div>

      <div className="fv-row mb-7">
        <label className="form-check form-check-custom form-check-solid d-flex align-items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            className="form-check-input"
            checked={form.popular}
            onChange={(event) =>
              setForm((current) => ({ ...current, popular: event.target.checked }))
            }
          />
          <span className="fw-bold fs-6">Mark as Most Popular</span>
        </label>
      </div>

      </ModalSection>

      <ModalSection
        title="2. Features & Limits"
        description="Set numeric quotas for plan resources, toggle included capabilities, or add custom feature keys."
      >
        <div className="fv-row mb-2">

        <div className="d-flex flex-column gap-3 mb-4">
          {form.features.map((feature, index) => {
            const isEditing = editingIndex === index;

            if (isEditing) {
              return (
                <div
                  key={`edit-${index}`}
                  className="d-flex flex-column gap-2 p-3 rounded border border-primary"
                  style={{ background: "rgba(var(--bs-primary-rgb), 0.04)" }}
                >
                  <div className="d-flex gap-2 align-items-center">
                    <input
                      type="text"
                      className="form-control form-control-solid"
                      value={editName}
                      autoFocus
                      onChange={(event) => setEditName(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          saveEdit();
                        }
                        if (event.key === "Escape") {
                          cancelEdit();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-icon btn-sm btn-light-success"
                      onClick={saveEdit}
                      title="Save"
                    >
                      <KTIcon iconName="check" className="fs-5" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-sm btn-light"
                      onClick={cancelEdit}
                      title="Cancel"
                    >
                      <KTIcon iconName="cross" className="fs-5" />
                    </button>
                  </div>

                  <label className="form-check form-check-sm form-check-custom form-check-solid d-flex align-items-center gap-2 cursor-pointer m-0">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={editNumeric}
                      onChange={(event) => setEditNumeric(event.target.checked)}
                    />
                    <span className="text-muted fs-7">
                      This is a numeric limit (e.g. a quantity)
                    </span>
                  </label>
                </div>
              );
            }

            return (
              <div
                key={feature.name}
                className="d-flex align-items-center justify-content-between gap-3"
              >
                <label className="form-check form-check-custom form-check-solid d-flex align-items-center gap-3 cursor-pointer m-0 flex-grow-1">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={feature.enabled}
                    onChange={() => toggleFeature(index)}
                  />
                  <span className="fw-semibold text-gray-800">{featureDisplayName(feature.name)}</span>
                </label>

                {isNumeric(feature) ? (
                  <div>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      aria-invalid={Boolean(featureError(feature))}
                      className={clsx("form-control form-control-solid w-100px", featureError(feature) && "is-invalid")}
                      value={feature.value ?? 0}
                      onChange={(event) => updateFeatureValue(index, event.target.value)}
                    />
                    {featureError(feature) && <div className="invalid-feedback d-block">{featureError(feature)}</div>}
                  </div>
                ) : null}

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-icon btn-sm btn-light-primary"
                    onClick={() => startEdit(index)}
                    title="Edit feature"
                  >
                    <KTIcon iconName="pencil" className="fs-5" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-sm btn-light-danger"
                    onClick={() => removeFeature(index)}
                    title="Remove feature"
                  >
                    <KTIcon iconName="trash" className="fs-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="d-flex gap-2">
          <input
            type="text"
            className="form-control form-control-solid"
            placeholder="e.g. API Calls or White-label App"
            value={newFeatureName}
            onChange={(event) => setNewFeatureName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addFeature();
              }
            }}
          />
          <button type="button" className="btn btn-light-primary" onClick={addFeature}>
            <KTIcon iconName="plus" className="fs-2" />
            Add
          </button>
        </div>

        <label className="form-check form-check-sm form-check-custom form-check-solid d-flex align-items-center gap-2 cursor-pointer mt-3">
          <input
            type="checkbox"
            className="form-check-input"
            checked={newFeatureNumeric}
            onChange={(event) => setNewFeatureNumeric(event.target.checked)}
          />
          <span className="text-muted fs-7">
            This is a numeric limit (e.g. a quantity)
          </span>
        </label>
      </div>
      </ModalSection>

        {availableAddons.length > 0 ? (
          <ModalSection
            title="3. Included Add-ons"
            description="Bundle optional modules or usage-based entitlements directly into this plan."
          >
            <div className="row g-3">
              {availableAddons.map((addon) => {
                const checked = form.addon_ids?.includes(addon.id) ?? false;

                return (
                  <div className="col-md-6" key={addon.id}>
                    <label className={`form-check form-check-custom form-check-solid d-flex gap-3 m-0 p-3 rounded-3 border ${checked ? "border-primary bg-white" : "border-light"}`}>
                      <input
                        type="checkbox"
                        className="form-check-input mt-1"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                      />
                      <span className="flex-grow-1">
                        <span className="fw-semibold d-block mb-1">{addon.name}</span>
                        <span className="text-muted fs-7">
                          {addon.feature_key} · {addon.pricing_type}
                        </span>
                      </span>
                    </label>
                  </div>
                );
              })}
            </div>
          </ModalSection>
        ) : null}

        {permissionGroups.length > 0 ? (
          <ModalSection
            title="4. Plan Permissions"
            description="Choose the access this plan should grant to admins."
          >
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
              <div className="d-flex align-items-center gap-2">
                <span className="badge badge-light-primary">
                  {selectedPermissionsCount} selected
                </span>
                <span className="badge badge-light">
                  {totalPermissionsCount} available
                </span>
              </div>
            </div>

            <div className="mb-4">
              <input
                type="text"
                className="form-control form-control-solid"
                placeholder="Search permissions by module, action, or name"
                value={permissionSearch}
                onChange={(event) => setPermissionSearch(event.target.value)}
              />
            </div>

            <div className="row g-4">
              {filteredPermissionGroups.map((group) => {
                const selectedInModule = group.permissions.filter((permission) =>
                  form.permissions.includes(permission.name),
                ).length;
                const allInModuleSelected =
                  group.permissions.length > 0 &&
                  selectedInModule === group.permissions.length;
                const someInModuleSelected =
                  selectedInModule > 0 && selectedInModule < group.permissions.length;

                return (
                  <div className="col-12 col-xl-6" key={group.module}>
                    <div className="border rounded-3 p-4 h-100 bg-light">
                      <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
                        <div>
                          <div className="fw-semibold text-uppercase text-muted fs-7 mb-1">
                            {group.module.replace(/_/g, " ")}
                          </div>
                          <div className="text-muted fs-7">
                            {selectedInModule} of {group.permissions.length} enabled
                          </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                          <button
                            type="button"
                            className={`btn btn-sm ${allInModuleSelected ? "btn-light-success" : "btn-light-primary"}`}
                            onClick={() => setModulePermissions(group, true)}
                          >
                            Select all
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${someInModuleSelected ? "btn-light-warning" : "btn-light"}`}
                            onClick={() => setModulePermissions(group, false)}
                          >
                            Clear
                          </button>
                        </div>
                      </div>

                      <div className="d-flex flex-column gap-3">
                        {group.permissions.map((permission) => {
                          const checked = form.permissions.includes(permission.name);

                          return (
                            <label
                              key={permission.id}
                              className={`form-check form-check-custom form-check-solid d-flex gap-3 m-0 p-3 rounded-3 border ${
                                checked ? "border-primary bg-white" : "border-light"
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="form-check-input mt-1"
                                checked={checked}
                                onChange={() => togglePermission(permission.name)}
                              />
                              <span className="flex-grow-1">
                                <span className="fw-semibold d-block mb-1">
                                  {permission.display_name ?? permission.name}
                                </span>
                                <span className="d-flex flex-wrap align-items-center gap-2">
                                  <span className="badge badge-light">{permission.action}</span>
                                  <span className="text-muted fs-7">{permission.name}</span>
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>

                      {group.permissions.length === 0 ? (
                        <div className="text-muted fs-7">No permissions match the current search.</div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredPermissionGroups.length === 0 ? (
              <div className="alert alert-light-info mt-4 mb-0">
                No permissions match your search.
              </div>
            ) : null}

            <div className="alert alert-light-primary mt-4 mb-0">
              This section controls role-like access for the plan. Permissions are matched by name, so keep them
              aligned with the backend permission catalog.
            </div>
          </ModalSection>
        ) : null}
    </ModalShell>
  );
};

export { PlanModal };
