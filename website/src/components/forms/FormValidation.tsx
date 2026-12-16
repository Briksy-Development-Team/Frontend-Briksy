import { useEffect } from "react";
import { isAustralianMobile, normalizeAustralianMobile, australianMobileError } from "../../utils/australianMobile";

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const ignored = new Set(["checkbox", "radio", "file", "submit", "button", "hidden"]);

const CONTROL_SELECTOR = "input, textarea, select";
const isActiveControl = (el: Control) => !ignored.has((el as HTMLInputElement).type);

const labelFor = (control: Control): HTMLElement | null => {
  if (control.labels?.[0]) return control.labels[0];
  let cur: HTMLElement | null = control.parentElement;
  while (cur && cur !== document.body && cur.tagName !== "FORM" && cur.tagName !== "ASIDE") {
    const controls = Array.from(cur.querySelectorAll<Control>(CONTROL_SELECTOR)).filter(isActiveControl);
    if (controls.length > 1) return null;
    const label = cur.querySelector("label");
    if (label) return label;
    cur = cur.parentElement;
  }
  return null;
};
const descriptor = (control: Control) => `${control.type} ${control.name} ${control.id} ${labelFor(control)?.textContent ?? ""}`.toLowerCase();
const isEmail = (control: Control) => control.type === "email" || descriptor(control).includes("email");
const isMobile = (control: Control) => control.type === "tel" || /(mobile|phone|telephone)/.test(descriptor(control));
const isRequired = (control: Control) => Boolean(control.required || labelFor(control)?.textContent?.includes("*"));

const markRequired = (control: Control) => {
  const label = labelFor(control);
  if (!label) return;
  if (label.querySelector("[data-required-marker]")) return;
  const marker = document.createElement("span");
  marker.dataset.requiredMarker = "true";
  marker.className = "ml-1 text-red-500";
  marker.setAttribute("aria-hidden", "true");
  marker.textContent = "*";
  label.appendChild(marker);
  control.setAttribute("aria-required", "true");
};

const validate = (control: Control) => {
  const value = control.value.trim();
  let message = "";
  if (isRequired(control) && !value) message = "This field is required.";
  else if (value && isEmail(control) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) message = "Please enter a valid email address.";
  else if (value && isMobile(control) && !isAustralianMobile(normalizeAustralianMobile(value))) message = australianMobileError;

  const parent = control.parentElement;
  let feedback = parent?.querySelector<HTMLElement>("[data-validation-error]");
  control.classList.toggle("border-red-500", Boolean(message));
  control.setAttribute("aria-invalid", message ? "true" : "false");
  control.setCustomValidity(message);
  if (message && parent) {
    if (!feedback) {
      feedback = document.createElement("p");
      feedback.dataset.validationError = "true";
      feedback.className = "mt-1 text-xs text-red-500";
      control.insertAdjacentElement("afterend", feedback);
    }
    feedback.textContent = message;
  } else feedback?.remove();
  if (isRequired(control)) markRequired(control);
  return !message;
};

export const FormValidation = () => {
  useEffect(() => {
    const observer = new MutationObserver(() => {
      observer.disconnect();
      markRequiredFields();
      observer.observe(document.body, { childList: true, subtree: true });
    });

    const markRequiredFields = () => {
      const requiredLabels = new Set<HTMLElement>();
      const controls = Array.from(document.querySelectorAll<Control>(CONTROL_SELECTOR)).filter(isActiveControl);

      controls.forEach((control) => {
        if (!control.required) return;
        const label = labelFor(control);
        if (label) requiredLabels.add(label);
        markRequired(control);
      });

      controls.forEach((control) => {
        if (control.required) return;
        const label = labelFor(control);
        if (label && !requiredLabels.has(label)) {
          label.querySelector<HTMLElement>("[data-required-marker]")?.remove();
        }
        control.removeAttribute("aria-required");
      });
    };
    const onInput = (event: Event) => {
      const control = event.target as Control;
      if (control?.matches?.(CONTROL_SELECTOR) && isActiveControl(control)) validate(control);
    };
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement;
      const controls = Array.from(form.querySelectorAll<Control>(CONTROL_SELECTOR)).filter(isActiveControl);
      controls.forEach((control) => validate(control));
      const invalid = controls.some((control) => !control.checkValidity());
      if (invalid) {
        event.preventDefault();
        controls.find((control) => !control.checkValidity())?.focus();
      }
    };
    document.addEventListener("input", onInput, true);
    document.addEventListener("blur", onInput, true);
    document.addEventListener("submit", onSubmit, true);
    markRequiredFields();
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("blur", onInput, true);
      document.removeEventListener("submit", onSubmit, true);
      observer.disconnect();
    };
  }, []);
  return null;
};
