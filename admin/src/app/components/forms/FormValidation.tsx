import { useEffect } from "react"
import { isAustralianMobile, normalizeAustralianMobile, australianMobileError } from "../../utils/australianMobile"

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

const ignoredTypes = new Set(["checkbox", "radio", "file", "submit", "button", "hidden"])

const labelFor = (control: Control): HTMLElement | null =>
  control.closest(".fv-row, .col-md-6, .col-12, .mb-7")?.querySelector("label") ?? null

const descriptorFor = (control: Control): string =>
  `${control.type} ${control.name} ${control.id} ${labelFor(control)?.textContent ?? ""}`.toLowerCase()

const isEmailControl = (control: Control): boolean =>
  control.type === "email" || descriptorFor(control).includes("email")

const isMobileControl = (control: Control): boolean =>
  control.type === "tel" || /(mobile|phone|telephone)/.test(descriptorFor(control))

const isRequiredControl = (control: Control): boolean => {
  const label = labelFor(control)
  return Boolean(
    (control.required && control.dataset.requiredAuto !== "true") ||
      (label?.classList.contains("required") && label.dataset.requiredAuto !== "true") ||
      label?.querySelector(".required"),
  )
}

const markRequired = (control: Control) => {
  const label = labelFor(control)
  if (!label) return
  label.classList.add("required")
  label.dataset.requiredAuto = "true"
  control.setAttribute("aria-required", "true")
  control.dataset.requiredAuto = "true"
}

export const validateControl = (control: Control): boolean => {
  const value = control.value.trim()
  const required = isRequiredControl(control)
  let message = ""

  if (required && !value) message = "This field is required."
  else if (value && isEmailControl(control) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    message = "Please enter a valid email address."
  } else if (value && isMobileControl(control) && !isAustralianMobile(normalizeAustralianMobile(value))) {
    message = australianMobileError
  }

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

  if (required) {
    markRequired(control)
    control.required = true
  } else {
    const label = labelFor(control)
    if (control.dataset.requiredAuto === "true" || label?.dataset.requiredAuto === "true") {
      label?.classList.remove("required")
      if (label) delete label.dataset.requiredAuto
      delete control.dataset.requiredAuto
      control.required = false
      control.removeAttribute("aria-required")
    }
  }
  return !message
}

export const FormValidation = () => {
  useEffect(() => {
    const controlsIn = (root: ParentNode): Control[] => Array.from(root.querySelectorAll<Control>("input, textarea, select"))
      .filter((control) => !ignoredTypes.has((control as HTMLInputElement).type))

    const onInput = (event: Event) => {
      const control = event.target as Control
      if (control?.matches?.("input, textarea, select")) void validateControl(control)
    }
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement
      const invalid = controlsIn(form).some((control) => !validateControl(control))
      if (invalid) {
        event.preventDefault()
        controlsIn(form).find((control) => !control.checkValidity())?.focus()
      }
    }

    document.addEventListener("input", onInput, true)
    document.addEventListener("blur", onInput, true)
    document.addEventListener("submit", onSubmit, true)
    return () => {
      document.removeEventListener("input", onInput, true)
      document.removeEventListener("blur", onInput, true)
      document.removeEventListener("submit", onSubmit, true)
    }
  }, [])

  return null
}
