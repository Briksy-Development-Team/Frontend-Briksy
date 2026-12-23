import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Check, ChevronDown, ChevronLeft, Lock, ShieldCheck } from "lucide-react";

import {
  createDirectCheckout,
  createPricingInquiry,
  getPublicPlans,
  type PublicAddon,
  type PublicPlan,
} from "../../api/subscription/plan.api";
import {
  getCheckoutInvitation,
  payCheckoutInvitation,
} from "../../api/checkoutInvitation.api";
import { getStoredAuth } from "../../auth/auth.storage";
import { normalizeAustralianMobile } from "../../utils/australianMobile";
import { getServiceCategories, type PublicServiceCategory } from "../../api/serviceCategories.api";

type CheckoutProduct = {
  id: string;
  name: string;
  plan_family?: string;
  description?: string | null;
  monthly_price: number;
  yearly_price: number | null;
  currency: string;
  billing_cycle: "monthly" | "yearly";
  popular?: boolean;
  show_price?: boolean;
  features?: { name: string; enabled: boolean; value?: number | null }[];
  addons?: PublicAddon[];
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  company_name: "",
  business_type: "organisation",
  service_category_id: "",
  abn_number: "",
  address: "",
  state: "",
  postcode: "",
  password: "",
  password_confirmation: "",
  message: "",
};

const familyMap: Record<string, string> = {
  builder: "builders",
  builders: "builders",
  properties: "property_owner",
  "real-estate": "property_owner",
};

const inputClass =
  "w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm text-primary-brown outline-none transition focus:border-primary-brown";
const eyebrow = "text-xs font-medium uppercase tracking-[0.2em] text-primary-light-brown";

const toProduct = (plan: PublicPlan): CheckoutProduct => ({
  ...plan,
  monthly_price: plan.monthly_price ?? 0,
  yearly_price: plan.yearly_price ?? null,
  currency: plan.currency ?? "AUD",
  billing_cycle: "monthly",
  show_price: plan.show_price !== false,
});

const errorMessage = (reason: unknown, fallback: string) =>
  (reason as { response?: { data?: { message?: string } } })?.response?.data?.message ?? fallback;

const normalizeAbn = (value: string) => value.replace(/\D/g, "").slice(0, 11);

const isValidAustralianAbn = (value: string) => {
  const abn = normalizeAbn(value);
  if (!/^\d{11}$/.test(abn)) return false;

  const digits = abn.split("").map(Number);
  digits[0] -= 1;
  const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];

  return digits.reduce((sum, digit, index) => sum + digit * weights[index], 0) % 89 === 0;
};

const CheckoutInvitationPage = () => {
  const { token = "" } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const direct = !token;
  const auth = getStoredAuth();

  const [product, setProduct] = useState<CheckoutProduct | null>(null);
  const [availablePlans, setAvailablePlans] = useState<PublicPlan[]>([]);
  const [serviceCategories, setServiceCategories] = useState<PublicServiceCategory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "monthly",
  );
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [isChangingPlan, setIsChangingPlan] = useState(false);
  const [isPlanMenuOpen, setIsPlanMenuOpen] = useState(false);
  const planPickerRef = useRef<HTMLDivElement>(null);
  const searchParamsKey = searchParams.toString();

  useEffect(() => {
    if (!isChangingPlan || !isPlanMenuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setIsPlanMenuOpen(false); };
    const onDown = (e: MouseEvent) => {
      if (!planPickerRef.current?.contains(e.target as Node | null)) setIsPlanMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [isChangingPlan, isPlanMenuOpen]);
  const [form, setForm] = useState({
    ...emptyForm,
    name: auth?.user?.name ?? "",
    email: auth?.user?.email ?? "",
  });
  const isTradesProfessional = product?.plan_family === "trades_professional";

  useEffect(() => {
    if (!isTradesProfessional) {
      setServiceCategories([]);
      return;
    }
    void getServiceCategories().then(setServiceCategories).catch(() => setServiceCategories([]));
  }, [isTradesProfessional]);

  const fromTab = searchParams.get("from_tab");
  const returnUrl = searchParams.get("from") || searchParams.get("return_url");
  const handleBack = () =>
    navigate(
      fromTab
        ? `/subs?tab=${encodeURIComponent(fromTab)}`
        : returnUrl || "/subs",
    );

  useEffect(() => {
    const checkoutParams = new URLSearchParams(searchParamsKey);
    setError(null);
    setInquirySubmitted(false);

    const cycle =
      checkoutParams.get("cycle") || checkoutParams.get("billing_cycle");
    if (cycle === "yearly" || cycle === "monthly") setBillingCycle(cycle);

    // Invitation checkout
    if (token) {
      getCheckoutInvitation(token)
        .then(({ plan, customer }) => {
          const invCycle =
            plan.billing_cycle === "yearly" ? "yearly" : "monthly";
          setProduct({ ...plan, billing_cycle: invCycle, show_price: true });
          setBillingCycle(invCycle);
          setForm((f) => ({
            ...f,
            name: f.name || customer.name || "",
            email: f.email || customer.email || "",
            phone: customer.phone || "",
            company_name: customer.company_name || "",
          }));
        })
        .catch((reason) =>
          setError(
            errorMessage(reason, "This checkout link is not available."),
          ),
        );
      return;
    }

    // Direct checkout
    const planId = checkoutParams.get("plan");
    const familyParam = checkoutParams.get("family") ?? "";
    const family = familyMap[familyParam] ?? familyParam;
    const addons = checkoutParams.get("addons");

    getPublicPlans()
      .then((plans) => {
        if (!plans.length)
          return setError(
            "No public subscription plans are currently available.",
          );

        const inFamily = plans.filter((p) => p.plan_family === family);
        const plan =
          plans.find((p) => p.id === planId) ||
          inFamily.find((p) => p.popular && p.show_price !== false && p.billing_enabled !== false) ||
          inFamily.find((p) => p.show_price !== false && p.billing_enabled !== false) ||
          plans.find((p) => p.popular && p.show_price !== false && p.billing_enabled !== false) ||
          plans.find((p) => p.show_price !== false && p.billing_enabled !== false);

        if (!plan) {
          return setError("No subscription plans are currently available for online checkout.");
        }

        setAvailablePlans(
          plans.filter((p) => p.plan_family === plan.plan_family),
        );
        setProduct(toProduct(plan));
        if (addons)
          setSelectedAddons(
            addons
              .split(",")
              .map((id) => id.trim())
              .filter(Boolean),
          );
      })
      .catch((reason) =>
        setError(errorMessage(reason, "Unable to load checkout plans.")),
      );
  }, [searchParamsKey, token]);

  if (searchParams.get("cancelled")) {
    return (
      <State
        title="Checkout cancelled"
        message="No payment was taken. You can return to the plan while it is still available."
        onBack={handleBack}
      />
    );
  }
  if (error)
    return (
      <State title="Checkout unavailable" message={error} onBack={handleBack} />
    );
  if (!product)
    return <State title="Loading checkout" message="Please wait..." />;
  if (inquirySubmitted) {
    return (
      <State
        title="Inquiry Received"
        message={`Thank you! Your inquiry about the ${product.name} plan has been received. Our team will contact you shortly.`}
        onBack={handleBack}
      />
    );
  }

  const isContactPlan = product.show_price === false;
  const yearlyPrice = product.yearly_price ?? 0;
  const hasYearly = yearlyPrice > 0;
  const yearly = billingCycle === "yearly" && hasYearly;
  const discount =
    hasYearly && product.monthly_price
      ? Math.round(100 - (yearlyPrice * 100) / (product.monthly_price * 12))
      : 0;

  const addonPrice = (addon: PublicAddon) =>
    addon.pricing_type === "one_time"
      ? (addon.one_time_price ?? addon.monthly_price ?? 0)
      : yearly
        ? (addon.yearly_price ?? (addon.monthly_price ?? 0) * 12)
        : (addon.monthly_price ?? addon.one_time_price ?? 0);

  const chosenAddons =
    product.addons?.filter((addon) => selectedAddons.includes(addon.id)) ?? [];
  const addonTotal = chosenAddons.reduce(
    (sum, addon) => sum + addonPrice(addon),
    0,
  );
  const totalAmount =
    (yearly ? yearlyPrice : product.monthly_price) + addonTotal;
  const features = (product.features ?? [])
    .filter((feature) => feature.enabled)
    .slice(0, 8);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!isContactPlan && !isValidAustralianAbn(form.abn_number)) {
      setError("Please enter a valid Australian ABN. It must be 11 digits and pass the ABN checksum.");
      setSubmitting(false);
      return;
    }

    try {
      if (isContactPlan) {
        const { name, email, phone, company_name, message } = form;
        await createPricingInquiry({
          plan_id: product.id,
          name,
          email,
          phone,
          company_name,
          message,
        });
        setInquirySubmitted(true);
      } else {
        const result = direct
          ? await createDirectCheckout({
              ...form,
              plan_id: product.id,
              billing_cycle: yearly ? "yearly" : "monthly",
              addons: chosenAddons.map((addon) => ({
                addon_id: addon.id,
                quantity: 1,
              })),
            })
          : await payCheckoutInvitation(token, form);
        window.location.assign(result.checkout_url);
      }
    } catch (reason) {
      setError(errorMessage(reason, "Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  // Plain function (not a component) so inputs keep focus while typing
  const field = (
    key: keyof typeof emptyForm,
    label: string,
    placeholder: string,
    type = "text",
  ) => (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-primary-brown">
        {label}
      </label>
      <input
        required
        type={type}
        minLength={type === "password" ? 8 : undefined}
        placeholder={placeholder}
        className={inputClass}
        maxLength={key === "abn_number" ? 11 : undefined}
        inputMode={key === "abn_number" ? "numeric" : undefined}
        pattern={key === "abn_number" ? "[0-9]{11}" : undefined}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: key === "phone" ? normalizeAustralianMobile(e.target.value) : key === "abn_number" ? normalizeAbn(e.target.value) : e.target.value })}
      />
    </div>
  );

  return (
    <main className="min-h-screen bg-cream px-4 pb-20 pt-28 font-helvetica text-primary-brown">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-4 max-w-6xl">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-xs font-medium text-primary-light-brown transition hover:text-primary-brown"
          >
            <ChevronLeft className="h-5 w-5" />
            Back to {fromTab ? `${fromTab} plans` : "plans"}
          </button>
        </div>

        <header className="mb-10 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-primary-light-brown">
            {isContactPlan ? "Briksy plan inquiry" : "Briksy secure checkout"}
          </p>
          <h1 className="mt-3 text-3xl font-normal tracking-tight sm:text-4xl lg:text-5xl">
            {isContactPlan
              ? `Inquire about ${product.name}`
              : `Complete your ${product.name} plan`}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-primary-light-brown sm:text-lg">
            {isContactPlan
              ? "Tell us about your business and requirements to get tailored pricing."
              : "Confirm your plan, add anything you need, and continue securely to Stripe."}
          </p>
        </header>

        <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[400px_1fr] xl:grid-cols-[420px_1fr]">
          {/* Order summary */}
          <aside className="sticky top-28 space-y-5 rounded-[20px] border border-sand bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between">
              <span className={eyebrow}>Your Plan</span>
              {direct && availablePlans.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !isChangingPlan;
                    setIsChangingPlan(next);
                    setIsPlanMenuOpen(next);
                  }}
                  className="text-xs font-medium hover:underline cursor-pointer"
                >
                  {isChangingPlan ? "Done" : "Change"}
                </button>
              )}
            </div>

            {isChangingPlan ? (
              <div ref={planPickerRef} className="relative">
                <button
                  type="button"
                  aria-label="Choose plan"
                  aria-expanded={isPlanMenuOpen}
                  onClick={() => setIsPlanMenuOpen((prev) => !prev)}
                  className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-lg px-3 py-[7px] text-left text-[13px] text-primary-brown transition cursor-pointer ${
                    isPlanMenuOpen
                      ? "border-[1.5px] border-primary-brown bg-white"
                      : "border border-stone-border bg-ivory"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-primary-light-brown" />
                    <span className="truncate font-medium">
                      {product.name} —{" "}
                      {isContactPlan
                        ? "Contact us"
                        : `${product.currency} ${product.monthly_price}/mo`}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                      isPlanMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isPlanMenuOpen && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-stone-border bg-white shadow-[0_12px_32px_rgba(52,37,17,0.16)]">
                    <div className="flex items-center justify-between gap-2 border-b border-stone-border bg-cream-linen px-3.5 py-[9px] text-[12.5px] font-medium text-primary-light-brown">
                      <span>Select Plan</span>
                      <span className="rounded-full border border-stone-border bg-white px-2.5 py-0.5 text-xs font-medium text-primary-light-brown">
                        {availablePlans.length} options
                      </span>
                    </div>
                    <div className="max-h-[240px] space-y-0.5 overflow-y-auto p-1.5">
                      {availablePlans.map((plan) => {
                        const isSelected = plan.id === product.id;
                        const label =
                          plan.show_price === false
                            ? "Contact us"
                            : `${plan.currency ?? "AUD"} ${plan.monthly_price ?? 0}/mo`;
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => {
                              setProduct(toProduct(plan));
                              setSelectedAddons([]);
                              setIsPlanMenuOpen(false);
                              setIsChangingPlan(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-[9px] text-left text-[13px] transition cursor-pointer ${
                              isSelected
                                ? "bg-primary-brown font-medium text-white"
                                : "text-primary-brown hover:bg-cream-light"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <ShieldCheck
                                className={`h-4 w-4 shrink-0 ${
                                  isSelected ? "text-white" : "text-primary-light-brown"
                                }`}
                              />
                              <span className="truncate">
                                {plan.name} — {label}
                              </span>
                            </span>
                            {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-3xl font-medium tracking-tight">
                    {product.name}
                  </h2>
                  {product.popular && (
                    <span className="rounded-full bg-primary-bleach px-2.5 py-0.5 text-xs font-medium">
                      Most Popular
                    </span>
                  )}
                </div>
                {product.description && (
                  <p className="text-xs leading-relaxed text-primary-light-brown">
                    {product.description}
                  </p>
                )}
              </div>
            )}

            {direct && !isContactPlan && hasYearly && (
              <div className="flex rounded-full bg-cream p-1">
                {(["monthly", "yearly"] as const).map((cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setBillingCycle(cycle)}
                    className={`flex-1 rounded-full py-2 text-xs font-medium capitalize transition ${
                      billingCycle === cycle
                        ? "bg-white shadow-sm"
                        : "text-primary-light-brown hover:text-primary-brown"
                    }`}
                  >
                    {cycle}
                    {cycle === "yearly" &&
                      discount > 0 &&
                      ` · save ${discount}%`}
                  </button>
                ))}
              </div>
            )}

            <div className="h-px bg-sand" />

            {features.length > 0 && (
              <>
                <div className="space-y-3">
                  <p className={eyebrow}>Included</p>
                  <div className="space-y-2.5">
                    {features.map((feature) => (
                      <div
                        key={feature.name}
                        className="flex items-start gap-2.5 text-xs"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          {feature.name}
                          {feature.value ? ` — up to ${feature.value}` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-px bg-sand" />
              </>
            )}

            {isContactPlan ? (
              <div className="rounded-xl bg-cream p-4 text-center">
                <p className="text-sm font-medium">Custom Enterprise Pricing</p>
                <p className="mt-1 text-xs text-primary-light-brown">
                  Contact our sales team for bespoke quotes and volume
                  discounts.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span>{product.name} plan</span>
                    <span className="font-medium">
                      {product.currency}{" "}
                      {(yearly
                        ? yearlyPrice
                        : product.monthly_price
                      ).toLocaleString()}
                    </span>
                  </div>
                  {chosenAddons.map((addon) => (
                    <div key={addon.id} className="flex justify-between">
                      <span className="truncate pr-2">
                        {addon.name}
                        {addon.pricing_type === "one_time" && " · one-time"}
                      </span>
                      <span className="whitespace-nowrap font-medium">
                        {product.currency} {addonPrice(addon).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="h-px bg-sand" />

                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-sm font-medium">Total due today</p>
                    <p className="text-xs text-primary-light-brown">
                      Billed {yearly ? "yearly" : "monthly"} · cancel anytime
                    </p>
                  </div>
                  <p className="text-3xl font-medium tracking-tight">
                    {product.currency} {totalAmount.toLocaleString()}
                  </p>
                </div>
              </>
            )}

            <div className="flex items-start gap-2.5 rounded-xl bg-cream p-3.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-muted-brown" />
              <p className="text-xs leading-relaxed text-primary-light-brown">
                ABN and business verification included. Payment is handled
                securely by Stripe. Briksy never stores card details.
              </p>
            </div>
          </aside>

          {/* Form */}
          <form
            onSubmit={submit}
            className="space-y-6 rounded-[20px] border border-sand bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-medium">
                  {isContactPlan
                    ? "Business inquiry details"
                    : "Account and business details"}
                </h2>
                <p className="mt-1 text-xs text-primary-light-brown sm:text-sm">
                  {isContactPlan
                    ? "Our team will review your requirements and get in touch with you."
                    : auth?.user
                      ? `Logged in as ${auth.user.email}. Complete business verification below.`
                      : "Used to verify your business and create your Briksy account."}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary-bleach px-3 py-1 text-xs font-medium">
                <Lock className="h-3.5 w-3.5" />
                Secure
              </div>
            </div>

            <div className="space-y-3.5">
              <h3 className={eyebrow}>Your Details</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("name", "Full name", "e.g. John Doe")}
                {field("email", "Email", "john@example.com", "email")}
                {field("phone", "Phone number", "+61 400 000 000", "tel")}
                {field(
                  "company_name",
                  "Company / organisation",
                  "e.g. Acme Constructions",
                )}
              </div>
            </div>

            {isContactPlan ? (
              <div className="space-y-3.5">
                <h3 className={eyebrow}>Your Requirements</h3>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Tell us about your team or requirements
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe your requirements, team size, or expected volume..."
                    className={inputClass}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-3.5">
                  <h3 className={eyebrow}>Business Verification</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {field("abn_number", "ABN", "11-digit ABN")}
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">
                        Business type
                      </label>
                      <select
                        className={inputClass}
                        required
                        value={form.business_type}
                        onChange={(e) =>
                          setForm({ ...form, business_type: e.target.value })
                        }
                      >
                        <option value="organisation">Organisation</option>
                        <option value="company">Company</option>
                        <option value="solo_trader">Sole trader</option>
                      </select>
                    </div>
                  </div>
                  {isTradesProfessional && (
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">Professional category</label>
                      <select
                        className={inputClass}
                        required
                        value={form.service_category_id}
                        onChange={(e) => setForm({ ...form, service_category_id: e.target.value })}
                      >
                        <option value="">Select the category that defines your business</option>
                        {serviceCategories.map((category) => <option key={category.id ?? category.slug} value={category.id}>{category.label || category.name || category.slug}</option>)}
                      </select>
                      <p className="mt-1 text-xs text-primary-light-brown">Your services will be limited to this professional category.</p>
                    </div>
                  )}
                  {field("address", "Address", "Street address")}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {field("state", "State", "e.g. NSW")}
                    {field("postcode", "Postcode", "e.g. 2000")}
                  </div>
                </div>

                {!auth?.user && (
                  <div className="space-y-3.5">
                    <h3 className={eyebrow}>Account</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {field(
                        "password",
                        "Password",
                        "At least 8 characters",
                        "password",
                      )}
                      {field(
                        "password_confirmation",
                        "Confirm password",
                        "Repeat password",
                        "password",
                      )}
                    </div>
                  </div>
                )}

                {direct && !!product.addons?.length && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <h3 className={eyebrow}>Add-ons</h3>
                      <span className="text-xs">
                        {chosenAddons.length} selected · {product.currency}{" "}
                        {addonTotal.toLocaleString()}/{yearly ? "yr" : "mo"}
                      </span>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {product.addons.map((addon) => {
                        const isSelected = selectedAddons.includes(addon.id);
                        const price = addonPrice(addon);
                        return (
                          <div
                            key={addon.id}
                            onClick={() =>
                              setSelectedAddons(
                                isSelected
                                  ? selectedAddons.filter(
                                      (id) => id !== addon.id,
                                    )
                                  : [...selectedAddons, addon.id],
                              )
                            }
                            className={`flex cursor-pointer select-none items-center justify-between gap-3 rounded-xl border p-3 transition ${
                              isSelected
                                ? "border-primary-brown bg-cream"
                                : "border-sand bg-white hover:border-primary-brown/30"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <div
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                                  isSelected
                                    ? "border-primary-brown bg-primary-brown text-white"
                                    : "border-sand bg-white"
                                }`}
                              >
                                {isSelected && <Check className="h-3 w-3" />}
                              </div>
                              <span className="truncate text-xs font-medium">
                                {addon.name}
                              </span>
                            </div>
                            <span className="shrink-0 text-xs text-primary-light-brown">
                              {price === 0
                                ? "Included"
                                : `+${product.currency} ${price.toLocaleString()}${addon.pricing_type === "one_time" ? " once" : ""}`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="h-px bg-sand" />

            <label className="flex cursor-pointer select-none items-center gap-3 text-sm">
              <input
                type="checkbox"
                required
                className="h-4 w-4 accent-primary-brown"
              />
              <span>
                I accept the{" "}
                <a
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-primary-light-brown"
                >
                  Terms of Use
                </a>{" "}
                and{" "}
                <a
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-primary-light-brown"
                >
                  Privacy Policy
                </a>
              </span>
            </label>

            {error && (
              <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center rounded-full bg-primary-brown text-sm font-medium text-white shadow-sm transition hover:bg-primary-brown/90 disabled:opacity-60"
            >
              {submitting
                ? isContactPlan
                  ? "Submitting inquiry..."
                  : "Preparing secure checkout..."
                : isContactPlan
                  ? "Send inquiry"
                  : `Continue to Stripe checkout · ${product.currency} ${totalAmount.toLocaleString()}`}
            </button>

            <p className="text-center text-xs text-primary-light-brown">
              {isContactPlan
                ? "Our team usually responds within 1 business day."
                : "Your payment details are handled securely by Stripe. You can cancel or change plan any time."}
            </p>
          </form>
        </div>
      </div>
    </main>
  );
};

const State = ({
  title,
  message,
  onBack,
}: {
  title: string;
  message: string;
  onBack?: () => void;
}) => (
  <main className="flex min-h-[70vh] items-center justify-center bg-cream px-4 font-helvetica text-primary-brown">
    <div className="max-w-md rounded-3xl border border-sand bg-white p-8 text-center shadow-sm">
      <h1 className="text-2xl font-medium">{title}</h1>
      <p className="mt-3 text-sm text-primary-light-brown">{message}</p>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mt-6 rounded-full bg-primary-brown px-6 py-2.5 text-xs font-medium text-white transition hover:opacity-90"
        >
          Return to plans
        </button>
      )}
    </div>
  </main>
);

export default CheckoutInvitationPage;
