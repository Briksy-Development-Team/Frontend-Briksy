import { useState, useEffect } from "react"
import clsx from "clsx"
import { ModalShell } from "../../../../modules/apps/component/ModalShell"
import { useModuleAccess, useRoleAccess } from "../../../../modules/auth"
import { fetchStaffDefaultsApi } from "../staff.api"
import { isAustralianMobile, normalizeAustralianMobile } from "../../../../utils/australianMobile"
import {
  ADMIN_PERMISSIONS,
  SUPER_ADMIN_PERMISSIONS,
  PERMISSION_LABELS,
  type StaffMember,
  type StaffFormValues,
  type PlatformPermission,
} from "../staff.types"

type Props = {
  initialValues?: StaffMember | null
  onClose: () => void
  onSubmit: (values: StaffFormValues) => void | Promise<void>
  isSubmitting?: boolean
}

const StaffModal = ({ initialValues, onClose, onSubmit, isSubmitting }: Props) => {
  const isEdit = !!initialValues
  const { isSuperAdmin } = useRoleAccess()
  const { hasModule } = useModuleAccess()
  const availablePermissions = isSuperAdmin
    ? SUPER_ADMIN_PERMISSIONS
    : [
        "dashboard.view",
        ...(hasModule("property_management") || hasModule("builder_management")
          ? ADMIN_PERMISSIONS.filter((perm) => perm.startsWith("property."))
          : []),
        ...(hasModule("builder_management")
          ? ADMIN_PERMISSIONS.filter((perm) => perm.startsWith("project."))
          : []),
        ...(hasModule("service_management")
          ? ADMIN_PERMISSIONS.filter((perm) => perm.startsWith("service."))
          : []),
        ...ADMIN_PERMISSIONS.filter(
          (perm) => perm.startsWith("user.") || perm.startsWith("settings."),
        ),
      ].filter((perm, index, array) => array.indexOf(perm) === index) as typeof ADMIN_PERMISSIONS[number][]

  const [form, setForm] = useState<StaffFormValues>({
    name: "",
    email: "",
    mobile_number: "",
    password: "",
    permissions: [],
  })

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    mobile_number: false,
  })
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (initialValues) {
      setForm({
        name: initialValues.name,
        email: initialValues.email,
        mobile_number: initialValues.mobile_number ?? "",
        password: "",
        permissions: initialValues.permissions.filter((permission) =>
          (availablePermissions as readonly string[]).includes(permission),
        ),
      })
      return
    }

    let cancelled = false
    fetchStaffDefaultsApi().then((permissions) => {
      if (!cancelled) {
        setForm((current) => ({
          ...current,
          permissions: permissions.filter((permission) =>
            (availablePermissions as readonly string[]).includes(permission),
          ) as PlatformPermission[],
        }))
      }
    }).catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [initialValues])

  const nameError = touched.name && !form.name ? "Name is required" : ""
  const emailError = touched.email && !form.email ? "Email is required" : ""
  const mobileInvalid = Boolean(form.mobile_number && !isAustralianMobile(form.mobile_number))
  const mobileError = touched.mobile_number && mobileInvalid ? "Use an Australian mobile number, e.g. +61 400 000 000" : ""
  const password = form.password ?? ""
  const hasStrongPassword =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9\s]/.test(password)
  const passwordError = !isEdit && touched.password
    ? !password
      ? "Password is required"
      : !hasStrongPassword
        ? "Use at least 8 characters with uppercase, lowercase, number, and special character"
        : ""
    : ""

  const isValid = !!form.name && !!form.email && !mobileInvalid && (isEdit || hasStrongPassword)

  const togglePermission = (perm: PlatformPermission) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm],
    }))
  }

  const handleSubmit = () => {
    setTouched({ name: true, email: true, password: true, mobile_number: true })
    // Validate from the current values, not the pre-click `touched` state.
    // React applies setTouched asynchronously, so relying only on mobileError
    // here previously allowed an invalid number to reach the API.
    if (!form.name || !form.email || mobileInvalid || (!isEdit && !hasStrongPassword)) throw new Error("Please fix the highlighted fields.")
    return onSubmit(form)
  }

  return (
    <ModalShell
      title={isEdit ? "Edit Staff Member" : "Add Staff Member"}
      onClose={onClose}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitLabel={isEdit ? "Update" : "Add Staff"}
      isValid={isValid}
    >
      {/* Name */}
      <div className="fv-row mb-7">
        <label className="required fw-bold fs-6 mb-2">Full Name</label>
        <input
          type="text"
          name="full_name"
          autoComplete="name"
          placeholder="Full name"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          onBlur={() => setTouched((p) => ({ ...p, name: true }))}
          className={clsx("form-control form-control-solid", {
            "is-invalid": !!nameError,
            "is-valid": touched.name && !nameError,
          })}
        />
        {nameError && (
          <div className="fv-plugins-message-container">
            <span className="fv-help-block">{nameError}</span>
          </div>
        )}
      </div>

      {/* Email */}
      <div className="fv-row mb-7">
        <label className="required fw-bold fs-6 mb-2">Email</label>
        <input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Email address"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          onBlur={() => setTouched((p) => ({ ...p, email: true }))}
          className={clsx("form-control form-control-solid", {
            "is-invalid": !!emailError,
            "is-valid": touched.email && !emailError,
          })}
        />
        {emailError && (
          <div className="fv-plugins-message-container">
            <span className="fv-help-block">{emailError}</span>
          </div>
        )}
      </div>

      {/* Mobile number */}
      <div className="fv-row mb-7">
        <label className="fw-bold fs-6 mb-2">Mobile Number</label>
        <input
          type="tel"
          name="mobile_number"
          inputMode="numeric"
          placeholder="+61 400 000 000"
          value={form.mobile_number ?? ""}
          onChange={(e) => setForm((p) => ({ ...p, mobile_number: normalizeAustralianMobile(e.target.value) }))}
          onBlur={() => setTouched((p) => ({ ...p, mobile_number: true }))}
          className={clsx("form-control form-control-solid", { "is-invalid": !!mobileError, "is-valid": touched.mobile_number && !!form.mobile_number && !mobileError })}
          autoComplete="tel"
        />
        {mobileError && <div className="fv-plugins-message-container"><span className="fv-help-block">{mobileError}</span></div>}
      </div>

      {/* Password — only on create */}
      {!isEdit && (
        <div className="fv-row mb-7">
          <label className="required fw-bold fs-6 mb-2">Password</label>
          <div className="position-relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Temporary password"
              value={password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              onBlur={() => setTouched((p) => ({ ...p, password: true }))}
              className={clsx("form-control form-control-solid pe-16", {
                "is-invalid": !!passwordError,
                "is-valid": touched.password && !passwordError,
              })}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="btn btn-sm btn-link position-absolute top-50 end-0 translate-middle-y me-2 text-muted"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "View"}
            </button>
          </div>
          <div className="text-muted fs-7 mt-2">
            Minimum 8 characters, including uppercase, lowercase, number, and special character.
          </div>
          {passwordError && (
            <div className="fv-plugins-message-container">
              <span className="fv-help-block">{passwordError}</span>
            </div>
          )}
        </div>
      )}

      {/* Permissions */}
      <div className="fv-row mb-7">
        <label className="fw-bold fs-6 mb-1 d-block">Permissions</label>
        {!isEdit && <div className="text-muted fs-7 mb-4">Role defaults loaded. You can customize this staff member before saving.</div>}
        <div className="d-flex flex-column gap-4">
          {availablePermissions.map((perm, i) => (
            <div key={perm}>
              <label className="form-check form-check-custom form-check-solid d-flex align-items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={form.permissions.includes(perm)}
                  onChange={() => togglePermission(perm)}
                />
                <span className="form-check-label fw-semibold text-gray-800">
                  {PERMISSION_LABELS[perm]}
                </span>
              </label>
              {i < availablePermissions.length - 1 && (
                <div className="separator separator-dashed mt-4" />
              )}
            </div>
          ))}
        </div>
      </div>
    </ModalShell>
  )
}

export { StaffModal }
