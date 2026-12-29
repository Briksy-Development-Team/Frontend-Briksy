import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import ModalWrapper from "../../../components/wrapper/ModalWrapper";
import { normalizeAustralianMobile } from "../../../utils/australianMobile";

const inputClass =
  "w-full rounded-xl border border-stone-border bg-white px-4 py-3 text-sm text-primary-brown outline-none placeholder:text-primary-light-brown focus:border-primary-brown";

export type EnquiryValues = {
  interested_in: string[];
  other_interest: string;
  seeker_name: string;
  seeker_email: string;
  seeker_phone: string;
  subject: string;
  message: string;
  is_urgent: boolean;
  land_status?: string;
  budget?: string;
  timeline?: string;
  preferred_contact_method?: string;
  privacy_acknowledged?: boolean;
};

const INTEREST_OPTIONS = [
  { value: "inspection", label: "Booking an inspection" },
  { value: "property_information", label: "Property information" },
  { value: "price_sale_information", label: "Price / sale information" },
  { value: "contract_section_32", label: "Contract / Section 32" },
  { value: "making_an_offer", label: "Making an offer" },
  { value: "other", label: "Other" },
] as const;
const EMPTY_INTERESTS: string[] = [];

type Props = {
  open: boolean;
  title?: string;
  companyName?: string;
  initialSubject?: string;
  initialInterestedIn?: string[];
  builderFlow?: boolean;
  submitting?: boolean;
  error?: string | null;
  success?: string | null;
  onClose: () => void;
  onSubmit: (values: EnquiryValues) => Promise<void> | void;
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-primary-brown">{label}</span>
      {children}
    </label>
  );
}

export function EnquiryModal({
  open,
  title = "Send an Enquiry",
  companyName,
  initialSubject = "Property enquiry",
  initialInterestedIn = EMPTY_INTERESTS,
  builderFlow = false,
  submitting = false,
  error,
  success,
  onClose,
  onSubmit,
}: Props) {
  const [values, setValues] = useState<EnquiryValues>({
    interested_in: initialInterestedIn,
    other_interest: "",
    seeker_name: "",
    seeker_email: "",
    seeker_phone: "",
    subject: initialSubject,
    message: "",
    is_urgent: false,
    land_status: "",
    budget: "",
    timeline: "",
    preferred_contact_method: "email",
    privacy_acknowledged: false,
  });
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      // The modal is intentionally reset from the parent-selected enquiry type when opened.
      // The default array is stable so this does not create a render loop.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValues((current) => ({
        ...current,
        interested_in: initialInterestedIn,
      }));
    }
  }, [initialInterestedIn, open]);

  const update = <K extends keyof EnquiryValues>(
    key: K,
    value: EnquiryValues[K],
  ) => setValues((current) => ({ ...current, [key]: value }));

  const toggleInterest = (value: string) =>
    update(
      "interested_in",
      values.interested_in.includes(value)
        ? values.interested_in.filter((item) => item !== value)
        : [...values.interested_in, value],
    );

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!values.interested_in.length)
      return setFormError("Please select at least one option.");
    setFormError(null);
    await onSubmit(values);
  };

  const shownError = formError || error;

  return (
    <ModalWrapper isOpen={open} onClose={onClose}>
      <div
        className="max-h-[95vh] w-full max-w-[55rem] flex flex-col rounded-3xl bg-white p-4 shadow-2xl my-auto"
        data-lenis-prevent
      >
          <button
            type="button"
            onClick={onClose}
            className="mb-6 rounded-full p-1 text-primary-brown w-3"
            aria-label="Close enquiry form"
          >
            <X size={22} />
          </button>
          <div
            className="overflow-y-auto flex-1 min-h-0 custom-scrollbar px-2"
            data-lenis-prevent
          >
            <h2 className="text-[1.75rem] font-medium text-primary-brown">
              {title}
            </h2>
            {companyName && (
              <p className="mt-1 text-sm text-primary-light-brown">
                Your enquiry will go directly to {companyName}.
              </p>
            )}

            <form onSubmit={submit} className="mt-4  space-y-4">
              <fieldset>
                <legend className="mb-2 text-sm text-primary-brown">
                  I am interested in: *
                </legend>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
                  {INTEREST_OPTIONS.map(({ value, label }) => (
                    <label
                      key={value}
                      className="flex items-center gap-2 text-sm text-primary-brown"
                    >
                      <input
                        type="checkbox"
                        checked={values.interested_in.includes(value)}
                        onChange={() => toggleInterest(value)}
                        className="h-4 w-4 rounded accent-primary-brown"
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <input
                  required={values.interested_in.includes("other")}
                  value={values.other_interest}
                  onChange={(e) => update("other_interest", e.target.value)}
                  className={`${inputClass} mt-3`}
                  placeholder="Other..."
                />
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name">
                  <input
                    required
                    value={values.seeker_name}
                    onChange={(e) => update("seeker_name", e.target.value)}
                    className={inputClass}
                    placeholder="Your name"
                  />
                </Field>
                <Field label="Email address">
                  <input
                    required
                    type="email"
                    value={values.seeker_email}
                    onChange={(e) => update("seeker_email", e.target.value)}
                    className={inputClass}
                    placeholder="you@example.com"
                  />
                </Field>
              </div>

              <Field label="Phone">
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  value={values.seeker_phone}
                  onChange={(e) => update("seeker_phone", normalizeAustralianMobile(e.target.value))}
                  className={inputClass}
                  placeholder="+61 400 000 000"
                />
              </Field>

              <Field label="Subject">
                <input
                  required
                  value={values.subject}
                  onChange={(e) => update("subject", e.target.value)}
                  className={inputClass}
                />
              </Field>

              <label className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-primary-brown">
                <input
                  type="checkbox"
                  checked={values.is_urgent}
                  onChange={(e) => update("is_urgent", e.target.checked)}
                  className="h-4 w-4 rounded accent-amber-600"
                />
                <span><strong>Urgent enquiry</strong><br /><span className="text-xs text-primary-light-brown">Please select this only when you need a prompt response.</span></span>
              </label>

              <Field label="Message">
                <textarea
                  required
                  rows={5}
                  value={values.message}
                  onChange={(e) => update("message", e.target.value)}
                  className={`${inputClass} resize-none`}
                  placeholder="Tell the company what you’d like to know..."
                />
              </Field>

              {builderFlow && <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Land status">
                    <select value={values.land_status} onChange={(e) => update("land_status", e.target.value)} className={inputClass}>
                      <option value="">Select if relevant</option><option>I already own land</option><option>I am purchasing land</option><option>I am looking for land</option><option>Interested in a house and land package</option><option>Considering a knockdown rebuild</option><option>Exploring my options</option>
                    </select>
                  </Field>
                  <Field label="Preferred contact method">
                    <select value={values.preferred_contact_method} onChange={(e) => update("preferred_contact_method", e.target.value)} className={inputClass}><option value="email">Email</option><option value="phone">Phone</option><option value="sms">SMS</option></select>
                  </Field>
                  <Field label="Estimated budget"><input value={values.budget} onChange={(e) => update("budget", e.target.value)} className={inputClass} placeholder="e.g. $450,000" /></Field>
                  <Field label="Preferred timeframe"><input value={values.timeline} onChange={(e) => update("timeline", e.target.value)} className={inputClass} placeholder="e.g. 6–12 months" /></Field>
                </div>
                <label className="flex items-start gap-2 text-sm text-primary-brown"><input required type="checkbox" checked={Boolean(values.privacy_acknowledged)} onChange={(e) => update("privacy_acknowledged", e.target.checked)} className="mt-1 h-4 w-4 rounded accent-primary-brown" />I agree that Briksy and the builder may use these details to respond to my enquiry.</label>
              </>}

              {shownError && (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {shownError}
                </p>
              )}
              {success && (
                <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                  {success}
                </p>
              )}

              <div className="flex items-center gap-3  ">
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-12 rounded-full bg-primary-brown px-6 text-sm font-medium text-white transition-opacity
                 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Sending..." : "Send message"}
                </button>
                <span className="text-xs text-primary-light-brown">
                  We never share your details with providers.
                </span>
              </div>
            </form>
          </div>
        </div>
    </ModalWrapper>
  );
}
