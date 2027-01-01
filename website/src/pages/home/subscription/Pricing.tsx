// Pricing.tsx — /subs route
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  createPricingInquiry,
  getPublicPlans,
  verifyPricingInquiryAbn,
  type PublicPlan,
} from '../../../api/subscription/plan.api';
import { normalizeAustralianMobile } from '../../../utils/australianMobile';
import { getStoredAuth } from '../../../auth/auth.storage';
import FeatureTable from './components/FeatureTable';
import PlanCard from './components/PlanCard';
import PricingCtaBanner from './components/PricingCtaBanner';
import PricingFaq from './components/PricingFaq';
import PricingHero from './components/PricingHero';
import SubscriptionTabs from './components/SubscriptionTabs';
import WhyChooseBriksy from './components/WhyChooseBriksy';
import type { CellValue, FeatureSection, Plan, TabData } from './types';

const TAB_CONFIG = [
  { id: 'properties', label: 'Real Estate', family: 'property_owner' },
  { id: 'builder', label: 'Builder', family: 'builders' },
  { id: 'agents', label: 'Agents', family: 'buyers_agent' },
  { id: 'traders', label: 'Trades', family: 'trades_professional' },
  { id: 'commercial', label: 'Commercial', family: 'commercial' },
] as const;

const TAB_ALIASES: Record<string, string> = {
  builders: 'builder',
  property_owner: 'properties',
  'real-estate': 'properties',
  buyers_agent: 'agents',
  trades_professional: 'traders',
};

const SECTION_TITLES = [
  'Profile & Verification',
  'Reach & Discovery',
  'Portfolio & Content',
  'Team & Enquiries',
  'Analytics & Growth',
  'Additional Features',
] as const;

const FEATURE_KEYWORDS: { title: string; words: string[] }[] = [
  {
    title: 'Team & Enquiries',
    words: ['team', 'staff', 'seat', 'member', 'lead', 'enquir', 'client', 'inbox', 'crm', 'sms', 'email', 'notification', 'support', 'callback', 'booking', 'quot', 'review'],
  },
  {
    title: 'Analytics & Growth',
    words: ['analytic', 'insight', 'report', 'dashboard', 'export', 'csv', 'ai ', 'roi', 'yield', 'growth', 'comparison'],
  },
  {
    title: 'Portfolio & Content',
    words: ['photo', 'image', 'video', 'reel', 'short', 'tour', '3d', 'floor', 'gallery', 'promo', 'offer', 'coupon', 'portfolio'],
  },
  {
    title: 'Reach & Discovery',
    words: ['featured', 'reach', 'search', 'suburb', 'area', 'zone', 'map', 'list view', 'placement', 'homepage', 'syndication', 'targeting', 'discovery', 'emergency'],
  },
  {
    title: 'Profile & Verification',
    words: ['profile', 'verif', 'brand', 'logo', 'cover', 'description', 'website', 'social', 'propert', 'project', 'service', 'agent', 'licence', 'specialis', 'category'],
  },
];

// ponytail: /plans/public returns flat features without category metadata; upgrade when backend adds feature.category.
function getFeatureCategory(name: string): string {
  const lower = name.toLowerCase();
  const match = FEATURE_KEYWORDS.find((group) =>
    group.words.some((word) => lower.includes(word)),
  );
  return match?.title ?? 'Additional Features';
}

function toFeatureValue(feature?: PublicPlan['features'][number]): CellValue {
  if (!feature || !feature.enabled) return '—';
  if (feature.value && feature.value > 0) return `Up to ${feature.value}`;
  return true;
}

function formatFamilyLabel(family: string): string {
  return family
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function buildTabData(id: string, label: string, livePlans: PublicPlan[]): TabData {
  const featureNames = Array.from(
    new Set(livePlans.flatMap((plan) => plan.features.map((f) => f.name))),
  );

  const sections: FeatureSection[] = SECTION_TITLES.map((title) => ({
    title,
    rows: featureNames
      .filter((name) => getFeatureCategory(name) === title)
      .map((name) => ({
        label: name,
        values: livePlans.map((plan) =>
          toFeatureValue(plan.features.find((f) => f.name === name)),
        ),
      })),
  })).filter((section) => section.rows.length > 0);

  // ponytail: highlights the 2nd plan if backend hasn't marked any plan as `popular`.
  const hasPopular = livePlans.some((plan) => Boolean(plan.popular));

  const plans: Plan[] = livePlans.map((plan, index) => {
    const isPopular = Boolean(plan.popular) || (!hasPopular && livePlans.length > 1 && index === 1);
    const hidePrice = plan.show_price === false || plan.billing_enabled === false;

    return {
      id: plan.id,
      name: plan.name,
      description: plan.description ?? '',
      price: hidePrice ? null : (plan.monthly_price ?? plan.yearly_price ?? null),
      ctaLabel: hidePrice ? 'Contact Us' : `Get ${plan.name}`,
      contactSales: hidePrice,
      popular: isPopular,
      badge: isPopular ? 'Most Popular' : undefined,
      highlights: plan.features
        .filter((f) => f.enabled)
        .slice(0, 5)
        .map((f) => (f.value ? `${f.name}: up to ${f.value}` : f.name)),
      addons: plan.addons,
    };
  });

  return { id, label, plans, sections };
}

function buildTabsFromApi(publicPlans: PublicPlan[]): TabData[] {
  const byFamily = new Map<string, PublicPlan[]>();
  for (const plan of publicPlans) {
    const list = byFamily.get(plan.plan_family) ?? [];
    list.push(plan);
    byFamily.set(plan.plan_family, list);
  }

  const tabs: TabData[] = [];
  for (const meta of TAB_CONFIG) {
    const livePlans = byFamily.get(meta.family);
    if (livePlans?.length) {
      tabs.push(buildTabData(meta.id, meta.label, livePlans));
      byFamily.delete(meta.family);
    }
  }

  for (const [family, livePlans] of byFamily) {
    tabs.push(buildTabData(family, formatFamilyLabel(family), livePlans));
  }

  return tabs;
}

const INQUIRY_FIELDS = [
  ['name', 'Full name', 'text'],
  ['email', 'Email', 'email'],
  ['phone', 'Phone number', 'tel'],
  ['company_name', 'Company / organization', 'text'],
] as const;

const normalizeAbn = (value: string) => value.replace(/\D/g, '').slice(0, 11);

const EMPTY_INQUIRY_FORM = {
  name: '',
  email: '',
  phone: '',
  company_name: '',
  abn: '',
  message: '',
};

const isValidAustralianAbn = (value: string) => {
  const abn = normalizeAbn(value);
  if (abn.length !== 11) return false;
  const digits = abn.split('').map(Number);
  digits[0] -= 1;
  const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  return digits.reduce((sum, digit, index) => sum + digit * weights[index], 0) % 89 === 0;
};

const Pricing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [publicPlans, setPublicPlans] = useState<PublicPlan[]>([]);
  const [plansLoaded, setPlansLoaded] = useState(false);
  const [plansError, setPlansError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const [contactPlan, setContactPlan] = useState<Plan | null>(null);
  const [form, setForm] = useState(EMPTY_INQUIRY_FORM);
  const [abnVerification, setAbnVerification] = useState<'idle' | 'checking' | 'valid' | 'invalid' | 'unavailable'>('idle');
  const [abnVerificationMessage, setAbnVerificationMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  useEffect(() => {
    const abn = normalizeAbn(form.abn);
    if (abn.length !== 11) {
      setAbnVerification('idle');
      setAbnVerificationMessage('');
      return;
    }
    if (!isValidAustralianAbn(abn)) {
      setAbnVerification('invalid');
      setAbnVerificationMessage('This ABN fails the Australian ABN checksum.');
      return;
    }

    let active = true;
    setAbnVerification('checking');
    setAbnVerificationMessage('Checking the Australian Business Register…');
    void verifyPricingInquiryAbn(abn)
      .then((result) => {
        if (!active) return;
        setAbnVerification(result.valid ? 'valid' : 'invalid');
        setAbnVerificationMessage(result.valid
          ? (result.entityName ? `Verified: ${result.entityName}` : 'ABN verified.')
          : (result.message || 'This ABN could not be verified.'));
      })
      .catch((reason) => {
        if (!active) return;
        setAbnVerification('unavailable');
        setAbnVerificationMessage(reason?.response?.data?.message || 'ABN verification is temporarily unavailable.');
      });

    return () => { active = false; };
  }, [form.abn]);

  useEffect(() => {
    let active = true;

    getPublicPlans()
      .then((plans) => {
        if (!active) return;
        setPublicPlans(plans);
        setPlansLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setPlansError(true);
        setPlansLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [retryTick]);

  const tabs = useMemo(() => buildTabsFromApi(publicPlans), [publicPlans]);
  const rawTab = searchParams.get('tab') || searchParams.get('family');
  const urlTab = TAB_ALIASES[rawTab ?? ''] ?? rawTab;
  const activeTab = tabs.find((t) => t.id === urlTab) ?? tabs[0];

  const openInquiryModal = (plan: Plan) => {
    const auth = getStoredAuth();
    setContactPlan(plan);
    setSubmitted(false);
    setInquiryError(null);
    setAbnVerification('idle');
    setAbnVerificationMessage('');
    setForm((prev) => ({
      ...prev,
      name: auth?.user?.name ?? prev.name,
      email: auth?.user?.email ?? prev.email,
      abn: '',
    }));
  };

  const handlePlanSelect = (plan: Plan) => {
    const isContact =
      plan.contactSales ||
      plan.price === null ||
      plan.ctaLabel?.toLowerCase().includes('contact');

    if (isContact) {
      openInquiryModal(plan);
      return;
    }

    const tabParam = activeTab?.id ?? '';
    navigate(`/checkout?plan=${encodeURIComponent(plan.id)}&from_tab=${encodeURIComponent(tabParam)}`);
  };

  const handleTalkToTeam = () => {
    const targetPlan = activeTab?.plans.find((p) => p.contactSales) ?? activeTab?.plans[0];
    if (targetPlan) {
      openInquiryModal({ ...targetPlan, name: 'Briksy Business' });
    }
  };

  const handleSubmitInquiry = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!contactPlan) return;
    if (abnVerification !== 'valid') {
      setInquiryError(abnVerificationMessage || 'Please enter a valid, active ABN before sending your enquiry.');
      return;
    }
    setSubmitting(true);
    try {
      await createPricingInquiry({ ...form, abn: normalizeAbn(form.abn), plan_id: contactPlan.id });
      setForm(EMPTY_INQUIRY_FORM);
      setAbnVerification('idle');
      setAbnVerificationMessage('');
      setSubmitted(true);
    } catch (reason: any) {
      setInquiryError(
        reason?.response?.data?.message ?? 'Unable to send your enquiry. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen pt-20 bg-cream font-helvetica text-primary-brown">
      <PricingHero
        onExplorePlans={() => document.getElementById('pricing-plans')?.scrollIntoView({ behavior: 'smooth' })}
        onTalkToTeam={handleTalkToTeam}
      />

      <WhyChooseBriksy />

      <section id="pricing-plans" className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-20 pt-8 pb-12">
        <div className="text-left md:text-center max-w-2xl md:mx-auto">
          <h2 className="text-[1.5rem] md:text-[2.375rem] font-medium tracking-tight leading-tight text-primary-brown md:hidden">
            Choose Your Business Category
          </h2>
          <h2 className="hidden md:block text-[2.375rem] font-medium tracking-tight leading-tight text-primary-brown">
            Pricing for professionals and businesses
          </h2>
          <p className="mt-2 text-[0.875rem] text-primary-brown/80 md:hidden">
            Select a category to view plans, features and inclusions.
          </p>
          <p className="mt-2.5 hidden md:block text-[0.9375rem] text-primary-brown/80 leading-relaxed">
            We&apos;re Australia&apos;s only portal with hyper-local street and suburb reviews, plus
            maximised branding opportunities right across the site to bring you more leads.
          </p>
        </div>

        {!plansLoaded ? (
          <div className="mt-8 rounded-[20px] border border-ash-brown px-4 sm:px-6 lg:px-8 py-6 md:py-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="h-[360px] rounded-[16px] bg-white/70 border border-sand animate-pulse" />
              ))}
            </div>
          </div>
        ) : plansError ? (
          <div className="mt-8 rounded-[20px] border border-sand bg-white px-6 py-12 text-center">
            <p className="text-[0.9375rem] text-primary-brown">
              Unable to load subscription plans right now.
            </p>
            <button
              type="button"
              onClick={() => {
                setPlansError(false);
                setPlansLoaded(false);
                setRetryTick((n) => n + 1);
              }}
              className="mt-4 rounded-full bg-primary-brown px-5 py-2 text-[0.875rem] font-medium text-white cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : activeTab ? (
          <div className="mt-8">
            <SubscriptionTabs
              tabs={tabs}
              activeId={activeTab.id}
              onChange={(nextTabId) => setSearchParams({ tab: nextTabId }, { replace: true })}
            />
            <div className="mt-3 mb-4 md:hidden">
              <h3 className="text-[1.125rem] font-semibold text-primary-brown">{activeTab.label} Plans</h3>
              <p className="mt-0.5 text-xs text-earth-brown">
                Compare {activeTab.label.toLowerCase()} plans, features and inclusions.
              </p>
            </div>
            <div key={activeTab.id} className="animate-fade-in md:rounded-[20px] md:border md:border-primary-bleach lg:mx-[5%] xl:mx-[15%] 2xl:mx-[7%] px-0 md:px-6 lg:px-4 py-2 md:py-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 2xl:grid-cols-4 gap-4 lg:gap-5">
                {activeTab.plans.map((plan) => (
                  <PlanCard key={plan.id} plan={plan} onContact={handlePlanSelect} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 rounded-[20px] border border-sand bg-white px-6 py-12 text-center text-[0.9375rem] text-primary-light-brown">
            No subscription plans are currently available.
          </div>
        )}
      </section>

      {activeTab && activeTab.sections.length > 0 && (
        <section className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-20 pb-12">
          <FeatureTable plans={activeTab.plans} sections={activeTab.sections} />
        </section>
      )}

      <section className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-20 pb-12">
        <PricingFaq />
      </section>

      <section className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-20 pb-16">
        <PricingCtaBanner onTalkToTeam={handleTalkToTeam} />
      </section>

      {contactPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setContactPlan(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {submitted ? (
              <div className="py-8 text-center">
                <h2 className="text-2xl font-medium">Thanks!</h2>
                <p className="mt-3 text-sm text-primary-light-brown">
                  Our team will contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setContactPlan(null)}
                  className="mt-6 rounded-full bg-primary-brown px-6 py-2 text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitInquiry} className="space-y-4">
                <div>
                  <h2 className="text-2xl font-medium">Contact us about {contactPlan.name}</h2>
                  <p className="mt-1 text-sm text-primary-light-brown">
                    Tell us a little about your requirements.
                  </p>
                </div>

                {INQUIRY_FIELDS.map(([key, label, type]) => (
                  <input
                    key={key}
                    required
                    type={type}
                    placeholder={label}
                    value={form[key]}
                    onChange={(event) => setForm({ ...form, [key]: key === 'phone' ? normalizeAustralianMobile(event.target.value) : event.target.value })}
                    className="w-full rounded-xl border border-sand px-4 py-3 text-sm outline-none"
                  />
                ))}

                <div>
                  <input
                    required
                    inputMode="numeric"
                    placeholder="ABN"
                    value={form.abn}
                    onChange={(event) => setForm({ ...form, abn: normalizeAbn(event.target.value) })}
                    className="w-full rounded-xl border border-sand px-4 py-3 text-sm outline-none"
                    aria-describedby="pricing-abn-status"
                  />
                  {abnVerificationMessage && (
                    <p id="pricing-abn-status" className={`mt-1 text-xs ${abnVerification === 'valid' ? 'text-green-700' : abnVerification === 'checking' ? 'text-primary-light-brown' : 'text-red-600'}`}>
                      {abnVerificationMessage}
                    </p>
                  )}
                </div>

                <textarea
                  required
                  rows={4}
                  placeholder="Message / requirements"
                  value={form.message}
                  onChange={(event) => setForm({ ...form, message: event.target.value })}
                  className="w-full rounded-xl border border-sand px-4 py-3 text-sm outline-none"
                />

                {inquiryError && (
                  <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {inquiryError}
                  </p>
                )}

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setContactPlan(null)}
                    className="rounded-full border border-sand px-5 py-2 text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-primary-brown px-5 py-2 text-sm text-white cursor-pointer"
                  >
                    {submitting ? 'Sending...' : 'Send inquiry'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default Pricing;
