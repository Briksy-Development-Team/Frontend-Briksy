// shared/components/modal/ModalShell.tsx
import { useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { isAustralianMobile, normalizeAustralianMobile, australianMobileError } from "../../../utils/australianMobile"
import { getApiErrorMessage } from "../../../utils/apiErrors"
import "./ModalShell.css"


type Props = {
  title: string
  badge?: string
  icon?: ReactNode
  onClose: () => void
  /** Throw (or return a failed Redux action) to keep the form open and show the reason. */
  onSubmit: () => unknown
  isSubmitting?: boolean
  submitLabel?: string
  isValid?: boolean
  closeOnSubmit?: boolean
  dialogClassName?: string
  children: ReactNode
}

export const ModalSection = ({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) => (
  <div className="briksy-modal-section">
    <div>
      <div className="briksy-modal-section-title">{title}</div>
      {description && <div className="briksy-modal-section-desc">{description}</div>}
    </div>
    <div className="min-w-0">{children}</div>
  </div>
)

const ModalShell = ({
  title,
  badge,
  icon,
  onClose,
  onSubmit,
  isSubmitting = false,
  submitLabel = 'Save',
  isValid = true,
  closeOnSubmit = true,
  dialogClassName = "mw-650px",
  children,
}: Props) => {
  const formRef = useRef<HTMLFormElement>(null)
  const [closing, setClosing] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const submitting = useRef(false)
  const [openSelect, setOpenSelect] = useState<{ select: HTMLSelectElement; rect: DOMRect; label: string } | null>(null)

  const requestClose = () => {
    if (closing) return
    setOpenSelect(null)
    setClosing(true)
    window.setTimeout(onClose, 180)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") openSelect ? setOpenSelect(null) : requestClose() }
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null
      if (openSelect && !t?.closest(".briksy-select-menu") && !t?.closest(".briksy-select-trigger")) setOpenSelect(null)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onDown)
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown) }
  })

  // ponytail: enhance every <select> inside ModalShell body with unified Briksy dropdown
  useEffect(() => {
    const form = formRef.current
    if (!form) return
    const enhance = () => form.querySelectorAll<HTMLSelectElement>("select:not([multiple])").forEach((s) => {
      let btn = s.nextElementSibling as HTMLButtonElement | null
      if (!btn?.classList.contains("briksy-select-trigger")) {
        s.classList.add("briksy-native-select")
        btn = document.createElement("button")
        btn.type = "button"
        btn.className = "briksy-select-trigger"
        btn.innerHTML = `<span class="text-truncate"></span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0"><polyline points="6 9 12 15 18 9"/></svg>`
        s.insertAdjacentElement("afterend", btn)
        btn.onclick = () => {
          if (s.disabled) return
          const label = s.closest(".fv-row, .col-md-6, .col-md-4, .col-md-3, .col-12, .mb-7")?.querySelector("label")?.textContent?.replace(/\*+\s*$/, "").trim() || "Option"
          setOpenSelect((p) => (p?.select === s ? null : { select: s, rect: btn!.getBoundingClientRect(), label }))
        }
      }
      if (btn.disabled !== s.disabled) btn.disabled = s.disabled
      btn.classList.toggle("is-open", openSelect?.select === s)
      const span = btn.querySelector("span")
      const nextText = s.selectedOptions[0]?.textContent?.trim() || s.options[0]?.textContent?.trim() || "Select"
      if (span && span.textContent !== nextText) span.textContent = nextText
    })
    const obs = new MutationObserver(() => {
      obs.disconnect()
      enhance()
      obs.observe(form, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "value"] })
    })
    enhance()
    obs.observe(form, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "value"] })
    return () => obs.disconnect()
  }, [children, openSelect])

  useEffect(() => {
    const form = formRef.current
    if (!form) return

    const controls = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select"))
      .filter((control) => !["checkbox", "radio", "file", "submit", "button"].includes((control as HTMLInputElement).type))
    const listeners = new Map<EventTarget, { input: () => void; blur: () => void }>()

    const getLabel = (control: HTMLElement): HTMLElement | null => control.closest(".fv-row, .col-md-6, .col-12, .mb-7")?.querySelector("label") ?? null
    const isEmail = (control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): boolean => {
      const descriptor = `${control.type} ${control.name} ${control.id} ${getLabel(control)?.textContent ?? ""}`.toLowerCase()
      return control.type === "email" || descriptor.includes("email")
    }
    const isMobile = (control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): boolean => {
      const descriptor = `${control.type} ${control.name} ${control.id} ${getLabel(control)?.textContent ?? ""}`.toLowerCase()
      return control.type === "tel" || /(mobile|phone|telephone)/.test(descriptor)
    }

    const showRequiredMarker = (control: HTMLElement) => {
      const label = getLabel(control)
      if (!label) return
      label.classList.add("required")
      label.dataset.requiredAuto = "true"
      control.setAttribute("aria-required", "true")
      control.dataset.requiredAuto = "true"
    }

    const validate = (control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): boolean => {
      const value = control.value.trim()
      const label = getLabel(control)
      const required = (control.required && control.dataset.requiredAuto !== "true") || Boolean(label?.classList.contains("required") && label.dataset.requiredAuto !== "true")
      let message = ""
      if (required && !value) message = "This field is required."
      else if (value && isEmail(control) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) message = "Please enter a valid email address."
      else if (value && isMobile(control) && !isAustralianMobile(normalizeAustralianMobile(value))) message = australianMobileError

      const container = control.parentElement
      let feedback = container?.querySelector<HTMLElement>("[data-validation-error]")
      control.classList.toggle("is-invalid", Boolean(message))
      control.setAttribute("aria-invalid", message ? "true" : "false")
      control.setCustomValidity(message)
      if (message && container) {
        if (!feedback) {
          feedback = document.createElement("div")
          feedback.dataset.validationError = "true"
          feedback.className = "invalid-feedback d-block"
          control.insertAdjacentElement("afterend", feedback)
        }
        feedback.textContent = message
      } else {
        feedback?.remove()
      }
      if (required) showRequiredMarker(control)
      return !message
    }

    controls.forEach((control) => {
      const label = getLabel(control)
      const manuallyRequired = Boolean(label?.classList.contains("required") && label.dataset.requiredAuto !== "true")
      if (control.required || manuallyRequired) {
        showRequiredMarker(control)
        control.required = true
      } else if (control.dataset.requiredAuto === "true" || label?.dataset.requiredAuto === "true") {
        label?.classList.remove("required")
        if (label) delete label.dataset.requiredAuto
        delete control.dataset.requiredAuto
        control.required = false
        control.removeAttribute("aria-required")
      }
      const input = () => validate(control)
      const blur = () => validate(control)
      listeners.set(control, { input, blur })
      control.addEventListener("input", input)
      control.addEventListener("blur", blur)
    })
    return () => controls.forEach((control) => {
      const handler = listeners.get(control)
      if (handler) {
        control.removeEventListener("input", handler.input)
        control.removeEventListener("blur", handler.blur)
      }
    })
  }, [children])

  const handleSubmit = async (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault()
    const form = formRef.current
    if (!form) return
    const controls = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select"))
      .filter((control) => !["checkbox", "radio", "file", "submit", "button"].includes((control as HTMLInputElement).type))
    controls.forEach((control) => control.dispatchEvent(new Event("input")))
    const invalid = controls.some((control) => !control.checkValidity())
    if (invalid || !isValid) {
      controls.find((control) => !control.checkValidity())?.focus()
      return
    }

    if (submitting.current) return
    submitting.current = true
    setSubmitError(null)
    try {
      const result = await onSubmit()
      const failure = (result as { error?: unknown } | null | undefined)?.error
      if (failure) throw (result as { payload?: unknown }).payload ?? failure
      if (closeOnSubmit) requestClose()
    } catch (reason) {
      setSubmitError(getApiErrorMessage(reason))
    } finally {
      submitting.current = false
    }
  }

  return (
    <div
      className={`modal fade show d-block briksy-modal${closing ? " is-closing" : ""}`}
      style={{ background: "rgba(24, 18, 12, 0.45)" }}
      onClick={(event) => {
        // Only the backdrop itself closes the modal. Dropdown menus are
        // rendered through a portal and must never be treated as outside-click
        // dismissal targets.
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <div
        className={`modal-dialog modal-dialog-centered ${dialogClassName}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">

          {/* Header — always the same */}
          <div className="modal-header">
            <div className="briksy-modal-title-wrap">
              {icon}
              <h2 className="briksy-modal-title">{title}</h2>
              {badge && <span className="briksy-modal-badge">{badge}</span>}
            </div>
            <button
              type="button"
              className="briksy-modal-close"
              aria-label={`Close ${title}`}
              onClick={requestClose}
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>

          {/* Body — feature-specific content goes here */}
          <form ref={formRef} noValidate onSubmit={(event) => void handleSubmit(event)}>
          <div className="modal-body">
            {children}
          </div>

          {submitError && <div className="alert alert-danger mx-6 mb-4" role="alert">{submitError}</div>}

          {/* Footer — always the same */}
          <div className="modal-footer">
            <span className="briksy-modal-required-note">Fields marked with * are required</span>
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="briksy-modal-btn-cancel"
                onClick={requestClose}
              >
                Cancel
              </button>
              {submitLabel && (
                <button
                  type="button"
                  className="briksy-modal-btn-submit"
                  onClick={() => void handleSubmit()}
                  disabled={!isValid || isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : submitLabel}
                </button>
              )}
            </div>
          </div>
          </form>

        </div>
      </div>
      {openSelect && (() => {
        const spaceBelow = window.innerHeight - openSelect.rect.bottom - 12
        const openAbove = spaceBelow < 150 && openSelect.rect.top > spaceBelow
        const w = Math.max(openSelect.rect.width, 220)
        return createPortal(
          <div
            className="briksy-select-menu"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
            style={{
              ...(openAbove ? { bottom: window.innerHeight - openSelect.rect.top + 6 } : { top: openSelect.rect.bottom + 6 }),
              left: Math.min(openSelect.rect.left, window.innerWidth - w - 12),
              width: w,
            }}
          >
            <div className="briksy-select-header">
              <span>Select {openSelect.label}</span>
              <span className="briksy-modal-badge">{openSelect.select.options.length} options</span>
            </div>
            <div className="briksy-select-list" style={{ maxHeight: Math.min(240, Math.max(120, (openAbove ? openSelect.rect.top - 12 : spaceBelow) - 44)) }}>
              {Array.from(openSelect.select.options).map((opt, idx) => {
                const isSel = opt.value === openSelect.select.value
                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    disabled={opt.disabled}
                    className={`briksy-select-opt${isSel ? " is-selected" : ""}`}
                    onClick={() => {
                      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set?.call(openSelect.select, opt.value)
                      openSelect.select.dispatchEvent(new Event("input", { bubbles: true }))
                      openSelect.select.dispatchEvent(new Event("change", { bubbles: true }))
                      setOpenSelect(null)
                    }}
                  >
                    <span className="text-truncate">{opt.textContent?.trim() || opt.value}</span>
                    {isSel && <span>✓</span>}
                  </button>
                )
              })}
            </div>
          </div>,
          document.body,
        )
      })()}
    </div>
  )
}

export { ModalShell }
