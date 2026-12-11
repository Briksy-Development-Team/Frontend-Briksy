// shared/components/modal/ModalShell.tsx
import { useEffect, useRef } from "react"
import { isAustralianMobile, normalizeAustralianMobile, australianMobileError } from "../../../utils/australianMobile"


type Props = {
  title: string
  onClose: () => void
  onSubmit: () => void | Promise<unknown>
  isSubmitting?: boolean
  submitLabel?: string
  isValid?: boolean
  closeOnSubmit?: boolean
  dialogClassName?: string
  children: React.ReactNode
}

const ModalShell = ({
  title,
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
      if (!label || label.querySelector("[data-required-marker]")) return
      const marker = document.createElement("span")
      marker.dataset.requiredMarker = "true"
      marker.className = "text-danger ms-1"
      marker.textContent = "*"
      label.appendChild(marker)
    }

    const validate = (control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): boolean => {
      const value = control.value.trim()
      const required = control.required || Boolean(getLabel(control)?.classList.contains("required"))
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
      if (required || (value && (isEmail(control) || isMobile(control)))) showRequiredMarker(control)
      return !message
    }

    controls.forEach((control) => {
      if (control.required || control.closest(".fv-row")?.querySelector("label.required")) {
        showRequiredMarker(control)
        control.required = true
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

    const result = onSubmit()

    if (result && typeof (result as Promise<unknown>).then === "function") {
      await result
    }

    if (closeOnSubmit) onClose()
  }

  return (
    <div
      className="modal fade show d-block"
      style={{ background: "rgba(0,0,0,0.6)" }}
    >
      <div
        className={`modal-dialog modal-dialog-centered ${dialogClassName}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">

          {/* Header — always the same */}
          <div className="modal-header">
            <h2 className="fw-bolder">{title}</h2>
            <button
              type="button"
              className="btn btn-sm p-0 border-0 bg-transparent"
              style={{ width: 32, height: 32, color: "#172033", fontSize: 28, lineHeight: 1 }}
              aria-label={`Close ${title}`}
              onClick={onClose}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          {/* Body — feature-specific content goes here */}
          <form ref={formRef} noValidate onSubmit={(event) => void handleSubmit(event)}>
          <div className="modal-body scroll-y mx-5 mx-xl-15 my-7">
            <div
              className="d-flex flex-column scroll-y me-n7 pe-7"
              style={{ maxHeight: "60vh", overflowY: "auto" }}
            >
              {children}
            </div>
          </div>

          {/* Footer — always the same */}
          <div className="modal-footer">
            <div className="text-center w-100">
              <button
                type="button"
                className="btn btn-light me-3"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void handleSubmit()}
                disabled={!isValid || isSubmitting}
              >
                {isSubmitting ? 'Saving...' : submitLabel}
              </button>
            </div>
          </div>
          </form>

        </div>
      </div>
    </div>
  )
}

export { ModalShell }
