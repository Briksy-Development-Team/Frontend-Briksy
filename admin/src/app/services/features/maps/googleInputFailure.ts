/**
 * When Google rejects the API key it disables the input it was attached to and
 * replaces its placeholder. Report that, so the caller can swap in a plain
 * input and the address can still be typed.
 */
export const watchForGoogleInputFailure = (input: HTMLInputElement, onFailure: () => void) => {
  const failed = () => input.disabled || input.classList.contains("gm-err-autocomplete");
  const observer = new MutationObserver(() => {
    if (!failed()) return;
    observer.disconnect();
    onFailure();
  });
  observer.observe(input, { attributes: true, attributeFilter: ["disabled", "class"] });
  return () => observer.disconnect();
};
