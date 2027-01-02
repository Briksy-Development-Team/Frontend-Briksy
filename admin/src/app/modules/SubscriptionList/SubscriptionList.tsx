import { useMemo, useState } from 'react'
import { KTIcon } from '../../../_metronic/helpers'
import type { Plan, PlanFeature } from '../../services/features/subscriptions/plan.types'
import type { BillingCycle } from '../../services/features/billing/billing.types'

type Props = {
  plans: Plan[]
  canManage: boolean
  hideHeader?: boolean
  onAdd?: () => void
  onEdit?: (plan: Plan) => void
  onDelete?: (plan: Plan) => void
  onSelectPlan?: (plan: Plan) => void
  billingCycle?: BillingCycle
}

type FeatureCategory = {
  id: string
  label: string
  icon: JSX.Element
  keywords: string[]
}

const featureLabel = (name: string) => {
  if (name === 'Property Images' || name === 'Portfolio Photos') return 'Images Limit'
  if (name === 'Property Videos' || name === 'Portfolio Videos') return 'Videos Limit'
  return name
}

const familyLabel = (family?: string) => {
  if (family === 'trades_professional') return 'Trades & Professionals'
  if (family === 'buyers_agent') return 'Buyers Agent'
  if (family === 'builders') return 'Builders'
  return 'Real Estate'
}

const formatFeatureValue = (value?: number | null) => {
  if (value === undefined || value === null) return ''
  return value < 0 ? 'Unlimited' : String(value)
}

const getDisplayPrice = (plan: Plan, billingCycle: BillingCycle) => {
  const annualPrice = plan.yearly_price ?? plan.monthly_price ?? plan.price
  return billingCycle === 'yearly'
    ? Math.round(annualPrice / 12)
    : (plan.monthly_price ?? plan.price)
}

const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    id: 'profile',
    label: 'Profile & Verification',
    keywords: ['buyer brief', 'propert', 'home design', 'project', 'service', 'business profile', 'verified', 'agent profile', 'branding'],
    icon: (
      <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
        <path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' />
        <path d='m9 12 2 2 4-4' />
      </svg>
    ),
  },
  {
    id: 'reach',
    label: 'Reach & Discovery',
    keywords: ['saved search', 'shortlist', 'service area', 'suburb', 'promo', 'featured'],
    icon: (
      <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
        <circle cx='12' cy='12' r='10' />
        <polygon points='16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76' />
      </svg>
    ),
  },
  {
    id: 'portfolio',
    label: 'Portfolio & Content',
    keywords: ['image', 'photo', 'video', 'reel'],
    icon: (
      <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
        <circle cx='12' cy='12' r='10' />
        <polygon points='10 8 16 12 10 16 10 8' />
      </svg>
    ),
  },
  {
    id: 'team',
    label: 'Team & Enquiries',
    keywords: ['team', 'staff', 'seat', 'lead inbox', 'client update', 'private note', 'enquir'],
    icon: (
      <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
        <path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' />
        <circle cx='9' cy='7' r='4' />
        <path d='M23 21v-2a4 4 0 0 0-3-3.87' />
        <path d='M16 3.13a4 4 0 0 1 0 7.75' />
      </svg>
    ),
  },
  {
    id: 'analytics',
    label: 'Analytics & Growth',
    keywords: ['analytics', 'crm'],
    icon: (
      <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
        <polyline points='22 7 13.5 15.5 8.5 10.5 2 17' />
        <polyline points='16 7 22 7 22 13' />
      </svg>
    ),
  },
  {
    id: 'support',
    label: 'Support & Additional Features',
    keywords: ['support', 'lead management'],
    icon: (
      <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
        <circle cx='12' cy='12' r='10' />
        <circle cx='12' cy='12' r='4' />
        <line x1='4.93' y1='4.93' x2='9.17' y2='9.17' />
        <line x1='14.83' y1='14.83' x2='19.07' y2='19.07' />
        <line x1='14.83' y1='9.17' x2='19.07' y2='4.93' />
        <line x1='4.93' y1='19.07' x2='9.17' y2='14.83' />
      </svg>
    ),
  },
]

const resolveCategoryId = (label: string) => {
  const lower = label.toLowerCase()
  const matched = FEATURE_CATEGORIES.find((cat) => cat.keywords.some((kw) => lower.includes(kw)))
  return matched ? matched.id : 'support'
}

export const SubscriptionList = ({
  plans,
  canManage,
  hideHeader = false,
  onAdd,
  onEdit,
  onDelete,
  onSelectPlan,
  billingCycle = 'monthly',
}: Props) => {
  const currentPlan = plans.find((p) => p.is_current)
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false)
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({})

  const toggleCategory = (id: string) => {
    setCollapsedCategories((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const comparisonGroups = useMemo(() => {
    const featureMap = new Map<string, string>()
    plans.forEach((plan) => {
      plan.features.forEach((feature) => {
        const label = featureLabel(feature.name)
        if (!featureMap.has(label)) {
          featureMap.set(label, resolveCategoryId(label))
        }
      })
    })

    const getPlanFeature = (plan: Plan, label: string): PlanFeature | undefined =>
      plan.features.find((f) => featureLabel(f.name) === label)

    const grouped = FEATURE_CATEGORIES.map((category) => {
      const items = Array.from(featureMap.entries())
        .filter(([, catId]) => catId === category.id)
        .map(([label]) => label)
        .filter((label) => {
          if (!showDifferencesOnly || plans.length <= 1) return true
          const signatures = plans.map((plan) => {
            const f = getPlanFeature(plan, label)
            return f?.enabled ? `1:${f.value ?? ''}` : '0'
          })
          return new Set(signatures).size > 1
        })

      return { ...category, items }
    }).filter((group) => group.items.length > 0)

    return grouped
  }, [plans, showDifferencesOnly])

  return (
    <div className='briksy-sub-root'>
      <style>{`
        .briksy-sub-root {
          font-family: Inter, Helvetica, sans-serif;
          color: #1f160d;
        }
        .briksy-sub-shell {
          padding: 0;
        }
        .briksy-sub-card {
          background: #ffffff;
          border: 1px solid #e6ddd2;
          border-radius: 14px;
          padding: 20px;
          position: relative;
          height: 100%;
          display: flex;
          flex-direction: column;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .briksy-sub-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(46, 34, 20, 0.08);
        }
        .briksy-sub-card.popular {
          background: linear-gradient(180deg, #2e2214 0%, #241a0f 100%);
          border-color: #2e2214;
          color: #ffffff;
          box-shadow: 0 16px 36px rgba(36, 26, 15, 0.22);
        }
        .briksy-sub-card.popular:hover {
          box-shadow: 0 20px 44px rgba(36, 26, 15, 0.28);
        }
        .briksy-sub-card.current:not(.popular) {
          border: 1.5px solid #2e2214;
        }
        .briksy-sub-popular-pill {
          position: absolute;
          top: -11px;
          left: 50%;
          transform: translateX(-50%);
          background: #efe8dc;
          color: #2e2214;
          border: 1px solid #dfd6ca;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.06em;
          padding: 3px 12px;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .briksy-sub-icon-btn {
          width: 28px;
          height: 28px;
          border-radius: 7px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e6ddd2;
          background: #ffffff;
          color: #6b5a48;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .briksy-sub-icon-btn:hover {
          background: #f5efe6;
          color: #1f160d;
        }
        .briksy-sub-card.popular .briksy-sub-icon-btn {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.16);
          color: #ffffff;
        }
        .briksy-sub-card.popular .briksy-sub-icon-btn:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        .briksy-sub-edit-btn {
          width: 100%;
          padding: 9px 14px;
          border-radius: 8px;
          border: 1px solid #dfd6ca;
          background: #ffffff;
          color: #2e2214;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
        }
        .briksy-sub-edit-btn:hover {
          background: #f6f1ea;
          border-color: #cfc3b4;
        }
        .briksy-sub-card.popular .briksy-sub-edit-btn {
          background: #ffffff;
          border-color: #ffffff;
          color: #241a0f;
        }
        .briksy-sub-card.popular .briksy-sub-edit-btn:hover {
          background: #f5efe6;
        }
        .briksy-compare-card {
          background: #ffffff;
          border: 1px solid #e6ddd2;
          border-radius: 14px;
          overflow: hidden;
        }
        .briksy-compare-scroll {
          overflow-x: auto;
        }
        .briksy-compare-grid {
          min-width: 680px;
          width: 100%;
        }
        .briksy-compare-head {
          display: grid;
          align-items: center;
          background: #efe9df;
          border-bottom: 1px solid #e2d9cd;
        }
        .briksy-compare-head-cell {
          padding: 14px 16px;
          font-size: 13px;
          font-weight: 700;
          color: #2e2214;
        }
        .briksy-compare-cat-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #fbf9f5;
          border: none;
          border-bottom: 1px solid #efe9e0;
          padding: 11px 16px;
          font-size: 12.5px;
          font-weight: 700;
          color: #2e2214;
          text-align: left;
          cursor: pointer;
          user-select: none;
          transition: background 0.15s ease;
        }
        .briksy-compare-cat-btn:hover {
          background: #f6f2eb;
        }
        .briksy-compare-collapse {
          display: grid;
          grid-template-rows: 1fr;
          opacity: 1;
          transition: grid-template-rows 0.26s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
        }
        .briksy-compare-collapse.collapsed {
          grid-template-rows: 0fr;
          opacity: 0;
        }
        .briksy-compare-collapse-inner {
          overflow: hidden;
        }
        .briksy-compare-row {
          display: grid;
          align-items: center;
          border-bottom: 1px solid #f2ede5;
        }
        .briksy-compare-group:last-child .briksy-compare-row:last-child {
          border-bottom: none;
        }
        .briksy-compare-cell {
          padding: 11px 16px;
          font-size: 12.5px;
          color: #4a3d31;
        }
        .briksy-toggle-switch {
          position: relative;
          width: 36px;
          height: 20px;
          border-radius: 999px;
          border: none;
          background: #dfd7cc;
          padding: 2px;
          cursor: pointer;
          transition: background 0.2s ease;
          display: inline-flex;
          align-items: center;
        }
        .briksy-toggle-switch.on {
          background: #2e2214;
        }
        .briksy-toggle-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
          transition: transform 0.2s ease;
        }
        .briksy-toggle-switch.on .briksy-toggle-thumb {
          transform: translateX(16px);
        }
      `}</style>

      {/* ── Optional Header (used on non-super-admin billing view) ── */}
      {!hideHeader && (
        <div className='d-flex justify-content-between align-items-center mb-6 flex-wrap gap-4'>
          <div>
            <h2 className='fw-bold mb-1' style={{ fontSize: 22, letterSpacing: '-0.3px', color: '#1f160d' }}>
              {canManage ? 'Subscription Plans' : 'Choose Your Plan'}
            </h2>
            <p className='mb-0' style={{ color: '#7a6b5d', fontSize: 13 }}>
              {canManage
                ? 'Manage and configure platform plans, pricing tiers, and feature quotas.'
                : currentPlan
                  ? `Current plan: ${currentPlan.name} — upgrade anytime`
                  : 'Pick the plan that fits your agency best'}
            </p>
          </div>
          {canManage && (
            <button
              type='button'
              className='btn d-flex align-items-center gap-2'
              onClick={onAdd}
              style={{
                background: '#2e2214',
                color: '#ffffff',
                borderRadius: 8,
                padding: '9px 16px',
                fontSize: 13,
                fontWeight: 600,
                border: 'none',
              }}
            >
              <KTIcon iconName='plus' className='fs-5 text-white' />
              Add Plan
            </button>
          )}
        </div>
      )}

      {/* ── Trust bar (shown to buyers only) ── */}
      {!canManage && (
        <div
          className='d-flex align-items-center justify-content-center gap-7 mb-5 flex-wrap'
          style={{
            background: '#faf7f2',
            border: '1px solid #e6ddd2',
            borderRadius: 10,
            padding: '10px 18px',
          }}
        >
          {[
            {
              text: 'Secure checkout',
              icon: (
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#6b5a48' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                  <rect x='3' y='11' width='18' height='11' rx='2' ry='2' />
                  <path d='M7 11V7a5 5 0 0 1 10 0v4' />
                </svg>
              ),
            },
            {
              text: 'Instant activation',
              icon: (
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#6b5a48' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                  <polygon points='13 2 3 14 12 14 11 22 21 10 12 10 13 2' />
                </svg>
              ),
            },
            {
              text: 'Cancel anytime',
              icon: (
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#6b5a48' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                  <rect x='3' y='4' width='18' height='18' rx='2' ry='2' />
                  <line x1='16' y1='2' x2='16' y2='6' />
                  <line x1='8' y1='2' x2='8' y2='6' />
                  <line x1='3' y1='10' x2='21' y2='10' />
                  <path d='m9 16 2 2 4-4' />
                </svg>
              ),
            },
            {
              text: 'Automatic Renew Until Cancelled',
              icon: (
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#6b5a48' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                  <polyline points='23 4 23 10 17 10' />
                  <polyline points='1 20 1 14 7 14' />
                  <path d='M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15' />
                </svg>
              ),
            },
          ].map((item) => (
            <div key={item.text} className='d-flex align-items-center gap-2' style={{ fontSize: 12.5, color: '#4a3d31', fontWeight: 500 }}>
              {item.icon}
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── Plan Cards Container ── */}
      <div className='briksy-sub-shell'>
        {plans.length === 0 ? (
          <div className='text-center py-10' style={{ color: '#7a6b5d', fontSize: 14 }}>
            No plans configured for this category yet.
          </div>
        ) : (
          <div className='row g-4 align-items-stretch'>
            {plans.map((plan, index) => {
              const isCurrent = !!plan.is_current
              const isPopular = !canManage && !currentPlan ? !!plan.popular : isCurrent || (canManage && !!plan.popular)
              const displayedPrice = getDisplayPrice(plan, billingCycle)
              const enabledFeatures = plan.features.filter((f) => f.enabled).slice(0, 5)

              return (
                <div className='col-xl-3 col-md-6 col-12' key={plan.id}>
                  <div
                    className={`briksy-sub-card ${isPopular ? 'popular' : ''} ${isCurrent ? 'current' : ''}`}
                    onClick={() => !canManage && !isCurrent && onSelectPlan?.(plan)}
                    style={{ cursor: canManage || isCurrent ? 'default' : 'pointer' }}
                  >
                    {canManage && plan.popular && <div className='briksy-sub-popular-pill'>Most Popular</div>}

                    {/* Top row: family badge + actions */}
                    <div className='d-flex align-items-center justify-content-between gap-2 mb-3'>
                      <span
                        style={{
                          background: isPopular ? 'rgba(255,255,255,0.12)' : '#f3eee6',
                          color: isPopular ? '#e6ddd2' : '#6b5a48',
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '3px 10px',
                          borderRadius: 999,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {familyLabel(plan.plan_family)}{canManage && plan.is_private ? ' · Private' : ''}
                      </span>

                      {canManage ? (
                        <div className='d-flex align-items-center gap-1'>
                          <button
                            type='button'
                            className='briksy-sub-icon-btn'
                            onClick={(e) => {
                              e.stopPropagation()
                              onEdit?.(plan)
                            }}
                            title='Edit plan'
                          >
                            <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                              <path d='M12 20h9' />
                              <path d='M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z' />
                            </svg>
                          </button>
                          <button
                            type='button'
                            className='briksy-sub-icon-btn'
                            onClick={(e) => {
                              e.stopPropagation()
                              onDelete?.(plan)
                            }}
                            title='Delete plan'
                          >
                            <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                              <polyline points='3 6 5 6 21 6' />
                              <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' />
                            </svg>
                          </button>
                        </div>
                      ) : isCurrent ? (
                        <span
                          style={{
                            background: isPopular ? '#ffffff' : 'rgba(58,132,81,0.12)',
                            color: '#1f7a4c',
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '3px 10px',
                            borderRadius: 999,
                          }}
                        >
                          ✓ Active
                        </span>
                      ) : null}
                    </div>

                    {/* Title & Description */}
                    <h4
                      style={{
                        fontSize: 20,
                        fontWeight: 600,
                        color: isPopular ? '#ffffff' : '#1f160d',
                        marginBottom: 6,
                        letterSpacing: '-0.2px',
                      }}
                    >
                      {plan.name}
                    </h4>
                    <p
                      style={{
                        fontSize: 12,
                        lineHeight: 1.45,
                        color: isPopular ? 'rgba(255,255,255,0.72)' : '#7a6b5d',
                        marginBottom: 16,
                        minHeight: 36,
                      }}
                    >
                      {plan.description ??
                        (index === 0
                          ? 'Perfect for small agencies starting out.'
                          : index === 1
                            ? 'Best for growing teams and workflows.'
                            : 'Full-scale plan for larger teams.')}
                    </p>

                    {/* Pricing */}
                    <div className='mb-3'>
                      <div className='d-flex align-items-baseline gap-1'>
                        <span
                          style={{
                            fontSize: 32,
                            fontWeight: 600,
                            color: isPopular ? '#ffffff' : '#1f160d',
                            letterSpacing: '-0.8px',
                            lineHeight: 1.05,
                          }}
                        >
                          ${(displayedPrice || 0).toLocaleString('en-IN')}
                        </span>
                        <span style={{ fontSize: 12.5, color: isPopular ? 'rgba(255,255,255,0.68)' : '#7a6b5d' }}>
                          / mo
                        </span>
                      </div>
                      <div className='d-flex align-items-center gap-2 flex-wrap mt-2'>
                        <span style={{ fontSize: 11, color: isPopular ? 'rgba(255,255,255,0.72)' : '#7a6b5d' }}>
                          Inclusive of GST
                          {plan.yearly_price
                            ? ` · Annual $${Math.round(Number(plan.yearly_price)).toLocaleString('en-IN')}`
                            : ''}
                        </span>
                        {plan.yearly_price ? (
                          <span
                            style={{
                              background: isPopular ? 'rgba(255,255,255,0.16)' : '#f2ede5',
                              color: isPopular ? '#ffffff' : '#5c4e41',
                              fontSize: 10,
                              fontWeight: 600,
                              padding: '2px 8px',
                              borderRadius: 999,
                            }}
                          >
                            Save 20%
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {/* Addon badges if present */}
                    {plan.addons?.length ? (
                      <div className='d-flex flex-wrap gap-1 mb-3'>
                        {plan.addons.map((addon) => (
                          <span
                            key={addon.id}
                            style={{
                              background: isPopular ? 'rgba(255,255,255,0.14)' : '#f6f1ea',
                              color: isPopular ? '#fff' : '#6b5846',
                              fontSize: 10.5,
                              fontWeight: 600,
                              padding: '2px 8px',
                              borderRadius: 6,
                            }}
                          >
                            {addon.name}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    {/* Divider */}
                    <div
                      style={{
                        height: 1,
                        background: isPopular ? 'rgba(255,255,255,0.14)' : '#efe9e0',
                        margin: '4px 0 14px',
                      }}
                    />

                    {/* Key features */}
                    <ul style={{ listStyle: 'none', margin: '0 0 18px', padding: 0, flex: 1 }}>
                      {enabledFeatures.map((feature) => (
                        <li
                          key={feature.name}
                          className='d-flex align-items-start gap-2 mb-2'
                          style={{ fontSize: 12, lineHeight: 1.4 }}
                        >
                          <span
                            style={{
                              color: isPopular ? 'rgba(255,255,255,0.75)' : '#7a6b5d',
                              fontWeight: 700,
                              fontSize: 11,
                              marginTop: 1,
                              flexShrink: 0,
                            }}
                          >
                            ✓
                          </span>
                          <span style={{ color: isPopular ? 'rgba(255,255,255,0.9)' : '#3d3024' }}>
                            {featureLabel(feature.name)}
                            {feature.value !== undefined && feature.value !== null && (
                              <strong style={{ marginLeft: 3, color: isPopular ? '#ffffff' : '#1f160d' }}>
                                : {formatFeatureValue(feature.value)}
                              </strong>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Card CTA */}
                    <button
                      type='button'
                      className='briksy-sub-edit-btn'
                      disabled={!canManage && isCurrent}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (canManage) {
                          onEdit?.(plan)
                        } else {
                          onSelectPlan?.(plan)
                        }
                      }}
                    >
                      {canManage ? 'Edit Plan' : isCurrent ? 'Current Plan' : 'Select Plan'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Compare Plan Features Table ── */}
      {plans.length > 0 && (
        <div className='mt-8'>
          <div className='d-flex align-items-center justify-content-between gap-3 flex-wrap mb-4'>
            <h3 className='mb-0' style={{ fontSize: 15, fontWeight: 700, color: '#1f160d' }}>
              Compare Plan Features
            </h3>
            <label className='d-flex align-items-center gap-2 mb-0' style={{ cursor: 'pointer', fontSize: 12, color: '#6b5a48' }}>
              <span>Show differences only</span>
              <button
                type='button'
                role='switch'
                aria-checked={showDifferencesOnly}
                className={`briksy-toggle-switch ${showDifferencesOnly ? 'on' : ''}`}
                onClick={() => setShowDifferencesOnly((prev) => !prev)}
              >
                <span className='briksy-toggle-thumb' />
              </button>
            </label>
          </div>

          <div className='briksy-compare-card'>
            <div className='briksy-compare-scroll'>
              <div className='briksy-compare-grid'>
                <div
                  className='briksy-compare-head'
                  style={{ gridTemplateColumns: `minmax(220px, 32%) repeat(${plans.length}, minmax(110px, 1fr))` }}
                >
                  <div className='briksy-compare-head-cell' style={{ textAlign: 'left' }}>Features</div>
                  {plans.map((plan) => (
                    <div key={plan.id} className='briksy-compare-head-cell' style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1f160d' }}>{plan.name}</div>
                      <div style={{ fontSize: 11, fontWeight: 500, color: '#7a6b5d', marginTop: 2 }}>
                        ${(getDisplayPrice(plan, billingCycle) || 0).toLocaleString('en-IN')}/mo
                      </div>
                    </div>
                  ))}
                </div>

                {comparisonGroups.length === 0 ? (
                  <div className='text-center py-8' style={{ color: '#7a6b5d', fontSize: 13 }}>
                    {showDifferencesOnly ? 'All plans share the same features.' : 'No features configured yet.'}
                  </div>
                ) : (
                  comparisonGroups.map((group) => {
                    const isCollapsed = !!collapsedCategories[group.id]
                    const gridCols = `minmax(220px, 32%) repeat(${plans.length}, minmax(110px, 1fr))`
                    return (
                      <div key={group.id} className='briksy-compare-group'>
                        <button
                          type='button'
                          aria-expanded={!isCollapsed}
                          className='briksy-compare-cat-btn'
                          onClick={() => toggleCategory(group.id)}
                        >
                          <span
                            style={{
                              display: 'inline-flex',
                              color: '#7a6b5d',
                              transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                              transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                            }}
                          >
                            <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round'>
                              <polyline points='18 15 12 9 6 15' />
                            </svg>
                          </span>
                          <span style={{ display: 'inline-flex', color: '#6b5a48' }}>{group.icon}</span>
                          <span>{group.label}</span>
                        </button>

                        <div className={`briksy-compare-collapse ${isCollapsed ? 'collapsed' : ''}`}>
                          <div className='briksy-compare-collapse-inner'>
                            {group.items.map((label) => (
                              <div
                                key={`${group.id}-${label}`}
                                className='briksy-compare-row'
                                style={{ gridTemplateColumns: gridCols }}
                              >
                                <div className='briksy-compare-cell' style={{ paddingLeft: 42 }}>{label}</div>
                                {plans.map((plan) => {
                                  const f = plan.features.find((feat) => featureLabel(feat.name) === label)
                                  const hasNumericValue = f?.enabled && f.value !== undefined && f.value !== null
                                  return (
                                    <div key={`${plan.id}-${label}`} className='briksy-compare-cell' style={{ textAlign: 'center' }}>
                                      {!f || !f.enabled ? (
                                        <span style={{ color: '#b8aca0' }}>–</span>
                                      ) : hasNumericValue ? (
                                        <strong style={{ color: '#1f160d', fontWeight: 700 }}>
                                          {formatFeatureValue(f.value)}
                                        </strong>
                                      ) : (
                                        <span
                                          style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#5c4e41',
                                          }}
                                          title='Included'
                                        >
                                          <svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.9' strokeLinecap='round' strokeLinejoin='round'>
                                            <circle cx='12' cy='12' r='9' />
                                            <path d='m9 12 2 2 4-4' />
                                          </svg>
                                        </span>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
