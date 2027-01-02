import { Component, type ErrorInfo, type ReactNode, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Content } from "../../../_metronic/layout/components/content";
import { PageHeader } from "../../modules/apps/shared_table/entity-list/components/header/PageHeader";
import { fetchBillingCurrentSubscriptionApi, verifyBillingCheckoutSessionApi } from "../../services/features/billing/billing.api";
import type { BillingCheckoutVerificationResponse, CompanySubscription } from "../../services/features/billing/billing.types";
import { useAuth } from "../../modules/auth";

const formatDate = (value?: string | null) => {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString("en-AU");
};

const formatMoney = (amount?: number | null, currency?: string | null) => {
  if (amount === null || amount === undefined) return "N/A";
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) return "N/A";

  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: (currency ?? "AUD").toUpperCase(),
    }).format(numericAmount);
  } catch {
    return `${currency ?? "AUD"} ${numericAmount.toFixed(2)}`;
  }
};

function BillingSuccessContent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [subscription, setSubscription] = useState<CompanySubscription | null>(null);
  const [stripeDetails, setStripeDetails] = useState<BillingCheckoutVerificationResponse["stripe_details"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string>("Verifying your payment...");
  const { refreshSession } = useAuth();

  const checkoutSessionId = useMemo(() => searchParams.get("session_id"), [searchParams]);

  useEffect(() => {
    let active = true;
    const storageKey = checkoutSessionId ? `billing-checkout-verified:${checkoutSessionId}` : "billing-checkout-current";

    const run = async () => {
      try {
        const alreadyVerified = checkoutSessionId ? sessionStorage.getItem(storageKey) === "true" : false;
        if (checkoutSessionId && alreadyVerified) {
          const current = await fetchBillingCurrentSubscriptionApi();
          if (!active) return;
          setSubscription(current);
          try { await refreshSession(); } catch { /* webhook may still be syncing */ }
          setMessage("Payment confirmed. Your subscription data has already been refreshed.");
          window.history.replaceState({}, document.title, window.location.pathname);
          return;
        }

        if (checkoutSessionId) {
          let verification = await verifyBillingCheckoutSessionApi(checkoutSessionId);
          for (let attempt = 1; attempt < 5 && verification.subscription?.status !== "active" && verification.subscription?.status !== "trialing"; attempt += 1) {
            await new Promise((resolve) => window.setTimeout(resolve, 1500));
            verification = await verifyBillingCheckoutSessionApi(checkoutSessionId);
          }
          if (!active) return;

          setSubscription(verification.subscription ?? null);
          try { await refreshSession(); } catch { /* webhook may still be syncing */ }
          setStripeDetails(verification.stripe_details ?? null);
          setMessage(
            verification.checkout_status === "complete"
              ? "Payment confirmed. Your subscription has been refreshed."
              : "Payment is still syncing. Stripe may take a moment to finalize the subscription.",
          );
          if (["active", "trialing"].includes(verification.subscription?.status ?? "")) {
            sessionStorage.setItem(storageKey, "true");
          }
          window.history.replaceState({}, document.title, window.location.pathname);
        } else {
          const current = await fetchBillingCurrentSubscriptionApi();
          if (!active) return;

          setSubscription(current);
          try { await refreshSession(); } catch { /* webhook may still be syncing */ }
          setStripeDetails(null);
          setMessage("Payment completed. Your subscription data has been refreshed.");
        }
      } catch (error) {
        if (!active) return;
        setMessage(error instanceof Error ? error.message : "Unable to verify your payment right now.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void run();

    return () => {
      active = false;
    };
  }, [checkoutSessionId, refreshSession]);

  const planName = subscription?.plan?.name ?? "Unknown";
  const amount =
    subscription?.amount ??
    (subscription?.plan
      ? subscription.billing_cycle === "yearly"
        ? subscription.plan.yearly_price ?? subscription.plan.monthly_price ?? null
        : subscription.plan.monthly_price ?? subscription.plan.yearly_price ?? null
      : null);
  const billingPeriod = subscription?.billing_cycle ? subscription.billing_cycle.charAt(0).toUpperCase() + subscription.billing_cycle.slice(1) : "N/A";

  return (
    <Content>
      <PageHeader title="Billing Success" subtitle="Stripe checkout completed" />
      <div className="card">
        <div className="card-body p-8">
          <div className="d-flex align-items-start gap-4">
            <div className="symbol symbol-50px symbol-circle bg-light-success text-success">
              <i className="bi bi-check2-circle fs-2hx" />
            </div>
            <div className="flex-grow-1">
              <h3 className="fw-bold mb-2">{loading ? "Confirming payment..." : "Subscription updated"}</h3>
              <p className="text-muted mb-4">{message}</p>

              {subscription ? (
                <div className="border rounded-4 p-4 mb-4 bg-light">
                  <div className="row g-4">
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Plan</div>
                      <div className="fw-semibold">{planName}</div>
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Amount</div>
                      <div className="fw-semibold">{formatMoney(amount, subscription.currency)}</div>
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Billing Period</div>
                      <div className="fw-semibold">{billingPeriod}</div>
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Next Renewal</div>
                      <div className="fw-semibold">{formatDate(subscription.current_period_end)}</div>
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Invoice Number</div>
                      <div className="fw-semibold">{subscription.latest_invoice_id ?? "Unavailable"}</div>
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Subscription Status</div>
                      <div className="fw-semibold text-capitalize">{subscription.status}</div>
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Subscription ID</div>
                      <div className="fw-semibold text-break">{stripeDetails?.subscription_id ?? subscription.stripe_subscription_id ?? "Unavailable"}</div>
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Customer ID</div>
                      <div className="fw-semibold text-break">{stripeDetails?.customer_id ?? subscription.stripe_customer_id ?? "Unavailable"}</div>
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Invoice</div>
                      {stripeDetails?.invoice_download_url ? (
                        <a className="fw-semibold" href={stripeDetails.invoice_download_url} target="_blank" rel="noreferrer">
                          Download invoice
                        </a>
                      ) : (
                        <div className="fw-semibold text-break">{stripeDetails?.invoice_id ?? subscription.latest_invoice_id ?? "Unavailable"}</div>
                      )}
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Payment Method</div>
                      <div className="fw-semibold">{stripeDetails?.payment_method ?? "Unavailable"}</div>
                    </div>
                    <div className="col-md-4">
                      <div className="text-muted fs-8">Transaction Timestamp</div>
                      <div className="fw-semibold">{stripeDetails?.transaction_timestamp ? new Date(stripeDetails.transaction_timestamp).toLocaleString("en-AU") : "Unavailable"}</div>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="d-flex flex-wrap gap-3">
                <button type="button" className="btn btn-primary" onClick={() => navigate("/admin/invoices")}>
                  Go to Invoices
                </button>
                <button type="button" className="btn btn-light" onClick={() => navigate("/admin/dashboard")}>
                  Go to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Content>
  );
}

type BillingSuccessBoundaryProps = { children: ReactNode };
type BillingSuccessBoundaryState = { hasError: boolean };

class BillingSuccessBoundary extends Component<BillingSuccessBoundaryProps, BillingSuccessBoundaryState> {
  state: BillingSuccessBoundaryState = { hasError: false };

  static getDerivedStateFromError(): BillingSuccessBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Billing success page failed to render.", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Content>
          <PageHeader title="Payment received" subtitle="We could not display the subscription details." />
          <div className="card">
            <div className="card-body p-8">
              <p className="text-muted mb-4">Your payment may still be processing. Please open Billing or return to the dashboard to continue.</p>
              <div className="d-flex gap-3">
                <button type="button" className="btn btn-primary" onClick={() => window.location.assign("/admin/billing")}>Go to Billing</button>
                <button type="button" className="btn btn-light" onClick={() => window.location.assign("/admin/dashboard")}>Go to Dashboard</button>
              </div>
            </div>
          </div>
        </Content>
      );
    }

    return this.props.children;
  }
}

export default function BillingSuccessPage() {
  return <BillingSuccessBoundary><BillingSuccessContent /></BillingSuccessBoundary>;
}
